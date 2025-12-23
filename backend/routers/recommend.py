from fastapi import APIRouter
from services.recommend_service import get_recommendations

router = APIRouter()


@router.get("/recommend")
async def get_recommend():
    """Get statistics-based number recommendations."""
    data = get_recommendations()

    return {
        "status": "success",
        "data": {
            "recommendations": data
        }
    }
