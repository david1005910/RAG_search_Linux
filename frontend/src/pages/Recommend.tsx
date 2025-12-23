import { useEffect, useState } from 'react';
import api from '../services/api';
import type { RecommendationData } from '../types';
import LottoBall from '../components/LottoBall';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const STRATEGY_NAMES: Record<string, string> = {
  high_frequency: '고빈도 번호',
  low_frequency: '저빈도 번호',
  balanced_odd_even: '홀짝 균형',
  section_spread: '구간 분산',
  optimal_sum: '합계 최적',
};

const STRATEGY_ICONS: Record<string, string> = {
  high_frequency: '🔥',
  low_frequency: '❄️',
  balanced_odd_even: '⚖️',
  section_spread: '📊',
  optimal_sum: '🎯',
};

export default function Recommend() {
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.recommend.get();
      setRecommendations(response.data);
    } catch (err) {
      setError('추천 데이터를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  if (loading) {
    return <LoadingSpinner message="추천 번호 생성 중..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchRecommendations} />;
  }

  const hasRecommendations =
    recommendations && Object.keys(recommendations.recommendations).length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">번호 추천</h1>
        <button
          onClick={fetchRecommendations}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          새로고침
        </button>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-700">
          다양한 통계 기반 전략으로 번호를 추천합니다. 각 전략마다 다른 기준을 적용합니다.
        </p>
      </div>

      {/* Recommendations */}
      {hasRecommendations ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(recommendations.recommendations).map(([strategyKey, item]) => (
            <div key={strategyKey} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{STRATEGY_ICONS[strategyKey] || '🎲'}</span>
                <h2 className="text-lg font-semibold text-gray-900">
                  {STRATEGY_NAMES[strategyKey] || strategyKey}
                </h2>
              </div>
              <p className="text-sm text-gray-500 mb-4">{item.description}</p>
              <div className="flex flex-wrap gap-2">
                {item.numbers.map((num, idx) => (
                  <LottoBall key={idx} number={num} size="lg" />
                ))}
              </div>
              <p className="mt-4 text-xs text-gray-400">
                합계: {item.numbers.reduce((a, b) => a + b, 0)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 mb-4">추천할 데이터가 없습니다.</p>
          <p className="text-sm text-gray-400">
            관리 페이지에서 데이터를 동기화해주세요.
          </p>
        </div>
      )}

      {/* Strategy Explanation */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">추천 전략 설명</h2>
        <div className="space-y-4">
          <div className="flex gap-4">
            <span className="text-2xl">🔥</span>
            <div>
              <h3 className="font-medium text-gray-900">고빈도 번호</h3>
              <p className="text-sm text-gray-500">
                역대 가장 많이 당첨된 번호들로 구성합니다.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">❄️</span>
            <div>
              <h3 className="font-medium text-gray-900">저빈도 번호</h3>
              <p className="text-sm text-gray-500">
                최근 오래 출현하지 않은 번호들로 구성합니다.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">⚖️</span>
            <div>
              <h3 className="font-medium text-gray-900">홀짝 균형</h3>
              <p className="text-sm text-gray-500">
                홀수 3개, 짝수 3개로 균형 잡힌 조합입니다.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">📊</span>
            <div>
              <h3 className="font-medium text-gray-900">구간 분산</h3>
              <p className="text-sm text-gray-500">
                저(1-15), 중(16-30), 고(31-45) 구간에서 각 2개씩 선택합니다.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">🎯</span>
            <div>
              <h3 className="font-medium text-gray-900">합계 최적</h3>
              <p className="text-sm text-gray-500">
                6개 번호 합계가 130-150 범위가 되도록 구성합니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
