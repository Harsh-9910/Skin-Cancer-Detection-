"""Runtime configuration for the inference API.

Every model entry mirrors `Src/Model Training/model_param.py` from the original
training repository. Validation accuracy values are the final-epoch values from
`Src/Model Training/Model Logs/run/*.csv` (no numbers are invented here).
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
WEIGHTS_DIR = Path(os.getenv("WEIGHTS_DIR", BASE_DIR / "model" / "weights"))
DATA_DIR = Path(os.getenv("DATA_DIR", BASE_DIR / "data"))
HISTORY_DB_PATH = Path(os.getenv("HISTORY_DB_PATH", DATA_DIR / "history.db"))

MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024)))
MIN_IMAGE_SIDE = 64
ALLOWED_FORMATS = {"JPEG", "PNG"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png"}

# Small, downscaled preview kept with each history entry so the history page
# can show a thumbnail. Set STORE_THUMBNAILS=false to keep no image data at all.
STORE_THUMBNAILS = os.getenv("STORE_THUMBNAILS", "true").lower() in {"1", "true", "yes"}
THUMBNAIL_SIZE = 160

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    if origin.strip()
]

# albumentations.Normalize() defaults used in pre_train.py (ImageNet statistics).
NORMALIZE_MEAN = (0.485, 0.456, 0.406)
NORMALIZE_STD = (0.229, 0.224, 0.225)

# Keras `flow_from_dataframe(class_mode="categorical")` assigns indices to the
# `diagnosis` labels in sorted order, so the softmax output follows this order.
CLASS_ORDER = ["AK", "BCC", "BKL", "DF", "MEL", "NV", "SCC", "UNK", "VASC"]

CLASS_INFO = {
    "AK": {
        "name": "Actinic keratosis",
        "description": "Rough, scaly patch caused by long-term sun exposure. Considered a pre-cancerous lesion category in the ISIC dataset.",
    },
    "BCC": {
        "name": "Basal cell carcinoma",
        "description": "The most common form of skin cancer in the ISIC taxonomy; usually slow-growing.",
    },
    "BKL": {
        "name": "Benign keratosis-like lesion",
        "description": "Groups seborrheic keratosis, solar lentigo and lichen-planus-like keratosis.",
    },
    "DF": {
        "name": "Dermatofibroma",
        "description": "A common, typically benign fibrous skin nodule.",
    },
    "MEL": {
        "name": "Melanoma",
        "description": "A malignant tumour of melanocytes and the deadliest form of skin cancer in the dataset.",
    },
    "NV": {
        "name": "Melanocytic nevus",
        "description": "A common mole formed by melanocytes; the most frequent category in the training data.",
    },
    "SCC": {
        "name": "Squamous cell carcinoma",
        "description": "A form of skin cancer arising from squamous cells of the epidermis.",
    },
    "UNK": {
        "name": "Unknown / other",
        "description": "Lesions whose 2020 diagnosis had no 2019 equivalent (e.g. cafe-au-lait macule, atypical melanocytic proliferation).",
    },
    "VASC": {
        "name": "Vascular lesion",
        "description": "Lesions of blood vessels such as angiomas, angiokeratomas and pyogenic granulomas.",
    },
}


@dataclass(frozen=True)
class ModelSpec:
    key: str
    display_name: str
    backbone: str
    input_size: int
    weights_stem: str
    final_val_accuracy: float
    final_train_accuracy: float
    epochs: int


MODEL_REGISTRY: dict[str, ModelSpec] = {
    "model2": ModelSpec(
        key="model2",
        display_name="Model 2 · EfficientNet-B4",
        backbone="EfficientNetB4",
        input_size=380,
        weights_stem="Model2_EffB4_No_meta",
        final_val_accuracy=0.9159482717514038,
        final_train_accuracy=0.8135166168212891,
        epochs=15,
    ),
    "model10": ModelSpec(
        key="model10",
        display_name="Model 10 · EfficientNet-B5",
        backbone="EfficientNetB5",
        input_size=448,
        weights_stem="Model10_EffB5_No_meta",
        final_val_accuracy=0.9291623830795288,
        final_train_accuracy=0.8559703826904297,
        epochs=15,
    ),
    "model16": ModelSpec(
        key="model16",
        display_name="Model 16 · EfficientNet-B7",
        backbone="EfficientNetB7",
        input_size=380,
        weights_stem="Model16_EffB7_No_meta",
        final_val_accuracy=0.9172698855400085,
        final_train_accuracy=0.8337821364402771,
        epochs=15,
    ),
}

# Model 10 has the highest logged validation accuracy, so it is the default.
SELECTED_MODEL = os.getenv("SELECTED_MODEL", "model10")
# Optional explicit path; otherwise WEIGHTS_DIR/<weights_stem>.onnx|.h5 is used.
MODEL_PATH = os.getenv("MODEL_PATH")
