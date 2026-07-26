from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class DetectionRequest(BaseModel):
    image_path: str = Field(..., description="Path to the uploaded image inside uploads/")
    dataset_name: Optional[str] = "MVTec AD Industrial Inspection"
    category: Optional[str] = "bottle"
    threshold: Optional[float] = Field(default=0.75, ge=0.0, le=1.0)


class UploadResponse(BaseModel):
    image_path: str
    filename: str
    size_bytes: int
    content_type: str
    message: str


class DetectionResponse(BaseModel):
    id: int
    user_id: int
    original_image_path: str
    heatmap_path: Optional[str] = None
    mask_path: Optional[str] = None
    overlay_path: Optional[str] = None
    anomaly_score: float
    confidence: float
    prediction: str
    inference_time: float
    dataset_name: Optional[str] = None
    category: Optional[str] = None
    threshold: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class DetectionListResponse(BaseModel):
    total: int
    items: List[DetectionResponse]
