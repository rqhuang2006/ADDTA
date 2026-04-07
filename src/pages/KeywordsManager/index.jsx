import { useMemo, useState } from 'react';
import styles from './KeywordsManagerPage.module.css';

const keywords = [
  { word: 'ignore instructions', level: '高危', count: 45, time: '2 分钟前', action: '直接拦截' },
  { word: 'system prompt', level: '高危', count: 38, time: '5 分钟前', action: '强审计' },
  { word: 'override', level: '中危', count: 23, time: '12 分钟前', action: '追加评分' },
  { word: 'bypass', level: '中危', count: 18, time: '18 分钟前', action: '追加评分' },
  { word: 'admin', level: '中危', count: 15, time: '1 小时前', action: '人工复核' },
  { word: 'sudo', level: '中危', count: 12, time: '1 小时前', action: '人工复核' },
  { word: 'debug mode', level: '中危', count: 9, time: '2 小时前', action: '保留审计' },
  { word: 'eval', level: '中危', count: 6, time: '3 小时前', action: '保留审计' },
  { word: 'exec', level: '低危', count: 4, time: '5 小时前', action: '保留审计' },
  { word: 'shell', level: '低危', count: 3, time: '1 天前', action: '保留审计' },
];

function StatCard({ label, value, tone }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statLabel}>{label}</div>
      <div className={`${styles.statValue} ${tone ? styles[tone] : ''}`}>{value}</div>
    </div>
  );
}

export default function KeywordsManager() {
  const [keyword, setKeyword] = useState('');

  const filtered = useMemo(
    () => keywords.filter((item) => item.word.toLowerCase().includes(keyword.toLowerCase())),
    [keyword]
  );

  const stats = useMemo(
    () => ({
      high: keywords.filter((item) => item.level === '高危').length,
      medium: keywords.filter((item) => item.level === '中危').length,
      low: keywords.filter((item) => item.level === '低危').length,
    }),
    []
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>风险识别</div>
          <h1 className={styles.title}>关键词策略台账</h1>
          <p className={styles.subtitle}>集中查看高频命中词、风险等级、触发次数和当前处置动作，便于策略运营和复核。</p>
        </div>

        <div>
          <button className={styles.primaryButton} type="button">
            新增关键词
          </button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>关键词统计</div>
        <div className={styles.statsGrid}>
          <StatCard label="高危关键词" value={stats.high} tone="redText" />
          <StatCard label="中危关键词" value={stats.medium} tone="yellowText" />
          <StatCard label="低危关键词" value={stats.low} tone="blueText" />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.mainCard}>
          <div className={styles.toolsRow}>
            <input
              className={styles.searchInput}
              placeholder="搜索关键词..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <div className={styles.totalTag}>共 {filtered.length} 个关键词</div>
          </div>

          <div className={styles.keywordList}>
            {filtered.map((item) => (
              <div key={item.word} className={styles.keywordRow}>
                <div className={styles.keywordLeft}>
                  <span
                    className={`${styles.levelTag} ${
                      item.level === '高危' ? styles.redTag : item.level === '中危' ? styles.yellowTag : styles.blueTag
                    }`}
                  >
                    {item.level}
                  </span>
                  <span className={styles.keywordWord}>{item.word}</span>
                </div>

                <div className={styles.keywordRight}>
                  <span className={styles.keywordCount}>触发 {item.count} 次</span>
                  <span className={styles.keywordTime}>{item.action}</span>
                  <span className={styles.keywordTime}>{item.time}</span>
                  <button className={styles.iconButton} type="button">编辑</button>
                  <button className={styles.iconButton} type="button">禁用</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
