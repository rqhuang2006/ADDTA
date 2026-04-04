import { useState, useEffect, useRef } from 'react';
import { fetchLogs } from '../services/api';

const LOG_TYPES = [
  { id: 'requests', label: '请求日志', icon: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
    </svg>
  )},
  { id: 'access', label: '访问日志', icon: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  )},
  { id: 'risk', label: '风险日志', icon: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  )},
];

const STATE_COLORS = {
  green: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
  yellow: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20' },
  red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  unknown: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' },
};

// 字段名中文映射
const FIELD_LABELS = {
  'Model': '模型',
  'Event': '事件',
  'Score': '评分',
  'Keywords': '关键词',
  'Decision': '决策',
  'Reason': '原因',
  'User': '用户',
  'Ip': 'IP地址',
  'Response Time': '响应时间',
};

function LogEntry({ log, type, onClick, index }) {
  const formatTime = (ts) => ts ? ts.slice(11, 19) : '';

  let summary = [];
  let state = 'unknown';

  if (type === 'requests') {
    const event = log.event || 'request';
    const model = log.model || 'unknown';
    const risk = log.risk_result;
    state = risk?.trust_state || 'unknown';
    const score = risk?.score;
    const keywords = risk?.details?.matched_keywords?.slice(0, 2) || [];

    summary = [
      { label: '模型', value: model, type: 'secondary' },
      score !== undefined && { label: '评分', value: score.toFixed(2), type: state },
      keywords.length && { label: '关键词', value: keywords.join(', '), type: 'secondary' },
    ].filter(Boolean);
  }
  else if (type === 'access') {
    const decision = log.decision || '';
    const model = log.model || 'unknown';
    const reason = log.reason || '';

    state = decision === 'allowed' ? 'green' : decision === 'denied' ? 'red' : 'yellow';
    summary = [
      { label: '模型', value: model, type: 'secondary' },
      { label: '决策', value: decision === 'allowed' ? '允许' : decision === 'denied' ? '拒绝' : decision, type: state },
      reason && { label: '原因', value: reason, type: 'secondary' },
    ].filter(Boolean);
  }
  else if (type === 'risk') {
    const event = log.event || 'risk_analysis';
    state = log.risk_state || 'unknown';
    const score = log.risk_score;
    const keywords = log.risk_details?.matched_keywords?.slice(0, 2) || [];

    summary = [
      score !== undefined && { label: '评分', value: score.toFixed(2), type: state },
      keywords.length && { label: '关键词', value: keywords.join(', '), type: 'secondary' },
    ].filter(Boolean);
  }

  const colors = STATE_COLORS[state] || STATE_COLORS.unknown;

  return (
    <div
      onClick={onClick}
      className="group flex items-center gap-4 py-3 px-4 hover:bg-white/5 rounded-lg cursor-pointer transition-all duration-200 border border-transparent hover:border-white/5 fade-in"
      style={{ animationDelay: `${index * 30}ms` }}
    >
      {/* Time */}
      <div className="text-gray-500 text-sm font-mono w-16 flex-shrink-0">
        {formatTime(log.timestamp)}
      </div>

      {/* State indicator */}
      <div className={`w-2 h-2 rounded-full ${colors.bg.replace('/10', '/40')} ${colors.text.replace('text-', 'bg-')} flex-shrink-0`} />

      {/* Summary items */}
      <div className="flex items-center gap-3 flex-1 overflow-hidden">
        {summary.map((item, i) => (
          <div
            key={i}
            className={`flex items-center gap-1.5 text-sm ${
              item.type === 'secondary' ? 'text-gray-400' :
              item.type === 'green' ? 'text-green-400' :
              item.type === 'yellow' ? 'text-yellow-400' :
              item.type === 'red' ? 'text-red-400' :
              'text-gray-400'
            }`}
          >
            <span className="text-gray-600">{item.label}:</span>
            <span className="font-medium truncate max-w-[120px]">{item.value}</span>
          </div>
        ))}
      </div>

      {/* Expand icon */}
      <div className="text-gray-600 group-hover:text-gray-400 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
}

function LogDetailModal({ log, onClose }) {
  const formatKey = (key) => {
    return FIELD_LABELS[key] || key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderValue = (value, depth = 0) => {
    if (value === null) return <span className="text-gray-500 italic">null</span>;
    if (value === undefined) return <span className="text-gray-500 italic">undefined</span>;

    if (typeof value === 'boolean') {
      return (
        <span className={value ? 'text-green-400' : 'text-red-400'}>
          {value ? 'true' : 'false'}
        </span>
      );
    }

    if (typeof value === 'number') {
      return <span className="text-purple-400">{value}</span>;
    }

    if (typeof value === 'string') {
      if (value.length > 100) {
        return <span className="text-gray-300">{value.slice(0, 100)}...</span>;
      }
      return <span className="text-gray-300">{value}</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="text-gray-500 italic">[]</span>;
      return (
        <div className="ml-4">
          {value.map((item, i) => (
            <div key={i} className="py-0.5">
              <span className="text-gray-600">{i}:</span>
              {renderValue(item, depth + 1)}
            </div>
          ))}
        </div>
      );
    }

    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 0) return <span className="text-gray-500 italic">{{}}</span>;

      // Highlight important keys
      const importantKeys = ['trust_state', 'risk_state', 'score', 'decision', 'matched_keywords'];
      const sortedKeys = [
        ...keys.filter(k => importantKeys.some(ik => k.includes(ik))),
        ...keys.filter(k => !importantKeys.some(ik => k.includes(ik)))
      ];

      return (
        <div className="ml-4 space-y-1">
          {sortedKeys.map((key) => (
            <div key={key}>
              <span className={`font-medium ${
                key.includes('state') || key.includes('decision')
                  ? key.includes('green') || key === 'allowed'
                    ? 'text-green-400'
                    : key.includes('yellow')
                      ? 'text-yellow-400'
                      : key.includes('red') || key === 'denied'
                        ? 'text-red-400'
                      : 'text-gray-400'
                  : 'text-gray-500'
              }`}>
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      onClick={onClose}
    >
      <div
        className="modal-content bg-[#1c1c1e] rounded-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden border border-white/10 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div>
            <h3 className="text-xl font-semibold text-white">日志详情</h3>
            <p className="text-gray-500 text-sm mt-1">{log.timestamp}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="font-mono text-sm space-y-2">
            {Object.entries(log).map(([key, value]) => (
              <div key={key} className="py-2 border-b border-white/5 last:border-0">
                {renderValue({ [key]: value })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 flex justify-end gap-3">
          <button
            onClick={() => navigator.clipboard.writeText(JSON.stringify(log, null, 2))}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-sm"
          >
            复制 JSON
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-white font-semibold mb-2">{title}</h3>
      <p className="text-gray-500 text-center max-w-sm">{description}</p>
    </div>
  );
}

export default function LogViewer({ onNewLog }) {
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

  useEffect(() => {
    if (onNewLog && logType === onNewLog.type) {
      setLogs((prev) => [onNewLog.entry, ...prev].slice(0, 100));
    }
  }, [onNewLog, logType]);

  async function loadLogs(reset = false) {
    setLoading(true);
    try {
      const data = await fetchLogs(logType, 50, reset ? 0 : offsetRef.current);
      const entries = data.entries || [];
      setLogs((prev) => reset ? entries : [...prev, ...entries]);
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

  const currentTypeConfig = LOG_TYPES.find(t => t.id === logType);

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 fade-in">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-3xl font-semibold text-white">日志查看</h2>
            <p className="text-gray-500">查看和分析系统活动日志</p>
          </div>
          <div className="text-gray-500 text-sm">
            {logs.length} 条记录
          </div>
        </div>
      </div>

      {/* Type Selector */}
      <div className="flex gap-2 mb-6 fade-in" style={{ animationDelay: '100ms' }}>
        {LOG_TYPES.map((type) => {
          const isActive = logType === type.id;
          return (
            <button
              key={type.id}
              onClick={() => setLogType(type.id)}
              className={`
                relative px-4 py-2.5 rounded-xl text-sm font-medium
                flex items-center gap-2 overflow-hidden
                transition-all duration-250
                ${isActive
                  ? 'text-white'
                  : 'text-gray-400 hover:text-white'
                }
              `}
            >
              {isActive && (
                <div className="absolute inset-0 bg-purple-600/90 scale-in" />
              )}
              {!isActive && (
                <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity" />
              )}
              <span className="relative flex items-center gap-2">
                <span className={isActive ? 'text-white' : 'text-gray-600'}>{type.icon}</span>
                {type.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Logs Container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto bg-[#1c1c1e] rounded-2xl border border-white/5"
      >
        {error && (
          <div className="p-6">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
              <p className="text-red-400 mb-4">{error}</p>
              <button
                onClick={() => loadLogs(true)}
                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
              >
                重试
              </button>
            </div>
          </div>
        )}

        {!error && logs.length === 0 && !loading && (
          <EmptyState
            icon={
              <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            title="暂无日志"
            description={`暂无${currentTypeConfig?.label}。新日志将在此显示。`}
          />
        )}

        {!error && logs.map((log, i) => (
          <LogEntry
            key={i}
            log={log}
            type={logType}
            index={i}
            onClick={() => setExpandedLog(log)}
          />
        ))}

        {loading && logs.length > 0 && (
          <div className="p-4 text-center">
            <div className="spinner w-6 h-6 mx-auto" />
          </div>
        )}

        {!hasMore && logs.length > 0 && (
          <div className="p-4 text-center text-gray-600 text-sm">
            已加载全部日志
          </div>
        )}
      </div>

      {expandedLog && (
        <LogDetailModal log={expandedLog} onClose={() => setExpandedLog(null)} />
      )}
    </div>
  );
}
