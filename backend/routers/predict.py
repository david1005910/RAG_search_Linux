from fastapi import APIRouter
from services.ml_service import predict_numbers

router = APIRouter()


@router.get("/predict")
async def get_predictions():
    """Get ML model predictions for next draw."""
    data = predict_numbers()

    return {
        "status": "success",
        "data": data
    }
