from typing import List, Optional
from pydantic import BaseModel, Field


class SpecItem(BaseModel):
    label: str = Field(..., min_length=1, max_length=100)
    value: str = Field(..., min_length=1, max_length=300)


class VariantInput(BaseModel):
    packaging: str = Field(..., min_length=1, max_length=80)
    sellingPrice: Optional[float] = Field(default=None, ge=0)
    mrp: Optional[float] = Field(default=None, ge=0)
    stockStatus: str = "in_stock"
    stockQuantity: Optional[int] = Field(default=None, ge=0)


class EnrichRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    description: Optional[str] = ""
    category: Optional[str] = ""
    viscosityGrade: Optional[str] = ""
    sourceUrl: Optional[str] = ""


class EnrichResponse(BaseModel):
    normalizedName: str
    suggestedCategory: str
    viscosityGrade: Optional[str]
    formattedSpecs: List[SpecItem]
    applications: List[str]
    suggestedDescription: str
    verificationStatus: str
    sourceUrl: str
    notes: List[str]


class ValidateProductRequest(BaseModel):
    name: str
    category: str
    description: Optional[str] = ""
    sellingPrice: Optional[float] = None
    mrp: Optional[float] = None
    variants: List[VariantInput] = Field(default_factory=list)
    sourceUrl: Optional[str] = ""


class ValidateProductResponse(BaseModel):
    valid: bool
    warnings: List[str]
    errors: List[str]
    normalizedPayload: dict


class ClassifyRequest(BaseModel):
    name: str
    description: Optional[str] = ""


class ClassifyResponse(BaseModel):
    category: str
    confidence: float
    matchedKeywords: List[str]


class ImageMetadataRequest(BaseModel):
    filename: str
    relative_path: str
    mime_type: Optional[str] = ""
    size_bytes: Optional[int] = None


class ImageMetadataResponse(BaseModel):
    filename: str
    width: Optional[int]
    height: Optional[int]
    aspectRatio: Optional[str]
    format: Optional[str]
    sizeBytes: Optional[int]
    isWebReady: bool
    recommendations: List[str]
