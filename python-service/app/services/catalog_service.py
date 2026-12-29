import math
import os
import re
from pathlib import Path
from typing import Dict, List, Tuple

from app.schemas.product import (
    ClassifyResponse,
    EnrichRequest,
    EnrichResponse,
    ImageMetadataRequest,
    ImageMetadataResponse,
    SpecItem,
    ValidateProductRequest,
    ValidateProductResponse,
)

# Curated official Balmerol reference knowledge from balmerlawrie.com / balmerol.com
OFFICIAL_REFERENCE: Dict[str, dict] = {
    "race 4t": {
        "category": "Engine Oils",
        "viscosityGrade": "20W-40",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Superior performance 4-stroke engine oil formulated with Balmer Lawrie WOWTech technology for dependable engine, clutch, and gear protection.",
        "specs": [
            SpecItem(label="API Service Category", value="API SM / JASO MA2 class"),
            SpecItem(label="Technology", value="WOWTech"),
            SpecItem(label="Manufacturer", value="Balmer Lawrie & Co. Ltd."),
        ],
        "applications": ["4-stroke motorcycles", "Scooters", "Two- and three-wheeler petrol engines"],
    },
    "ultima plus": {
        "category": "Engine Oils",
        "viscosityGrade": "15W-40",
        "sourceUrl": "https://www.balmerol.com/",
        "description": "Premium heavy-duty diesel engine oil for modern high-output, low-emission engines meeting API CI-4 Plus and ACEA E-7 norms.",
        "specs": [
            SpecItem(label="API Service Category", value="API CI-4 Plus / CI-4 / SL"),
            SpecItem(label="ACEA Rating", value="ACEA E-7"),
            SpecItem(label="OEM Standards", value="MB 228.3, Volvo VDS-3, MAN 3275, Cummins CES 20076/77/78"),
        ],
        "applications": ["Commercial trucks and buses", "EGR-equipped diesel engines", "Off-highway heavy machinery"],
    },
    "cng universal": {
        "category": "Engine Oils",
        "viscosityGrade": "20W-50",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Gas engine oil developed with Balmer Lawrie DEKATROL technology for CNG and LPG automotive engines.",
        "specs": [
            SpecItem(label="API Service Category", value="API SF / CF"),
            SpecItem(label="Technology", value="DEKATROL"),
            SpecItem(label="Fuel Compatibility", value="CNG / LPG"),
        ],
        "applications": ["CNG/LPG cars and taxis", "4-stroke three-wheelers", "LCVs and CNG buses"],
    },
    "cprb": {
        "category": "Engine Oils",
        "viscosityGrade": "15W-40",
        "sourceUrl": "https://www.balmerol.com/",
        "description": "Multigrade heavy-duty diesel engine oil meeting API CF-4 and BIS 13656 Type EDL5 for on- and off-highway applications.",
        "specs": [
            SpecItem(label="API Service Category", value="API CF-4"),
            SpecItem(label="BIS Standard", value="BIS: 13656 - 2002 Type EDL5"),
        ],
        "applications": ["Heavy-duty diesel trucks", "Tractors", "Off-highway diesel equipment"],
    },
    "prd plus": {
        "category": "Engine Oils",
        "viscosityGrade": "20W-40",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Multigrade long-drain crankcase oil for turbocharged and naturally aspirated diesel engines and heavy-duty petrol engines.",
        "specs": [
            SpecItem(label="API Service Category", value="API CF-4 / CD"),
            SpecItem(label="BIS Standard", value="BIS: IS 13656 - 2002 Type EDL5"),
        ],
        "applications": ["Turbocharged diesel engines", "Naturally aspirated diesel engines", "Heavy-duty petrol engines"],
    },
    "hp 80w-90": {
        "category": "Gear Oils",
        "viscosityGrade": "80W-90",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Multi-grade heavy-duty automotive hypoid gear oil with extreme-pressure (EP) additives meeting API GL-4.",
        "specs": [
            SpecItem(label="API Service Category", value="API GL-4"),
            SpecItem(label="Viscosity Grade", value="SAE 80W-90"),
        ],
        "applications": ["Synchromesh manual transmissions", "Commercial vehicle axles", "Final drives"],
    },
    "hp 90": {
        "category": "Gear Oils",
        "viscosityGrade": "SAE 90",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Superior performance automotive gear oil formulated for manual transmissions, axles, and final drives.",
        "specs": [
            SpecItem(label="API Service Category", value="API GL-4"),
            SpecItem(label="Standards", value="MIL-L-2105, IS: 1118-1992"),
        ],
        "applications": ["Cars, buses, and trucks manual transmissions", "Axles and differentials"],
    },
    "autoplex red": {
        "category": "Greases",
        "viscosityGrade": "Lithium Complex",
        "sourceUrl": "https://www.balmerol.com/",
        "description": "Lithium complex automotive grease engineered for high thermal stability, water wash-out resistance, and wheel bearings.",
        "specs": [
            SpecItem(label="Soap Base", value="Lithium Complex"),
            SpecItem(label="Colour", value="Red"),
        ],
        "applications": ["Wheel bearings", "Chassis points", "Universal joints and suspension systems"],
    },
    "autoplex super": {
        "category": "Greases",
        "viscosityGrade": "Lithium Complex",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Ultra-long-life lithium complex wheel bearing grease formulated for severe Indian commercial transport conditions.",
        "specs": [
            SpecItem(label="Soap Base", value="Shear-stable Lithium Complex"),
        ],
        "applications": ["Commercial bus & truck wheel bearings", "LCVs, MCVs, and tractors"],
    },
    "mp3": {
        "category": "Greases",
        "viscosityGrade": "NLGI 3",
        "sourceUrl": "https://www.balmerlawrie.com/",
        "description": "Smooth lithium-base multipurpose automotive and industrial grease for bearings, chassis, and machinery.",
        "specs": [
            SpecItem(label="Grade", value="MP3 (N)"),
            SpecItem(label="Thickener", value="Lithium Base"),
        ],
        "applications": ["Automotive wheel bearings", "Water pump bearings", "General industrial bearings"],
    },
}

