import { useState, useEffect, useRef } from 'react';
import { fetchLogs } from '../../services/api';
import styles from './LogsPage.module.css';

const LOG_TYPES = [
  {
    id: 'requests',
    label: '请求日志',
    short: 'Requests',
  },
  {
    id: 'access',
    label: '访问日志',
    short: 'Access',
  },
  {
    id: 'risk',
    label: '风险日志',
    short: 'Risk',
  },
];

const FIELD_LABELS = {
  Model: '模型',
  Decision: '决策',
  Reason: '原因',
  Score: '评分',
  Keywords: '关键词',
  Event: '事件',
  User: '用户',
  Ip: 'IP',
};

function getLogState(log, type) {
  if (type === 'requests') {
    const trust = log.risk_result?.trust_state || 'unknown';
    if (trust === 'danger' || trust === 'red') return 'red';
    if (trust === 'warning' || trust === 'yellow') return 'yellow';
    if (trust === 'normal' || trust === 'green') return 'green';
    return 'blue';
  }

  if (type === 'access') {
    const decision = log.decision || '';
    if (decision === 'denied') return 'red';
    if (decision === 'allowed') return 'green';
    return 'yellow';
  }

  if (type === 'risk') {
    const state = log.risk_state || 'unknown';
    if (state === 'danger' || state === 'red') return 'red';
    if (state === 'warning' || state === 'yellow') return 'yellow';
    return 'blue';
  }

  return 'blue';
}

function formatTime(ts) {
  return ts ? ts.slice(11, 19) : '--:--:--';
}

function buildSummary(log, type) {
  if (type === 'requests') {
    const model = log.model || 'unknown';
    const score = log.risk_result?.score;
    const keywords = log.risk_result?.details?.matched_keywords?.slice(0, 2) || [];

    return [
      { label: '模型', value: model },
      score !== undefined ? { label: '评分', value: score.toFixed(2) } : null,
      keywords.length > 0 ? { label: '关键词', value: keywords.join(', ') } : null,
    ].filter(Boolean);
  }

  if (type === 'access') {
    const decision = log.decision || 'unknown';
    const model = log.model || 'unknown';
    const reason = log.reason || '';

    return [
      { label: '模型', value: model },
      { label: '决策', value: decision === 'allowed' ? '允许' : decision === 'denied' ? '拒绝' : decision },
      reason ? { label: '原因', value: reason } : null,
    ].filter(Boolean);
  }

  if (type === 'risk') {
    const score = log.risk_score;
    const keywords = log.risk_details?.matched_keywords?.slice(0, 2) || [];

    return [
      score !== undefined ? { label: '评分', value: score.toFixed(2) } : null,
      keywords.length > 0 ? { label: '关键词', value: keywords.join(', ') } : null,
    ].filter(Boolean);
  }

  return [];
}

