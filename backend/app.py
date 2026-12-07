"""SkinLens inference API.

Run from the backend directory:
    uvicorn app:app --host 127.0.0.1 --port 8000
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import config
from routes.api import router
from services.history_store import HistoryStore
from services.model_service import ModelService

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("skinlens")


@asynccontextmanager
async def lifespan(app: FastAPI):
    spec = config.MODEL_REGISTRY.get(config.SELECTED_MODEL)
    if spec is None:
        raise RuntimeError(
            f"Unknown SELECTED_MODEL '{config.SELECTED_MODEL}'. Options: {', '.join(config.MODEL_REGISTRY)}"
        )
    model = ModelService(spec)
    model.load()
    app.state.model = model
    app.state.history = HistoryStore(config.HISTORY_DB_PATH)
    logger.info("Startup complete. Model status: %s", model.state.status)
    yield


app = FastAPI(title="SkinLens Inference API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["*"],
)
app.include_router(router)
