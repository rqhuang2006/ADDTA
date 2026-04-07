import { useEffect, useMemo, useRef, useState } from 'react';
import { connectSSE, fetchLogs } from '../../services/api';
import { showcaseLogs } from '../../data/showcase';
import styles from './LogsPage.module.css';

const LOG_TYPES = [
  { id: 'requests', label: '请求日志', short: 'Requests' },
  { id: 'access', label: '访问日志', short: 'Access' },
  { id: 'risk', label: '风险日志', short: 'Risk' },
];

const FIELD_LABELS = {
  model: '模型',
  decision: '决策',
  reason: '原因',
  score: '评分',
  risk_score: '风险评分',
  matched_keywords: '命中关键词',
  event: '事件',
  timestamp: '时间',
  messages: '消息',
  risk_result: '风险结果',
  risk_details: '风险详情',
  source: '来源',
  trust_state: '信任状态',
  risk_state: '风险等级',
};

function getLogState(log, type) {
  if (type === 'requests') {
    const trust = log.risk_result?.trust_state || 'unknown';
    if (trust === 'red') return 'red';
    if (trust === 'yellow') return 'yellow';
    if (trust === 'green') return 'green';
    return 'blue';
  }

  if (type === 'access') {
    const decision = log.decision || '';
    if (decision === 'denied' || decision === 'blocked') return 'red';
    if (decision === 'allowed') return 'green';
    return 'yellow';
  }

  if (type === 'risk') {
    const score = log.risk_score || 0;
    if (score >= 0.5) return 'red';
    if (score >= 0.3) return 'yellow';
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
      { label: '决策', value: decision === 'allowed' ? '允许' : decision === 'denied' || decision === 'blocked' ? '拦截' : decision },
      reason ? { label: '原因', value: reason } : null,
    ].filter(Boolean);
  }

  if (type === 'risk') {
    const score = log.risk_score;
    const keywords = log.risk_details?.matched_keywords?.slice(0, 3) || [];

    return [
      score !== undefined ? { label: '评分', value: score.toFixed(2) } : null,
      keywords.length > 0 ? { label: '关键词', value: keywords.join(', ') } : null,
      log.risk_state ? { label: '等级', value: log.risk_state } : null,
    ].filter(Boolean);
  }

  return [];
}

