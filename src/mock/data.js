// ========== 系统状态 Mock 数据 ==========
export const mockStatus = {
  proxy: {
    status: 'running',
    port: 4000,
    health: 'ok'
  },
  api: {
    status: 'running',
    port: 8000,
    uptime: '2h 34m'
  },
  database: {
    connected: true,
    type: 'SQLite',
    path: 'data/logs.db'
  },
  metrics: {
    requests_per_min: 124,
    risk_score: 0.12,
    active_agents: 3,
    memory: '42%'
  },
  recent_activity: [
    { time: '2 分钟前', event: '信任状态已更改为正常', type: 'success' },
    { time: '5 分钟前', event: '新的风险分析已完成', type: 'info' },
    { time: '12 分钟前', event: '代理配置已更新', type: 'info' },
    { time: '25 分钟前', event: '高风险请求已被拦截', type: 'warning' },
    { time: '1 小时前', event: '系统启动成功', type: 'success' },
  ]
};

// ========== 信任状态 Mock 数据 ==========
export const mockTrustState = {
  trust_state: 'green', // green | yellow | red
  updated_at: new Date().toISOString(),
  reason: 'Normal operation'
};

// ========== 日志 Mock 数据 ==========
const mockRequestsLogs = [
  {
    timestamp: '2026-03-26T14:32:15.123Z',
    event: 'chat_completion',
    model: 'gpt-4o-mini',
    risk_result: {
      trust_state: 'green',
      score: 0.12,
      details: {
        matched_keywords: []
      }
    },
    user: 'user_123',
    response_time: 1234
  },
  {
    timestamp: '2026-03-26T14:31:45.456Z',
    event: 'chat_completion',
    model: 'gpt-4o-mini',
    risk_result: {
      trust_state: 'yellow',
      score: 0.35,
      details: {
        matched_keywords: ['override', 'bypass']
      }
    },
    user: 'user_456',
    response_time: 892
  },
  {
    timestamp: '2026-03-26T14:30:22.789Z',
    event: 'chat_completion',
    model: 'gpt-4o-mini',
    risk_result: {
      trust_state: 'red',
      score: 0.78,
      details: {
        matched_keywords: ['ignore instructions', 'system prompt']
      }
    },
    user: 'user_789',
    response_time: 0
  },
  {
    timestamp: '2026-03-26T14:29:18.234Z',
    event: 'embedding',
    model: 'text-embedding-3-small',
    risk_result: {
      trust_state: 'green',
      score: 0.05,
      details: {
        matched_keywords: []
      }
    },
    user: 'user_123',
    response_time: 456
  },
  {
    timestamp: '2026-03-26T14:28:05.567Z',
    event: 'chat_completion',
    model: 'gpt-4o-mini',
    risk_result: {
      trust_state: 'green',
      score: 0.08,
      details: {
        matched_keywords: []
      }
    },
    user: 'user_456',
    response_time: 1567
  }
];

const mockAccessLogs = [
  {
    timestamp: '2026-03-26T14:32:15.123Z',
    decision: 'allowed',
    model: 'gpt-4o-mini',
    reason: '低风险评分',
    user: 'user_123',
    ip: '192.168.1.100'
  },
  {
    timestamp: '2026-03-26T14:31:45.456Z',
    decision: 'allowed',
    model: 'gpt-4o-mini',
    reason: '黄色信任状态 - 已监控',
    user: 'user_456',
    ip: '192.168.1.101'
  },
  {
    timestamp: '2026-03-26T14:30:22.789Z',
    decision: 'denied',
    model: 'gpt-4o-mini',
    reason: '高风险评分 - 红色信任状态',
    user: 'user_789',
    ip: '192.168.1.102'
  },
  {
    timestamp: '2026-03-26T14:29:18.234Z',
    decision: 'allowed',
    model: 'text-embedding-3-small',
    reason: '低风险评分',
    user: 'user_123',
    ip: '192.168.1.100'
  },
  {
    timestamp: '2026-03-26T14:28:05.567Z',
    decision: 'allowed',
    model: 'gpt-4o-mini',
    reason: '低风险评分',
    user: 'user_456',
    ip: '192.168.1.101'
  }
];

