"""Convert a trained Keras model saved by main_run.py (.h5) into ONNX.

Usage (needs: pip install tensorflow tf2onnx):
    python scripts/export_to_onnx.py path/to/Model10_EffB5_No_meta.h5

The ONNX file is written to backend/model/weights/ with the same stem, which is
where the API looks for it on startup.
"""

from __future__ import annotations

import sys
from pathlib import Path

WEIGHTS_DIR = Path(__file__).resolve().parent.parent / "model" / "weights"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Usage: python scripts/export_to_onnx.py <model.h5>")

    source = Path(sys.argv[1])
    if not source.is_file():
        sys.exit(f"File not found: {source}")

    import tensorflow as tf
    import tf2onnx

    model = tf.keras.models.load_model(str(source), compile=False)
    spec = (tf.TensorSpec(model.input_shape, tf.float32, name="input"),)
    WEIGHTS_DIR.mkdir(parents=True, exist_ok=True)
    target = WEIGHTS_DIR / f"{source.stem}.onnx"
    tf2onnx.convert.from_keras(model, input_signature=spec, opset=13, output_path=str(target))
    print(f"Saved {target}")


if __name__ == "__main__":
    main()
