import { useEffect, useMemo, useState } from 'react';
import { fetchStatus, fetchTrust } from '../../services/api';
import { showcaseAgentTimeline } from '../../data/showcase';
import styles from './AgentsStatusPage.module.css';

function getStatusMeta(status) {
  if (status === 'active') return { label: '正常', tone: 'green' };
  if (status === 'warning') return { label: '告警', tone: 'yellow' };
  return { label: '离线', tone: 'gray' };
}

function formatTrustLabel(state) {
  if (state === 'green') return '正常';
  if (state === 'yellow') return '警戒';
  if (state === 'red') return '高危';
  return '未知';
}

function StatMiniCard({ label, value, tone }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${tone ? styles[tone] : ''}`}>{value}</div>
    </div>
  );
}

function AgentCard({ agent }) {
  const status = getStatusMeta(agent.status);

  return (
    <div className={styles.agentCard}>
      <div className={styles.agentTop}>
        <div className={styles.agentIdentity}>
          <div className={styles.avatar}>{agent.name.charAt(0)}</div>
          <div className={styles.agentMainInfo}>
            <div className={styles.agentTitleRow}>
              <h3 className={styles.agentName}>{agent.name}</h3>
              <span className={`${styles.statusBadge} ${styles[status.tone]}`}>
                <span className={`${styles.statusDot} ${styles[status.tone]}`} />
                {status.label}
              </span>
            </div>
            <div className={styles.agentId}>{agent.id}</div>
            <div className={styles.agentDesc}>{agent.desc}</div>
          </div>
        </div>
      </div>

      <div className={styles.agentMetaGrid}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>端点</span>
          <span className={`${styles.metaValue} ${styles.mono}`}>{agent.endpoint}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>运行状态</span>
          <span className={styles.metaValue}>{agent.runtime}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>当前信任态</span>
          <span className={styles.metaValue}>{agent.trustState}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>样本数</span>
          <span className={styles.metaValue}>{agent.sampleCount}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>主机</span>
          <span className={styles.metaValue}>{agent.host}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>说明</span>
          <span className={styles.metaValue}>{agent.note}</span>
        </div>
      </div>
    </div>
  );
}

export default function AgentsStatus() {
  const [statusData, setStatusData] = useState(null);
  const [trustData, setTrustData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [status, trust] = await Promise.all([fetchStatus(), fetchTrust()]);
        if (!mounted) return;
        setStatusData(status);
        setTrustData(trust);
        setError('');
      } catch (err) {
        if (mounted) {
          setError(err.message || '加载失败');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const agents = useMemo(() => {
    const proxyStatus = statusData?.proxy?.status;
    const trustState = trustData?.trust_state || statusData?.trust_state || 'unknown';
    const sampleCount = statusData?.risk_brain?.sample_count ?? 0;
    const host = statusData?.url || 'http://127.0.0.1:4000';

    return [
      {
        id: 'proxy-core',
        name: 'LiteLLM Proxy',
        status: proxyStatus === 'running' ? 'active' : 'offline',
        endpoint: host,
        runtime: proxyStatus === 'running' ? '运行中' : '未启动',
        trustState: formatTrustLabel(trustState),
        sampleCount,
        host: '127.0.0.1',
        note: '承接 LLM 请求代理与统一访问入口。',
        desc: '连接访问控制链路，是主请求入口组件。',
      },
      {
        id: 'risk-brain',
        name: 'Risk Brain',
        status: trustState === 'red' ? 'warning' : 'active',
        endpoint: '/api/status',
        runtime: '在线分析',
        trustState: formatTrustLabel(trustState),
        sampleCount,
        host: 'FastAPI',
        note: '负责风险评估、信任态同步与样本统计。',
        desc: '前端通过状态接口读取其运行状态和核心计数。',
      },
      {
        id: 'api-gateway',
        name: 'REST API',
        status: statusData ? 'active' : 'offline',
        endpoint: '/api/*',
        runtime: statusData ? '可访问' : '不可达',
        trustState: formatTrustLabel(trustState),
        sampleCount,
        host: 'localhost:8000',
        note: '提供总览、日志、信任管理等前端接口。',
        desc: '当前页面通过这层接口与后端联通。',
      },
    ];
  }, [statusData, trustData]);

  const total = agents.length;
  const activeCount = agents.filter((a) => a.status === 'active').length;
  const warningCount = agents.filter((a) => a.status === 'warning').length;
  const offlineCount = agents.filter((a) => a.status === 'offline').length;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>Agent 控制台</div>
          <h1 className={styles.title}>Agent 状态</h1>
          <p className={styles.subtitle}>基于当前后端状态整理运行组件的联通情况、关键指标与最近观察。</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>Live Runtime</span>
        </div>
      </div>

      {error && (
        <div className={styles.emptyCard}>
          <div className={styles.emptyTitle}>实时接口暂不可用</div>
          <div className={styles.emptyDesc}>{error}</div>
        </div>
      )}

      <section className={styles.section}>
        <div className={styles.sectionTitle}>运行概况</div>
        <div className={styles.statsGrid}>
          <StatMiniCard label="组件总数" value={loading ? '--' : total} />
          <StatMiniCard label="正常运行" value={loading ? '--' : activeCount} tone="greenText" />
          <StatMiniCard label="告警实例" value={loading ? '--' : warningCount} tone="yellowText" />
          <StatMiniCard label="离线实例" value={loading ? '--' : offlineCount} tone="grayText" />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionTitle}>组件实例</div>
          <div className={styles.sectionHint}>Derived from current backend status</div>
        </div>

        <div className={styles.agentList}>
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionTitle}>最近观察</div>
          <div className={styles.sectionHint}>Recent observations</div>
        </div>

        <div className={styles.agentList}>
          {showcaseAgentTimeline.map((item) => (
            <div key={`${item.title}-${item.time}`} className={styles.agentCard}>
              <div className={styles.agentTitleRow}>
                <h3 className={styles.agentName}>{item.title}</h3>
                <span className={`${styles.statusBadge} ${styles.green}`}>
                  <span className={`${styles.statusDot} ${styles.green}`} />
                  已记录
                </span>
              </div>
              <div className={styles.agentDesc}>{item.detail}</div>
              <div className={styles.agentId}>{item.time}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
