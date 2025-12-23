from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from routers import results, statistics, predict, recommend, admin
from models.database import init_db
from config import CORS_ORIGINS, API_HOST, API_PORT, DEBUG


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup/shutdown events."""
    # Startup
    init_db()
    yield
    # Shutdown (if needed)


app = FastAPI(
    title="로또 ML 예측 API",
    description="머신러닝 기반 로또 번호 예측 서비스",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(results.router, prefix="/api/v1", tags=["results"])
app.include_router(statistics.router, prefix="/api/v1", tags=["statistics"])
app.include_router(predict.router, prefix="/api/v1", tags=["predict"])
app.include_router(recommend.router, prefix="/api/v1", tags=["recommend"])
app.include_router(admin.router, prefix="/api/v1", tags=["admin"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "로또 ML 예측 API",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=API_HOST,
        port=API_PORT,
        reload=DEBUG
    )
