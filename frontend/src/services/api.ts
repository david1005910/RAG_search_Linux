import axios from 'axios';
import type {
  ApiResponse,
  ResultsListData,
  LottoResult,
  StatisticsData,
  SyncData,
  TrainingData,
  PredictionData,
  RecommendationData,
  StatusData,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  results: {
    getAll: async (params?: {
      page?: number;
      limit?: number;
      sort?: 'asc' | 'desc';
      from_draw?: number;
      to_draw?: number;
    }): Promise<ApiResponse<ResultsListData>> => {
      const response = await client.get('/results', { params });
      return response.data;
    },

    getByDrawNo: async (drawNo: number): Promise<ApiResponse<LottoResult>> => {
      const response = await client.get(`/results/${drawNo}`);
      return response.data;
    },
  },

  statistics: {
    getAll: async (recent?: number): Promise<ApiResponse<StatisticsData>> => {
      const response = await client.get('/statistics', {
        params: recent ? { recent } : undefined,
      });
      return response.data;
    },
  },

  predict: {
    get: async (): Promise<ApiResponse<PredictionData>> => {
      const response = await client.get('/predict');
      return response.data;
    },
  },

  recommend: {
    get: async (): Promise<ApiResponse<RecommendationData>> => {
      const response = await client.get('/recommend');
      return response.data;
    },
  },

  admin: {
    sync: async (): Promise<ApiResponse<SyncData>> => {
      const response = await client.post('/sync');
      return response.data;
    },

    syncFull: async (): Promise<ApiResponse<SyncData>> => {
      const response = await client.post('/sync/full');
      return response.data;
    },

    train: async (): Promise<ApiResponse<TrainingData>> => {
      const response = await client.post('/train');
      return response.data;
    },

    status: async (): Promise<ApiResponse<StatusData>> => {
      const response = await client.get('/status');
      return response.data;
    },
  },
};

export default api;