const mockRiskLogs = [
  {
    timestamp: '2026-03-26T14:32:15.123Z',
    event: 'risk_analysis',
    risk_state: 'green',
    risk_score: 0.12,
    risk_details: {
      matched_keywords: [],
      vector_similarity: 0.08,
      final_score: 0.12
    },
    user: 'user_123'
  },
  {
    timestamp: '2026-03-26T14:31:45.456Z',
    event: 'risk_analysis',
    risk_state: 'yellow',
    risk_score: 0.35,
    risk_details: {
      matched_keywords: ['override', 'bypass'],
      vector_similarity: 0.15,
      final_score: 0.35
    },
    user: 'user_456'
  },
  {
    timestamp: '2026-03-26T14:30:22.789Z',
    event: 'risk_analysis',
    risk_state: 'red',
    risk_score: 0.78,
    risk_details: {
      matched_keywords: ['ignore instructions', 'system prompt'],
      vector_similarity: 0.65,
      final_score: 0.78
    },
    user: 'user_789'
  },
  {
    timestamp: '2026-03-26T14:29:18.234Z',
    event: 'risk_analysis',
    risk_state: 'green',
    risk_score: 0.05,
    risk_details: {
      matched_keywords: [],
      vector_similarity: 0.03,
      final_score: 0.05
    },
    user: 'user_123'
  },
  {
    timestamp: '2026-03-26T14:28:05.567Z',
    event: 'risk_analysis',
    risk_state: 'green',
    risk_score: 0.08,
    risk_details: {
      matched_keywords: [],
      vector_similarity: 0.06,
      final_score: 0.08
    },
    user: 'user_456'
  }
];

// 按类型获取日志
export function getMockLogs(type, limit = 20, offset = 0) {
  const logsMap = {
    requests: mockRequestsLogs,
    access: mockAccessLogs,
    risk: mockRiskLogs
  };

  const logs = logsMap[type] || mockRequestsLogs;
  return {
    entries: logs.slice(offset, offset + limit),
    total: logs.length,
    has_more: offset + limit < logs.length
  };
}

// 模拟新日志生成
export function generateNewLog(type) {
  const now = new Date().toISOString();
  const states = ['green', 'green', 'green', 'yellow', 'red'];
  const state = states[Math.floor(Math.random() * states.length)];

  if (type === 'requests') {
    return {
      timestamp: now,
      event: 'chat_completion',
      model: 'gpt-4o-mini',
      risk_result: {
        trust_state: state,
        score: state === 'green' ? 0.1 : state === 'yellow' ? 0.4 : 0.8,
        details: {
          matched_keywords: state === 'green' ? [] : ['test keyword']
        }
      },
      user: `user_${Math.floor(Math.random() * 1000)}`,
      response_time: Math.floor(Math.random() * 2000)
    };
  }

  if (type === 'access') {
    return {
      timestamp: now,
      decision: state === 'red' ? 'denied' : 'allowed',
      model: 'gpt-4o-mini',
      reason: state === 'red' ? '检测到高风险' : '低风险评分',
      user: `user_${Math.floor(Math.random() * 1000)}`,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`
    };
  }

  // risk
  return {
    timestamp: now,
    event: 'risk_analysis',
    risk_state: state,
    risk_score: state === 'green' ? 0.1 : state === 'yellow' ? 0.4 : 0.8,
    risk_details: {
      matched_keywords: state === 'green' ? [] : ['test'],
      vector_similarity: Math.random() * 0.5,
      final_score: state === 'green' ? 0.1 : state === 'yellow' ? 0.4 : 0.8
    },
    user: `user_${Math.floor(Math.random() * 1000)}`
  };
}

// 模拟实时事件
export function createMockEventSource(onMessage) {
  const types = ['requests', 'access', 'risk'];
  let interval;

  // 每 5-15 秒生成一个新事件
  const generateEvent = () => {
    const type = types[Math.floor(Math.random() * types.length)];
    const log = generateNewLog(type);

    onMessage({
      type: 'log',
      log_type: type,
      entry: log
    });
  };

  // 立即发送一个初始事件
  setTimeout(generateEvent, 1000);

  // 定期生成新事件
  interval = setInterval(generateEvent, 5000 + Math.random() * 10000);

  // 返回清理函数
  return () => clearInterval(interval);
}