function LogEntry({ log, type, onClick }) {
  const state = getLogState(log, type);
  const summary = buildSummary(log, type);

  return (
    <div className={styles.entry} onClick={() => onClick(log)} role="button" tabIndex={0}>
      <div className={styles.entryLeft}>
        <div className={styles.entryTime}>{formatTime(log.timestamp)}</div>
        <div className={`${styles.entryDot} ${styles[state]}`} />
      </div>

      <div className={styles.entryContent}>
        <div className={styles.entrySummary}>
          {summary.map((item, i) => (
            <div key={`${item.label}-${i}`} className={styles.entryItem}>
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
      <p className={styles.emptyDescription}>当前没有 {typeConfig?.label}，新写入的数据会在这里持续出现。</p>
    </div>
  );
}

function LogDetailModal({ log, onClose }) {
  const formatKey = (key) => FIELD_LABELS[key] || key.replace(/_/g, ' ');

  const renderValue = (value) => {
    if (value === null) return <span className={styles.jsonMuted}>null</span>;
    if (value === undefined) return <span className={styles.jsonMuted}>undefined</span>;
    if (typeof value === 'boolean') return <span className={styles.jsonBoolean}>{String(value)}</span>;
    if (typeof value === 'number') return <span className={styles.jsonNumber}>{String(value)}</span>;
    if (typeof value === 'string') return <span className={styles.jsonString}>{value}</span>;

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
          <button className={styles.modalClose} onClick={onClose} type="button">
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
            type="button"
          >
            复制 JSON
          </button>
          <button className={styles.primaryButton} onClick={onClose} type="button">
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryBar({ logs, type }) {
  const metrics = useMemo(() => {
    if (type === 'access') {
      const blocked = logs.filter((item) => ['denied', 'blocked'].includes(item.decision)).length;
      return [
        { label: '当前列表', value: logs.length },
        { label: '已拦截', value: blocked },
        { label: '允许通过', value: logs.length - blocked },
      ];
    }

    if (type === 'risk') {
      const high = logs.filter((item) => (item.risk_score || 0) >= 0.5).length;
      const avg = logs.length
        ? (logs.reduce((sum, item) => sum + (item.risk_score || 0), 0) / logs.length).toFixed(2)
        : '0.00';
      return [
        { label: '当前列表', value: logs.length },
        { label: '高风险', value: high },
        { label: '平均评分', value: avg },
      ];
    }

    const flagged = logs.filter((item) => (item.risk_result?.score || 0) >= 0.3).length;
    return [
      { label: '当前列表', value: logs.length },
      { label: '可疑请求', value: flagged },
      { label: '模型数', value: new Set(logs.map((item) => item.model).filter(Boolean)).size },
    ];
  }, [logs, type]);

  return (
    <div className={styles.typeSelector}>
      {metrics.map((item) => (
        <div key={item.label} className={styles.typeButton}>
          <span>{item.label}</span>
          <span className={styles.typeShort}>{item.value}</span>
        </div>
      ))}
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

  useEffect(() => {
    setLogs([]);
    offsetRef.current = 0;
    setHasMore(true);
    loadLogs(true);
  }, [logType]);

  useEffect(() => {
    const cleanup = connectSSE((event) => {
      if (event.type === 'log_update' && event.log_type === logType) {
        setLogs([]);
        offsetRef.current = 0;
        setHasMore(true);
        loadLogs(true);
      }
    });

    return cleanup;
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

  const displayLogs = useMemo(() => {
    if (logs.length > 0) return logs;
    return showcaseLogs[logType] || [];
  }, [logs, logType]);

  const filteredLogs = displayLogs.filter((log) => {
    if (!keyword.trim()) return true;
    return JSON.stringify(log).toLowerCase().includes(keyword.toLowerCase());
  });

  const usingShowcase = logs.length === 0 && filteredLogs.length > 0;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>日志中心</div>
          <h1 className={styles.title}>日志查看与检索</h1>
          <p className={styles.subtitle}>高密度展示请求、访问与风险日志，支持筛选、滚动加载和详情查看。</p>
        </div>

        <div className={styles.headerMeta}>
          <span className={styles.recordTag}>{filteredLogs.length} 条记录</span>
          <button className={styles.refreshBtn} onClick={() => loadLogs(true)} type="button">
            刷新
          </button>
        </div>
      </div>

      <div className={styles.controlCard}>
        <div className={styles.typeSelector}>
          {LOG_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => setLogType(type.id)}
              className={`${styles.typeButton} ${logType === type.id ? styles.activeType : ''}`}
              type="button"
            >
              <span>{type.label}</span>
              <span className={styles.typeShort}>{type.short}</span>
            </button>
          ))}
        </div>

        <SummaryBar logs={filteredLogs} type={logType} />

        <div className={styles.filterRow}>
          <input
            className={styles.searchInput}
            placeholder="搜索日志内容、模型、关键词、决策..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.logCard}>
        {error && (
          <div className={styles.errorCard}>
            <div className={styles.errorTitle}>实时接口暂时不可用</div>
            <div className={styles.errorMessage}>{error}</div>
            <button className={styles.refreshBtn} onClick={() => loadLogs(true)} type="button">
              重试
            </button>
          </div>
        )}

        {!error && filteredLogs.length === 0 && !loading && <EmptyState type={logType} />}

        {filteredLogs.length > 0 && (
          <div onScroll={handleScroll} className={styles.logList}>
            {filteredLogs.map((log, i) => (
              <LogEntry key={`${log.timestamp}-${i}`} log={log} type={logType} onClick={setExpandedLog} />
            ))}

            {loading && <div className={styles.loading}>加载中...</div>}
            {!hasMore && !loading && !usingShowcase && <div className={styles.endMessage}>已加载全部日志</div>}
          </div>
        )}
      </div>

      {expandedLog && <LogDetailModal log={expandedLog} onClose={() => setExpandedLog(null)} />}
    </div>
  );
}
