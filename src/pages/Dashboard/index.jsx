import { useEffect, useMemo, useState } from 'react';
import { connectSSE, fetchDashboardSnapshot } from '../../services/api';
import { showcaseLogs, showcaseRiskOverview } from '../../data/showcase';
import styles from './DashboardPage.module.css';

function formatTime(value) {
  if (!value) return '--:--:--';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString('zh-CN', { hour12: false });
}

function formatTrustLabel(state) {
  if (state === 'green') return '正常';
  if (state === 'yellow') return '警戒';
  if (state === 'red') return '高危';
  return '未知';
}

function getTrustTone(state) {
  if (state === 'green') return 'green';
  if (state === 'yellow') return 'yellow';
  if (state === 'red') return 'red';
  return 'neutral';
}

function getResponseMode(state) {
  if (state === 'green') return '基线';
  if (state === 'yellow') return '监测';
  if (state === 'red') return '收紧';
  return '待确认';
}

function StatusCard({ title, value, badge, meta }) {
  return (
    <article className={styles.statusCard}>
      <div className={styles.statusTop}>
        <div className={styles.statusTitle}>{title}</div>
        <div className={styles.statusBadge}>{badge}</div>
      </div>
      <div className={styles.statusValue}>{value}</div>
      <div className={styles.statusMeta}>
        {meta.map((item) => (
          <span key={item} className={styles.metaTag}>
            {item}
          </span>
        ))}
      </div>
    </article>
  );
}

function MetricCard({ label, value }) {
  return (
    <article className={styles.metricCard}>
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricRow}>
        <div className={styles.metricValue}>{value}</div>
      </div>
    </article>
  );
}

function ActivityItem({ title, detail, time, type }) {
  return (
    <div className={styles.activityItem}>
      <div className={`${styles.activityDot} ${styles[type] || ''}`} />
      <div className={styles.activityText}>
        <div className={styles.activityTitle}>{title}</div>
        <div className={styles.activityDetail}>{detail}</div>
      </div>
      <div className={styles.activityTime}>{time}</div>
    </div>
  );
}

function SmallTrend() {
  return (
    <svg viewBox="0 0 320 120" className={styles.smallTrendSvg}>
      <defs>
        <linearGradient id="dashboardTrendStroke" x1="0" x2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <polyline
        fill="none"
        stroke="rgba(15,118,110,0.14)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,86 65,78 110,90 155,52 200,48 245,32 300,44"
      />
      <polyline
        fill="none"
        stroke="url(#dashboardTrendStroke)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,86 65,78 110,90 155,52 200,48 245,32 300,44"
      />
      <circle cx="155" cy="52" r="5" fill="#0f766e" />
      <circle cx="245" cy="32" r="5" fill="#f59e0b" />
    </svg>
  );
}

function RiskRadar() {
  return (
    <div className={styles.riskRadarWrap}>
      <svg viewBox="0 0 220 220" className={styles.riskRadar}>
        <defs>
          <linearGradient id="dashboardRadarFillDense" x1="0" x2="1">
            <stop offset="0%" stopColor="rgba(15,118,110,0.3)" />
            <stop offset="100%" stopColor="rgba(245,158,11,0.16)" />
          </linearGradient>
        </defs>
        <polygon points="110,34 174,70 174,150 110,186 46,150 46,70" fill="none" stroke="rgba(15,118,110,0.14)" />
        <polygon points="110,52 158,80 158,140 110,168 62,140 62,80" fill="none" stroke="rgba(15,118,110,0.14)" />
        <polygon points="110,70 142,90 142,130 110,150 78,130 78,90" fill="none" stroke="rgba(15,118,110,0.14)" />
        <line x1="110" y1="18" x2="110" y2="202" stroke="rgba(15,118,110,0.12)" />
        <line x1="34" y1="64" x2="186" y2="156" stroke="rgba(15,118,110,0.12)" />
        <line x1="34" y1="156" x2="186" y2="64" stroke="rgba(15,118,110,0.12)" />
        <polygon
          points="110,46 164,78 154,138 110,156 66,132 62,78"
          fill="url(#dashboardRadarFillDense)"
          stroke="rgba(15,118,110,0.95)"
          strokeWidth="2.2"
        />
      </svg>
    </div>
  );
}

