import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../services/api';
import type { StatisticsData } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import LottoBall from '../components/LottoBall';

const COLORS = ['#FBC400', '#69C8F2', '#FF7272', '#AAAAAA', '#B0D840', '#9B59B6', '#3498DB'];

export default function Statistics() {
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<number | undefined>(undefined);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.statistics.getAll(recent);
      setStats(response.data);
    } catch (err) {
      setError('통계 데이터를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [recent]);

  if (loading) {
    return <LoadingSpinner message="통계 계산 중..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchStats} />;
  }

  if (!stats) {
    return <ErrorMessage message="통계 데이터가 없습니다." />;
  }

  // Prepare chart data
  const frequencyData = Object.entries(stats.number_frequency)
    .map(([num, count]) => ({ number: num, count }))
    .sort((a, b) => parseInt(a.number) - parseInt(b.number));

  // Frequency ranking data (sorted by count descending)
  const totalDraws = stats.total_draws * 6; // 6 numbers per draw
  const frequencyRanking = Object.entries(stats.number_frequency)
    .map(([num, count]) => ({
      number: parseInt(num),
      count,
      percentage: ((count / totalDraws) * 100).toFixed(2),
      lastDraw: stats.last_appearance?.[num]?.last_draw || 0,
      drawsAgo: stats.last_appearance?.[num]?.draws_ago || 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Overdue numbers (sorted by draws_ago descending)
  const overdueNumbers = Object.entries(stats.last_appearance || {})
    .map(([num, info]) => ({
      number: parseInt(num),
      lastDraw: info.last_draw,
      drawsAgo: info.draws_ago,
    }))
    .sort((a, b) => b.drawsAgo - a.drawsAgo)
    .slice(0, 10);

  const oddEvenData = Object.entries(stats.odd_even_distribution)
    .map(([key, count]) => ({
      name: key.replace('_odd', '개'),
      value: count,
    }));

  const sumData = stats.sum_distribution.ranges.map((range, idx) => ({
    range,
    count: stats.sum_distribution.counts[idx],
  }));

  const consecutiveData = [
    { name: '연속번호 있음', value: stats.consecutive_stats.has_consecutive },
    { name: '연속번호 없음', value: stats.consecutive_stats.no_consecutive },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">통계 분석</h1>
        <select
          value={recent || ''}
          onChange={(e) => setRecent(e.target.value ? parseInt(e.target.value) : undefined)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">전체 기간</option>
          <option value="10">최근 10회</option>
          <option value="50">최근 50회</option>
          <option value="100">최근 100회</option>
        </select>
      </div>

      <p className="text-sm text-gray-500">
        분석 대상: {stats.total_draws}회차
      </p>

      {/* Number Frequency Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">번호별 출현 빈도</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequencyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="number" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Overdue Numbers */}
      {overdueNumbers.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">⏰</span>
            <h2 className="text-lg font-semibold text-gray-900">미출현 번호</h2>
            <span className="text-sm text-gray-500">(오랫동안 나오지 않은 번호)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {overdueNumbers.map((item) => (
              <div
                key={item.number}
                className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg"
              >
                <LottoBall number={item.number} size="md" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {item.drawsAgo}회 미출현
                  </p>
                  <p className="text-xs text-gray-500">
                    마지막: {item.lastDraw}회
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Number Frequency Ranking Table */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">번호 출현 순위</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">순위</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">번호</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">출현 횟수</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">출현율</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">미출현</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">그래프</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {frequencyRanking.map((item, idx) => {
                const maxCount = frequencyRanking[0]?.count || 1;
                const barWidth = (item.count / maxCount) * 100;
                return (
                  <tr key={item.number} className={idx < 6 ? 'bg-red-50' : idx >= 39 ? 'bg-blue-50' : ''}>
                    <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                      {idx + 1}
                      {idx < 3 && <span className="ml-1">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <LottoBall number={item.number} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.count}회</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.percentage}%</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.drawsAgo === 0 ? (
                        <span className="text-green-600 font-medium">최근</span>
                      ) : (
                        <span className={item.drawsAgo >= 5 ? 'text-orange-600 font-medium' : ''}>
                          {item.drawsAgo}회 전
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 w-48">
                      <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${idx < 6 ? 'bg-red-400' : idx >= 39 ? 'bg-blue-400' : 'bg-gray-400'}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-50 border border-red-200 rounded" />
            <span>Hot 번호 (상위 6개)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-50 border border-blue-200 rounded" />
            <span>Cold 번호 (하위 6개)</span>
          </div>
        </div>
      </div>

      {/* Odd/Even & Consecutive Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">홀수 개수 분포</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={oddEvenData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {oddEvenData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">연속번호 포함 여부</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={consecutiveData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#22C55E" />
                  <Cell fill="#EF4444" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sum Distribution Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">합계 구간 분포</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sumData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section Distribution */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">구간별 평균 개수</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-500">저 (1-15)</p>
            <p className="text-2xl font-bold text-yellow-600">
              {stats.section_distribution.low_1_15.avg}개
            </p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-500">중 (16-30)</p>
            <p className="text-2xl font-bold text-blue-600">
              {stats.section_distribution.mid_16_30.avg}개
            </p>
          </div>
          <div className="text-center p-4 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-500">고 (31-45)</p>
            <p className="text-2xl font-bold text-gray-600">
              {stats.section_distribution.high_31_45.avg}개
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
