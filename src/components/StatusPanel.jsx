import { useState, useEffect } from 'react';
import { fetchStatus } from '../services/api';

const statusTextMap = {
  running: '运行中',
  stopped: '已停止',
  warning: '警告',
  loading: '加载中',
};

function StatusCard({ title, value, icon, status, details, delay = 0 }) {
  const statusColors = {
    running: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20', dot: 'green' },
    stopped: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', dot: 'red' },
    warning: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', dot: 'yellow' },
    loading: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20', dot: 'gray' },
  };

  const colors = statusColors[status] || statusColors.loading;

  return (
    <div
      className="card group p-5 cursor-pointer fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colors.bg} ${colors.border} border`}>
          {icon}
        </div>
        <div className="flex items-center gap-2">
          <div className={`status-dot ${colors.dot}`} />
          <span className={`text-xs font-medium ${colors.text}`}>
            {statusTextMap[status] || status}
          </span>
        </div>
      </div>

      <h3 className="text-gray-400 text-sm font-medium mb-1">{title}</h3>
      <p className="text-white text-xl font-semibold">{value}</p>

      {details && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <div className="flex flex-wrap gap-2">
            {details.map((detail, i) => (
              <span
                key={i}
                className="text-xs text-gray-500 bg-black/20 px-2 py-1 rounded-md"
              >
                {detail}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, change, icon, delay = 0 }) {
  return (
    <div
      className="bg-[#1c1c1e] rounded-2xl p-4 border border-white/5 fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-500 text-sm">{label}</span>
        <div className="text-gray-600">{icon}</div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-white text-2xl font-semibold">{value}</span>
        {change && (
          <span className={`text-sm ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
    </div>
  );
}

export default function StatusPanel() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadStatus() {
    try {
      const data = await fetchStatus();
      setStatus(data);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="spinner w-10 h-10 mx-auto mb-4" />
          <p className="text-gray-500">正在加载系统状态...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 fade-in">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
          <svg className="w-12 h-12 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-red-400 font-medium mb-2">连接错误</h3>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={loadStatus}
            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  const isProxyRunning = status?.proxy?.status === 'running';
  const isWebRunning = status !== null;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8 fade-in">
        <h2 className="text-3xl font-semibold text-white mb-2">系统状态</h2>
        <p className="text-gray-500">监控系统健康状况和性能指标</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatusCard
          title="LiteLLM 代理"
          value={isProxyRunning ? '运行中' : '已停止'}
          status={isProxyRunning ? 'running' : 'stopped'}
          delay={100}
          icon={
            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          details={isProxyRunning ? [
            `端口: ${status?.proxy?.port || '4000'}`,
            '健康: 正常'
          ] : []}
        />

        <StatusCard
          title="Web API 服务"
          value={isWebRunning ? '运行中' : '已停止'}
          status={isWebRunning ? 'running' : 'stopped'}
          delay={200}
          icon={
            <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          }
          details={isWebRunning ? [
            `运行时间: ${status?.api?.uptime || '活跃'}`,
            'API: 已连接'
          ] : []}
        />

        <StatusCard
          title="数据库"
          value={status?.database?.connected ? '已连接' : '未连接'}
          status={status?.database?.connected ? 'running' : 'stopped'}
          delay={300}
          icon={
            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          }
          details={status?.database?.connected ? [
            status?.database?.type || 'SQLite',
            '日志数据库'
          ] : []}
        />
      </div>

      {/* Real-time metrics - only show if API provides data */}
      {status?.metrics && (
        <div className="mb-8 fade-in" style={{ animationDelay: '400ms' }}>
          <h3 className="text-lg font-semibold text-white mb-4">快速指标</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              label="每分钟请求"
              value={status.metrics.requests_per_min || '-'}
              delay={500}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              }
            />
            <MetricCard
              label="风险评分"
              value={status.metrics.risk_score ?? '-'}
              delay={600}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
            />
            <MetricCard
              label="活跃代理"
              value={status.metrics.active_agents ?? '-'}
              delay={700}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            />
            <MetricCard
              label="内存使用"
              value={status.metrics.memory ?? '-'}
              delay={800}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              }
            />
          </div>
        </div>
      )}

      {/* Activity Section - only show if API provides data */}
      {status?.recent_activity && status.recent_activity.length > 0 && (
        <div className="bg-[#1c1c1e] rounded-2xl p-6 border border-white/5 fade-in" style={{ animationDelay: '500ms' }}>
          <h3 className="text-lg font-semibold text-white mb-4">最近活动</h3>
          <div className="space-y-3">
            {status.recent_activity.map((activity, i) => (
              <div
                key={i}
                className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0"
              >
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'success' ? 'bg-green-400' :
                  activity.type === 'warning' ? 'bg-yellow-400' :
                  activity.type === 'error' ? 'bg-red-400' :
                  'bg-purple-400'
                }`} />
                <div className="flex-1">
                  <p className="text-white text-sm">{activity.event}</p>
                  <p className="text-gray-500 text-xs">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
