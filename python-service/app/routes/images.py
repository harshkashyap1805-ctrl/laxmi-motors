from fastapi import APIRouter, Depends

from app.schemas.product import ImageMetadataRequest, ImageMetadataResponse
from app.services.catalog_service import inspect_image_metadata
from app.utils.auth import verify_service_key

router = APIRouter(prefix="/api/v1/images", tags=["images"], dependencies=[Depends(verify_service_key)])


@router.post("/metadata", response_model=ImageMetadataResponse)
def metadata(req: ImageMetadataRequest):
    return inspect_image_metadata(req)
