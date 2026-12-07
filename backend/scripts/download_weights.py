"""Download the published Model10 (EfficientNet-B5) ONNX weights from Kaggle.

Source: https://www.kaggle.com/datasets/tirth27/melanoma-classification-kerasonnx-model-weight
Run from the repository root or the backend directory:
    python backend/scripts/download_weights.py
"""

from __future__ import annotations

import shutil
import sys
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

DATASET = "tirth27/melanoma-classification-kerasonnx-model-weight"
REMOTE_FILE = "Onnx model Weights/Onnx model Weights/Model10_EffB5_No_meta.onnx"
EXPECTED_BYTES = 916_735_045
TARGET = Path(__file__).resolve().parents[1] / "model" / "weights" / "Model10_EffB5_No_meta.onnx"


def main() -> int:
    if TARGET.exists() and TARGET.stat().st_size == EXPECTED_BYTES:
        print(f"Weights already present at {TARGET}")
        return 0

    TARGET.parent.mkdir(parents=True, exist_ok=True)
    archive = TARGET.with_suffix(".download")
    url = (
        f"https://www.kaggle.com/api/v1/datasets/download/{DATASET}"
        f"?fileName={urllib.parse.quote(REMOTE_FILE)}"
    )

    print(f"Downloading {REMOTE_FILE} from Kaggle...")
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "kagglehub/1.0.3",
            "Accept": "application/zip,*/*",
        },
    )
    with urllib.request.urlopen(request, timeout=120) as response, archive.open("wb") as out:
        shutil.copyfileobj(response, out, 16 << 20)

    partial = TARGET.with_suffix(".partial")
    if zipfile.is_zipfile(archive):
        with zipfile.ZipFile(archive) as bundle:
            member = next(
                (i for i in bundle.infolist() if i.filename == REMOTE_FILE or Path(i.filename).name == TARGET.name),
                None,
            )
            if member is None:
                member = next((i for i in bundle.infolist() if i.filename.endswith(".onnx")), None)
            if member is None:
                archive.unlink(missing_ok=True)
                print("No .onnx file found in downloaded archive.", file=sys.stderr)
                return 1
            with bundle.open(member) as src, partial.open("wb") as dst:
                shutil.copyfileobj(src, dst, 16 << 20)
        archive.unlink()
    else:
        archive.replace(partial)

    size = partial.stat().st_size
    if size != EXPECTED_BYTES:
        partial.unlink()
        print(f"Unexpected file size {size}; expected {EXPECTED_BYTES}", file=sys.stderr)
        return 1

    partial.replace(TARGET)
    print(f"Saved weights to {TARGET}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
