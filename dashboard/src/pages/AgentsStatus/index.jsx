import { useState } from 'react';
import styles from './AgentsStatusPage.module.css';

// Mock 数据
const mockAgents = [
  {
    id: 'agent-001',
    name: 'Content Filter',
    status: 'active',
    model: 'gpt-4o-mini',
    lastDetected: null,
    configPath: 'config/content_filter.json',
  },
  {
    id: 'agent-002',
    name: 'Security Monitor',
    status: 'detected',
    model: 'gpt-4o-mini',
    lastDetected: '5 分钟前',
    configPath: 'config/security_monitor.json',
  },
  {
    id: 'agent-003',
    name: 'Input Sanitizer',
    status: 'active',
    model: 'claude-3-opus',
    lastDetected: null,
    configPath: 'config/input_sanitizer.json',
  },
];

function AgentCard({ agent, onRecover }) {
  const statusConfig = {
    active: { label: '正常', class: 'active' },
    inactive: { label: '离线', class: 'inactive' },
    detected: { label: '已检测', class: 'detected' },
  };

  const config = statusConfig[agent.status] || statusConfig.inactive;

  return (
    <div className={styles['AgentsStatusPage-card']}>
      <div className={styles['AgentsStatusPage-cardHeader']}>
        <div className={styles['AgentsStatusPage-cardHeaderLeft']}>
          <div className={styles['AgentsStatusPage-avatar']}>
            {agent.name.charAt(0)}
          </div>
          <div className={styles['AgentsStatusPage-agentInfo']}>
            <h3 className={styles['AgentsStatusPage-agentName']}>{agent.name}</h3>
            <p className={styles['AgentsStatusPage-agentId']}>{agent.id}</p>
          </div>
        </div>
        <div className={styles['AgentsStatusPage-statusBadge'] + ' ' + styles[`AgentsStatusPage-statusBadge-${config.class}`]}>
          <div className={`${styles['AgentsStatusPage-statusDot']} ${config.class}`} />
          {config.label}
        </div>
      </div>

      <div className={styles['AgentsStatusPage-cardBody']}>
        <div className={styles['AgentsStatusPage-infoItem']}>
          <span className={styles['AgentsStatusPage-infoLabel']}>模型</span>
          <span className={styles['AgentsStatusPage-infoValue']}>{agent.model}</span>
        </div>
        <div className={styles['AgentsStatusPage-infoItem']}>
          <span className={styles['AgentsStatusPage-infoLabel']}>配置文件</span>
          <span className={`${styles['AgentsStatusPage-infoValue']} ${styles['AgentsStatusPage-infoValueMono']}`}>
            {agent.configPath}
          </span>
        </div>
        <div className={styles['AgentsStatusPage-infoItem']}>
          <span className={styles['AgentsStatusPage-infoLabel']}>最后检测</span>
          <span className={styles['AgentsStatusPage-infoValue']}>
            {agent.lastDetected || '无'}
          </span>
        </div>
        <div className={styles['AgentsStatusPage-infoItem']}>
          <span className={styles['AgentsStatusPage-infoLabel']}>注册时间</span>
          <span className={styles['AgentsStatusPage-infoValue']}>2026-03-20</span>
        </div>
      </div>

      {agent.status === 'detected' && (
        <div className={styles['AgentsStatusPage-actions']}>
          <button className={styles['AgentsStatusPage-button'] + ' ' + styles['AgentsStatusPage-button-primary']} onClick={() => onRecover(agent)}>
            恢复配置
          </button>
        </div>
      )}

      {agent.status !== 'detected' && (
        <div className={styles['AgentsStatusPage-details']}>
          <div className={styles['AgentsStatusPage-detailRow']}>
            <span className={styles['AgentsStatusPage-detailLabel']}>版本</span>
            <span className={styles['AgentsStatusPage-detailValue']}>v1.2.0</span>
          </div>
          <div className={styles['AgentsStatusPage-detailRow']}>
            <span className={styles['AgentsStatusPage-detailLabel']}>运行时间</span>
            <span className={styles['AgentsStatusPage-detailValue']}>72小时</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AgentsStatus() {
  const [agents, setAgents] = useState(mockAgents);

  function handleRecover(agent) {
    setAgents(agents.map(a => a.id === agent.id ? { ...a, status: 'active', lastDetected: null } : a));
  }

  return (
    <div className={styles['AgentsStatusPage']}>
      <div className={styles['AgentsStatusPage-header']}>
        <div>
          <h1 className={styles['AgentsStatusPage-title']}>Agent 状态</h1>
          <p className={styles['AgentsStatusPage-subtitle']}>监控和管理系统的 Agent 配置</p>
        </div>
      </div>

      {agents.length === 0 ? (
        <div className={styles['AgentsStatusPage-empty']}>
          <div className={styles['AgentsStatusPage-emptyIcon']}>
            <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v2c0 .656-.126 1.283-.356 1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className={styles['AgentsStatusPage-emptyTitle']}>暂无 Agent</h3>
          <p className={styles['AgentsStatusPage-emptyDescription']}>系统中没有注册的 Agent</p>
        </div>
      ) : (
        <div className={styles['AgentsStatusPage-list']}>
          {agents.map(agent => (
            <AgentCard key={agent.id} agent={agent} onRecover={handleRecover} />
          ))}
        </div>
      )}
    </div>
  );
}
