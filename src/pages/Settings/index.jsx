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
          <h1 className={styles.title}>系统设置面板</h1>
          <p className={styles.subtitle}>这里只做前端配置总览与参数演示，不改动后端真实逻辑，方便你对整体控制台进行验收。</p>
        </div>

        <div className={styles.headerRight}>
          <button className={styles.primaryButton} type="button">保存草稿</button>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <div className={styles.panelTitle}>服务配置</div>

          <div className={styles.formRow}>
            <label>API 端口</label>
            <input type="number" value={apiPort} onChange={(e) => setApiPort(e.target.value)} />
          </div>

          <div className={styles.formRow}>
            <label>代理端口</label>
            <input type="number" value={proxyPort} onChange={(e) => setProxyPort(e.target.value)} />
          </div>

          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleTitle}>实时事件流</div>
              <div className={styles.toggleDesc}>用于前端接收 SSE 日志推送和状态更新。</div>
            </div>
            <input type="checkbox" checked={realtime} onChange={(e) => setRealtime(e.target.checked)} />
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelTitle}>风险评估</div>

          <div className={styles.formRow}>
            <label>风险阈值</label>
            <input type="number" step="0.1" value={riskThreshold} onChange={(e) => setRiskThreshold(e.target.value)} />
          </div>

          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleTitle}>自动拦截</div>
              <div className={styles.toggleDesc}>高风险请求到达阈值后自动进入阻断流程。</div>
            </div>
            <input type="checkbox" checked={autoBlock} onChange={(e) => setAutoBlock(e.target.checked)} />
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
              <div className={styles.toggleDesc}>前端展示层开关，用来模拟更详细的日志输出级别。</div>
            </div>
            <input type="checkbox" checked={debugMode} onChange={(e) => setDebugMode(e.target.checked)} />
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusLabel}>当前状态</div>
            <div className={styles.statusValue}>{debugMode ? '调试展示中' : '标准展示中'}</div>
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusLabel}>说明</div>
            <div className={styles.statusValue}>本页仅为前端验收展示，不会写入后端配置。</div>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.dangerPanel}`}>
          <div className={styles.panelTitle}>危险操作区</div>
          <p className={styles.dangerDesc}>这些按钮只保留界面占位，方便你验收控制台完整度；目前不会触发任何后端破坏性动作。</p>
          <div className={styles.dangerActions}>
            <button className={styles.dangerButton} type="button">重置策略缓存</button>
            <button className={styles.dangerButton} type="button">清空历史日志</button>
          </div>
        </section>
      </div>
    </div>
  );
}
