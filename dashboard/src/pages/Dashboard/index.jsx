import { useState, useEffect } from 'react';
import { fetchStatus } from '../../services/api';
import styles from './DashboardPage.module.css';

function StatusCard({ title, value, status, details, icon }) {
  const statusText = status === 'running' ? '运行中' : '已停止';

  return (
    <div className={styles['DashboardPage-statusCard']}>
      <div className={styles['DashboardPage-statusCardHeader']}>
        <div className={`${styles['DashboardPage-statusIcon']} ${status}`}>
          {icon}
        </div>
        <div className={styles['DashboardPage-statusBadge']}>
          <div className={`${styles['DashboardPage-statusDot']} ${status}`} />
          <span className={`${styles['DashboardPage-statusLabel']} ${status}`}>
            {statusText}
          </span>
        </div>
      </div>
      <p className={styles['DashboardPage-statusTitle']}>{title}</p>
      <p className={styles['DashboardPage-statusValue']}>{value}</p>
      {details && details.length > 0 && (
        <div className={styles['DashboardPage-statusDetails']}>
          {details.map((detail, i) => (
            <span key={i} className={styles['DashboardPage-statusDetailTag']}>
              {detail}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, change, icon }) {
  return (
    <div className={styles['DashboardPage-metricCard']}>
      <div className={styles['DashboardPage-metricHeader']}>
        <span className={styles['DashboardPage-metricLabel']}>{label}</span>
        <div className={styles['DashboardPage-metricIcon']}>{icon}</div>
      </div>
      <p className={styles['DashboardPage-metricValue']}>
        {value}
        {change !== undefined && (
          <span className={`${styles['DashboardPage-metricChange']} ${change >= 0 ? 'positive' : 'negative'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </p>
    </div>
  );
}

function ActivityItem({ activity }) {
  return (
    <div className={styles['DashboardPage-activityItem']}>
      <div className={`${styles['DashboardPage-activityDot']} ${activity.type}`} />
      <div className={styles['DashboardPage-activityContent']}>
        <p className={styles['DashboardPage-activityEvent']}>{activity.event}</p>
        <p className={styles['DashboardPage-activityTime']}>{activity.time}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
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
      <div className={styles['DashboardPage-loading']}>
        <div className={styles['DashboardPage-spinner']} />
        <p style={{ color: '#8e8e93', marginTop: '16px' }}>正在加载...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['DashboardPage-error']}>
        <svg className={styles['DashboardPage-errorIcon']} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className={styles['DashboardPage-errorTitle']}>连接错误</h3>
        <p className={styles['DashboardPage-errorMessage']}>{error}</p>
        <button className={styles['DashboardPage-retryButton']} onClick={loadStatus}>
          重试
        </button>
      </div>
    );
  }

  const isProxyRunning = status?.proxy?.status === 'running';
  const isWebRunning = status !== null;

  return (
    <div className={styles['DashboardPage']}>
      {/* Header */}
      <div className={styles['DashboardPage-header']}>
        <h1 className={styles['DashboardPage-title']}>总览仪表板</h1>
        <p className={styles['DashboardPage-subtitle']}>监控系统健康状况和性能指标</p>
      </div>

      {/* Status Cards */}
      <div className={styles['DashboardPage-statusGrid']}>
        <StatusCard
          title="LiteLLM 代理"
          value={isProxyRunning ? '运行中' : '已停止'}
          status={isProxyRunning ? 'running' : 'stopped'}
          details={isProxyRunning ? [`端口: ${status?.proxy?.port || 4000}`, '健康: 正常'] : []}
          icon={
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />
        <StatusCard
          title="Web API 服务"
          value={isWebRunning ? '运行中' : '已停止'}
          status={isWebRunning ? 'running' : 'stopped'}
          details={isWebRunning ? [`运行时间: ${status?.api?.uptime || '活跃'}`, 'API: 已连接'] : []}
          icon={
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2" />
            </svg>
          }
        />
        <StatusCard
          title="数据库"
          value={status?.database?.connected ? '已连接' : '未连接'}
          status={status?.database?.connected ? 'running' : 'stopped'}
          details={status?.database?.connected ? [status?.database?.type || 'SQLite', '日志数据库'] : []}
          icon={
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          }
        />
      </div>

      {/* Metrics */}
      {status?.metrics && (
        <div className={styles['DashboardPage-metricsSection']}>
          <h2 className={styles['DashboardPage-sectionTitle']}>快速指标</h2>
          <div className={styles['DashboardPage-metricsGrid']}>
            <MetricCard
              label="每分钟请求"
              value={status.metrics.requests_per_min || 0}
              change={12}
              icon={
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              }
            />
            <MetricCard
              label="风险评分"
              value={status.metrics.risk_score ?? 0}
              change={-8}
              icon={
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
            />
            <MetricCard
              label="活跃代理"
              value={status.metrics.active_agents ?? 0}
              icon={
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            />
            <MetricCard
              label="内存使用"
              value={status.metrics.memory || '0%'}
              change={-5}
              icon={
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              }
            />
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {status?.recent_activity && status.recent_activity.length > 0 && (
        <div className={styles['DashboardPage-activitySection']}>
          <h2 className={styles['DashboardPage-sectionTitle']}>最近活动</h2>
          <div className={styles['DashboardPage-activityList']}>
            {status.recent_activity.map((activity, i) => (
              <ActivityItem key={i} activity={activity} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
