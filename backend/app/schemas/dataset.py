from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class DatasetCreate(BaseModel):
    name: str = Field(..., max_length=255)
    category: str = Field(..., max_length=255)
    description: Optional[str] = None
    sample_count: Optional[int] = 0


class DatasetResponse(BaseModel):
    id: int
    name: str
    category: str
    description: Optional[str] = None
    sample_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryListResponse(BaseModel):
    categories: List[str]
