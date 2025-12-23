from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


# Base response model
class BaseResponse(BaseModel):
    status: str = "success"
    message: Optional[str] = None


# Lotto Result models
class LottoResult(BaseModel):
    draw_no: int
    draw_date: str
    numbers: List[int] = Field(..., min_length=6, max_length=6)
    bonus: int = Field(..., ge=1, le=45)
    prize_1st: Optional[int] = None


class PaginationInfo(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class ResultsListData(BaseModel):
    results: List[LottoResult]
    pagination: PaginationInfo


class ResultsListResponse(BaseResponse):
    data: ResultsListData


class SingleResultResponse(BaseResponse):
    data: LottoResult


# Statistics models
class NumberFrequency(BaseModel):
    """Frequency count for each number 1-45."""
    frequency: Dict[str, int]


class OddEvenDistribution(BaseModel):
    """Distribution of odd number counts per draw."""
    distribution: Dict[str, int]  # "0_odd" to "6_odd"


class SumDistribution(BaseModel):
    """Distribution of sum ranges."""
    ranges: List[str]
    counts: List[int]


class ConsecutiveStats(BaseModel):
    """Statistics about consecutive numbers."""
    has_consecutive: int
    no_consecutive: int


class SectionDistribution(BaseModel):
    """Distribution across low/mid/high sections."""
    low_1_15: Dict[str, Any]
    mid_16_30: Dict[str, Any]
    high_31_45: Dict[str, Any]


class StatisticsData(BaseModel):
    number_frequency: Dict[str, int]
    odd_even_distribution: Dict[str, int]
    sum_distribution: Dict[str, Any]
    consecutive_stats: Dict[str, int]
    section_distribution: Dict[str, Any]
    total_draws: int


class StatisticsResponse(BaseResponse):
    data: StatisticsData


# Sync models
class SyncData(BaseModel):
    synced_count: int
    latest_draw: int


class SyncResponse(BaseResponse):
    data: SyncData


# ML Training models
class ModelInfo(BaseModel):
    accuracy: float
    trained: bool


class TrainingData(BaseModel):
    models: Dict[str, ModelInfo]
    trained_at: str
    training_samples: int


class TrainingResponse(BaseResponse):
    data: TrainingData


# Prediction models
class PredictionResult(BaseModel):
    numbers: List[int]
    accuracy: float


class PredictionData(BaseModel):
    predictions: Dict[str, PredictionResult]
    disclaimer: str
    last_trained: Optional[str] = None


class PredictionResponse(BaseResponse):
    data: PredictionData


# Recommendation models
class RecommendationItem(BaseModel):
    numbers: List[int]
    description: str


class RecommendationData(BaseModel):
    recommendations: Dict[str, RecommendationItem]


class RecommendationResponse(BaseResponse):
    data: RecommendationData


# Status models
class DatabaseStatus(BaseModel):
    total_draws: int
    latest_draw: int
    latest_date: Optional[str] = None


class MLModelStatus(BaseModel):
    trained: bool
    last_trained: Optional[str] = None
    models_available: List[str]


class StatusData(BaseModel):
    database: DatabaseStatus
    ml_models: MLModelStatus
    last_sync: Optional[str] = None


class StatusResponse(BaseResponse):
    data: StatusData
