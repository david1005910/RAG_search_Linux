// Lotto Result types
export interface LottoResult {
  draw_no: number;
  draw_date: string;
  numbers: number[];
  bonus: number;
  prize_1st: number | null;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// API Response types
export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  message?: string;
}

export interface ResultsListData {
  results: LottoResult[];
  pagination: PaginationInfo;
}

// Statistics types
export interface LastAppearanceInfo {
  last_draw: number;
  draws_ago: number;
}

export interface StatisticsData {
  number_frequency: Record<string, number>;
  odd_even_distribution: Record<string, number>;
  sum_distribution: {
    ranges: string[];
    counts: number[];
  };
  consecutive_stats: {
    has_consecutive: number;
    no_consecutive: number;
  };
  section_distribution: {
    low_1_15: { avg: number; distribution: Record<string, number> };
    mid_16_30: { avg: number; distribution: Record<string, number> };
    high_31_45: { avg: number; distribution: Record<string, number> };
  };
  last_appearance: Record<string, LastAppearanceInfo>;
  total_draws: number;
}

// Sync types
export interface SyncData {
  synced_count: number;
  latest_draw: number;
}

// Training types
export interface ModelInfo {
  accuracy: number;
  trained: boolean;
}

export interface TrainingData {
  models: Record<string, ModelInfo>;
  trained_at: string;
  training_samples: number;
}

// Prediction types
export interface PredictionResult {
  numbers: number[];
  accuracy: number;
}

export interface PredictionData {
  predictions: Record<string, PredictionResult>;
  disclaimer: string;
  last_trained: string | null;
}

// Recommendation types
export interface RecommendationItem {
  numbers: number[];
  description: string;
}

export interface RecommendationData {
  recommendations: Record<string, RecommendationItem>;
}

// Status types
export interface DatabaseStatus {
  total_draws: number;
  latest_draw: number;
  latest_date: string | null;
}

export interface MLModelStatus {
  trained: boolean;
  last_trained: string | null;
  models_available: string[];
}

export interface StatusData {
  database: DatabaseStatus;
  ml_models: MLModelStatus;
  last_sync: string | null;
}
