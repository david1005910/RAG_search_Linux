from fastapi import APIRouter, HTTPException
from services.data_service import sync_incremental, sync_full, get_status, get_last_sync_time
from services.ml_service import train_models, get_model_status

router = APIRouter()


@router.post("/sync")
async def sync_data():
    """Sync new lotto results (incremental)."""
    try:
        result = sync_incremental()
        return {
            "status": "success",
            "data": result,
            "message": f"{result['synced_count']}개 회차 동기화 완료"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"동기화 실패: {str(e)}"
        )


@router.post("/sync/full")
async def sync_data_full():
    """Sync all lotto results (full sync from draw 1)."""
    try:
        result = sync_full()
        return {
            "status": "success",
            "data": result,
            "message": f"전체 {result['synced_count']}개 회차 동기화 완료"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"전체 동기화 실패: {str(e)}"
        )


@router.post("/train")
async def train_ml_models():
    """Train ML models with current data."""
    try:
        result = train_models()
        return {
            "status": "success",
            "data": result,
            "message": "모델 학습 완료"
        }
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"모델 학습 실패: {str(e)}"
        )


@router.get("/status")
async def get_system_status():
    """Get system status including database and ML models."""
    db_status = get_status()
    ml_status = get_model_status()
    last_sync = get_last_sync_time()

    return {
        "status": "success",
        "data": {
            "database": db_status,
            "ml_models": ml_status,
            "last_sync": last_sync
        }
    }