CATEGORY_KEYWORDS: List[Tuple[str, List[str]]] = [
    ("Greases", ["grease", "autoplex", "mp3", "ap3", "lithium", "nlgi", "complex"]),
    ("Gear Oils", ["gear", "hp 90", "hp90", "80w-90", "85w-140", "gl-4", "gl-5", "hypoid", "hp plus"]),
    ("Hydraulic Oils", ["hydraulic", "aw 46", "aw 68", "aw 32", "hydro", "hv"]),
    ("Transmission Oils", ["transmission", "atf", "utoo", "dexron", "torque"]),
    ("Coolants", ["coolant", "antifreeze", "radiator", "glycol"]),
    ("Industrial Lubricants", ["industrial", "compressor", "turbine", "cutting", "spindle", "slideway"]),
    ("Engine Oils", ["engine oil", "4t", "race", "ultima", "cprb", "prd", "cng", "15w-40", "20w-40", "20w-50", "5w-30", "10w-30", "diesel", "petrol", "ci-4", "cf-4", "api"]),
]

VISCOSITY_REGEX = re.compile(r"\b(\d{1,2}W-\d{2}|SAE\s?\d{2,3}|ISO\s?VG\s?\d{2,3}|NLGI\s?\d)\b", re.IGNORECASE)
ALLOWED_CATEGORIES = {
    "Engine Oils",
    "Gear Oils",
    "Hydraulic Oils",
    "Transmission Oils",
    "Automotive Lubricants",
    "Industrial Lubricants",
    "Greases",
    "Coolants",
    "Other Verified Products",
}


def extract_viscosity(text: str) -> str:
    match = VISCOSITY_REGEX.search(text or "")
    return match.group(1).upper() if match else ""


def classify_product(name: str, description: str = "") -> ClassifyResponse:
    blob = f"{name} {description}".lower()
    best_cat = "Automotive Lubricants"
    best_hits: List[str] = []

    for cat, keywords in CATEGORY_KEYWORDS:
        hits = [kw for kw in keywords if kw in blob]
        if len(hits) > len(best_hits):
            best_hits = hits
            best_cat = cat

    confidence = min(0.98, 0.45 + 0.18 * len(best_hits)) if best_hits else 0.35
    return ClassifyResponse(
        category=best_cat,
        confidence=round(confidence, 2),
        matchedKeywords=best_hits,
    )


