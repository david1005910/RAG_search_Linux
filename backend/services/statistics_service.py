from typing import Dict, Any, List, Optional
from collections import Counter
from services.data_service import get_all


def calculate_statistics(recent: Optional[int] = None) -> Dict[str, Any]:
    """Calculate all statistics for lotto results."""
    all_results = get_all()

    if not all_results:
        return {
            "number_frequency": {},
            "odd_even_distribution": {},
            "sum_distribution": {"ranges": [], "counts": []},
            "consecutive_stats": {"has_consecutive": 0, "no_consecutive": 0},
            "section_distribution": {
                "low_1_15": {"avg": 0, "distribution": {}},
                "mid_16_30": {"avg": 0, "distribution": {}},
                "high_31_45": {"avg": 0, "distribution": {}},
            },
            "last_appearance": {},
            "total_draws": 0
        }

    # Calculate last appearance using all results (not filtered)
    last_appearance = calculate_last_appearance(all_results)

    # Apply recent filter for other statistics
    results = all_results
    if recent and recent > 0:
        results = all_results[-recent:]

    total_draws = len(results)

    # Calculate all statistics
    number_freq = calculate_number_frequency(results)
    odd_even = calculate_odd_even_distribution(results)
    sum_dist = calculate_sum_distribution(results)
    consecutive = calculate_consecutive_stats(results)
    section = calculate_section_distribution(results)

    return {
        "number_frequency": number_freq,
        "odd_even_distribution": odd_even,
        "sum_distribution": sum_dist,
        "consecutive_stats": consecutive,
        "section_distribution": section,
        "last_appearance": last_appearance,
        "total_draws": total_draws
    }


def calculate_last_appearance(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculate draws since last appearance for each number 1-45."""
    if not results:
        return {}

    # Sort by draw_no descending (most recent first)
    sorted_results = sorted(results, key=lambda x: x["draw_no"], reverse=True)
    latest_draw = sorted_results[0]["draw_no"]

    last_seen = {}  # number -> draw_no when last seen

    for result in sorted_results:
        for num in result["numbers"]:
            if num not in last_seen:
                last_seen[num] = result["draw_no"]

    # Calculate draws since last appearance
    appearance_info = {}
    for num in range(1, 46):
        if num in last_seen:
            draws_ago = latest_draw - last_seen[num]
            appearance_info[str(num)] = {
                "last_draw": last_seen[num],
                "draws_ago": draws_ago
            }
        else:
            # Never appeared (shouldn't happen with real data)
            appearance_info[str(num)] = {
                "last_draw": 0,
                "draws_ago": latest_draw
            }

    return appearance_info


def calculate_number_frequency(results: List[Dict[str, Any]]) -> Dict[str, int]:
    """Calculate frequency of each number 1-45."""
    counter = Counter()

    for result in results:
        for num in result["numbers"]:
            counter[num] += 1

    # Return as string keys for JSON compatibility
    return {str(i): counter.get(i, 0) for i in range(1, 46)}


def calculate_odd_even_distribution(results: List[Dict[str, Any]]) -> Dict[str, int]:
    """Calculate distribution of odd number counts per draw."""
    distribution = Counter()

    for result in results:
        odd_count = sum(1 for num in result["numbers"] if num % 2 == 1)
        distribution[odd_count] += 1

    return {f"{i}_odd": distribution.get(i, 0) for i in range(7)}


def calculate_sum_distribution(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculate distribution of sum ranges."""
    ranges = [
        (21, 60, "21-60"),
        (61, 80, "61-80"),
        (81, 100, "81-100"),
        (101, 120, "101-120"),
        (121, 140, "121-140"),
        (141, 160, "141-160"),
        (161, 180, "161-180"),
        (181, 200, "181-200"),
        (201, 255, "201-255"),
    ]

    counts = {r[2]: 0 for r in ranges}

    for result in results:
        total = sum(result["numbers"])
        for low, high, label in ranges:
            if low <= total <= high:
                counts[label] += 1
                break

    return {
        "ranges": [r[2] for r in ranges],
        "counts": [counts[r[2]] for r in ranges]
    }


def calculate_consecutive_stats(results: List[Dict[str, Any]]) -> Dict[str, int]:
    """Calculate statistics about consecutive numbers."""
    has_consecutive = 0
    no_consecutive = 0

    for result in results:
        numbers = sorted(result["numbers"])
        has_consec = False

        for i in range(len(numbers) - 1):
            if numbers[i + 1] - numbers[i] == 1:
                has_consec = True
                break

        if has_consec:
            has_consecutive += 1
        else:
            no_consecutive += 1

    return {
        "has_consecutive": has_consecutive,
        "no_consecutive": no_consecutive
    }


def calculate_section_distribution(results: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Calculate distribution across low/mid/high sections."""
    low_counts = []  # 1-15
    mid_counts = []  # 16-30
    high_counts = []  # 31-45

    low_dist = Counter()
    mid_dist = Counter()
    high_dist = Counter()

    for result in results:
        low = sum(1 for n in result["numbers"] if 1 <= n <= 15)
        mid = sum(1 for n in result["numbers"] if 16 <= n <= 30)
        high = sum(1 for n in result["numbers"] if 31 <= n <= 45)

        low_counts.append(low)
        mid_counts.append(mid)
        high_counts.append(high)

        low_dist[low] += 1
        mid_dist[mid] += 1
        high_dist[high] += 1

    return {
        "low_1_15": {
            "avg": round(sum(low_counts) / len(low_counts), 2) if low_counts else 0,
            "distribution": {str(k): v for k, v in sorted(low_dist.items())}
        },
        "mid_16_30": {
            "avg": round(sum(mid_counts) / len(mid_counts), 2) if mid_counts else 0,
            "distribution": {str(k): v for k, v in sorted(mid_dist.items())}
        },
        "high_31_45": {
            "avg": round(sum(high_counts) / len(high_counts), 2) if high_counts else 0,
            "distribution": {str(k): v for k, v in sorted(high_dist.items())}
        }
    }
