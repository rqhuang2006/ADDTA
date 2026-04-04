import { useEffect, useMemo, useState } from 'react';
import styles from './DashboardPage.module.css';

function StatusCard({ title, value, badge, meta }) {
  return (
    <div className={styles.statusCard}>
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
    </div>
  );
}

function AnimatedMetricValue({ value }) {
  const [displayValue, setDisplayValue] = useState(value);

  const parsed = useMemo(() => {
    const stringValue = String(value);

    if (stringValue.endsWith('%')) {
      return { type: 'percent', raw: parseFloat(stringValue.replace('%', '')) || 0 };
    }

    const numberValue = Number(stringValue);
    if (!Number.isNaN(numberValue)) {
      return { type: 'number', raw: numberValue };
    }

    return { type: 'text', raw: stringValue };
  }, [value]);

  useEffect(() => {
    if (parsed.type === 'text') {
      setDisplayValue(parsed.raw);
      return;
    }

    const end = parsed.raw;
    const duration = 700;
    const frameMs = 16;
    const totalFrames = Math.max(1, Math.round(duration / frameMs));
    let frame = 0;

    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(frame / totalFrames, 1);
      const current = end * progress;

      if (parsed.type === 'percent') {
        setDisplayValue(`${Math.round(current)}%`);
      } else {
        const hasDecimal = String(value).includes('.');
        setDisplayValue(
          hasDecimal ? current.toFixed(2).replace(/\.00$/, '') : String(Math.round(current))
        );
      }

      if (progress >= 1) clearInterval(timer);
    }, frameMs);

    return () => clearInterval(timer);
  }, [parsed, value]);

  return <div className={styles.metricValue}>{displayValue}</div>;
}

