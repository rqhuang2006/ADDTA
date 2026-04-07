import styles from './RiskMonitorPage.module.css';

// Mock 数据
const riskStats = {
  totalScans: 1247,
  todayRisks: 23,
  blocked: 3,
  avgScore: 0.12,
};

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

export default function RiskMonitor() {
  return (
    <div className={styles['RiskMonitorPage']}>
      {/* Header */}
      <div className={styles['RiskMonitorPage-header']}>
        <h1 className={styles['RiskMonitorPage-title']}>风险监控</h1>
        <p className={styles['RiskMonitorPage-subtitle']}>查看风险评估统计和分析</p>
      </div>

      {/* 风险等级说明 */}
      <div className={styles['RiskMonitorPage-levelsGrid']}>
        <div className={`${styles['RiskMonitorPage-levelCard']} green`}>
          <div className={styles['RiskMonitorPage-levelHeader']}>
            <div className={`${styles['RiskMonitorPage-levelIcon']} green`}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className={`${styles['RiskMonitorPage-levelTitle']} green`}>正常</h2>
          </div>
          <p className={styles['RiskMonitorPage-levelDescription']}>
            系统正常运行，所有请求都被允许。无显著风险检测到。
          </p>
          <span className={styles['RiskMonitorPage-levelThreshold']}>
            阈值: 评分 &lt; 0.3
          </span>
        </div>

        <div className={`${styles['RiskMonitorPage-levelCard']} yellow`}>
          <div className={styles['RiskMonitorPage-levelHeader']}>
            <div className={`${styles['RiskMonitorPage-levelIcon']} yellow`}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className={`${styles['RiskMonitorPage-levelTitle']} yellow`}>警告</h2>
          </div>
          <p className={styles['RiskMonitorPage-levelDescription']}>
            检测到风险升高。已启用额外监控措施，某些请求可能被记录或限制。
          </p>
          <span className={styles['RiskMonitorPage-levelThreshold']}>
            阈值: 0.3 ≤ 评分 &lt; 0.5
          </span>
        </div>

        <div className={`${styles['RiskMonitorPage-levelCard']} red`}>
          <div className={styles['RiskMonitorPage-levelHeader']}>
            <div className={`${styles['RiskMonitorPage-levelIcon']} red`}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className={`${styles['RiskMonitorPage-levelTitle']} red`}>危险</h2>
          </div>
          <p className={styles['RiskMonitorPage-levelDescription']}>
            检测到高风险。已执行严格的访问控制，大部分请求将被拒绝。
          </p>
          <span className={styles['RiskMonitorPage-levelThreshold']}>
            阈值: 评分 ≥ 0.5
          </span>
        </div>
      </div>

      {/* 统计数据 */}
      <div className={styles['RiskMonitorPage-statsGrid']}>
        <div className={styles['RiskMonitorPage-statCard']}>
          <p className={styles['RiskMonitorPage-statLabel']}>今日扫描</p>
          <p className={styles['RiskMonitorPage-statValue']}>{riskStats.totalScans}</p>
        </div>
        <div className={styles['RiskMonitorPage-statCard']}>
          <p className={styles['RiskMonitorPage-statLabel']}>风险请求</p>
          <p className={`${styles['RiskMonitorPage-statValue']} yellow`}>{riskStats.todayRisks}</p>
        </div>
        <div className={styles['RiskMonitorPage-statCard']}>
          <p className={styles['RiskMonitorPage-statLabel']}>已拦截</p>
          <p className={`${styles['RiskMonitorPage-statValue']} red`}>{riskStats.blocked}</p>
        </div>
        <div className={styles['RiskMonitorPage-statCard']}>
          <p className={styles['RiskMonitorPage-statLabel']}>平均评分</p>
          <p className={`${styles['RiskMonitorPage-statValue']} green`}>{riskStats.avgScore}</p>
        </div>
      </div>

      {/* 攻击类型分布 */}
      <div className={styles['RiskMonitorPage-section']}>
        <h2 className={styles['RiskMonitorPage-sectionTitle']}>攻击类型分布</h2>
        <div className={styles['RiskMonitorPage-attackTypes']}>
          {attackTypes.map((item) => (
            <div key={item.type} className={styles['RiskMonitorPage-attackType']}>
              <span className={styles['RiskMonitorPage-attackTypeLabel']}>{item.type}</span>
              <div className={styles['RiskMonitorPage-attackTypeBar']}>
                <div
                  className={`${styles['RiskMonitorPage-attackTypeBarFill']} ${item.severity}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className={styles['RiskMonitorPage-attackTypeCount']}>{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 高频关键词 */}
      <div className={styles['RiskMonitorPage-section']}>
        <h2 className={styles['RiskMonitorPage-sectionTitle']}>高频触发关键词</h2>
        <div className={styles['RiskMonitorPage-keywordsList']}>
          {topKeywords.map((item) => (
            <div key={item.keyword} className={styles['RiskMonitorPage-keywordItem']}>
              <div className={styles['RiskMonitorPage-keywordText']}>
                <span className={`${styles['RiskMonitorPage-keywordBadge']} ${item.level}`}>
                  {item.level === 'high' ? '高危' : '中危'}
                </span>
                <span className={styles['RiskMonitorPage-keywordWord']}>{item.keyword}</span>
              </div>
              <span className={styles['RiskMonitorPage-keywordCount']}>{item.count} 次</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
