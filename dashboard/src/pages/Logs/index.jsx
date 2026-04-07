import { useState, useEffect, useRef } from 'react';
import { fetchLogs } from '../../services/api';
import styles from './LogsPage.module.css';

const LOG_TYPES = [
  {
    id: 'requests',
    label: '请求日志',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
      </svg>
    ),
  },
  {
    id: 'access',
    label: '访问日志',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    ),
  },
  {
    id: 'risk',
    label: '风险日志',
    icon: (
      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
];

// 字段名映射
const FIELD_LABELS = {
  'Model': '模型',
  'Decision': '决策',
  'Reason': '原因',
  'Score': '评分',
  'Keywords': '关键词',
  'Event': '事件',
  'User': '用户',
  'Ip': 'IP',
};

function LogEntry({ log, type, onClick }) {
  const formatTime = (ts) => ts ? ts.slice(11, 19) : '';
  let state = 'unknown';
  let summary = [];

  if (type === 'requests') {
    const model = log.model || 'unknown';
    const risk = log.risk_result;
    state = risk?.trust_state || 'unknown';
    const score = risk?.score;
    const keywords = risk?.details?.matched_keywords?.slice(0, 2) || [];

    summary = [
      { label: '模型', value: model },
      score !== undefined && { label: '评分', value: score.toFixed(2), color: state },
      keywords.length > 0 && { label: '关键词', value: keywords.join(', ') },
    ].filter(Boolean);
  } else if (type === 'access') {
    const decision = log.decision || '';
    const model = log.model || 'unknown';
    state = decision === 'allowed' ? 'green' : decision === 'denied' ? 'red' : 'yellow';
    const reason = log.reason || '';

    summary = [
      { label: '模型', value: model },
      { label: '决策', value: decision === 'allowed' ? '允许' : decision === 'denied' ? '拒绝' : decision, color: state },
      reason && { label: '原因', value: reason },
    ].filter(Boolean);
  } else if (type === 'risk') {
    state = log.risk_state || 'unknown';
    const score = log.risk_score;
    const keywords = log.risk_details?.matched_keywords?.slice(0, 2) || [];

    summary = [
      score !== undefined && { label: '评分', value: score.toFixed(2), color: state },
      keywords.length > 0 && { label: '关键词', value: keywords.join(', ') },
    ].filter(Boolean);
  }

  return (
    <div className={styles['LogsPage-entry']} onClick={() => onClick(log)}>
      <span className={styles['LogsPage-entryTime']}>{formatTime(log.timestamp)}</span>
      <div className={`${styles['LogsPage-entryDot']} ${state}`} />
      <div className={styles['LogsPage-entrySummary']}>
        {summary.map((item, i) => (
          <div key={i} className={styles['LogsPage-entryItem']}>
            <span className={styles['LogsPage-entryItemLabel']}>{item.label}:</span>
            <span className={`${styles['LogsPage-entryItemValue']} ${item.color || ''}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
      <svg className={styles['LogsPage-entryExpand']} width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </div>
  );
}

function LogDetailModal({ log, onClose }) {
  const formatKey = (key) => {
    return FIELD_LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderValue = (value, depth = 0) => {
    if (value === null) return <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>null</span>;
    if (value === undefined) return <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>undefined</span>;
    if (typeof value === 'boolean') return <span className={styles['LogsPage-modalJsonBoolean']}>{String(value)}</span>;
    if (typeof value === 'number') return <span className={styles['LogsPage-modalJsonNumber']}>{String(value)}</span>;
    if (typeof value === 'string') return <span className={styles['LogsPage-modalJsonString']}>{value.length > 100 ? value.slice(0, 100) + '...' : value}</span>;
    if (Array.isArray(value)) {
      if (value.length === 0) return <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>[]</span>;
      return (
        <div style={{ marginLeft: '16px' }}>
          {value.map((item, i) => (
            <div key={i}>
              <span style={{ color: 'var(--color-text-tertiary)' }}>{i}:</span>
              {renderValue(item, depth + 1)}
            </div>
          ))}
        </div>
      );
    }
    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 0) return <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}> {{}}</span>;
      const importantKeys = ['trust_state', 'risk_state', 'score', 'decision', 'matched_keywords'];
      const sortedKeys = [...keys.filter(k => importantKeys.some(ik => k.includes(ik))), ...keys.filter(k => !importantKeys.some(ik => k.includes(ik)))];
      return (
        <div style={{ marginLeft: '16px' }}>
          {sortedKeys.map((key) => (
            <div key={key}>
              <span className={`${styles['LogsPage-modalJsonKey']} ${key.includes('state') || key.includes('decision') ? styles['LogsPage-modalJsonKey-highlight'] : ''}`}>
                {formatKey(key)}:
              </span>
              {renderValue(value[key], depth + 1)}
            </div>
          ))}
        </div>
      );
    }
    return String(value);
  };

  return (
    <div className={styles['LogsPage-modalOverlay']} onClick={onClose}>
      <div className={styles['LogsPage-modalContent']} onClick={e => e.stopPropagation()}>
        <div className={styles['LogsPage-modalHeader']}>
          <div>
            <h2 className={styles['LogsPage-modalTitle']}>日志详情</h2>
            <p className={styles['LogsPage-modalTimestamp']}>{log.timestamp}</p>
          </div>
          <button className={styles['LogsPage-modalClose']} onClick={onClose}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className={styles['LogsPage-modalBody']}>
          <div className={styles['LogsPage-modalJson']}>
            {Object.entries(log).map(([key, value]) => (
              <div key={key} style={{ paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {renderValue({ [key]: value })}
              </div>
            ))}
          </div>
        </div>
        <div className={styles['LogsPage-modalFooter']}>
          <button
            className={styles['LogsPage-modalButton']}
            onClick={() => navigator.clipboard.writeText(JSON.stringify(log, null, 2))}
          >
            复制 JSON
          </button>
          <button className={styles['LogsPage-modalButton'] + ' ' + styles['LogsPage-modalButton-primary']} onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ type }) {
  const typeConfig = LOG_TYPES.find(t => t.id === type);
  return (
    <div className={styles['LogsPage-empty']}>
      <div className={styles['LogsPage-emptyIcon']}>
        <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className={styles['LogsPage-emptyTitle']}>暂无日志</h3>
      <p className={styles['LogsPage-emptyDescription']}>暂无{typeConfig?.label}。新日志将在此显示。</p>
    </div>
  );
}

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [logType, setLogType] = useState('requests');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [expandedLog, setExpandedLog] = useState(null);
  const offsetRef = useRef(0);
  const containerRef = useRef(null);

  useEffect(() => {
    setLogs([]);
    offsetRef.current = 0;
    setHasMore(true);
    loadLogs(true);
  }, [logType]);

  async function loadLogs(reset = false) {
    setLoading(true);
    try {
      const data = await fetchLogs(logType, 50, reset ? 0 : offsetRef.current);
      const entries = data.entries || [];
      setLogs(prev => reset ? entries : [...prev, ...entries]);
      setHasMore(entries.length === 50);
      offsetRef.current += entries.length;
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleScroll(e) {
    const bottom = e.target.scrollHeight - e.target.scrollTop <= e.target.clientHeight + 100;
    if (bottom && hasMore && !loading) loadLogs();
  }

  return (
    <div className={styles['LogsPage']}>
      <div className={styles['LogsPage-header']}>
        <div className={styles['LogsPage-meta']}>
          <div>
            <h1 className={styles['LogsPage-title']}>日志查看</h1>
            <p className={styles['LogsPage-subtitle']}>查看和分析系统活动日志</p>
          </div>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>
            {logs.length} 条记录
          </div>
        </div>
      </div>

      <div className={styles['LogsPage-typeSelector']}>
        {LOG_TYPES.map(type => (
          <button
            key={type.id}
            onClick={() => setLogType(type.id)}
            className={`${styles['LogsPage-typeButton']} ${logType === type.id ? styles['LogsPage-typeButton-active'] : ''}`}
          >
            <span>{type.icon}</span>
            <span>{type.label}</span>
          </button>
        ))}
      </div>

      <div ref={containerRef} onScroll={handleScroll} className={styles['LogsPage-container']}>
        {error && (
          <div className={styles['LogsPage-error']}>
            <div className={styles['LogsPage-errorCard']}>
              <p className={styles['LogsPage-errorMessage']}>{error}</p>
              <button className={styles['LogsPage-retryButton']} onClick={() => loadLogs(true)}>重试</button>
            </div>
          </div>
        )}

        {!error && logs.length === 0 && !loading && <EmptyState type={logType} />}

        {!error && logs.map((log, i) => (
          <LogEntry key={i} log={log} type={logType} onClick={setExpandedLog} />
        ))}

        {loading && logs.length > 0 && (
          <div className={styles['LogsPage-loading']}>
            <div className={styles['LogsPage-spinner']} />
          </div>
        )}

        {!hasMore && logs.length > 0 && (
          <div className={styles['LogsPage-endMessage']}>已加载全部日志</div>
        )}
      </div>

      {expandedLog && <LogDetailModal log={expandedLog} onClose={() => setExpandedLog(null)} />}
    </div>
  );
}
