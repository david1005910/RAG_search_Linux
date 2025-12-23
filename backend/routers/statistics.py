from fastapi import APIRouter, Query
from typing import Optional
from services.statistics_service import calculate_statistics

router = APIRouter()


@router.get("/statistics")
async def get_statistics(
    recent: Optional[int] = Query(None, ge=1, description="Limit to recent N draws")
):
    """Get all statistics for lotto results."""
    data = calculate_statistics(recent=recent)

    return {
        "status": "success",
        "data": data
    }
