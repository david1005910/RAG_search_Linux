import sqlite3
from pathlib import Path
from typing import Optional, List, Dict, Any
from contextlib import contextmanager

DB_PATH = Path(__file__).parent.parent / "data" / "lotto_data.db"


def get_connection() -> sqlite3.Connection:
    """Get database connection with row factory."""
    DB_PATH.parent.mkdir(exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


@contextmanager
def get_db():
    """Context manager for database connections."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()


def init_db() -> None:
    """Initialize database with required tables."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS lotto_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                draw_no INTEGER UNIQUE NOT NULL,
                draw_date TEXT NOT NULL,
                num1 INTEGER NOT NULL CHECK (num1 BETWEEN 1 AND 45),
                num2 INTEGER NOT NULL CHECK (num2 BETWEEN 1 AND 45),
                num3 INTEGER NOT NULL CHECK (num3 BETWEEN 1 AND 45),
                num4 INTEGER NOT NULL CHECK (num4 BETWEEN 1 AND 45),
                num5 INTEGER NOT NULL CHECK (num5 BETWEEN 1 AND 45),
                num6 INTEGER NOT NULL CHECK (num6 BETWEEN 1 AND 45),
                bonus INTEGER NOT NULL CHECK (bonus BETWEEN 1 AND 45),
                prize_1st INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_draw_no ON lotto_results(draw_no)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_draw_date ON lotto_results(draw_date)')
        conn.commit()


def save_result(result: Dict[str, Any]) -> bool:
    """Save a single lotto result to database."""
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            numbers = result["numbers"]
            cursor.execute('''
                INSERT OR IGNORE INTO lotto_results
                (draw_no, draw_date, num1, num2, num3, num4, num5, num6, bonus, prize_1st)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                result["draw_no"],
                result["draw_date"],
                numbers[0], numbers[1], numbers[2],
                numbers[3], numbers[4], numbers[5],
                result["bonus"],
                result.get("prize_1st")
            ))
            conn.commit()
            return cursor.rowcount > 0
        except Exception as e:
            print(f"Error saving result: {e}")
            return False


def get_all_results() -> List[Dict[str, Any]]:
    """Get all lotto results ordered by draw_no."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT draw_no, draw_date, num1, num2, num3, num4, num5, num6, bonus, prize_1st
            FROM lotto_results
            ORDER BY draw_no ASC
        ''')
        rows = cursor.fetchall()
        return [
            {
                "draw_no": row["draw_no"],
                "draw_date": row["draw_date"],
                "numbers": [row["num1"], row["num2"], row["num3"],
                           row["num4"], row["num5"], row["num6"]],
                "bonus": row["bonus"],
                "prize_1st": row["prize_1st"]
            }
            for row in rows
        ]


def get_results_paginated(
    page: int = 1,
    limit: int = 20,
    sort: str = "desc",
    from_draw: Optional[int] = None,
    to_draw: Optional[int] = None
) -> Dict[str, Any]:
    """Get paginated lotto results."""
    with get_db() as conn:
        cursor = conn.cursor()

        # Build WHERE clause
        where_clauses = []
        params = []
        if from_draw is not None:
            where_clauses.append("draw_no >= ?")
            params.append(from_draw)
        if to_draw is not None:
            where_clauses.append("draw_no <= ?")
            params.append(to_draw)

        where_sql = " AND ".join(where_clauses) if where_clauses else "1=1"

        # Get total count
        cursor.execute(f"SELECT COUNT(*) FROM lotto_results WHERE {where_sql}", params)
        total = cursor.fetchone()[0]

        # Get paginated results
        order = "DESC" if sort == "desc" else "ASC"
        offset = (page - 1) * limit

        cursor.execute(f'''
            SELECT draw_no, draw_date, num1, num2, num3, num4, num5, num6, bonus, prize_1st
            FROM lotto_results
            WHERE {where_sql}
            ORDER BY draw_no {order}
            LIMIT ? OFFSET ?
        ''', params + [limit, offset])

        rows = cursor.fetchall()
        results = [
            {
                "draw_no": row["draw_no"],
                "draw_date": row["draw_date"],
                "numbers": [row["num1"], row["num2"], row["num3"],
                           row["num4"], row["num5"], row["num6"]],
                "bonus": row["bonus"],
                "prize_1st": row["prize_1st"]
            }
            for row in rows
        ]

        return {
            "results": results,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "total_pages": (total + limit - 1) // limit
            }
        }


def get_result_by_draw_no(draw_no: int) -> Optional[Dict[str, Any]]:
    """Get a single lotto result by draw number."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT draw_no, draw_date, num1, num2, num3, num4, num5, num6, bonus, prize_1st
            FROM lotto_results
            WHERE draw_no = ?
        ''', (draw_no,))
        row = cursor.fetchone()

        if row:
            return {
                "draw_no": row["draw_no"],
                "draw_date": row["draw_date"],
                "numbers": [row["num1"], row["num2"], row["num3"],
                           row["num4"], row["num5"], row["num6"]],
                "bonus": row["bonus"],
                "prize_1st": row["prize_1st"]
            }
        return None


def get_latest_draw_no() -> int:
    """Get the latest draw number in database."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT MAX(draw_no) FROM lotto_results")
        result = cursor.fetchone()[0]
        return result or 0


def get_total_draws() -> int:
    """Get total number of draws in database."""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM lotto_results")
        return cursor.fetchone()[0]
