from __future__ import annotations

import logging
import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, Query, Request, UploadFile

import config
from services.model_service import ModelNotReadyError
from services.preprocessing import ImageValidationError, load_and_validate, make_thumbnail

logger = logging.getLogger("skinlens.api")
router = APIRouter(prefix="/api")

_ID_PATTERN = re.compile(r"^[0-9a-f]{32}$")


def _validate_id(analysis_id: str) -> str:
    if not _ID_PATTERN.match(analysis_id):
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return analysis_id


@router.get("/health")
def health(request: Request):
    model = request.app.state.model
    return {
        "status": "ok",
        "model_ready": model.state.ready,
        "model_status": model.state.status,
        "message": model.state.message,
    }


@router.get("/model-info")
def model_info(request: Request):
    return request.app.state.model.info()


@router.post("/predict")
async def predict(request: Request, file: UploadFile = File(...), save: bool = Query(True)):
    model = request.app.state.model
    if not model.state.ready:
        raise HTTPException(
            status_code=503,
            detail={"code": "model_not_ready", "message": model.state.message},
        )

    if file.content_type and file.content_type.lower() not in config.ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Only JPG, JPEG and PNG images are supported.")

    data = await file.read(config.MAX_UPLOAD_BYTES + 1)
    try:
        loaded = load_and_validate(data)
    except ImageValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    try:
        scores, elapsed_ms = model.predict(loaded.image)
    except ModelNotReadyError as exc:
        raise HTTPException(status_code=503, detail={"code": "model_not_ready", "message": str(exc)}) from exc
    except Exception as exc:  # noqa: BLE001
        logger.exception("Inference failed")
        raise HTTPException(status_code=500, detail="Inference failed. Check the backend logs.") from exc

    probabilities = sorted(
        (
            {
                "code": code,
                "name": config.CLASS_INFO[code]["name"],
                "probability": float(scores[index]),
            }
            for index, code in enumerate(config.CLASS_ORDER)
        ),
        key=lambda item: item["probability"],
        reverse=True,
    )
    top = probabilities[0]
    filename = (file.filename or "upload")[:200]

    record = {
        "id": uuid.uuid4().hex,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "prediction": {
            "code": top["code"],
            "name": top["name"],
            "description": config.CLASS_INFO[top["code"]]["description"],
            "confidence": top["probability"],
        },
        "probabilities": probabilities,
        "model": {
            "key": model.spec.key,
            "name": model.spec.display_name,
            "backbone": model.spec.backbone,
            "input_size": model.state.input_size,
            "runtime": model.state.runtime,
        },
        "processing_ms": round(elapsed_ms, 1),
        "image": {
            "filename": filename,
            "format": loaded.format,
            "width": loaded.width,
            "height": loaded.height,
            "size_bytes": len(data),
        },
        "saved": save,
    }

    thumbnail = make_thumbnail(loaded.image) if config.STORE_THUMBNAILS else None
    if save:
        request.app.state.history.add(record, thumbnail)

    return {**record, "thumbnail": thumbnail}


@router.get("/history")
def list_history(
    request: Request,
    search: str | None = Query(None, max_length=100),
    class_code: str | None = Query(None, alias="class"),
    limit: int = Query(100, ge=1, le=500),
):
    if class_code and class_code not in config.CLASS_INFO:
        raise HTTPException(status_code=422, detail="Unknown class code.")
    items = request.app.state.history.list(search=search, class_code=class_code, limit=limit)
    return {"items": items, "count": len(items)}


@router.get("/history/{analysis_id}")
def get_history_item(request: Request, analysis_id: str):
    record = request.app.state.history.get(_validate_id(analysis_id))
    if record is None:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return record


@router.delete("/history/{analysis_id}")
def delete_history_item(request: Request, analysis_id: str):
    if not request.app.state.history.delete(_validate_id(analysis_id)):
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return {"deleted": analysis_id}


@router.delete("/history")
def clear_history(request: Request):
    return {"deleted_count": request.app.state.history.clear()}
