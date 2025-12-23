# 로또 ML 예측 웹 애플리케이션

머신러닝 기반 로또 번호 분석 및 예측 서비스입니다.

> **면책조항:** 로또는 완전한 무작위 추첨이므로 AI/ML로 정확한 예측이 불가능합니다.
> 본 서비스는 학습 및 오락 목적으로만 제공됩니다.

## 기능

- **당첨번호 조회**: 역대 로또 당첨번호 조회 (페이지네이션, 검색)
- **통계 분석**: 번호별 빈도, 홀짝 분포, 합계 분포, 구간별 분포 차트
- **ML 예측**: Random Forest, Gradient Boosting, Neural Network 모델 예측
- **번호 추천**: 5가지 전략 기반 번호 추천 (고빈도, 저빈도, 홀짝균형, 구간분산, 합계최적)
- **관리**: 데이터 동기화 및 모델 학습

## 기술 스택

### Frontend
- React 18 + TypeScript 5
- Vite 5 (빌드 도구)
- Tailwind CSS 3 (스타일링)
- Recharts 2 (차트)
- React Router 6 (라우팅)

### Backend
- Python 3.11+
- FastAPI 0.104+
- Scikit-learn 1.3+ (ML 모델)
- Pandas / NumPy

### Database
- SQLite (개발)
- PostgreSQL 15+ (운영, 선택)

## 빠른 시작

### Docker로 실행 (권장)

```bash
# 빌드 및 실행
docker-compose up --build -d

# 로그 확인
docker-compose logs -f

# 중지
docker-compose down
```

접속: http://localhost

### 로컬 개발

#### Backend

```bash
cd backend

# 가상환경 생성 및 활성화
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt

# 서버 실행
uvicorn main:app --reload
```

API 문서: http://localhost:8000/docs

#### Frontend

```bash
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

접속: http://localhost:5173

## 사용 방법

1. **데이터 동기화**: 관리 페이지에서 "전체 동기화" 버튼 클릭
2. **모델 학습**: 데이터 동기화 후 "모델 학습" 버튼 클릭
3. **예측 확인**: 예측 페이지에서 ML 모델 예측 결과 확인
4. **추천 받기**: 추천 페이지에서 다양한 전략의 번호 추천 확인

## API 엔드포인트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/results` | 당첨번호 목록 |
| GET | `/api/v1/results/{draw_no}` | 특정 회차 조회 |
| GET | `/api/v1/statistics` | 통계 조회 |
| GET | `/api/v1/predict` | ML 예측 |
| GET | `/api/v1/recommend` | 번호 추천 |
| POST | `/api/v1/sync` | 증분 동기화 |
| POST | `/api/v1/sync/full` | 전체 동기화 |
| POST | `/api/v1/train` | 모델 학습 |
| GET | `/api/v1/status` | 시스템 상태 |

## 환경 변수

`.env.example` 파일을 참고하여 `.env` 파일을 생성하세요.

```bash
# Database
DATABASE_URL=sqlite:///./data/lotto_data.db

# API Settings
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=true

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

## 프로젝트 구조

```
lotto-ml-web/
├── backend/
│   ├── main.py              # FastAPI 앱
│   ├── config.py            # 설정
│   ├── requirements.txt
│   ├── routers/             # API 라우터
│   ├── services/            # 비즈니스 로직
│   ├── models/              # 데이터 모델
│   ├── ml_models/           # 학습된 모델 (.pkl)
│   └── data/                # SQLite DB
├── frontend/
│   ├── src/
│   │   ├── components/      # 재사용 컴포넌트
│   │   ├── pages/           # 페이지 컴포넌트
│   │   ├── services/        # API 클라이언트
│   │   └── types/           # TypeScript 타입
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── README.md
```

## 라이선스

MIT License
