import { useState } from 'react';
import styles from './SettingsPage.module.css';

export default function Settings() {
  const [apiPort, setApiPort] = useState(8000);
  const [proxyPort, setProxyPort] = useState(4000);
  const [riskThreshold, setRiskThreshold] = useState(0.5);
  const [retainDays, setRetainDays] = useState(30);
  const [realtime, setRealtime] = useState(true);
  const [autoBlock, setAutoBlock] = useState(true);
  const [debugMode, setDebugMode] = useState(false);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <div className={styles.kicker}>系统参数</div>
          <h1 className={styles.title}>系统设置</h1>
          <p className={styles.subtitle}>配置服务参数、风险阈值与运行选项</p>
        </div>

        <div className={styles.headerRight}>
          <button className={styles.primaryButton}>保存更改</button>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <div className={styles.panelTitle}>服务配置</div>

          <div className={styles.formRow}>
            <label>API 端口</label>
            <input
              type="number"
              value={apiPort}
              onChange={(e) => setApiPort(e.target.value)}
            />
          </div>

          <div className={styles.formRow}>
            <label>代理端口</label>
            <input
              type="number"
              value={proxyPort}
              onChange={(e) => setProxyPort(e.target.value)}
            />
          </div>

          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleTitle}>实时事件流</div>
              <div className={styles.toggleDesc}>启用 SSE 实时日志推送</div>
            </div>
            <input
              type="checkbox"
              checked={realtime}
              onChange={(e) => setRealtime(e.target.checked)}
            />
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelTitle}>风险评估</div>

          <div className={styles.formRow}>
            <label>风险阈值</label>
            <input
              type="number"
              step="0.1"
              value={riskThreshold}
              onChange={(e) => setRiskThreshold(e.target.value)}
            />
          </div>

          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleTitle}>自动拦截</div>
              <div className={styles.toggleDesc}>高风险请求自动阻断</div>
            </div>
            <input
              type="checkbox"
              checked={autoBlock}
              onChange={(e) => setAutoBlock(e.target.checked)}
            />
          </div>

          <div className={styles.formRow}>
            <label>日志保留</label>
            <select value={retainDays} onChange={(e) => setRetainDays(e.target.value)}>
              <option value="7">7 天</option>
              <option value="30">30 天</option>
              <option value="90">90 天</option>
            </select>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelTitle}>开发选项</div>

          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleTitle}>调试模式</div>
              <div className={styles.toggleDesc}>启用详细日志输出</div>
            </div>
            <input
              type="checkbox"
              checked={debugMode}
              onChange={(e) => setDebugMode(e.target.checked)}
            />
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusLabel}>当前状态</div>
            <div className={styles.statusValue}>{debugMode ? '调试运行中' : '正常运行'}</div>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.dangerPanel}`}>
          <div className={styles.panelTitle}>危险区域</div>
          <p className={styles.dangerDesc}>以下操作会直接影响系统运行，请谨慎处理。</p>
          <div className={styles.dangerActions}>
            <button className={styles.dangerButton}>重置策略缓存</button>
            <button className={styles.dangerButton}>清空历史日志</button>
          </div>
        </section>
      </div>
    </div>
  );
}