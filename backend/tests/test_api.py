import pytest
from fastapi.testclient import TestClient
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from main import app

client = TestClient(app)


def test_root():
    """Test root endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "로또 ML 예측 API"


def test_health():
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_get_results_empty():
    """Test getting results when database is empty."""
    response = client.get("/api/v1/results")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "results" in data["data"]
    assert "pagination" in data["data"]


def test_get_statistics_empty():
    """Test getting statistics when database is empty."""
    response = client.get("/api/v1/statistics")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "total_draws" in data["data"]


def test_get_status():
    """Test getting system status."""
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "database" in data["data"]
    assert "ml_models" in data["data"]


def test_get_recommend_empty():
    """Test getting recommendations when database is empty."""
    response = client.get("/api/v1/recommend")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "recommendations" in data["data"]


def test_get_predict_no_model():
    """Test getting predictions when no model is trained."""
    response = client.get("/api/v1/predict")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert "predictions" in data["data"]
    assert "disclaimer" in data["data"]


def test_get_result_not_found():
    """Test getting non-existent result."""
    response = client.get("/api/v1/results/99999")
    assert response.status_code == 404
