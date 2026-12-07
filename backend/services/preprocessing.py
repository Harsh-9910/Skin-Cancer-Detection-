"""Image validation and preprocessing that matches the training pipeline.

Training (pre_train.py) used albumentations `Resize(size, size)` followed by
`Normalize()` (ImageNet mean/std on 0-255 pixels), RGB channel order, NHWC.
"""

from __future__ import annotations

import base64
import io
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

import config

Image.MAX_IMAGE_PIXELS = 60_000_000


class ImageValidationError(ValueError):
    pass


@dataclass
class LoadedImage:
    image: Image.Image
    format: str
    width: int
    height: int


def load_and_validate(data: bytes) -> LoadedImage:
    if not data:
        raise ImageValidationError("The uploaded file is empty.")
    if len(data) > config.MAX_UPLOAD_BYTES:
        limit_mb = config.MAX_UPLOAD_BYTES // (1024 * 1024)
        raise ImageValidationError(f"The image exceeds the {limit_mb} MB size limit.")

    try:
        probe = Image.open(io.BytesIO(data))
        probe.verify()
        image = Image.open(io.BytesIO(data))
        image.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise ImageValidationError("The file could not be read as a valid image.") from exc

    image_format = (image.format or "").upper()
    if image_format not in config.ALLOWED_FORMATS:
        raise ImageValidationError("Only JPG, JPEG and PNG images are supported.")

    image = ImageOps.exif_transpose(image).convert("RGB")
    width, height = image.size
    if min(width, height) < config.MIN_IMAGE_SIDE:
        raise ImageValidationError(
            f"The image is too small ({width}x{height}). Use at least {config.MIN_IMAGE_SIDE}px per side."
        )

    return LoadedImage(image=image, format=image_format, width=width, height=height)


def to_model_tensor(image: Image.Image, size: int, channels_first: bool) -> np.ndarray:
    resized = image.resize((size, size), Image.BILINEAR)
    array = np.asarray(resized, dtype=np.float32) / 255.0
    mean = np.array(config.NORMALIZE_MEAN, dtype=np.float32)
    std = np.array(config.NORMALIZE_STD, dtype=np.float32)
    array = (array - mean) / std
    if channels_first:
        array = np.transpose(array, (2, 0, 1))
    return np.expand_dims(array, axis=0)


def make_thumbnail(image: Image.Image) -> str:
    thumb = image.copy()
    thumb.thumbnail((config.THUMBNAIL_SIZE, config.THUMBNAIL_SIZE))
    buffer = io.BytesIO()
    thumb.save(buffer, format="JPEG", quality=80)
    return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
