import requests
from typing import Optional, Dict, Any, List
from models.database import (
    save_result,
    get_latest_draw_no,
    get_all_results,
    get_results_paginated,
    get_result_by_draw_no,
    get_total_draws
)
from config import DHLOTTERY_API_URL, CURRENT_DRAW_NO
import time

# Store last sync time
_last_sync_time: Optional[str] = None


def fetch_lotto_result(draw_no: int) -> Optional[Dict[str, Any]]:
    """Fetch a single lotto result from 동행복권 API."""
    try:
        response = requests.get(
            DHLOTTERY_API_URL,
            params={"method": "getLottoNumber", "drwNo": draw_no},
            timeout=10
        )
        data = response.json()

        if data.get("returnValue") == "success":
            return {
                "draw_no": data["drwNo"],
                "draw_date": data["drwNoDate"],
                "numbers": sorted([
                    data["drwtNo1"], data["drwtNo2"], data["drwtNo3"],
                    data["drwtNo4"], data["drwtNo5"], data["drwtNo6"]
                ]),
                "bonus": data["bnusNo"],
                "prize_1st": data.get("firstWinamnt")
            }
        return None
    except Exception as e:
        print(f"Error fetching draw {draw_no}: {e}")
        return None


def get_current_draw_no() -> int:
    """Get the current draw number by probing the API."""
    # Start from known draw number and check if newer exists
    draw_no = CURRENT_DRAW_NO

    # Try to find the latest draw
    while True:
        result = fetch_lotto_result(draw_no + 1)
        if result:
            draw_no += 1
        else:
            break

    return draw_no


def sync_incremental() -> Dict[str, Any]:
    """Sync only new draws since last sync."""
    global _last_sync_time

    latest_in_db = get_latest_draw_no()
    current_draw = get_current_draw_no()
    synced_count = 0

    for draw_no in range(latest_in_db + 1, current_draw + 1):
        result = fetch_lotto_result(draw_no)
        if result:
            if save_result(result):
                synced_count += 1
        time.sleep(0.1)  # Rate limiting

    from datetime import datetime
    _last_sync_time = datetime.now().isoformat()

    return {
        "synced_count": synced_count,
        "latest_draw": get_latest_draw_no()
    }


def sync_full() -> Dict[str, Any]:
    """Sync all draws from 1 to current."""
    global _last_sync_time

    current_draw = get_current_draw_no()
    synced_count = 0

    for draw_no in range(1, current_draw + 1):
        # Check if already exists
        existing = get_result_by_draw_no(draw_no)
        if existing:
            continue

        result = fetch_lotto_result(draw_no)
        if result:
            if save_result(result):
                synced_count += 1

        # Rate limiting and progress
        if draw_no % 10 == 0:
            time.sleep(0.5)
        else:
            time.sleep(0.1)

    from datetime import datetime
    _last_sync_time = datetime.now().isoformat()

    return {
        "synced_count": synced_count,
        "latest_draw": get_latest_draw_no()
    }


def get_last_sync_time() -> Optional[str]:
    """Get the last sync time."""
    return _last_sync_time


def get_results(
    page: int = 1,
    limit: int = 20,
    sort: str = "desc",
    from_draw: Optional[int] = None,
    to_draw: Optional[int] = None
) -> Dict[str, Any]:
    """Get paginated lotto results."""
    return get_results_paginated(page, limit, sort, from_draw, to_draw)


def get_single_result(draw_no: int) -> Optional[Dict[str, Any]]:
    """Get a single result by draw number."""
    return get_result_by_draw_no(draw_no)


def get_all() -> List[Dict[str, Any]]:
    """Get all results."""
    return get_all_results()


def get_status() -> Dict[str, Any]:
    """Get database status."""
    total = get_total_draws()
    latest = get_latest_draw_no()
    latest_result = get_result_by_draw_no(latest) if latest else None

    return {
        "total_draws": total,
        "latest_draw": latest,
        "latest_date": latest_result["draw_date"] if latest_result else None
    }
