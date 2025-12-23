# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Korean Lotto (로또) ML prediction web application. Collects historical winning numbers from 동행복권 API, provides statistical analysis, and ML-based number predictions. **Important:** Lotto is purely random - ML predictions are for educational/entertainment purposes only (expect ~30-35% accuracy with ±3 range metric).

## Tech Stack

**Frontend:** React 19 + TypeScript 5 + Vite 7 + Tailwind CSS 4 + Recharts 3 + Axios
**Backend:** Python 3.11+ + FastAPI 0.104+ + Scikit-learn 1.3+ + Pandas/NumPy
**Database:** SQLite (dev) / PostgreSQL 15+ (prod)

## Commands

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload              # Dev server at :8000
pytest tests/ -v                        # Run tests
```

### Frontend
```bash
cd frontend
npm install
npm run dev                             # Dev server at :5173
npm run build                           # Production build
```

### Docker
```bash
docker-compose up --build -d            # Build and run
docker-compose logs -f                  # View logs
```

## Architecture

```
Client (React/Vite)
    ↓ HTTP/JSON
Server (FastAPI)
    ├── Routers: /results, /statistics, /predict, /recommend, /admin
    ├── Services: data_service, statistics_service, ml_service, recommend_service
    └── ML Models: RandomForest, GradientBoosting, MLP (3 layers: 128→64→32)
    ↓
Database (SQLite/PostgreSQL) + Model Files (.pkl)
    ↓
External: 동행복권 API (https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo={n})
```

## API Design Rules

- All endpoints prefixed with `/api/v1/`
- Standard response format: `{ "status": "success|error", "data": {...}, "message": "optional" }`
- 9 endpoints: GET /results, /results/{draw_no}, /statistics, /predict, /recommend, /status; POST /sync, /sync/full, /train

## ML Model Details

**Feature Engineering (79 features):**
- Previous 5 draws (30 features)
- Odd/even ratio, high/low ratio (2 features)
- Mean/std of numbers (2 features)
- Frequency of each number 1-45 in recent 100 draws (45 features)

**Models:**
- RandomForest: n_estimators=100, max_depth=10
- GradientBoosting: n_estimators=50, max_depth=5
- MLP: layers=(128,64,32), activation=ReLU

**Accuracy Metric:** ±3 range (prediction within ±3 of actual = "correct")

## Code Conventions

- **TypeScript/React:** ESLint, strict types (minimize `any`), PascalCase components, camelCase functions
- **Python:** PEP 8, type hints required, snake_case
- **Files:** kebab-case (e.g., `lotto-ball.tsx`)
- **Constants:** UPPER_SNAKE_CASE

## Lotto Ball Colors (by number range)

```
1-10: Yellow (#FBC400)
11-20: Blue (#69C8F2)
21-30: Red (#FF7272)
31-40: Gray (#AAAAAA)
41-45: Green (#B0D840)
```

## Key Constraints

- jQuery and legacy JS libraries forbidden - use React
- CSS-in-JS forbidden - use Tailwind CSS
- Flask/Django forbidden - use FastAPI
- All prediction results must include disclaimer about randomness
- Number validation: all lotto numbers must be 1-45
- draw_no must be UNIQUE in database

## Project Documents

Reference these files for detailed specifications:
- `constitution.md` - Development principles and rules
- `spec.md` - Functional requirements and user stories
- `plan.md` - Technical architecture and API design
- `implement.md` - Implementation guide with code examples
- `tasks.md` - Task breakdown (41 tasks across 5 phases)
