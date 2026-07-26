import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_db
from app.core.auth import get_current_user
from app.core.permissions import owner_filter, require_owner
from app.models.user import User
from app.models.detection import Detection
from app.models.report import Report
from app.schemas.report import (
    ReportCreate, ReportResponse, ReportListResponse
)
from app.services.report_service import ReportService
from app.services.history_service import HistoryService

router = APIRouter(prefix="", tags=["Reports"])


@router.post(
    "/generate-report",
    response_model=ReportResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate PDF Report for a detection",
    description="Compiles professional ReportLab PDF report containing logo, visual analytics (original, heatmap, mask, overlay), prediction metrics, and remarks."
)
async def generate_report(
    req: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = owner_filter(select(Detection).where(Detection.id == req.detection_id), Detection, current_user)
    res = await db.execute(stmt)
    detection = res.scalars().first()

    if not detection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Detection with ID {req.detection_id} not found.")

    pdf_rel_path = ReportService.generate_pdf_report(
        detection=detection,
        user_email=current_user.email,
        remarks=req.remarks or "Standard Inspection PDF Report"
    )

    report = Report(
        detection_id=detection.id,
        user_id=current_user.id,
        pdf_path=pdf_rel_path,
        remarks=req.remarks
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)

    await HistoryService.log_action(
        db, current_user.id, "GENERATE_REPORT", f"Generated PDF report ID {report.id} for detection ID {detection.id}"
    )

    return report


@router.get(
    "/reports",
    response_model=ReportListResponse,
    summary="List generated reports",
    description="Retrieve paginated list of compiled PDF reports."
)
async def list_reports(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = owner_filter(select(Report), Report, current_user).order_by(Report.created_at.desc()).offset(max(skip, 0)).limit(min(max(limit, 1), 100))
    res = await db.execute(stmt)
    items = res.scalars().all()

    total = len(items)

    return ReportListResponse(total=total, items=items)


@router.get(
    "/reports/{id}",
    response_model=ReportResponse,
    summary="Get report metadata by ID",
    description="Retrieve report details by report ID."
)
async def get_report_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = owner_filter(select(Report).where(Report.id == id), Report, current_user)
    res = await db.execute(stmt)
    report = res.scalars().first()

    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Report with ID {id} not found.")

    return report


@router.get(
    "/download-report/{id}",
    summary="Download PDF report file",
    description="Download PDF document file directly for a report ID."
)
async def download_report(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = owner_filter(select(Report).where(Report.id == id), Report, current_user)
    res = await db.execute(stmt)
    report = res.scalars().first()

    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Report with ID {id} not found.")

    abs_path = os.path.join(settings.BASE_DIR, report.pdf_path)
    if not os.path.exists(abs_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PDF report file does not exist on disk.")

    filename = os.path.basename(abs_path)
    return FileResponse(
        path=abs_path,
        media_type="application/pdf",
        filename=filename
    )


@router.delete(
    "/reports/{id}",
    status_code=status.HTTP_200_OK,
    summary="Delete report by ID",
    description="Delete report record and remove PDF file."
)
async def delete_report(
    id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = owner_filter(select(Report).where(Report.id == id), Report, current_user)
    res = await db.execute(stmt)
    report = res.scalars().first()

    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Report with ID {id} not found.")

    abs_path = os.path.join(settings.BASE_DIR, report.pdf_path)
    if os.path.exists(abs_path):
        try:
            os.remove(abs_path)
        except Exception:
            pass

    await db.delete(report)
    await db.commit()

    await HistoryService.log_action(db, current_user.id, "DELETE_REPORT", f"Deleted report ID {id}")

    return {"success": True, "message": f"Report ID {id} deleted successfully."}
