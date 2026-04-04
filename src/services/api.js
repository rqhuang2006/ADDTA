import { USE_MOCK, mockDelay } from '../mock';
import {
  mockStatus,
  mockTrustState,
  getMockLogs,
  createMockEventSource
} from '../mock/data';

const API_BASE = 'http://localhost:8000';

// ========== 系统状态 ==========
export async function fetchStatus() {
  if (USE_MOCK) {
    await mockDelay(600);
    return mockStatus;
  }

  const res = await fetch(`${API_BASE}/api/status`);
  if (!res.ok) throw new Error('Failed to fetch status');
  return res.json();
}

// ========== 信任状态 ==========
export async function fetchTrust() {
  if (USE_MOCK) {
    await mockDelay(400);
    return mockTrustState;
  }

  const res = await fetch(`${API_BASE}/api/trust`);
  if (!res.ok) throw new Error('Failed to fetch trust');
  return res.json();
}

export async function updateTrust(state, reason = '') {
  if (USE_MOCK) {
    await mockDelay(300);
    mockTrustState.trust_state = state;
    mockTrustState.updated_at = new Date().toISOString();
    mockTrustState.reason = reason || 'Manual update';
    return mockTrustState;
  }

  const params = new URLSearchParams({ state, reason });
  const res = await fetch(`${API_BASE}/api/trust?${params}`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to update trust');
  return res.json();
}

// ========== 日志 ==========
export async function fetchLogs(type = 'requests', limit = 20, offset = 0) {
  if (USE_MOCK) {
    await mockDelay(500);
    return getMockLogs(type, limit, offset);
  }

  const params = new URLSearchParams({
    type,
    limit: String(limit),
    offset: String(offset)
  });
  const res = await fetch(`${API_BASE}/api/logs?${params}`);
  if (!res.ok) throw new Error('Failed to fetch logs');
  return res.json();
}

// ========== SSE 实时事件 ==========
export function connectSSE(onMessage) {
  if (USE_MOCK) {
    // 模拟 SSE 连接
    return createMockEventSource(onMessage);
  }

  const evtSource = new EventSource(`${API_BASE}/api/events`);
  evtSource.onmessage = (e) => {
    const data = JSON.parse(e.data);
    onMessage(data);
  };
  evtSource.onerror = () => evtSource.close();
  return () => evtSource.close();
}
