from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from services.data_service import get_results, get_single_result

router = APIRouter()


@router.get("/results")
async def get_results_list(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    sort: str = Query("desc", regex="^(asc|desc)$", description="Sort order"),
    from_draw: Optional[int] = Query(None, ge=1, description="Start draw number"),
    to_draw: Optional[int] = Query(None, ge=1, description="End draw number")
):
    """Get paginated list of lotto results."""
    data = get_results(
        page=page,
        limit=limit,
        sort=sort,
        from_draw=from_draw,
        to_draw=to_draw
    )

    return {
        "status": "success",
        "data": data
    }


@router.get("/results/{draw_no}")
async def get_result_by_draw(draw_no: int):
    """Get a single lotto result by draw number."""
    result = get_single_result(draw_no)

    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"회차 {draw_no}를 찾을 수 없습니다."
        )

    return {
        "status": "success",
        "data": result
    }
