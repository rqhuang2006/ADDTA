import { useState } from 'react';
import styles from './AgentsStatusPage.module.css';

const mockAgents = [
  {
    id: 'agent-001',
    name: 'Content Filter',
    status: 'active',
    model: 'gpt-4o-mini',
    lastDetected: null,
    configPath: 'config/content_filter.json',
    version: 'v1.2.0',
    uptime: '72 小时',
    desc: '负责内容过滤与风险初筛。',
  },
  {
    id: 'agent-002',
    name: 'Security Monitor',
    status: 'detected',
    model: 'gpt-4o-mini',
    lastDetected: '5 分钟前',
    configPath: 'config/security_monitor.json',
    version: 'v1.2.0',
    uptime: '64 小时',
    desc: '负责安全监控、告警与防御联动。',
  },
  {
    id: 'agent-003',
    name: 'Input Sanitizer',
    status: 'active',
    model: 'claude-3-opus',
    lastDetected: null,
    configPath: 'config/input_sanitizer.json',
    version: 'v1.2.0',
    uptime: '72 小时',
    desc: '负责输入清洗与提示词净化。',
  },
];

function getStatusMeta(status) {
  if (status === 'active') {
    return { label: '正常', tone: 'green' };
  }
  if (status === 'detected') {
    return { label: '已检测', tone: 'yellow' };
  }
  return { label: '离线', tone: 'gray' };
}

function StatMiniCard({ label, value, tone }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${tone ? styles[tone] : ''}`}>{value}</div>
    </div>
  );
}

function AgentCard({ agent, onRecover }) {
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

        <div className={styles.agentActions}>
          {agent.status === 'detected' && (
            <button className={styles.primaryButton} onClick={() => onRecover(agent)}>
              恢复配置
            </button>
          )}
          <button className={styles.secondaryButton}>查看详情</button>
        </div>
      </div>

      <div className={styles.agentMetaGrid}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>模型</span>
          <span className={styles.metaValue}>{agent.model}</span>
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>配置文件</span>
          <span className={`${styles.metaValue} ${styles.mono}`}>{agent.configPath}</span>
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>最后检测</span>
          <span className={styles.metaValue}>{agent.lastDetected || '无'}</span>
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>版本</span>
          <span className={styles.metaValue}>{agent.version}</span>
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>运行时长</span>
          <span className={styles.metaValue}>{agent.uptime}</span>
        </div>

        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>注册时间</span>
          <span className={styles.metaValue}>2026-03-20</span>
        </div>
      </div>
    </div>
  );
}

export default function AgentsStatus() {
  const [agents, setAgents] = useState(mockAgents);

  function handleRecover(agent) {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agent.id ? { ...a, status: 'active', lastDetected: null } : a
      )
    );
  }

  const total = agents.length;
  const activeCount = agents.filter((a) => a.status === 'active').length;
  const detectedCount = agents.filter((a) => a.status === 'detected').length;
  const offlineCount = agents.filter((a) => a.status === 'inactive').length;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>Agent 控制台</div>
          <h1 className={styles.title}>Agent 状态</h1>
          <p className={styles.subtitle}>查看系统 Agent 运行状态、配置情况与安全告警</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>Live Runtime</span>
          <button className={styles.secondaryButton}>刷新</button>
        </div>
      </div>

      {/* 顶部统计 */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>运行概况</div>
        <div className={styles.statsGrid}>
          <StatMiniCard label="Agent 总数" value={total} />
          <StatMiniCard label="正常运行" value={activeCount} tone="greenText" />
          <StatMiniCard label="告警实例" value={detectedCount} tone="yellowText" />
          <StatMiniCard label="离线实例" value={offlineCount} tone="grayText" />
        </div>
      </section>

      {/* Agent 列表 */}
      <section className={styles.section}>
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionTitle}>Agent 实例</div>
          <div className={styles.sectionHint}>Service Instances</div>
        </div>

        {agents.length === 0 ? (
          <div className={styles.emptyCard}>
            <div className={styles.emptyIcon}>∅</div>
            <div className={styles.emptyTitle}>暂无 Agent</div>
            <div className={styles.emptyDesc}>当前系统中没有注册的 Agent 实例</div>
          </div>
        ) : (
          <div className={styles.agentList}>
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} onRecover={handleRecover} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}