function RiskCenterCard({ trustState, sampleCount, highRiskCount, proxyStatus }) {
  const trustTone = getTrustTone(trustState);

  return (
    <section className={styles.riskCenterCard}>
      <div className={styles.riskCenterHeader}>
        <div>
          <div className={styles.riskCenterKicker}>风险中枢</div>
          <h3 className={styles.riskCenterTitle}>实时风险分析引擎</h3>
          <p className={styles.riskCenterDesc}>查看当前风险等级、样本规模和代理运行态。</p>
        </div>
        <div className={styles.riskCenterStatus}>{proxyStatus === 'running' ? 'Live' : 'Offline'}</div>
      </div>

      <div className={styles.riskCenterBody}>
        <div className={styles.riskCenterLeft}>
          <RiskRadar />
        </div>

        <div className={styles.riskCenterRight}>
          <div className={styles.riskHeroStat}>
            <div className={styles.riskHeroLabel}>当前信任等级</div>
            <div className={styles.riskHeroRow}>
              <div className={`${styles.riskHeroValue} ${styles[`${trustTone}HeroValue`]}`}>
                {formatTrustLabel(trustState)}
              </div>
              <div className={`${styles.riskHeroBadge} ${styles[`${trustTone}HeroBadge`]}`}>
                {trustState || 'unknown'}
              </div>
            </div>
          </div>

          <div className={styles.riskMiniGrid}>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>高风险事件</div>
              <div className={styles.riskMiniValue}>{highRiskCount}</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>风险样本</div>
              <div className={styles.riskMiniValue}>{sampleCount}</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>代理状态</div>
              <div className={styles.riskMiniValue}>{proxyStatus === 'running' ? '在线' : '离线'}</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>最近处置</div>
              <div className={styles.riskMiniValue}>{getResponseMode(trustState)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SidePanelCard({ title, children, extra }) {
  return (
    <section className={styles.sidePanelCard}>
      <div className={styles.sidePanelHeader}>
        <div className={styles.sidePanelTitle}>{title}</div>
        {extra ? <div className={styles.sidePanelExtra}>{extra}</div> : null}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snapshot, setSnapshot] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');

  async function loadSnapshot() {
    setLoading(true);
    try {
      const data = await fetchDashboardSnapshot();
      setSnapshot(data);
      setLastUpdated(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
      setError('');
    } catch (err) {
      setError(err.message || '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSnapshot();
  }, []);

  useEffect(() => {
    const cleanup = connectSSE((event) => {
      if (event.type === 'log_update') {
        loadSnapshot();
      }
    });

    return cleanup;
  }, []);

  const derived = useMemo(() => {
    const status = snapshot?.status || {};
    const trust = snapshot?.trust?.trust_state || status?.trust_state || 'green';
    const accessEntries = snapshot?.accessLogs?.entries?.length ? snapshot.accessLogs.entries : showcaseLogs.access;
    const riskEntries = snapshot?.riskLogs?.entries?.length ? snapshot.riskLogs.entries : showcaseLogs.risk;
    const blockedCount = accessEntries.filter((item) => ['denied', 'blocked'].includes(item.decision)).length;
    const highRiskCount = riskEntries.filter((item) => (item.risk_score || 0) >= 0.5).length;
    const recentActivities = accessEntries.slice(0, 4).map((item) => ({
      title: item.decision === 'allowed' ? '请求已放行' : '请求已拦截',
      detail: item.reason || item.model || '无附加说明',
      time: formatTime(item.timestamp),
      type: item.decision === 'allowed' ? 'success' : 'warning',
    }));

    return {
      trust,
      blockedCount,
      highRiskCount,
      sampleCount: status?.risk_brain?.sample_count ?? 12,
      proxyStatus: status?.proxy?.status || 'stopped',
      proxyPort: status?.proxy?.port || '4000',
      proxyUrl: status?.url || 'http://127.0.0.1:4000',
      recentActivities:
        recentActivities.length > 0
          ? recentActivities
          : showcaseRiskOverview.latestEvents.map((item) => ({ ...item, type: 'info' })),
      totalAccess: accessEntries.length,
      avgRiskScore:
        riskEntries.length > 0
          ? (
              riskEntries.reduce((sum, item) => sum + (item.risk_score || 0), 0) / riskEntries.length
            ).toFixed(2)
          : '0.00',
    };
  }, [snapshot]);

  const statusCards = [
    {
      title: 'LiteLLM 代理',
      value: derived.proxyStatus === 'running' ? '运行中' : '未启动',
      badge: derived.proxyStatus === 'running' ? '健康' : '离线',
      meta: [`端口 ${derived.proxyPort}`, derived.proxyUrl],
    },
    {
      title: 'Web API 服务',
      value: loading ? '加载中' : '已联通',
      badge: error ? '异常' : '稳定',
      meta: ['接口 /api/status', `刷新 ${lastUpdated || '--:--:--'}`],
    },
    {
      title: '信任控制',
      value: formatTrustLabel(derived.trust),
      badge: '联动',
      meta: [`状态 ${derived.trust}`, `样本 ${derived.sampleCount}`],
    },
  ];

  const metricCards = [
    { label: '访问日志数', value: loading ? '--' : String(derived.totalAccess) },
    { label: '平均风险评分', value: loading ? '--' : derived.avgRiskScore },
    { label: '高风险事件', value: loading ? '--' : String(derived.highRiskCount) },
    { label: '已拦截请求', value: loading ? '--' : String(derived.blockedCount) },
  ];

  return (
    <div className={styles.dashboardPage}>
      <section className={styles.heroSection}>
        <div className={styles.heroCopy}>
          <div className={styles.kicker}>系统总览</div>
          <h1 className={styles.pageTitle}>当前防护态势</h1>
          <p className={styles.pageSubtitle}>统一查看代理状态、信任策略、最近活动和关键指标。</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.onlineTag}>{error ? 'API Error' : 'System Online'}</span>
          <button type="button" className={styles.refreshBtn} onClick={loadSnapshot}>
            刷新状态
          </button>
        </div>
      </section>

      {error ? (
        <section className={styles.section}>
          <div className={styles.sidePanelCard}>{error}</div>
        </section>
      ) : null}

      <section className={styles.section}>
        <div className={styles.sectionHeadRow}>
          <div className={styles.sectionTitle}>核心组件</div>
          <div className={styles.sectionHint}>更新于 {lastUpdated || '--:--:--'}</div>
        </div>
        <div className={styles.statusGrid}>
          {statusCards.map((card) => (
            <StatusCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section className={styles.workbenchGrid}>
        <div className={styles.workbenchMain}>
          <RiskCenterCard
            trustState={derived.trust}
            sampleCount={derived.sampleCount}
            highRiskCount={derived.highRiskCount}
            proxyStatus={derived.proxyStatus}
          />
        </div>

        <div className={styles.workbenchSide}>
          <SidePanelCard title="最近活动" extra="Live Feed">
            <div className={styles.activityCardCompact}>
              {derived.recentActivities.map((item) => (
                <ActivityItem key={`${item.title}-${item.time}`} {...item} />
              ))}
            </div>
          </SidePanelCard>

          <SidePanelCard title="风险趋势" extra={`Updated · ${lastUpdated || '--:--:--'}`}>
            <div className={styles.trendWrap}>
              <SmallTrend />
            </div>
          </SidePanelCard>

          <SidePanelCard title="处置摘要" extra="Summary">
            <div className={styles.responseList}>
              <div className={styles.responseItem}>
                <span>活跃代理</span>
                <strong>{derived.proxyStatus === 'running' ? '在线' : '离线'}</strong>
              </div>
              <div className={styles.responseItem}>
                <span>最近阻断</span>
                <strong>{derived.blockedCount}</strong>
              </div>
              <div className={styles.responseItem}>
                <span>风险样本</span>
                <strong>{derived.sampleCount}</strong>
              </div>
            </div>
          </SidePanelCard>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeadRow}>
          <div className={styles.sectionTitle}>快速指标</div>
          <div className={styles.sectionHint}>最近一次聚合结果</div>
        </div>

        <div className={styles.metricGrid}>
          {metricCards.map((item) => (
            <MetricCard key={item.label} {...item} />
          ))}
        </div>
      </section>
    </div>
  );
}
