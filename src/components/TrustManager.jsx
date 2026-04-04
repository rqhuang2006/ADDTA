import { useState, useEffect } from 'react';
import { fetchTrust, updateTrust } from '../services/api';

const TRUST_STATES = {
  green: {
    id: 'green',
    label: '正常',
    description: '系统正常运行。所有请求都被允许。',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    bg: 'from-green-500/20 to-green-600/10',
    border: 'border-green-500/30',
    text: 'text-green-400',
    glow: 'shadow-green-500/20',
  },
  yellow: {
    id: 'yellow',
    label: '警告',
    description: '检测到风险升高。已加强监控措施。',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    bg: 'from-yellow-500/20 to-yellow-600/10',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400',
    glow: 'shadow-yellow-500/20',
  },
  red: {
    id: 'red',
    label: '危险',
    description: '检测到高风险。已执行严格的访问控制。',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    bg: 'from-red-500/20 to-red-600/10',
    border: 'border-red-500/30',
    text: 'text-red-400',
    glow: 'shadow-red-500/20',
  },
};

function StateButton({ state, isActive, onClick, isHovered, onHover }) {
  const config = TRUST_STATES[state];

  return (
    <button
      onClick={() => !isActive && onClick(state)}
      onMouseEnter={() => onHover(state)}
      onMouseLeave={() => onHover(null)}
      disabled={isActive}
      className={`
        relative flex-1 min-w-[180px] p-5 rounded-2xl border
        transition-all duration-300 ease-out
        ${isActive
          ? `${config.bg} ${config.border} ${config.glow} shadow-lg scale-105`
          : 'bg-[#1c1c1e] border-white/5 hover:border-white/10 hover:bg-[#252528]'
        }
        ${isActive ? 'cursor-default' : 'cursor-pointer'}
      `}
    >
      {/* Active indicator */}
      {isActive && (
        <div className="absolute -top-1 -right-1">
          <div className={`w-5 h-5 rounded-full ${config.bg.replace('/20', '/40')} flex items-center justify-center`}>
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
      )}

      <div className={`flex items-center justify-center mb-3 ${config.text}`}>
        {config.icon}
      </div>

      <h3 className={`text-lg font-semibold mb-1 ${
        isActive ? config.text : 'text-white'
      }`}>
        {config.label}
      </h3>

      <p className={`text-sm ${
        isActive ? 'text-white/70' : 'text-gray-500'
      }`}>
        {config.description}
      </p>

      {/* Hover glow effect */}
      {!isActive && isHovered === state && (
        <div className={`absolute inset-0 rounded-2xl ${config.bg.replace('/20', '/5')} scale-in`} />
      )}
    </button>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-[#1c1c1e] rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${color} bg-opacity-20`}>
          {icon}
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide">{label}</p>
          <p className="text-white text-xl font-semibold">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function TrustManager() {
  const [trustState, setTrustState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [hoveredState, setHoveredState] = useState(null);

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
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="spinner w-10 h-10 mx-auto mb-4" />
          <p className="text-gray-500">正在加载信任状态...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 fade-in">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center max-w-lg mx-auto">
          <svg className="w-12 h-12 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-red-400 font-medium mb-2">加载信任状态失败</h3>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={loadTrust}
            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  const currentState = TRUST_STATES[trustState] || TRUST_STATES.green;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8 fade-in">
        <h2 className="text-3xl font-semibold text-white mb-2">信任管理</h2>
        <p className="text-gray-500">控制系统级别的信任等级和访问策略</p>
      </div>

      {/* Current State Display */}
      <div className="mb-8 fade-in" style={{ animationDelay: '100ms' }}>
        <div className={`
          relative overflow-hidden rounded-2xl border p-6
          bg-gradient-to-br ${currentState.bg} ${currentState.border} ${currentState.glow} shadow-lg
        `}>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className={currentState.text}>
                {currentState.icon}
              </div>
              <div>
                <p className="text-gray-400 text-sm">当前信任状态</p>
                <h3 className={`text-2xl font-bold ${currentState.text}`}>
                  {currentState.label}
                </h3>
              </div>
            </div>
            <p className="text-white/80 max-w-xl">{currentState.description}</p>
          </div>

          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
        </div>
      </div>

      {/* State Selection */}
      <div className="mb-8 fade-in" style={{ animationDelay: '200ms' }}>
        <h3 className="text-lg font-semibold text-white mb-4">更改信任状态</h3>
        <div className="flex flex-col md:flex-row gap-4">
          {Object.keys(TRUST_STATES).map((state) => (
            <StateButton
              key={state}
              state={state}
              isActive={trustState === state}
              isHovered={hoveredState}
              onHover={setHoveredState}
              onClick={handleStateChange}
            />
          ))}
        </div>
        {updating && (
          <p className="text-center text-gray-500 text-sm mt-4 flex items-center justify-center gap-2">
            <div className="spinner w-4 h-4" />
            正在更新信任状态...
          </p>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-in" style={{ animationDelay: '300ms' }}>
        <StatCard
          label="今日请求"
          value="1,247"
          color="text-purple-400"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
          }
        />
        <StatCard
          label="已标记"
          value="23"
          color="text-yellow-400"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
        <StatCard
          label="已拦截"
          value="3"
          color="text-red-400"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          }
        />
      </div>
    </div>
  );
}
