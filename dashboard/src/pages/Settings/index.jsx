import { useState } from 'react';
import styles from './SettingsPage.module.css';

// Mock 配置数据
const mockConfig = {
  apiPort: 8000,
  proxyPort: 4000,
  enableSSE: true,
  logRetention: 30,
  riskThreshold: 0.5,
  enableAutoBlock: true,
  debugMode: false,
};

export default function Settings() {
  const [config, setConfig] = useState(mockConfig);
  const [saving, setSaving] = useState(false);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  function handleChange(key, value) {
    setConfig(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  }

  async function handleSave() {
    setSaving(true);
    // 模拟保存
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setHasChanges(false);
  }

  return (
    <div className={styles['SettingsPage']}>
      <div className={styles['SettingsPage-header']}>
        <div>
          <h1 className={styles['SettingsPage-title']}>系统设置</h1>
          <p className={styles['SettingsPage-subtitle']}>配置系统参数和运行选项</p>
        </div>
      </div>

      {/* 服务配置 */}
      <div className={styles['SettingsPage-section']}>
        <h2 className={styles['SettingsPage-sectionTitle']}>服务配置</h2>
        <p className={styles['SettingsPage-sectionDescription']}>
          配置 API 服务器和代理服务器的端口和连接参数
        </p>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v6a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>API 端口</span>
              <span className={styles['SettingsPage-itemDescription']}>Web API 服务器监听端口</span>
            </div>
          </div>
          <input
            type="number"
            className={styles['SettingsPage-input']}
            value={config.apiPort}
            onChange={e => handleChange('apiPort', parseInt(e.target.value))}
            min={1000}
            max={65535}
          />
        </div>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>代理端口</span>
              <span className={styles['SettingsPage-itemDescription']}>LiteLLM 代理服务端口</span>
            </div>
          </div>
          <input
            type="number"
            className={styles['SettingsPage-input']}
            value={config.proxyPort}
            onChange={e => handleChange('proxyPort', parseInt(e.target.value))}
            min={1000}
            max={65535}
          />
        </div>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>实时事件流</span>
              <span className={styles['SettingsPage-itemDescription']}>启用 SSE 实时日志推送</span>
            </div>
          </div>
          <button
            className={`${styles['SettingsPage-toggle']} ${config.enableSSE ? styles['SettingsPage-toggle-active'] : ''}`}
            onClick={() => handleChange('enableSSE', !config.enableSSE)}
          >
            <span>{config.enableSSE ? '已启用' : '已禁用'}</span>
          </button>
        </div>
      </div>

      {/* 风险评估配置 */}
      <div className={styles['SettingsPage-section']}>
        <h2 className={styles['SettingsPage-sectionTitle']}>风险评估</h2>
        <p className={styles['SettingsPage-sectionDescription']}>
          配置风险评分的阈值和自动响应行为
        </p>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>风险阈值</span>
              <span className={styles['SettingsPage-itemDescription']}>触发红色状态的评分阈值</span>
            </div>
          </div>
          <input
            type="number"
            className={styles['SettingsPage-input']}
            value={config.riskThreshold}
            onChange={e => handleChange('riskThreshold', parseFloat(e.target.value))}
            min={0}
            max={1}
            step={0.05}
          />
        </div>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>自动拦截</span>
              <span className={styles['SettingsPage-itemDescription']}>高风险请求自动拦截</span>
            </div>
          </div>
          <button
            className={`${styles['SettingsPage-toggle']} ${config.enableAutoBlock ? styles['SettingsPage-toggle-active'] : ''}`}
            onClick={() => handleChange('enableAutoBlock', !config.enableAutoBlock)}
          >
            <span>{config.enableAutoBlock ? '已启用' : '已禁用'}</span>
          </button>
        </div>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 002-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>日志保留</span>
              <span className={styles['SettingsPage-itemDescription']}>日志文件保留天数</span>
            </div>
          </div>
          <select
            className={styles['SettingsPage-select']}
            value={config.logRetention}
            onChange={e => handleChange('logRetention', parseInt(e.target.value))}
          >
            <option value={7}>7 天</option>
            <option value={14}>14 天</option>
            <option value={30}>30 天</option>
            <option value={90}>90 天</option>
          </select>
        </div>
      </div>

      {/* 开发选项 */}
      <div className={styles['SettingsPage-section']}>
        <h2 className={styles['SettingsPage-sectionTitle']}>开发选项</h2>
        <p className={styles['SettingsPage-sectionDescription']}>
          调试和开发相关的高级选项
        </p>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4m4-4l-4 4" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>调试模式</span>
              <span className={styles['SettingsPage-itemDescription']}>启用详细日志输出</span>
            </div>
          </div>
          <button
            className={`${styles['SettingsPage-toggle']} ${config.debugMode ? styles['SettingsPage-toggle-active'] : ''}`}
            onClick={() => handleChange('debugMode', !config.debugMode)}
          >
            <span>{config.debugMode ? '已启用' : '已禁用'}</span>
          </button>
        </div>

        <div className={styles['SettingsPage-status']}>
          <div className={`${styles['SettingsPage-statusDot']} ${config.debugMode ? 'green' : 'red'}`} />
          <span className={styles['SettingsPage-statusText']}>
            当前状态: {config.debugMode ? '调试模式启用中' : '正常运行'}
          </span>
        </div>
      </div>

      {/* 危险区域 */}
      <div className={`${styles['SettingsPage-section']} ${styles['SettingsPage-danger']}`}>
        <h2 className={styles['SettingsPage-sectionTitle']}>危险区域</h2>
        <p className={styles['SettingsPage-sectionDescription']}>
          这些操作可能会影响系统稳定性
        </p>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']} style={{ color: 'var(--color-error)' }}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>清除所有日志</span>
              <span className={styles['SettingsPage-itemDescription']}>删除所有历史日志记录</span>
            </div>
          </div>
          <button className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-secondary']}>
            清除日志
          </button>
        </div>

        <div className={styles['SettingsPage-item']}>
          <div className={styles['SettingsPage-itemLeft']}>
            <div className={styles['SettingsPage-itemIcon']} style={{ color: 'var(--color-error)' }}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div className={styles['SettingsPage-itemInfo']}>
              <span className={styles['SettingsPage-itemLabel']}>重置所有配置</span>
              <span className={styles['SettingsPage-itemDescription']}>恢复到默认配置</span>
            </div>
          </div>
          <button className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-secondary']} style={{ borderColor: 'rgba(255, 69, 58, 0.3)', color: 'var(--color-error)' }}>
            重置配置
          </button>
        </div>
      </div>

      {/* 保存栏 */}
      <div className={styles['SettingsPage-footer']}>
        <button className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-secondary']} onClick={() => setConfig(mockConfig)}>
          重置更改
        </button>
        <button
          className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-primary']}
          onClick={handleSave}
          disabled={!hasChanges || saving}
        >
          {saving ? (
            <span className={styles['SettingsPage-saving']}>
              <div className={styles['SettingsPage-spinner']} />
              保存中...
            </span>
          ) : '保存更改'}
        </button>
      </div>

      {/* 重启确认模态框 */}
      {showRestartModal && (
        <div className={styles['SettingsPage-modalOverlay']} onClick={() => setShowRestartModal(false)}>
          <div className={styles['SettingsPage-modalContent']} onClick={e => e.stopPropagation()}>
            <div className={styles['SettingsPage-modalHeader']}>
              <h2 className={styles['SettingsPage-modalTitle']}>需要重启</h2>
            <button className={styles['SettingsPage-iconButton']} onClick={() => setShowRestartModal(false)}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            </div>
            <div className={styles['SettingsPage-modalBody']}>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
                配置更改需要重启服务才能生效。是否立即重启？
              </p>
            </div>
            <div className={styles['SettingsPage-modalFooter']}>
              <button className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-secondary']} onClick={() => setShowRestartModal(false)}>
                稍后重启
              </button>
              <button className={styles['SettingsPage-button'] + ' ' + styles['SettingsPage-button-primary']}>
                立即重启
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