def enrich_product(req: EnrichRequest) -> EnrichResponse:
    clean_name = re.sub(r"\s+", " ", req.name.strip())
    clean_lower = clean_name.lower()
    classification = classify_product(clean_name, req.description or "")
    viscosity = req.viscosityGrade or extract_viscosity(f"{clean_name} {req.description}") or None

    matched_key = next((k for k in OFFICIAL_REFERENCE if k in clean_lower), None)
    notes: List[str] = []

    if matched_key:
        ref = OFFICIAL_REFERENCE[matched_key]
        notes.append(f"Matched verified Balmerol reference entry for '{matched_key}'.")
        return EnrichResponse(
            normalizedName=clean_name,
            suggestedCategory=req.category or ref["category"],
            viscosityGrade=viscosity or ref["viscosityGrade"],
            formattedSpecs=ref["specs"],
            applications=ref["applications"],
            suggestedDescription=req.description or ref["description"],
            verificationStatus="verified",
            sourceUrl=req.sourceUrl or ref["sourceUrl"],
            notes=notes,
        )

    notes.append("No exact curated reference match found; review specifications against official Balmerol datasheet.")
    specs = []
    if viscosity:
        specs.append(SpecItem(label="Viscosity / Grade", value=viscosity))
    specs.append(SpecItem(label="Manufacturer", value="Balmer Lawrie & Co. Ltd."))

    return EnrichResponse(
        normalizedName=clean_name,
        suggestedCategory=req.category if req.category in ALLOWED_CATEGORIES else classification.category,
        viscosityGrade=viscosity,
        formattedSpecs=specs,
        applications=[],
        suggestedDescription=req.description or "",
        verificationStatus="pending_review",
        sourceUrl=req.sourceUrl or "https://www.balmerlawrie.com/",
        notes=notes,
    )


def validate_product_import(req: ValidateProductRequest) -> ValidateProductResponse:
    errors: List[str] = []
    warnings: List[str] = []

    clean_name = re.sub(r"\s+", " ", req.name.strip())
    if len(clean_name) < 2:
        errors.append("Product name must be at least 2 characters.")

    if req.category not in ALLOWED_CATEGORIES:
        errors.append(f"Category '{req.category}' is not in the permitted catalogue categories.")

    if req.sellingPrice is not None and req.mrp is not None and req.sellingPrice > req.mrp:
        warnings.append("Selling price is higher than MRP. Please verify owner-supplied pricing.")

    if req.sellingPrice is None and not any(v.sellingPrice is not None for v in req.variants):
        warnings.append("No price supplied — product will display 'Contact for Price'.")

    if not req.sourceUrl:
        warnings.append("No official source URL provided; verification status should remain pending_review.")

    normalized_variants = []
    for v in req.variants:
        if v.sellingPrice is not None and v.mrp is not None and v.sellingPrice > v.mrp:
            warnings.append(f"Variant '{v.packaging}': selling price exceeds MRP.")
        normalized_variants.append(
            {
                "packaging": re.sub(r"\s+", " ", v.packaging.strip()),
                "sellingPrice": v.sellingPrice,
                "mrp": v.mrp,
                "stockStatus": v.stockStatus,
                "stockQuantity": v.stockQuantity,
            }
        )

    return ValidateProductResponse(
        valid=len(errors) == 0,
        warnings=warnings,
        errors=errors,
        normalizedPayload={
            "name": clean_name,
            "category": req.category,
            "description": (req.description or "").strip(),
            "sellingPrice": req.sellingPrice,
            "mrp": req.mrp,
            "variants": normalized_variants,
            "sourceUrl": (req.sourceUrl or "").strip(),
        },
    )


def inspect_image_metadata(req: ImageMetadataRequest) -> ImageMetadataResponse:
    uploads_root = Path(os.getenv("UPLOADS_DIR", str(Path(__file__).resolve().parents[3] / "uploads")))
    target = (uploads_root / req.relative_path).resolve()

    width = None
    height = None
    fmt = None
    aspect_ratio = None
    recommendations: List[str] = []

    if str(target).startswith(str(uploads_root.resolve())) and target.exists():
        try:
            from PIL import Image

            with Image.open(target) as img:
                width, height = img.size
                fmt = img.format
                if width and height:
                    g = math.gcd(width, height)
                    aspect_ratio = f"{width // g}:{height // g}"
                    if width < 600:
                        recommendations.append("Image width is under 600px; consider a higher-resolution photo for zoom view.")
        except Exception:
            recommendations.append("Could not parse image dimensions with Pillow.")
    else:
        recommendations.append("File not yet accessible on local disk for dimension inspection.")

    if req.size_bytes and req.size_bytes > 2 * 1024 * 1024:
        recommendations.append("Image exceeds 2 MB; consider WebP compression for faster mobile loading.")

    return ImageMetadataResponse(
        filename=req.filename,
        width=width,
        height=height,
        aspectRatio=aspect_ratio,
        format=fmt or req.mime_type,
        sizeBytes=req.size_bytes,
        isWebReady=(req.size_bytes or 0) <= 2 * 1024 * 1024,
        recommendations=recommendations,
    )
