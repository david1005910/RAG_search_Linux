import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional, Tuple
from pathlib import Path
import joblib
import random
from datetime import datetime

from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

from services.data_service import get_all
from config import MODEL_DIR

# Model file paths
SCALER_PATH = MODEL_DIR / "scaler.pkl"
RF_MODEL_PATH = MODEL_DIR / "random_forest.pkl"
GB_MODEL_PATH = MODEL_DIR / "gradient_boosting.pkl"
MLP_MODEL_PATH = MODEL_DIR / "neural_network.pkl"
META_PATH = MODEL_DIR / "meta.pkl"

# Store training metadata
_training_meta: Dict[str, Any] = {}


def load_training_meta() -> Dict[str, Any]:
    """Load training metadata from file."""
    global _training_meta
    if META_PATH.exists():
        _training_meta = joblib.load(META_PATH)
    return _training_meta


def save_training_meta(meta: Dict[str, Any]) -> None:
    """Save training metadata to file."""
    global _training_meta
    _training_meta = meta
    joblib.dump(meta, META_PATH)


def extract_features(df: pd.DataFrame, idx: int) -> List[float]:
    """Extract 79 features for a given index."""
    features = []

    # 1. Previous 5 draws' numbers (30 features)
    for i in range(1, 6):
        if idx - i >= 0:
            prev = df.iloc[idx - i]
            for j in range(1, 7):
                features.append(float(prev[f'num{j}']))
        else:
            features.extend([0.0] * 6)

    # 2. Previous draw odd/even ratio (1 feature)
    if idx > 0:
        prev = df.iloc[idx - 1]
        nums = [prev[f'num{j}'] for j in range(1, 7)]
        odd_ratio = sum(1 for n in nums if n % 2 == 1) / 6
    else:
        odd_ratio = 0.5
    features.append(odd_ratio)

    # 3. Previous draw high/low ratio (1 feature)
    if idx > 0:
        high_ratio = sum(1 for n in nums if n > 23) / 6
    else:
        high_ratio = 0.5
    features.append(high_ratio)

    # 4. Mean and std of previous draw (2 features)
    if idx > 0:
        features.append(float(np.mean(nums)))
        features.append(float(np.std(nums)))
    else:
        features.extend([23.0, 10.0])

    # 5. Frequency of each number 1-45 in recent 100 draws (45 features)
    recent_start = max(0, idx - 100)
    recent = df.iloc[recent_start:idx]

    for num in range(1, 46):
        if len(recent) > 0:
            count = sum(
                (recent[f'num{j}'] == num).sum()
                for j in range(1, 7)
            )
            features.append(count / len(recent))
        else:
            features.append(0.0)

    return features  # Total: 30 + 1 + 1 + 2 + 45 = 79


def prepare_training_data() -> Tuple[np.ndarray, np.ndarray]:
    """Prepare feature matrix X and target matrix y."""
    results = get_all()

    if len(results) < 10:
        raise ValueError("Not enough data for training (need at least 10 draws)")

    # Convert to DataFrame
    data = []
    for r in results:
        row = {
            'draw_no': r['draw_no'],
            'num1': r['numbers'][0],
            'num2': r['numbers'][1],
            'num3': r['numbers'][2],
            'num4': r['numbers'][3],
            'num5': r['numbers'][4],
            'num6': r['numbers'][5],
        }
        data.append(row)

    df = pd.DataFrame(data)
    df = df.sort_values('draw_no').reset_index(drop=True)

    X = []
    y = []

    # Start from index 5 (need 5 previous draws for features)
    for idx in range(5, len(df)):
        features = extract_features(df, idx)
        # Target: average of 6 numbers (simplified approach)
        target = np.mean([df.iloc[idx][f'num{j}'] for j in range(1, 7)])
        X.append(features)
        y.append(target)

    return np.array(X), np.array(y)


def train_models() -> Dict[str, Any]:
    """Train all ML models and save them."""
    X, y = prepare_training_data()

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Train Random Forest
    rf_model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train_scaled, y_train)
    rf_accuracy = calculate_accuracy(rf_model, scaler, X_test, y_test)

    # Train Gradient Boosting
    gb_model = GradientBoostingRegressor(
        n_estimators=50,
        max_depth=5,
        random_state=42
    )
    gb_model.fit(X_train_scaled, y_train)
    gb_accuracy = calculate_accuracy(gb_model, scaler, X_test, y_test)

    # Train Neural Network (MLP)
    mlp_model = MLPRegressor(
        hidden_layer_sizes=(128, 64, 32),
        activation='relu',
        max_iter=500,
        random_state=42
    )
    mlp_model.fit(X_train_scaled, y_train)
    mlp_accuracy = calculate_accuracy(mlp_model, scaler, X_test, y_test)

    # Save models
    joblib.dump(scaler, SCALER_PATH)
    joblib.dump(rf_model, RF_MODEL_PATH)
    joblib.dump(gb_model, GB_MODEL_PATH)
    joblib.dump(mlp_model, MLP_MODEL_PATH)

    # Save metadata
    meta = {
        "trained_at": datetime.now().isoformat(),
        "training_samples": len(X_train),
        "models": {
            "random_forest": {"accuracy": rf_accuracy, "trained": True},
            "gradient_boosting": {"accuracy": gb_accuracy, "trained": True},
            "neural_network": {"accuracy": mlp_accuracy, "trained": True}
        }
    }
    save_training_meta(meta)

    return {
        "models": meta["models"],
        "trained_at": meta["trained_at"],
        "training_samples": meta["training_samples"]
    }


