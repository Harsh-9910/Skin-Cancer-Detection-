"""Loads the trained classifier once at startup and runs inference.

Supported weight formats (looked up in this order):
  1. ONNX (`<weights_stem>.onnx`) via onnxruntime - what the original project's
     web server used.
  2. Keras HDF5 (`<weights_stem>.h5` / `.hdf5`) via TensorFlow, if installed.

If no weights are found, the service stays in a "not ready" state and the API
reports that clearly instead of returning fabricated predictions.
"""

from __future__ import annotations

import logging
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import numpy as np

import config
from services.preprocessing import to_model_tensor

logger = logging.getLogger("skinlens.model")


class ModelNotReadyError(RuntimeError):
    pass


@dataclass
class ModelState:
    ready: bool = False
    status: str = "not_loaded"
    message: str = ""
    weights_path: str | None = None
    runtime: str | None = None
    input_size: int | None = None
    channels_first: bool = False
    loaded_at: float | None = None
    searched_paths: list[str] = field(default_factory=list)


class ModelService:
    def __init__(self, spec: config.ModelSpec):
        self.spec = spec
        self.state = ModelState(input_size=spec.input_size)
        self._session: Any = None
        self._keras_model: Any = None
        self._input_name: str | None = None
        self._lock = threading.Lock()

    def _candidate_paths(self) -> list[Path]:
        if config.MODEL_PATH:
            return [Path(config.MODEL_PATH)]
        stem = self.spec.weights_stem
        return [config.WEIGHTS_DIR / f"{stem}{ext}" for ext in (".onnx", ".h5", ".hdf5")]

    def load(self) -> None:
        candidates = self._candidate_paths()
        self.state.searched_paths = [str(p) for p in candidates]
        weights = next((p for p in candidates if p.is_file()), None)

        if weights is None:
            self.state.status = "weights_missing"
            self.state.message = (
                "No trained weights were found. Export the trained model to ONNX or Keras "
                f"HDF5 and place it at {candidates[0]}."
            )
            logger.warning(self.state.message)
            return

        try:
            if weights.suffix == ".onnx":
                self._load_onnx(weights)
            else:
                self._load_keras(weights)
        except Exception as exc:  # noqa: BLE001 - surface any loader failure as status
            self.state.status = "load_failed"
            self.state.message = f"The weights at {weights.name} could not be loaded: {exc}"
            logger.exception("Model load failed")
            return

        self.state.weights_path = str(weights)
        self.state.ready = True
        self.state.status = "ready"
        self.state.message = "Model loaded and ready for inference."
        self.state.loaded_at = time.time()
        logger.info("Loaded %s via %s (input %spx)", weights.name, self.state.runtime, self.state.input_size)

    def _load_onnx(self, path: Path) -> None:
        import onnxruntime as ort

        session = ort.InferenceSession(str(path), providers=["CPUExecutionProvider"])
        model_input = session.get_inputs()[0]
        shape = model_input.shape
        if len(shape) != 4:
            raise ValueError(f"Expected a 4D image input, got shape {shape}")

        channels_first = shape[1] == 3
        spatial = shape[2] if channels_first else shape[1]
        if isinstance(spatial, int) and spatial > 0:
            self.state.input_size = spatial

        output_dim = session.get_outputs()[0].shape[-1]
        if isinstance(output_dim, int) and output_dim != len(config.CLASS_ORDER):
            raise ValueError(
                f"Model outputs {output_dim} classes but {len(config.CLASS_ORDER)} labels are configured"
            )

        self._session = session
        self._input_name = model_input.name
        self.state.channels_first = channels_first
        self.state.runtime = f"onnxruntime {ort.__version__}"

    def _load_keras(self, path: Path) -> None:
        try:
            import tensorflow as tf
        except ImportError as exc:
            raise RuntimeError("TensorFlow is required to load Keras .h5 weights (pip install tensorflow)") from exc

        model = tf.keras.models.load_model(str(path), compile=False)
        spatial = model.input_shape[1]
        if isinstance(spatial, int):
            self.state.input_size = spatial
        if model.output_shape[-1] != len(config.CLASS_ORDER):
            raise ValueError(
                f"Model outputs {model.output_shape[-1]} classes but {len(config.CLASS_ORDER)} labels are configured"
            )
        self._keras_model = model
        self.state.channels_first = False
        self.state.runtime = f"tensorflow {tf.__version__}"

    def predict(self, image) -> tuple[np.ndarray, float]:
        if not self.state.ready:
            raise ModelNotReadyError(self.state.message or "The model is not loaded.")

        tensor = to_model_tensor(image, self.state.input_size or self.spec.input_size, self.state.channels_first)
        started = time.perf_counter()
        with self._lock:
            if self._session is not None:
                output = self._session.run(None, {self._input_name: tensor})[0]
            else:
                output = self._keras_model.predict(tensor, verbose=0)
        elapsed_ms = (time.perf_counter() - started) * 1000

        scores = np.asarray(output, dtype=np.float64).reshape(-1)
        if not np.isclose(scores.sum(), 1.0, atol=1e-3) or scores.min() < 0:
            shifted = np.exp(scores - scores.max())
            scores = shifted / shifted.sum()
        return scores, elapsed_ms

    def info(self) -> dict[str, Any]:
        return {
            "key": self.spec.key,
            "name": self.spec.display_name,
            "backbone": self.spec.backbone,
            "input_size": self.state.input_size,
            "uses_metadata": False,
            "num_classes": len(config.CLASS_ORDER),
            "classes": [
                {"code": code, **config.CLASS_INFO[code]} for code in config.CLASS_ORDER
            ],
            "preprocessing": [
                "Decode JPG/PNG and convert to RGB",
                f"Resize to {self.state.input_size}x{self.state.input_size} (bilinear)",
                "Scale to 0-1 and normalise with ImageNet mean/std",
            ],
            "training": {
                "epochs": self.spec.epochs,
                "final_val_accuracy": self.spec.final_val_accuracy,
                "final_train_accuracy": self.spec.final_train_accuracy,
                "source": "Src/Model Training/Model Logs/run",
            },
            "status": self.state.status,
            "ready": self.state.ready,
            "message": self.state.message,
            "runtime": self.state.runtime,
            "weights_file": Path(self.state.weights_path).name if self.state.weights_path else None,
            "expected_weights": [Path(p).name for p in self.state.searched_paths],
        }
