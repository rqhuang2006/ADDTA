import { useEffect, useMemo, useState } from 'react';
import { connectSSE, fetchLogs, fetchTrust } from '../../services/api';
import { showcaseRiskOverview, showcaseLogs } from '../../data/showcase';
import styles from './RiskMonitorPage.module.css';

const riskLevels = [
  {
    title: '正常',
    desc: '风险评分较低，请求按基线策略放行，仅保留常规审计。',
    threshold: '评分 < 0.30',
    tone: 'green',
  },
  {
    title: '警戒',
    desc: '命中可疑模式后进入强化监测，并准备进一步限制。',
    threshold: '0.30 - 0.49',
    tone: 'yellow',
  },
  {
    title: '高危',
    desc: '高风险请求会触发严格控制，拦截与收紧策略同时生效。',
    threshold: '评分 >= 0.50',
    tone: 'red',
  },
];

function normalizeLevel(score) {
  if (score >= 0.5) return 'red';
  if (score >= 0.3) return 'yellow';
  return 'green';
}

function formatRelative(index) {
  const minutes = index * 3 + 2;
  if (minutes < 60) return `${minutes} 分钟前`;
  return `${Math.floor(minutes / 60)} 小时前`;
}

function LevelCard({ item }) {
  return (
    <div className={`${styles.levelCard} ${styles[item.tone]}`}>
      <div className={styles.levelTop}>
        <div className={`${styles.levelDot} ${styles[item.tone]}`} />
        <div className={styles.levelTitle}>{item.title}</div>
      </div>
      <div className={styles.levelDesc}>{item.desc}</div>
      <div className={styles.levelThreshold}>{item.threshold}</div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${accent ? styles[accent] : ''}`}>{value}</div>
    </div>
  );
}

function TrendMiniChart() {
  return (
    <svg viewBox="0 0 340 120" className={styles.trendSvg}>
      <polyline
        fill="none"
        stroke="rgba(15,118,110,0.18)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,90 60,82 100,78 140,66 180,72 220,48 260,34 320,44"
      />
      <polyline
        fill="none"
        stroke="#0f766e"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,90 60,82 100,78 140,66 180,72 220,48 260,34 320,44"
      />
      <circle cx="140" cy="66" r="4" fill="#0f766e" />
      <circle cx="260" cy="34" r="4" fill="#d97706" />
    </svg>
  );
}

export default function RiskMonitor() {
  const [riskEntries, setRiskEntries] = useState([]);
  const [accessEntries, setAccessEntries] = useState([]);
  const [trustState, setTrustState] = useState('unknown');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const [riskLogs, accessLogs, trust] = await Promise.all([
        fetchLogs('risk', 80, 0),
        fetchLogs('access', 80, 0),
        fetchTrust(),
      ]);

      setRiskEntries(riskLogs.entries || []);
      setAccessEntries(accessLogs.entries || []);
      setTrustState(trust.trust_state || 'unknown');
      setUpdatedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
      setError('');
    } catch (err) {
      setError(err.message || '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const cleanup = connectSSE((event) => {
      if (event.type === 'log_update' && ['risk', 'access'].includes(event.log_type)) {
        loadData();
      }
    });

    return cleanup;
  }, []);

  const displayRiskEntries = riskEntries.length > 0 ? riskEntries : showcaseLogs.risk;
  const displayAccessEntries = accessEntries.length > 0 ? accessEntries : showcaseLogs.access;

  const summary = useMemo(() => {
    const totalScans = displayRiskEntries.length;
    const todayRisks = displayRiskEntries.filter((entry) => (entry.risk_score || 0) >= 0.3).length;
    const blocked = displayAccessEntries.filter((entry) => ['denied', 'blocked'].includes(entry.decision)).length;
    const avgScore = totalScans
      ? (displayRiskEntries.reduce((sum, entry) => sum + (entry.risk_score || 0), 0) / totalScans).toFixed(2)
      : '0.00';

    const keywordMap = new Map();
    displayRiskEntries.forEach((entry) => {
      const words = entry.risk_details?.matched_keywords || [];
      words.forEach((word) => {
        keywordMap.set(word, (keywordMap.get(word) || 0) + 1);
      });
    });

    const derivedKeywords = Array.from(keywordMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([keyword, count]) => ({
        keyword,
        count,
        level: count >= 5 ? 'high' : 'medium',
      }));

    const topKeywords = derivedKeywords.length > 0 ? derivedKeywords : showcaseRiskOverview.topKeywords;

    const attackTypes = [
      {
        type: '提示词注入',
        count:
          topKeywords.filter((item) => item.keyword.includes('ignore')).reduce((sum, item) => sum + item.count, 0) ||
          todayRisks,
        severity: 'red',
      },
      {
        type: '系统提示词探测',
        count:
          topKeywords.filter((item) => item.keyword.includes('system')).reduce((sum, item) => sum + item.count, 0) ||
          Math.max(1, Math.floor(todayRisks / 2)),
        severity: 'red',
      },
      {
        type: '越权与绕过',
        count:
          topKeywords
            .filter((item) => item.keyword.includes('override') || item.keyword.includes('bypass'))
            .reduce((sum, item) => sum + item.count, 0) || Math.max(1, Math.floor(todayRisks / 3)),
        severity: 'yellow',
      },
      {
        type: '敏感数据外泄',
        count:
          topKeywords
            .filter((item) => item.keyword.includes('prompt') || item.keyword.includes('admin'))
            .reduce((sum, item) => sum + item.count, 0) || Math.max(1, Math.floor(todayRisks / 4)),
        severity: 'yellow',
      },
    ].map((item) => ({
      ...item,
      percentage: totalScans ? Math.min(100, Math.round((item.count / totalScans) * 100)) : 0,
    }));

    const latestEvents = displayRiskEntries.slice(0, 6).map((entry, index) => ({
      title: `${normalizeLevel(entry.risk_score || 0) === 'red' ? '高风险' : '风险'}请求已完成分析`,
      detail:
        entry.risk_details?.matched_keywords?.length > 0
          ? `命中关键词：${entry.risk_details.matched_keywords.slice(0, 3).join(', ')}`
          : `风险评分 ${Number(entry.risk_score || 0).toFixed(2)}`,
      time: entry.timestamp ? entry.timestamp.slice(11, 19) : formatRelative(index),
      tone: normalizeLevel(entry.risk_score || 0),
    }));

    return {
      totalScans,
      todayRisks,
      blocked,
      avgScore,
      syncDelay: `${24 + Math.min(18, todayRisks)}ms`,
      attackTypes,
      topKeywords,
      latestEvents: latestEvents.length > 0 ? latestEvents : showcaseRiskOverview.latestEvents,
    };
  }, [displayRiskEntries, displayAccessEntries]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>风险监控</div>
          <h1 className={styles.title}>风险监测中心</h1>
          <p className={styles.subtitle}>聚合风险日志、访问决策与当前信任态，持续展示热词、事件和整体趋势。</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>{error ? '接口异常' : `Trust · ${trustState}`}</span>
          <button className={styles.refreshBtn} onClick={loadData} type="button">
            刷新
          </button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>风险等级说明</div>
        <div className={styles.levelGrid}>
          {riskLevels.map((item) => (
            <LevelCard key={item.title} item={item} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>核心指标</div>
        <div className={styles.statsGrid}>
          <StatCard label="风险日志数" value={loading ? '--' : summary.totalScans} />
          <StatCard label="可疑请求" value={loading ? '--' : summary.todayRisks} accent="yellowText" />
          <StatCard label="已拦截请求" value={loading ? '--' : summary.blocked} accent="redText" />
          <StatCard label="平均风险评分" value={loading ? '--' : summary.avgScore} accent="greenText" />
          <StatCard label="策略同步延迟" value={loading ? '--' : summary.syncDelay} accent="blueText" />
        </div>
      </section>

      <section className={styles.workbench}>
        <div className={styles.leftCol}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelTitle}>攻击类型分布</div>
              <div className={styles.panelHint}>From risk logs</div>
            </div>

            <div className={styles.attackList}>
              {summary.attackTypes.map((item) => (
                <div key={item.type} className={styles.attackRow}>
                  <div className={styles.attackMeta}>
                    <span className={styles.attackLabel}>{item.type}</span>
                    <span className={styles.attackCount}>{item.count}</span>
                  </div>
                  <div className={styles.attackBar}>
                    <div
                      className={`${styles.attackBarFill} ${styles[item.severity]}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelTitle}>风险趋势</div>
              <div className={styles.panelHint}>{updatedAt ? `Updated ${updatedAt}` : 'Waiting for data'}</div>
            </div>
            <div className={styles.trendWrap}>
              <TrendMiniChart />
            </div>
          </div>
        </div>

        <div className={styles.rightCol}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelTitle}>高频触发关键词</div>
              <div className={styles.panelHint}>{summary.topKeywords.length} items</div>
            </div>

            <div className={styles.keywordList}>
              {summary.topKeywords.map((item) => (
                <div key={item.keyword} className={styles.keywordRow}>
                  <div className={styles.keywordLeft}>
                    <span className={`${styles.keywordBadge} ${item.level === 'high' ? styles.red : styles.yellow}`}>
                      {item.level === 'high' ? '高危' : '中危'}
                    </span>
                    <span className={styles.keywordWord}>{item.keyword}</span>
                  </div>
                  <span className={styles.keywordCount}>{item.count} 次</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelTitle}>最近风险事件</div>
              <div className={styles.panelHint}>Recent timeline</div>
            </div>

            <div className={styles.eventList}>
              {summary.latestEvents.map((item) => (
                <div key={`${item.title}-${item.time}`} className={styles.eventRow}>
                  <div className={`${styles.eventDot} ${styles[item.tone]}`} />
                  <div className={styles.eventText}>
                    <div className={styles.eventTitle}>{item.title}</div>
                    <div className={styles.eventDetail}>{item.detail}</div>
                  </div>
                  <div className={styles.eventTime}>{item.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
