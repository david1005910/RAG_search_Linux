import { useEffect, useState } from 'react';
import api from '../services/api';
import type { PredictionData } from '../types';
import LottoBall from '../components/LottoBall';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const MODEL_NAMES: Record<string, string> = {
  random_forest: 'Random Forest',
  gradient_boosting: 'Gradient Boosting',
  neural_network: 'Neural Network (MLP)',
};

export default function Predict() {
  const [predictions, setPredictions] = useState<PredictionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPredictions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.predict.get();
      setPredictions(response.data);
    } catch (err) {
      setError('예측 데이터를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  if (loading) {
    return <LoadingSpinner message="예측 생성 중..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchPredictions} />;
  }

  const hasPredictions = predictions && Object.keys(predictions.predictions).length > 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">ML 예측</h1>
        <button
          onClick={fetchPredictions}
          className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base"
        >
          새로고침
        </button>
      </div>

      {/* Last Trained Info */}
      {predictions?.last_trained && (
        <p className="text-xs sm:text-sm text-gray-500">
          마지막 학습: {new Date(predictions.last_trained).toLocaleString()}
        </p>
      )}

      {/* Predictions */}
      {hasPredictions ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {Object.entries(predictions.predictions).map(([modelKey, result]) => (
            <div key={modelKey} className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                {MODEL_NAMES[modelKey] || modelKey}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                정확도: {(result.accuracy * 100).toFixed(0)}% (±3 범위)
              </p>
              <div className="flex flex-wrap gap-1 sm:gap-2">
                {result.numbers.map((num, idx) => (
                  <LottoBall key={idx} number={num} size="md" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 mb-4">
            아직 예측 모델이 학습되지 않았습니다.
          </p>
          <p className="text-sm text-gray-400">
            관리 페이지에서 데이터 동기화 후 모델을 학습해주세요.
          </p>
        </div>
      )}

      {/* Model Comparison */}
      {hasPredictions && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">모델 비교</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">모델</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">정확도</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">알고리즘</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">Random Forest</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {((predictions.predictions.random_forest?.accuracy || 0) * 100).toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">n_estimators=100, max_depth=10</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">Gradient Boosting</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {((predictions.predictions.gradient_boosting?.accuracy || 0) * 100).toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">n_estimators=50, max_depth=5</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-gray-900">Neural Network</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {((predictions.predictions.neural_network?.accuracy || 0) * 100).toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">layers=(128, 64, 32), ReLU</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
