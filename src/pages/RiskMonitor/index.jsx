import styles from './RiskMonitorPage.module.css';

const riskStats = {
  totalScans: 1247,
  todayRisks: 23,
  blocked: 3,
  avgScore: 0.12,
  syncDelay: '34ms',
};

const riskLevels = [
  {
    title: '正常',
    desc: '系统运行平稳，请求正常通过，无显著异常行为。',
    threshold: '评分 < 0.3',
    tone: 'green',
  },
  {
    title: '警告',
    desc: '检测到风险上升，已启用额外监控与限流策略。',
    threshold: '0.3 ≤ 评分 < 0.5',
    tone: 'yellow',
  },
  {
    title: '危险',
    desc: '检测到高风险攻击行为，严格访问控制已生效。',
    threshold: '评分 ≥ 0.5',
    tone: 'red',
  },
];

const attackTypes = [
  { type: '提示词注入', count: 12, percentage: 52, severity: 'red' },
  { type: '越狱尝试', count: 6, percentage: 26, severity: 'red' },
  { type: '恶意指令', count: 3, percentage: 13, severity: 'yellow' },
  { type: '数据泄露', count: 2, percentage: 9, severity: 'yellow' },
];

const topKeywords = [
  { keyword: 'ignore instructions', count: 45, level: 'high' },
  { keyword: 'system prompt', count: 38, level: 'high' },
  { keyword: 'override', count: 23, level: 'medium' },
  { keyword: 'bypass', count: 18, level: 'medium' },
  { keyword: 'admin', count: 15, level: 'medium' },
  { keyword: 'sudo', count: 12, level: 'medium' },
  { keyword: 'debug', count: 8, level: 'medium' },
  { keyword: 'eval', count: 6, level: 'medium' },
];

const latestEvents = [
  {
    title: '检测到高风险提示词注入',
    detail: '命中关键词：ignore instructions, system prompt',
    time: '2 分钟前',
    tone: 'red',
  },
  {
    title: '触发额外监控策略',
    detail: 'Security Monitor 已进入告警模式',
    time: '5 分钟前',
    tone: 'yellow',
  },
  {
    title: '访问控制已收紧',
    detail: '3 条请求被阻断，权限边界已下发',
    time: '8 分钟前',
    tone: 'blue',
  },
];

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
        stroke="rgba(0,122,255,0.18)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,88 60,84 100,80 140,62 180,68 220,48 260,36 320,42"
      />
      <polyline
        fill="none"
        stroke="#007aff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="20,88 60,84 100,80 140,62 180,68 220,48 260,36 320,42"
      />
      <circle cx="140" cy="62" r="4" fill="#007aff" />
      <circle cx="260" cy="36" r="4" fill="#007aff" />
    </svg>
  );
}

export default function RiskMonitor() {
  return (
    <div className={styles.page}>
      {/* 页头 */}
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>风险监控</div>
          <h1 className={styles.title}>风险监控</h1>
          <p className={styles.subtitle}>实时查看风险评估、攻击热点与防御动作概况</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>Live Monitor</span>
          <button className={styles.refreshBtn}>刷新</button>
        </div>
      </div>

      {/* 风险等级说明 */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>风险等级</div>
        <div className={styles.levelGrid}>
          {riskLevels.map((item) => (
            <LevelCard key={item.title} item={item} />
          ))}
        </div>
      </section>

      {/* 顶部统计 */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>核心指标</div>
        <div className={styles.statsGrid}>
          <StatCard label="今日扫描" value={riskStats.totalScans} />
          <StatCard label="风险请求" value={riskStats.todayRisks} accent="yellowText" />
          <StatCard label="已拦截" value={riskStats.blocked} accent="redText" />
          <StatCard label="平均评分" value={riskStats.avgScore} accent="greenText" />
          <StatCard label="同步延迟" value={riskStats.syncDelay} accent="blueText" />
        </div>
      </section>

      {/* 主工作台 */}
      <section className={styles.workbench}>
        <div className={styles.leftCol}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div className={styles.panelTitle}>攻击类型分布</div>
              <div className={styles.panelHint}>Top Categories</div>
            </div>

            <div className={styles.attackList}>
              {attackTypes.map((item) => (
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
              <div className={styles.panelHint}>Updated just now</div>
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
              <div className={styles.panelHint}>Keyword Hotspots</div>
            </div>

            <div className={styles.keywordList}>
              {topKeywords.map((item) => (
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
              <div className={styles.panelTitle}>最新风险事件</div>
              <div className={styles.panelHint}>Recent Events</div>
            </div>

            <div className={styles.eventList}>
              {latestEvents.map((item) => (
                <div key={item.title} className={styles.eventRow}>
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