function MetricCard({ label, value, change }) {
  return (
    <div className={styles.metricCard}>
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricRow}>
        <AnimatedMetricValue value={value} />
        {change !== undefined && (
          <div className={`${styles.metricChange} ${change >= 0 ? styles.positive : styles.negative}`}>
            {change >= 0 ? '+' : ''}
            {change}%
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ title, time, type }) {
  return (
    <div className={styles.activityItem}>
      <div className={`${styles.activityDot} ${styles[type] || ''}`} />
      <div className={styles.activityText}>
        <div className={styles.activityTitle}>{title}</div>
        <div className={styles.activityTime}>{time}</div>
      </div>
    </div>
  );
}

function SmallTrend() {
  return (
    <svg viewBox="0 0 320 120" className={styles.smallTrendSvg}>
      <polyline
        fill="none"
        stroke="rgba(0,122,255,0.2)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,85 65,78 110,90 155,52 200,48 245,32 300,44"
      />
      <polyline
        fill="none"
        stroke="#007aff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,85 65,78 110,90 155,52 200,48 245,32 300,44"
      />
      <circle cx="155" cy="52" r="4" fill="#007aff" />
      <circle cx="245" cy="32" r="4" fill="#007aff" />
    </svg>
  );
}

function RiskRadar() {
  return (
    <div className={styles.riskRadarWrap}>
      <svg viewBox="0 0 220 220" className={styles.riskRadar}>
        <defs>
          <linearGradient id="dashboardRadarFillDense" x1="0" x2="1">
            <stop offset="0%" stopColor="rgba(0,122,255,0.24)" />
            <stop offset="100%" stopColor="rgba(90,200,250,0.08)" />
          </linearGradient>
        </defs>

        <polygon points="110,34 174,70 174,150 110,186 46,150 46,70" fill="none" stroke="rgba(0,122,255,0.12)" />
        <polygon points="110,52 158,80 158,140 110,168 62,140 62,80" fill="none" stroke="rgba(0,122,255,0.12)" />
        <polygon points="110,70 142,90 142,130 110,150 78,130 78,90" fill="none" stroke="rgba(0,122,255,0.12)" />

        <line x1="110" y1="18" x2="110" y2="202" stroke="rgba(0,122,255,0.10)" />
        <line x1="34" y1="64" x2="186" y2="156" stroke="rgba(0,122,255,0.10)" />
        <line x1="34" y1="156" x2="186" y2="64" stroke="rgba(0,122,255,0.10)" />

        <polygon
          points="110,46 164,78 154,138 110,156 66,132 62,78"
          fill="url(#dashboardRadarFillDense)"
          stroke="rgba(0,122,255,0.95)"
          strokeWidth="2.2"
        />
      </svg>
    </div>
  );
}

function RiskCenterCard() {
  return (
    <div className={styles.riskCenterCard}>
      <div className={styles.riskCenterHeader}>
        <div>
          <div className={styles.riskCenterKicker}>风险中枢</div>
          <h3 className={styles.riskCenterTitle}>实时风险分析引擎</h3>
          <p className={styles.riskCenterDesc}>聚合关键指纹、同步状态与防御动作。</p>
        </div>
        <div className={styles.riskCenterStatus}>Live</div>
      </div>

      <div className={styles.riskCenterBody}>
        <div className={styles.riskCenterLeft}>
          <RiskRadar />
        </div>

        <div className={styles.riskCenterRight}>
          <div className={styles.riskHeroStat}>
            <div className={styles.riskHeroLabel}>当前风险等级</div>
            <div className={styles.riskHeroRow}>
              <div className={styles.riskHeroValue}>High</div>
              <div className={styles.riskHeroBadge}>89 / 100</div>
            </div>
          </div>

          <div className={styles.riskMiniGrid}>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>高风险样本</div>
              <div className={styles.riskMiniValue}>12</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>策略同步</div>
              <div className={styles.riskMiniValue}>34ms</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>指纹簇</div>
              <div className={styles.riskMiniValue}>6</div>
            </div>
            <div className={styles.riskMiniCard}>
              <div className={styles.riskMiniLabel}>活跃拦截</div>
              <div className={styles.riskMiniValue}>3</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SidePanelCard({ title, children, extra }) {
  return (
    <div className={styles.sidePanelCard}>
      <div className={styles.sidePanelHeader}>
        <div className={styles.sidePanelTitle}>{title}</div>
        {extra && <div className={styles.sidePanelExtra}>{extra}</div>}
      </div>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const [refreshSeed, setRefreshSeed] = useState(0);
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    setLastUpdated(`${hh}:${mm}:${ss}`);
  }, [refreshSeed]);

  function handleRefresh() {
    setRefreshSeed((prev) => prev + 1);
  }

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>系统总览</div>
          <h1 className={styles.pageTitle}>总览仪表板</h1>
          <p className={styles.pageSubtitle}>监控系统健康状态与核心安全指标</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.onlineTag}>System Online</span>
          <button className={styles.refreshBtn} onClick={handleRefresh}>
            刷新状态
          </button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>核心系统组件</div>
        <div className={styles.statusGrid}>
          <StatusCard
            title="LiteLLM 代理"
            value="运行中"
            badge="运行中"
            meta={['端口: 4000', '健康: 正常']}
          />
          <StatusCard
            title="Web API 服务"
            value="运行中"
            badge="运行中"
            meta={['运行时间: 2h 34m', 'API: 已连接']}
          />
          <StatusCard
            title="数据库"
            value="已连接"
            badge="运行中"
            meta={['SQLite', '日志数据库']}
          />
        </div>
      </section>

      <section className={styles.workbenchGrid}>
        <div className={styles.workbenchMain}>
          <RiskCenterCard />
        </div>

        <div className={styles.workbenchSide}>
          <SidePanelCard title="最近活动" extra="实时">
            <div className={styles.activityCardCompact}>
              <ActivityItem title="信任状态已更新为正常" time="2 分钟前" type="success" />
              <ActivityItem title="新的风险分析已完成" time="5 分钟前" type="warning" />
              <ActivityItem title="Agent 权限同步完成" time="8 分钟前" type="info" />
              <ActivityItem title="风险指纹簇已写入中枢" time="12 分钟前" type="info" />
            </div>
          </SidePanelCard>

          <SidePanelCard title="风险趋势" extra={`Updated · ${lastUpdated || '--:--:--'}`}>
            <div className={styles.trendWrap}>
              <SmallTrend />
            </div>
          </SidePanelCard>

          <SidePanelCard title="防御响应" extra="Summary">
            <div className={styles.responseList}>
              <div className={styles.responseItem}>
                <span>策略下发</span>
                <strong>3</strong>
              </div>
              <div className={styles.responseItem}>
                <span>权限收缩</span>
                <strong>2</strong>
              </div>
              <div className={styles.responseItem}>
                <span>拦截成功</span>
                <strong>12</strong>
              </div>
            </div>
          </SidePanelCard>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeadRow}>
          <div className={styles.sectionTitle}>快速指标</div>
          <div className={styles.sectionHint}>Last updated · {lastUpdated || '--:--:--'}</div>
        </div>

        <div className={styles.metricGrid}>
          <MetricCard key={`rpm-${refreshSeed}`} label="每分钟请求" value="124" change={12} />
          <MetricCard key={`risk-${refreshSeed}`} label="风险评分" value="0.12" change={-8} />
          <MetricCard key={`agent-${refreshSeed}`} label="活跃代理" value="3" />
          <MetricCard key={`memory-${refreshSeed}`} label="内存使用" value="42%" change={-5} />
        </div>
      </section>
    </div>
  );
}