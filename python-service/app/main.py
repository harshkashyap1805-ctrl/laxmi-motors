import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from app.routes import images, products  # noqa: E402

app = FastAPI(
    title="Laxmi Motors Catalogue Enrichment Service",
    description="Python FastAPI microservice for Balmerol product enrichment, classification, specification formatting, validation, and image metadata processing.",
    version="1.0.0",
)

allowed_origins = [
    os.getenv("SERVER_ORIGIN", "http://localhost:5000"),
    os.getenv("CLIENT_ORIGIN", "http://localhost:5173"),
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Service-Key"],
)

app.include_router(products.router)
app.include_router(images.router)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "laxmi-motors-python-service",
        "version": "1.0.0",
    }
