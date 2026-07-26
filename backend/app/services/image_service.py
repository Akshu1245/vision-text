import os
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.core.config import settings


class ImageService:
    @staticmethod
    async def save_uploaded_image(file: UploadFile) -> tuple[str, int, str]:
        filename = file.filename or "upload"
        extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
        if extension not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Only PNG, JPG, and JPEG files are allowed.")
        data = bytearray()
        while chunk := await file.read(1024 * 1024):
            data.extend(chunk)
            if len(data) > settings.MAX_UPLOAD_SIZE_BYTES:
                raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail=f"Image exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.")
        if not data:
            raise HTTPException(status_code=400, detail="Uploaded image is empty.")
        try:
            from io import BytesIO
            image = Image.open(BytesIO(data))
            image.verify()
        except (UnidentifiedImageError, OSError, ValueError):
            raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Uploaded file is not a valid image.")
        output_name = f"{uuid.uuid4().hex}.{extension}"
        target = Path(settings.abs_upload_dir, output_name)
        target.write_bytes(data)
        return f"{settings.UPLOAD_DIR}/{output_name}", len(data), file.content_type or "image/jpeg"
