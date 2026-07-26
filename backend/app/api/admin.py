import os
import time
import torch
try:
    import psutil
except ImportError:
    psutil = None
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.config import settings
from app.core.database import get_db
from app.core.auth import require_role
from app.models.user import User
from app.models.detection import Detection
from app.models.report import Report
from app.models.dataset import Dataset
from app.models.log import Log
from app.schemas.admin import (
    LogResponse, LogListResponse, SystemStatsResponse, SystemHealthResponse
)

router = APIRouter(prefix="/admin", tags=["Admin & System Metrics"])

START_TIME = time.time()


@router.get(
    "/logs",
    response_model=LogListResponse,
    summary="Get system logs",
    description="Retrieve system operation logs. Requires Admin role.",
    dependencies=[Depends(require_role(["Admin"]))]
)
async def get_logs(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Log).order_by(Log.timestamp.desc()).offset(skip).limit(limit)
    res = await db.execute(stmt)
    items = res.scalars().all()

    total_stmt = select(Log)
    total_res = await db.execute(total_stmt)
    total = len(total_res.scalars().all())

    return LogListResponse(total=total, items=items)


@router.get(
    "/statistics",
    response_model=SystemStatsResponse,
    summary="Get system telemetry & dataset statistics",
    description="Retrieve aggregate metrics on total users, detections, normal vs anomalous counts, and average inference latency."
)
async def get_statistics(
    current_user: User = Depends(require_role(["Admin"])),
    db: AsyncSession = Depends(get_db)
):
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    detections_count = (await db.execute(select(func.count(Detection.id)))).scalar() or 0
    reports_count = (await db.execute(select(func.count(Report.id)))).scalar() or 0
    datasets_count = (await db.execute(select(func.count(Dataset.id)))).scalar() or 0

    normal_count = (await db.execute(select(func.count(Detection.id)).where(Detection.prediction == "Normal"))).scalar() or 0
    anomalous_count = (await db.execute(select(func.count(Detection.id)).where(Detection.prediction == "Anomalous"))).scalar() or 0

    avg_inference = (await db.execute(select(func.avg(Detection.inference_time)))).scalar() or 0.0

    return SystemStatsResponse(
        total_users=users_count,
        total_detections=detections_count,
        total_reports=reports_count,
        total_datasets=datasets_count,
        normal_detections=normal_count,
        anomalous_detections=anomalous_count,
        average_inference_time_sec=round(float(avg_inference), 4),
        system_status="Operational"
    )


@router.get(
    "/system-health",
    response_model=SystemHealthResponse,
    summary="Get server & PyTorch runtime health status",
    description="Check database connectivity, upload/report directory write permissions, memory utilization, and PyTorch CUDA hardware device availability."
)
async def get_system_health(
    current_user: User = Depends(require_role(["Admin"])),
    db: AsyncSession = Depends(get_db)
):
    db_connected = True
    try:
        await db.execute(select(1))
    except Exception:
        db_connected = False

    upload_ok = os.access(settings.abs_upload_dir, os.W_OK)
    report_ok = os.access(settings.abs_report_dir, os.W_OK)

    pytorch_device = "cuda" if torch.cuda.is_available() else "cpu"
    
    if psutil:
        process = psutil.Process(os.getpid())
        mem_mb = round(process.memory_info().rss / (1024 * 1024), 2)
    else:
        mem_mb = 0.0
    uptime = round(time.time() - START_TIME, 2)

    status_str = "Healthy" if (db_connected and upload_ok and report_ok) else "Degraded"

    return SystemHealthResponse(
        status=status_str,
        database_connected=db_connected,
        upload_dir_writable=upload_ok,
        report_dir_writable=report_ok,
        ml_model_loaded=settings.DEMO_MODE or bool(settings.MODEL_PATH),
        pytorch_device=pytorch_device,
        memory_usage_mb=mem_mb,
        uptime_seconds=uptime
    )
