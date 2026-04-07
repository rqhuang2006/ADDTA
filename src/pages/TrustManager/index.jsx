import { useEffect, useMemo, useState } from 'react';
import { fetchLogs, fetchTrust, updateTrust } from '../../services/api';
import styles from './TrustManagerPage.module.css';

const trustModes = [
  {
    id: 'green',
    title: '正常',
    heroTitle: '基线运行',
    shortLabel: '稳态',
    desc: '按基线策略放行，并保留完整审计记录。',
    tone: 'green',
    policy: '默认放行 + 基础审计',
  },
  {
    id: 'yellow',
    title: '警戒',
    heroTitle: '强化监测',
    shortLabel: '告警',
    desc: '进入强化监测，追加评分、留痕和部分限制。',
    tone: 'yellow',
    policy: '强化监控 + 部分限流',
  },
  {
    id: 'red',
    title: '高危',
    heroTitle: '严格防护',
    shortLabel: '阻断',
    desc: '切换到严格访问控制和自动拦截流程。',
    tone: 'red',
    policy: '严格限制 + 自动拦截',
  },
];

function StatCard({ label, value, tone }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${tone ? styles[tone] : ''}`}>{value}</div>
    </div>
  );
}

export default function TrustManager() {
  const [activeMode, setActiveMode] = useState('green');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    flagged: 0,
    blocked: 0,
  });

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      try {
        const [trust, accessLogs, riskLogs] = await Promise.all([
          fetchTrust(),
          fetchLogs('access', 100, 0),
          fetchLogs('risk', 100, 0),
        ]);

        if (!mounted) return;

        const accessEntries = accessLogs.entries || [];
        const riskEntries = riskLogs.entries || [];

        setActiveMode(trust.trust_state || 'green');
        setStats({
          total: accessEntries.length,
          flagged: riskEntries.filter((entry) => (entry.risk_score || 0) >= 0.3).length,
          blocked: accessEntries.filter((entry) => ['denied', 'blocked'].includes(entry.decision)).length,
        });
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

  const current = useMemo(
    () => trustModes.find((item) => item.id === activeMode) || trustModes[0],
    [activeMode]
  );

  async function handleSwitch(modeId) {
    if (modeId === activeMode || saving) return;

    setSaving(true);
    try {
      await updateTrust(modeId, `Updated from dashboard at ${new Date().toISOString()}`);
      setActiveMode(modeId);
      setError('');
    } catch (err) {
      setError(err.message || '更新失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>策略控制</div>
          <h1 className={styles.title}>信任管理</h1>
          <p className={styles.subtitle}>切换当前信任状态并查看策略统计。</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>Trust Runtime</span>
          <button className={styles.secondaryButton} onClick={() => window.location.reload()} type="button">
            刷新
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.alertCard}>
          <div className={styles.alertLabel}>接口提示</div>
          <div className={styles.alertText}>{error}</div>
        </div>
      )}

      <section className={styles.section}>
        <div className={styles.sectionTitle}>当前状态</div>
        <div className={styles.heroCard}>
          <div className={styles.heroLeft}>
            <div className={`${styles.heroIcon} ${styles[current.tone]}`}>
              {loading ? '...' : current.shortLabel}
            </div>
            <div className={styles.heroBody}>
              <div className={styles.heroTitleRow}>
                <div className={`${styles.heroValue} ${styles[`${current.tone}Text`]}`}>
                  {loading ? '载入中' : current.heroTitle}
                </div>
                <div className={`${styles.heroStateTag} ${styles[current.tone]}`}>{current.title}</div>
              </div>
              <div className={styles.heroDesc}>{current.desc}</div>
            </div>
          </div>

          <div className={styles.heroMeta}>
            <div className={styles.heroHint}>当前策略</div>
            <div className={styles.heroPolicy}>{current.policy}</div>
            <div className={styles.heroMuted}>{saving ? '正在同步到后端…' : '切换后即时写入后端。'}</div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionTitle}>切换状态</div>
          <div className={styles.sectionHint}>{saving ? '正在同步…' : '实时生效'}</div>
        </div>

        <div className={styles.modeGrid}>
          {trustModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`${styles.modeCard} ${activeMode === mode.id ? styles.activeMode : ''}`}
              onClick={() => handleSwitch(mode.id)}
              disabled={saving}
            >
              <div className={styles.modeTop}>
                <span className={`${styles.modeDot} ${styles[mode.tone]}`} />
                <span className={styles.modeTitle}>{mode.title}</span>
              </div>
              <div className={styles.modePolicy}>{mode.policy}</div>
              <div className={styles.modeDesc}>{mode.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>策略统计</div>
        <div className={styles.statsGrid}>
          <StatCard label="访问日志" value={loading ? '--' : String(stats.total)} />
          <StatCard label="高风险事件" value={loading ? '--' : String(stats.flagged)} tone="yellowText" />
          <StatCard label="已拦截请求" value={loading ? '--' : String(stats.blocked)} tone="redText" />
        </div>
      </section>
    </div>
  );
}