def calculate_accuracy(
    model,
    scaler: StandardScaler,
    X_test: np.ndarray,
    y_test: np.ndarray
) -> float:
    """Calculate ±3 range accuracy."""
    X_test_scaled = scaler.transform(X_test)
    predictions = model.predict(X_test_scaled)

    correct = sum(
        1 for pred, actual in zip(predictions, y_test)
        if abs(pred - actual) <= 3
    )

    return round(correct / len(y_test), 2)


def predict_numbers() -> Dict[str, Any]:
    """Generate predictions from all models."""
    meta = load_training_meta()

    if not meta or not all([
        SCALER_PATH.exists(),
        RF_MODEL_PATH.exists(),
        GB_MODEL_PATH.exists(),
        MLP_MODEL_PATH.exists()
    ]):
        return {
            "predictions": {},
            "disclaimer": "모델이 아직 학습되지 않았습니다. 먼저 /train API를 호출해주세요.",
            "last_trained": None
        }

    # Load models
    scaler = joblib.load(SCALER_PATH)
    rf_model = joblib.load(RF_MODEL_PATH)
    gb_model = joblib.load(GB_MODEL_PATH)
    mlp_model = joblib.load(MLP_MODEL_PATH)

    # Get latest features
    features = get_latest_features()
    if features is None:
        return {
            "predictions": {},
            "disclaimer": "데이터가 없습니다. 먼저 데이터를 동기화해주세요.",
            "last_trained": meta.get("trained_at")
        }

    features_scaled = scaler.transform([features])

    # Generate predictions
    predictions = {
        "random_forest": {
            "numbers": generate_numbers_from_model(rf_model, features_scaled),
            "accuracy": meta["models"]["random_forest"]["accuracy"]
        },
        "gradient_boosting": {
            "numbers": generate_numbers_from_model(gb_model, features_scaled),
            "accuracy": meta["models"]["gradient_boosting"]["accuracy"]
        },
        "neural_network": {
            "numbers": generate_numbers_from_model(mlp_model, features_scaled),
            "accuracy": meta["models"]["neural_network"]["accuracy"]
        }
    }

    return {
        "predictions": predictions,
        "disclaimer": "로또는 무작위 추첨이므로 예측이 불가능합니다. 이 결과는 참고용입니다.",
        "last_trained": meta.get("trained_at")
    }


def get_latest_features() -> Optional[List[float]]:
    """Get features based on latest data."""
    results = get_all()

    if len(results) < 5:
        return None

    # Convert to DataFrame
    data = []
    for r in results:
        row = {
            'draw_no': r['draw_no'],
            'num1': r['numbers'][0],
            'num2': r['numbers'][1],
            'num3': r['numbers'][2],
            'num4': r['numbers'][3],
            'num5': r['numbers'][4],
            'num6': r['numbers'][5],
        }
        data.append(row)

    df = pd.DataFrame(data)
    df = df.sort_values('draw_no').reset_index(drop=True)

    # Extract features for prediction (use last row's index + 1)
    return extract_features(df, len(df))


def generate_numbers_from_model(model, features_scaled: np.ndarray) -> List[int]:
    """Generate 6 unique lotto numbers from model prediction."""
    # Model predicts a single value (average), we use it as a seed for generation
    base_pred = model.predict(features_scaled)[0]

    # Use prediction as influence on number selection
    # This is a simplified approach since true number prediction is essentially random
    numbers = set()
    random.seed(int(base_pred * 1000))

    while len(numbers) < 6:
        # Generate numbers with some bias based on prediction
        center = max(1, min(45, int(base_pred)))
        num = random.randint(1, 45)

        # Slight bias toward center
        if random.random() < 0.3:
            num = max(1, min(45, center + random.randint(-10, 10)))

        if 1 <= num <= 45:
            numbers.add(num)

    return sorted(list(numbers))


def get_model_status() -> Dict[str, Any]:
    """Get ML model status."""
    meta = load_training_meta()

    models_exist = all([
        SCALER_PATH.exists(),
        RF_MODEL_PATH.exists(),
        GB_MODEL_PATH.exists(),
        MLP_MODEL_PATH.exists()
    ])

    return {
        "trained": models_exist and bool(meta),
        "last_trained": meta.get("trained_at") if meta else None,
        "models_available": ["random_forest", "gradient_boosting", "neural_network"] if models_exist else []
    }
