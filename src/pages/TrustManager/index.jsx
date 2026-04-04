import { useState } from 'react';
import styles from './TrustManagerPage.module.css';

const trustModes = [
  {
    id: 'normal',
    title: '正常',
    desc: '系统正常运行，所有请求按默认策略放行。',
    tone: 'green',
  },
  {
    id: 'warning',
    title: '警告',
    desc: '检测到风险升高，启用强化监控与部分限制。',
    tone: 'yellow',
  },
  {
    id: 'danger',
    title: '危险',
    desc: '检测到高风险行为，执行严格访问控制与自动拦截。',
    tone: 'red',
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
  const [activeMode, setActiveMode] = useState('normal');

  const current = trustModes.find((item) => item.id === activeMode);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>策略控制</div>
          <h1 className={styles.title}>信任管理</h1>
          <p className={styles.subtitle}>控制系统级别的信任等级与访问策略</p>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.liveTag}>Trust Runtime</span>
          <button className={styles.secondaryButton}>刷新</button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>当前信任状态</div>
        <div className={styles.heroCard}>
          <div className={styles.heroLeft}>
            <div className={`${styles.heroIcon} ${styles[current.tone]}`}>🛡</div>
            <div>
              <div className={styles.heroLabel}>当前状态</div>
              <div className={`${styles.heroValue} ${styles[current.tone]}`}>{current.title}</div>
              <div className={styles.heroDesc}>{current.desc}</div>
            </div>
          </div>

          <div className={styles.heroRight}>
            <div className={styles.heroHint}>运行策略</div>
            <div className={styles.heroPolicy}>
              {activeMode === 'normal' && '默认放行 + 基础审计'}
              {activeMode === 'warning' && '强化监控 + 部分限流'}
              {activeMode === 'danger' && '严格限制 + 自动拦截'}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeaderRow}>
          <div className={styles.sectionTitle}>切换信任状态</div>
          <div className={styles.sectionHint}>Trust Modes</div>
        </div>

        <div className={styles.modeGrid}>
          {trustModes.map((mode) => (
            <button
              key={mode.id}
              className={`${styles.modeCard} ${activeMode === mode.id ? styles.activeMode : ''}`}
              onClick={() => setActiveMode(mode.id)}
            >
              <div className={styles.modeTop}>
                <span className={`${styles.modeDot} ${styles[mode.tone]}`} />
                <span className={styles.modeTitle}>{mode.title}</span>
              </div>
              <div className={styles.modeDesc}>{mode.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionTitle}>策略统计</div>
        <div className={styles.statsGrid}>
          <StatCard label="总请求" value="1,247" />
          <StatCard label="已标记" value="23" tone="yellowText" />
          <StatCard label="已拦截" value="3" tone="redText" />
        </div>
      </section>
    </div>
  );
}