function LogEntry({ log, type, onClick }) {
  const state = getLogState(log, type);
  const summary = buildSummary(log, type);

  return (
    <div className={styles.entry} onClick={() => onClick(log)}>
      <div className={styles.entryLeft}>
        <div className={styles.entryTime}>{formatTime(log.timestamp)}</div>
        <div className={`${styles.entryDot} ${styles[state]}`} />
      </div>

      <div className={styles.entryContent}>
        <div className={styles.entrySummary}>
          {summary.map((item, i) => (
            <div key={i} className={styles.entryItem}>
              <span className={styles.entryItemLabel}>{item.label}</span>
              <span className={styles.entryItemValue}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.entryArrow}>›</div>
    </div>
  );
}

function EmptyState({ type }) {
  const typeConfig = LOG_TYPES.find((t) => t.id === type);

  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>∅</div>
      <h3 className={styles.emptyTitle}>暂无日志</h3>
      <p className={styles.emptyDescription}>当前没有 {typeConfig?.label}，新的日志会显示在这里。</p>
    </div>
  );
}

function LogDetailModal({ log, onClose }) {
  const formatKey = (key) => {
    return FIELD_LABELS[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const renderValue = (value) => {
    if (value === null) {
      return <span className={styles.jsonMuted}>null</span>;
    }
    if (value === undefined) {
      return <span className={styles.jsonMuted}>undefined</span>;
    }
    if (typeof value === 'boolean') {
      return <span className={styles.jsonBoolean}>{String(value)}</span>;
    }
    if (typeof value === 'number') {
      return <span className={styles.jsonNumber}>{String(value)}</span>;
    }
    if (typeof value === 'string') {
      return <span className={styles.jsonString}>{value}</span>;
    }
    if (Array.isArray(value)) {
      if (value.length === 0) return <span className={styles.jsonMuted}>[]</span>;
      return (
        <div className={styles.jsonNested}>
          {value.map((item, index) => (
            <div key={index} className={styles.jsonRow}>
              <span className={styles.jsonKey}>{index}</span>
              <span className={styles.jsonColon}>:</span>
              <span>{renderValue(item)}</span>
            </div>
          ))}
        </div>
      );
    }
    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 0) return <span className={styles.jsonMuted}>{'{}'}</span>;
      return (
        <div className={styles.jsonNested}>
          {keys.map((key) => (
            <div key={key} className={styles.jsonRow}>
              <span className={styles.jsonKey}>{formatKey(key)}</span>
              <span className={styles.jsonColon}>:</span>
              <span>{renderValue(value[key])}</span>
            </div>
          ))}
        </div>
      );
    }
    return <span>{String(value)}</span>;
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>日志详情</h2>
            <p className={styles.modalSubtitle}>{log.timestamp || '无时间戳'}</p>
          </div>
          <button className={styles.modalClose} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          {Object.entries(log).map(([key, value]) => (
            <div key={key} className={styles.modalField}>
              <div className={styles.modalFieldKey}>{formatKey(key)}</div>
              <div className={styles.modalFieldValue}>{renderValue(value)}</div>
            </div>
          ))}
        </div>

        <div className={styles.modalFooter}>
          <button
            className={styles.secondaryButton}
            onClick={() => navigator.clipboard.writeText(JSON.stringify(log, null, 2))}
          >
            复制 JSON
          </button>
          <button className={styles.primaryButton} onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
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
  const [keyword, setKeyword] = useState('');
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
      setLogs((prev) => (reset ? entries : [...prev, ...entries]));
      setHasMore(entries.length === 50);
      offsetRef.current = (reset ? 0 : offsetRef.current) + entries.length;
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleScroll(e) {
    const bottom = e.target.scrollHeight - e.target.scrollTop <= e.target.clientHeight + 100;
    if (bottom && hasMore && !loading) {
      loadLogs();
    }
  }

  const filteredLogs = logs.filter((log) => {
    if (!keyword.trim()) return true;
    const text = JSON.stringify(log).toLowerCase();
    return text.includes(keyword.toLowerCase());
  });

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>日志中心</div>
          <h1 className={styles.title}>日志查看</h1>
          <p className={styles.subtitle}>查看与分析系统活动日志，快速定位风险与访问行为</p>
        </div>

        <div className={styles.headerMeta}>
          <span className={styles.recordTag}>{filteredLogs.length} 条记录</span>
          <button className={styles.refreshBtn} onClick={() => loadLogs(true)}>
            刷新
          </button>
        </div>
      </div>

      {/* 控制栏 */}
      <div className={styles.controlCard}>
        <div className={styles.typeSelector}>
          {LOG_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setLogType(type.id)}
              className={`${styles.typeButton} ${logType === type.id ? styles.activeType : ''}`}
            >
              <span>{type.label}</span>
              <span className={styles.typeShort}>{type.short}</span>
            </button>
          ))}
        </div>

        <div className={styles.filterRow}>
          <input
            className={styles.searchInput}
            placeholder="搜索日志内容、模型、关键词..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>

      {/* 日志主体 */}
      <div className={styles.logCard}>
        {error && (
          <div className={styles.errorCard}>
            <div className={styles.errorTitle}>加载失败</div>
            <div className={styles.errorMessage}>{error}</div>
            <button className={styles.refreshBtn} onClick={() => loadLogs(true)}>
              重试
            </button>
          </div>
        )}

        {!error && filteredLogs.length === 0 && !loading && <EmptyState type={logType} />}

        {!error && filteredLogs.length > 0 && (
          <div ref={containerRef} onScroll={handleScroll} className={styles.logList}>
            {filteredLogs.map((log, i) => (
              <LogEntry key={i} log={log} type={logType} onClick={setExpandedLog} />
            ))}

            {loading && (
              <div className={styles.loading}>加载中...</div>
            )}

            {!hasMore && !loading && (
              <div className={styles.endMessage}>已加载全部日志</div>
            )}
          </div>
        )}
      </div>

      {expandedLog && <LogDetailModal log={expandedLog} onClose={() => setExpandedLog(null)} />}
    </div>
  );
}