import { useState, useEffect } from 'react';
import { fetchTrust, updateTrust } from '../../services/api';
import styles from './TrustManagerPage.module.css';

const TRUST_STATES = {
  green: {
    id: 'green',
    label: '正常',
    description: '系统正常运行。所有请求都被允许。',
    icon: (
      <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  yellow: {
    id: 'yellow',
    label: '警告',
    description: '检测到风险升高。已加强监控措施。',
    icon: (
      <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  red: {
    id: 'red',
    label: '危险',
    description: '检测到高风险。已执行严格的访问控制。',
    icon: (
      <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
};

export default function TrustManager() {
  const [trustState, setTrustState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadTrust();
  }, []);

  async function loadTrust() {
    try {
      const data = await fetchTrust();
      setTrustState(data.trust_state);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStateChange(newState) {
    if (newState === trustState || updating) return;
    setUpdating(true);
    try {
      await updateTrust(newState);
      setTrustState(newState);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className={styles['TrustManagerPage-loading']}>
        <div className={styles['TrustManagerPage-spinner']} />
        <p>正在加载信任状态...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['TrustManagerPage-error']}>
        <div className={styles['TrustManagerPage-errorCard']}>
          <svg className={styles['TrustManagerPage-errorIcon']} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className={styles['TrustManagerPage-errorTitle']}>加载信任状态失败</h3>
          <p className={styles['TrustManagerPage-errorMessage']}>{error}</p>
          <button className={styles['TrustManagerPage-retryButton']} onClick={loadTrust}>重试</button>
        </div>
      </div>
    );
  }

  const currentState = TRUST_STATES[trustState] || TRUST_STATES.green;

  return (
    <div className={styles['TrustManagerPage']}>
      <div className={styles['TrustManagerPage-header']}>
        <h1 className={styles['TrustManagerPage-title']}>信任管理</h1>
        <p className={styles['TrustManagerPage-subtitle']}>控制系统级别的信任等级和访问策略</p>
      </div>

      {/* Current State Display */}
      <div className={`${styles['TrustManagerPage-currentState']} ${trustState}`}>
        <div className={styles['TrustManagerPage-stateHeader']}>
          <div className={`${styles['TrustManagerPage-stateIcon']} ${trustState}`}>
            {currentState.icon}
          </div>
          <div>
            <p className={styles['TrustManagerPage-stateTitle']}>当前信任状态</p>
            <p className={`${styles['TrustManagerPage-stateValue']} ${trustState}`}>
              {currentState.label}
            </p>
          </div>
        </div>
        <p className={styles['TrustManagerPage-stateDescription']}>{currentState.description}</p>
      </div>

      {/* State Selector */}
      <div className={styles['TrustManagerPage-selectorSection']}>
        <h2 className={styles['TrustManagerPage-sectionTitle']}>更改信任状态</h2>
        <div className={styles['TrustManagerPage-stateSelector']}>
          {Object.entries(TRUST_STATES).map(([key, state]) => (
            <button
              key={key}
              onClick={() => handleStateChange(key)}
              disabled={trustState === key}
              className={`${styles['TrustManagerPage-stateButton']} ${key} ${trustState === key ? styles['TrustManagerPage-stateButton-active'] : ''}`}
            >
              {trustState === key && (
                <div className={`${styles['TrustManagerPage-checkMark']} ${key}`}>
                  <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className={`${styles['TrustManagerPage-stateButtonIcon']} ${key}`}>
                {state.icon}
              </div>
              <h3 className={styles['TrustManagerPage-stateButtonTitle']}>{state.label}</h3>
              <p className={styles['TrustManagerPage-stateButtonDesc']}>{state.description}</p>
            </button>
          ))}
        </div>
        {updating && (
          <div className={styles['TrustManagerPage-updating']}>
            <div className={styles['TrustManagerPage-spinner']} />
            <span>正在更新信任状态...</span>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className={styles['TrustManagerPage-statsGrid']}>
        <div className={styles['TrustManagerPage-statCard']}>
          <div className={`${styles['TrustManagerPage-statIcon']} purple`}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
          </div>
          <div>
            <p className={styles['TrustManagerPage-statLabel']}>今日请求</p>
            <p className={styles['TrustManagerPage-statValue']}>1,247</p>
          </div>
        </div>
        <div className={styles['TrustManagerPage-statCard']}>
          <div className={`${styles['TrustManagerPage-statIcon']} yellow`}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className={styles['TrustManagerPage-statLabel']}>已标记</p>
            <p className={styles['TrustManagerPage-statValue']}>23</p>
          </div>
        </div>
        <div className={styles['TrustManagerPage-statCard']}>
          <div className={`${styles['TrustManagerPage-statIcon']} red`}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
          <div>
            <p className={styles['TrustManagerPage-statLabel']}>已拦截</p>
            <p className={styles['TrustManagerPage-statValue']}>3</p>
          </div>
        </div>
      </div>
    </div>
  );
}
