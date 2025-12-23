import { useEffect, useState } from 'react';
import api from '../services/api';
import type { StatusData } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function Admin() {
  const [status, setStatus] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [training, setTraining] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.admin.status();
      setStatus(response.data);
    } catch (err) {
      setError('상태 정보를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSync = async (full: boolean = false) => {
    setSyncing(true);
    setMessage(null);
    try {
      const response = full ? await api.admin.syncFull() : await api.admin.sync();
      setMessage(response.message || `${response.data.synced_count}개 회차 동기화 완료`);
      await fetchStatus();
    } catch (err) {
      setMessage('동기화 실패');
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleTrain = async () => {
    setTraining(true);
    setMessage(null);
    try {
      const response = await api.admin.train();
      setMessage(response.message || '모델 학습 완료');
      await fetchStatus();
    } catch (err) {
      setMessage('학습 실패');
      console.error(err);
    } finally {
      setTraining(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="상태 확인 중..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchStatus} />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">관리</h1>

      {/* Message */}
      {message && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm text-green-700">{message}</p>
        </div>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Database Status */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">데이터베이스 상태</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">총 데이터 수</span>
              <span className="font-medium">{status?.database.total_draws || 0}회차</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">최신 회차</span>
              <span className="font-medium">제{status?.database.latest_draw || 0}회</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">최신 추첨일</span>
              <span className="font-medium">{status?.database.latest_date || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">마지막 동기화</span>
              <span className="font-medium">
                {status?.last_sync
                  ? new Date(status.last_sync).toLocaleString()
                  : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* ML Model Status */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">ML 모델 상태</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">학습 상태</span>
              <span
                className={`font-medium ${
                  status?.ml_models.trained ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {status?.ml_models.trained ? '학습됨' : '미학습'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">마지막 학습</span>
              <span className="font-medium">
                {status?.ml_models.last_trained
                  ? new Date(status.ml_models.last_trained).toLocaleString()
                  : '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">사용 가능 모델</span>
              <span className="font-medium">
                {status?.ml_models.models_available.length || 0}개
              </span>
            </div>
            {status?.ml_models.models_available.length ? (
              <div className="pt-2">
                <p className="text-xs text-gray-400">
                  {status.ml_models.models_available.join(', ')}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">작업</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Incremental Sync */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">증분 동기화</h3>
            <p className="text-sm text-gray-500 mb-4">
              마지막 동기화 이후 새로운 회차만 가져옵니다.
            </p>
            <button
              onClick={() => handleSync(false)}
              disabled={syncing}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {syncing ? '동기화 중...' : '동기화'}
            </button>
          </div>

          {/* Full Sync */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">전체 동기화</h3>
            <p className="text-sm text-gray-500 mb-4">
              1회차부터 현재까지 모든 데이터를 동기화합니다.
            </p>
            <button
              onClick={() => handleSync(true)}
              disabled={syncing}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {syncing ? '동기화 중...' : '전체 동기화'}
            </button>
          </div>

          {/* Train Models */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">모델 학습</h3>
            <p className="text-sm text-gray-500 mb-4">
              현재 데이터로 ML 모델을 학습합니다.
            </p>
            <button
              onClick={handleTrain}
              disabled={training || !status?.database.total_draws}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {training ? '학습 중...' : '학습 시작'}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">사용 방법</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
          <li>
            <strong>전체 동기화</strong>를 실행하여 역대 모든 당첨번호를 가져옵니다.
            (처음 사용 시)
          </li>
          <li>
            데이터가 충분히 수집되면 <strong>모델 학습</strong>을 실행합니다.
          </li>
          <li>
            이후 매주 토요일 추첨 후 <strong>증분 동기화</strong>로 새 데이터를 추가합니다.
          </li>
          <li>
            새 데이터 추가 후 필요하면 다시 <strong>모델 학습</strong>을 실행합니다.
          </li>
        </ol>
      </div>
    </div>
  );
}
