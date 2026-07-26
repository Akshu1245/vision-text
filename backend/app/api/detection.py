from typing import List, Optional
import os

from fastapi import APIRouter, Depends, File, UploadFile, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select

from app.core.database import get_db
from app.core.config import settings
from app.core.auth import get_current_user
from app.models.user import User
from app.models.detection import Detection
from app.schemas.detection import (
    DetectionRequest, DetectionResponse, DetectionListResponse, UploadResponse
)
from app.services.image_service import ImageService
from app.services.prediction_service import PredictionService
from app.services.history_service import HistoryService

router = APIRouter(prefix="", tags=["Anomaly Detection"])


@router.post(
    "/upload",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload image for anomaly detection",
    description="Upload PNG, JPG, or JPEG image (max 20MB) to uploads/ directory. Returns file path."
)
async def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    saved_path, size_bytes, content_type = await ImageService.save_uploaded_image(file)
    
    await HistoryService.log_action(
        db, current_user.id, "UPLOAD_IMAGE", f"Uploaded image: {file.filename} -> {saved_path}"
    )
    
    return UploadResponse(
        image_path=saved_path,
        filename=file.filename,
        size_bytes=size_bytes,
        content_type=content_type,
        message="Image uploaded successfully."
    )


@router.post(
    "/detect",
    response_model=DetectionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Run PyTorch anomaly detection prediction",
    description="Pass uploaded image path to run PyTorch anomaly detection. Computes heatmap, segmentation mask, overlay, anomaly score, confidence, and inference time, and stores results in MySQL."
)
async def run_detection(
    req: DetectionRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not req.image_path.startswith("uploads/") or ".." in req.image_path:
        raise HTTPException(status_code=400, detail="image_path must reference an uploaded image.")
    try:
        result = PredictionService.predict(req.image_path, req.category, req.threshold)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    
    # Store result in MySQL database
    detection = Detection(
        user_id=current_user.id,
        original_image_path=result["original_image_path"],
        heatmap_path=result["heatmap_path"],
        mask_path=result["mask_path"],
        overlay_path=result["overlay_path"],
        anomaly_score=result["anomaly_score"],
        confidence=result["confidence"],
        prediction=result["prediction"],
        inference_time=result["inference_time"],
        dataset_name="MVTec AD Industrial Inspection" if not settings.DEMO_MODE else (req.dataset_name or "Demo Vision Pipeline"),
        category=(req.category or "unspecified").lower(),
        threshold=req.threshold or 0.75
    )
    db.add(detection)
    await db.commit()
    await db.refresh(detection)

    await HistoryService.log_action(
        db,
        current_user.id,
        "RUN_DETECTION",
        f"Ran detection ID {detection.id} on image '{req.image_path}'. Result: {detection.prediction}"
    )

    return detection


@router.get(
    "/detection/{id}",
    response_model=DetectionResponse,
    summary="Get detection by ID",
    description="Retrieve anomaly detection results and visual analytics by detection ID."
)
async def get_detection_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Detection).where(Detection.id == id)
    if current_user.role != "Admin":
        stmt = stmt.where(Detection.user_id == current_user.id)
    res = await db.execute(stmt)
    detection = res.scalars().first()

    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Detection with ID {id} not found.")

    return detection


@router.get("/detection/{id}/asset/{asset_name}", summary="Read an owned detection image")
async def get_detection_asset(
    id: int,
    asset_name: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    paths = {"original": "original_image_path", "heatmap": "heatmap_path", "mask": "mask_path", "overlay": "overlay_path"}
    field = paths.get(asset_name)
    if not field:
        raise HTTPException(status_code=404, detail="Unknown asset.")
    stmt = select(Detection).where(Detection.id == id)
    if current_user.role != "Admin":
        stmt = stmt.where(Detection.user_id == current_user.id)
    detection = (await db.execute(stmt)).scalars().first()
    relative_path = getattr(detection, field, None) if detection else None
    if not relative_path or ".." in relative_path:
        raise HTTPException(status_code=404, detail="Asset not found.")
    absolute_path = os.path.join(settings.BASE_DIR, relative_path)
    if not os.path.isfile(absolute_path):
        raise HTTPException(status_code=404, detail="Asset not found.")
    return FileResponse(absolute_path)


@router.get(
    "/detections",
    response_model=DetectionListResponse,
    summary="List all detection records",
    description="Retrieve paginated list of detection records."
)
async def list_detections(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    limit = min(max(limit, 1), 100)
    stmt = select(Detection)
    total_stmt = select(func.count(Detection.id))
    if current_user.role != "Admin":
        stmt = stmt.where(Detection.user_id == current_user.id)
        total_stmt = total_stmt.where(Detection.user_id == current_user.id)
    stmt = stmt.order_by(Detection.created_at.desc()).offset(max(skip, 0)).limit(limit)
    res = await db.execute(stmt)
    items = res.scalars().all()

    total = (await db.execute(total_stmt)).scalar_one()

    return DetectionListResponse(total=total, items=items)


@router.delete(
    "/detection/{id}",
    status_code=status.HTTP_200_OK,
    summary="Delete detection record by ID",
    description="Delete an anomaly detection record by ID."
)
async def delete_detection(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Detection).where(Detection.id == id)
    if current_user.role != "Admin":
        stmt = stmt.where(Detection.user_id == current_user.id)
    res = await db.execute(stmt)
    detection = res.scalars().first()

    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Detection with ID {id} not found.")

    await db.delete(detection)
    await db.commit()

    await HistoryService.log_action(db, current_user.id, "DELETE_DETECTION", f"Deleted detection record ID {id}")

    return {"success": True, "message": f"Detection record ID {id} deleted successfully."}
