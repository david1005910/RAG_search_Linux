import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import type { StatusData, LottoResult, StatisticsData } from '../types';
import LottoBall from '../components/LottoBall';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function Home() {
  const [status, setStatus] = useState<StatusData | null>(null);
  const [latestResult, setLatestResult] = useState<LottoResult | null>(null);
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusRes, resultsRes, statsRes] = await Promise.all([
        api.admin.status(),
        api.results.getAll({ page: 1, limit: 1, sort: 'desc' }),
        api.statistics.getAll(),
      ]);

      setStatus(statusRes.data);
      setStatistics(statsRes.data);
      if (resultsRes.data.results.length > 0) {
        setLatestResult(resultsRes.data.results[0]);
      }
    } catch (err) {
      setError('데이터를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Get hot numbers (top 6 most frequent)
  const getHotNumbers = (): number[] => {
    if (!statistics?.number_frequency) return [];
    const sorted = Object.entries(statistics.number_frequency)
      .map(([num, count]) => ({ num: parseInt(num), count }))
      .sort((a, b) => b.count - a.count);
    return sorted.slice(0, 6).map(item => item.num);
  };

  // Get cold numbers (top 6 least frequent)
  const getColdNumbers = (): number[] => {
    if (!statistics?.number_frequency) return [];
    const sorted = Object.entries(statistics.number_frequency)
      .map(([num, count]) => ({ num: parseInt(num), count }))
      .sort((a, b) => a.count - b.count);
    return sorted.slice(0, 6).map(item => item.num);
  };

  if (loading) {
    return <LoadingSpinner message="로딩 중..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  const hotNumbers = getHotNumbers();
  const coldNumbers = getColdNumbers();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-4 sm:p-8 text-white animate-fadeIn">
        <h1 className="text-xl sm:text-3xl font-bold mb-2">로또 Machine Learning 예측</h1>
        <p className="text-blue-100 mb-4 sm:mb-6 text-sm sm:text-base">
          머신러닝 기반 로또 번호 분석 및 예측 서비스
        </p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Link
            to="/predict"
            className="bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors text-center"
          >
            예측 보기
          </Link>
          <Link
            to="/recommend"
            className="bg-blue-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-400 transition-colors text-center"
          >
            추천 받기
          </Link>
        </div>
      </div>

      {/* Latest Result */}
      {latestResult && (
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 animate-fadeIn card-hover">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-4">
            최근 당첨번호 (제{latestResult.draw_no}회)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
            {latestResult.draw_date}
          </p>
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {latestResult.numbers.map((num, idx) => (
              <LottoBall key={idx} number={num} size="md" />
            ))}
            <span className="mx-1 sm:mx-2 text-gray-400">+</span>
            <LottoBall number={latestResult.bonus} size="md" isBonus />
          </div>
          {latestResult.prize_1st && (
            <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">
              1등 당첨금: {latestResult.prize_1st.toLocaleString()}원
            </p>
          )}
        </div>
      )}

      {/* Hot & Cold Numbers */}
      {hotNumbers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 animate-fadeIn card-hover stagger-1">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <span className="text-xl sm:text-2xl">🔥</span>
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Hot 번호</h2>
              <span className="text-xs sm:text-sm text-gray-500">(최다 출현)</span>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {hotNumbers.map((num, idx) => (
                <LottoBall key={idx} number={num} size="md" />
              ))}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 animate-fadeIn card-hover stagger-2">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <span className="text-xl sm:text-2xl">❄️</span>
              <h2 className="text-base sm:text-lg font-semibold text-gray-900">Cold 번호</h2>
              <span className="text-xs sm:text-sm text-gray-500">(최소 출현)</span>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {coldNumbers.map((num, idx) => (
                <LottoBall key={idx} number={num} size="md" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-6">
        <div className="bg-white rounded-xl shadow-sm p-3 sm:p-6">
          <h3 className="text-xs sm:text-sm font-medium text-gray-500">총 데이터</h3>
          <p className="text-lg sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
            {status?.database.total_draws.toLocaleString() || 0}
            <span className="text-sm sm:text-lg">회차</span>
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-3 sm:p-6">
          <h3 className="text-xs sm:text-sm font-medium text-gray-500">최신 회차</h3>
          <p className="text-lg sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
            <span className="text-sm sm:text-lg">제</span>{status?.database.latest_draw || 0}
            <span className="text-sm sm:text-lg">회</span>
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-3 sm:p-6">
          <h3 className="text-xs sm:text-sm font-medium text-gray-500">ML 상태</h3>
          <p className="text-lg sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">
            {status?.ml_models.trained ? '학습됨' : '미학습'}
          </p>
          {status?.ml_models.last_trained && (
            <p className="text-xs text-gray-500 mt-1 hidden sm:block">
              {new Date(status.ml_models.last_trained).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
        <Link
          to="/results"
          className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
        >
          <h3 className="font-medium text-gray-900 text-sm sm:text-base">당첨번호</h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">역대 당첨 기록</p>
        </Link>
        <Link
          to="/statistics"
          className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
        >
          <h3 className="font-medium text-gray-900 text-sm sm:text-base">통계</h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">번호 분석 차트</p>
        </Link>
        <Link
          to="/predict"
          className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
        >
          <h3 className="font-medium text-gray-900 text-sm sm:text-base">예측</h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">ML 모델 예측</p>
        </Link>
        <Link
          to="/admin"
          className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
        >
          <h3 className="font-medium text-gray-900 text-sm sm:text-base">관리</h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">데이터 동기화</p>
        </Link>
      </div>
    </div>
  );
}
