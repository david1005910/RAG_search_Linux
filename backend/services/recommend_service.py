from typing import Dict, Any, List
from collections import Counter
import random
from services.data_service import get_all


def get_recommendations() -> Dict[str, Any]:
    """Generate all recommendation strategies."""
    results = get_all()

    if not results:
        return {
            "high_frequency": {
                "numbers": [],
                "description": "데이터가 없습니다."
            },
            "low_frequency": {
                "numbers": [],
                "description": "데이터가 없습니다."
            },
            "balanced_odd_even": {
                "numbers": [],
                "description": "데이터가 없습니다."
            },
            "section_spread": {
                "numbers": [],
                "description": "데이터가 없습니다."
            },
            "optimal_sum": {
                "numbers": [],
                "description": "데이터가 없습니다."
            }
        }

    return {
        "high_frequency": recommend_high_frequency(results),
        "low_frequency": recommend_low_frequency(results),
        "balanced_odd_even": recommend_balanced_odd_even(),
        "section_spread": recommend_section_spread(),
        "optimal_sum": recommend_optimal_sum()
    }


def recommend_high_frequency(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Recommend numbers with high historical frequency."""
    counter = Counter()

    for result in results:
        for num in result["numbers"]:
            counter[num] += 1

    # Get top 10 most frequent numbers and pick 6
    top_numbers = [num for num, _ in counter.most_common(10)]
    selected = sorted(random.sample(top_numbers, 6))

    return {
        "numbers": selected,
        "description": "역대 출현 빈도가 높은 번호 조합"
    }


def recommend_low_frequency(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Recommend numbers that haven't appeared recently."""
    # Track last appearance of each number
    last_seen = {i: 0 for i in range(1, 46)}

    for idx, result in enumerate(results):
        for num in result["numbers"]:
            last_seen[num] = idx

    # Sort by last seen (ascending = haven't appeared recently)
    sorted_nums = sorted(last_seen.items(), key=lambda x: x[1])

    # Pick 6 from the 10 least recently seen
    candidates = [num for num, _ in sorted_nums[:10]]
    selected = sorted(random.sample(candidates, 6))

    return {
        "numbers": selected,
        "description": "최근 오래 출현하지 않은 번호 조합"
    }


def recommend_balanced_odd_even() -> Dict[str, Any]:
    """Recommend balanced odd/even combination (3 odd, 3 even)."""
    odd_numbers = [i for i in range(1, 46) if i % 2 == 1]
    even_numbers = [i for i in range(1, 46) if i % 2 == 0]

    selected_odd = random.sample(odd_numbers, 3)
    selected_even = random.sample(even_numbers, 3)

    selected = sorted(selected_odd + selected_even)

    return {
        "numbers": selected,
        "description": "홀수 3개, 짝수 3개 균형 조합"
    }


def recommend_section_spread() -> Dict[str, Any]:
    """Recommend numbers spread across low/mid/high sections."""
    low = list(range(1, 16))    # 1-15
    mid = list(range(16, 31))   # 16-30
    high = list(range(31, 46))  # 31-45

    selected_low = random.sample(low, 2)
    selected_mid = random.sample(mid, 2)
    selected_high = random.sample(high, 2)

    selected = sorted(selected_low + selected_mid + selected_high)

    return {
        "numbers": selected,
        "description": "저/중/고 구간 균등 분포 조합"
    }


def recommend_optimal_sum() -> Dict[str, Any]:
    """Recommend numbers with sum in optimal range (130-150)."""
    max_attempts = 1000
    target_min = 130
    target_max = 150

    for _ in range(max_attempts):
        numbers = sorted(random.sample(range(1, 46), 6))
        total = sum(numbers)

        if target_min <= total <= target_max:
            return {
                "numbers": numbers,
                "description": f"합계 {target_min}-{target_max} 범위 최적 조합 (합계: {total})"
            }

    # Fallback: just return any combination
    numbers = sorted(random.sample(range(1, 46), 6))
    return {
        "numbers": numbers,
        "description": f"합계 기반 조합 (합계: {sum(numbers)})"
    }
