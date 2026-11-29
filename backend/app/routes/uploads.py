from io import StringIO

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from backend.app.config import settings
from backend.app.services.csv_importer import validate_booking_csv

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("/bookings/validate")
async def validate_bookings_upload(file: UploadFile = File(...)) -> dict[str, object]:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Upload a .csv file")
    content = await file.read(settings.upload_max_bytes + 1)
    if len(content) > settings.upload_max_bytes:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="CSV exceeds upload limit")
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="CSV must use UTF-8 encoding") from exc

    result = validate_booking_csv(StringIO(text))
    return {
        "valid": result.valid,
        "columns": result.columns,
        "row_count": result.row_count,
        "errors": result.errors,
    }
