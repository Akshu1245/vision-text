from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.datasets import router as datasets_router
from app.api.detection import router as detection_router
from app.api.history import router as history_router
from app.api.reports import router as reports_router
from app.api.settings import router as settings_router
from app.api.users import router as users_router
from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.middleware.error_middleware import ErrorMiddleware
from app.middleware.logging_middleware import LoggingMiddleware


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.abs_upload_dir
    settings.abs_report_dir
    if not settings.DEMO_MODE and not settings.trained_models_ready:
        raise RuntimeError("Trained model checkpoints are missing. Set DEMO_MODE=true only for the explicitly labelled demo pipeline.")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs" if settings.DOCS_ENABLED else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.DOCS_ENABLED else None,
    lifespan=lifespan,
)
app.add_middleware(ErrorMiddleware)
app.add_middleware(LoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError):
    return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, content={"detail": exc.errors()})


@app.get("/health", tags=["Health"])
async def health():
    try:
        async with AsyncSessionLocal() as session:
            await session.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse(status_code=503, content={"status": "degraded", "database": False, "demo_mode": settings.DEMO_MODE, "trained_models_ready": settings.trained_models_ready})
    return {"status": "ok", "database": True, "demo_mode": settings.DEMO_MODE, "trained_models_ready": settings.trained_models_ready, "supported_categories": sorted(settings.SUPPORTED_CATEGORIES)}


for router in (auth_router, users_router, detection_router, reports_router, history_router, datasets_router, settings_router, admin_router):
    app.include_router(router, prefix=settings.API_V1_STR)
