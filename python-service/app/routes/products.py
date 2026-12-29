from fastapi import APIRouter, Depends

from app.schemas.product import (
    ClassifyRequest,
    ClassifyResponse,
    EnrichRequest,
    EnrichResponse,
    ValidateProductRequest,
    ValidateProductResponse,
)
from app.services.catalog_service import (
    classify_product,
    enrich_product,
    validate_product_import,
)
from app.utils.auth import verify_service_key

router = APIRouter(prefix="/api/v1/products", tags=["products"], dependencies=[Depends(verify_service_key)])


@router.post("/enrich", response_model=EnrichResponse)
def enrich(req: EnrichRequest):
    return enrich_product(req)


@router.post("/validate", response_model=ValidateProductResponse)
def validate(req: ValidateProductRequest):
    return validate_product_import(req)


@router.post("/classify", response_model=ClassifyResponse)
def classify(req: ClassifyRequest):
    return classify_product(req.name, req.description or "")
