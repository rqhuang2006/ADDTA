import { USE_MOCK, mockDelay } from '../mock';
import {
  mockStatus,
  mockTrustState,
  getMockLogs,
  createMockEventSource,
} from '../mock/data';

export const API_BASE =
  import.meta.env.VITE_API_BASE?.replace(/\/$/, '') || 'http://localhost:8000';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(`无法连接后端 API（${API_BASE}）。如果你现在只启动了 npm 前端，请再启动后端服务。`);
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchStatus() {
  if (USE_MOCK) {
    await mockDelay(600);
    return mockStatus;
  }

  return request('/api/status');
}

export async function fetchTrust() {
  if (USE_MOCK) {
    await mockDelay(400);
    return mockTrustState;
  }

  return request('/api/trust');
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
  return request(`/api/trust?${params}`, { method: 'POST' });
}

export async function fetchLogs(type = 'requests', limit = 20, offset = 0) {
  if (USE_MOCK) {
    await mockDelay(500);
    return getMockLogs(type, limit, offset);
  }

  const params = new URLSearchParams({
    type,
    limit: String(limit),
    offset: String(offset),
  });
  return request(`/api/logs?${params}`);
}

export async function fetchDashboardSnapshot() {
  const [status, trust, accessLogs, riskLogs] = await Promise.all([
    fetchStatus(),
    fetchTrust(),
    fetchLogs('access', 6, 0),
    fetchLogs('risk', 6, 0),
  ]);

  return { status, trust, accessLogs, riskLogs };
}

export function connectSSE(onMessage) {
  if (USE_MOCK) {
    return createMockEventSource(onMessage);
  }

  const evtSource = new EventSource(`${API_BASE}/api/events`);
  evtSource.onmessage = (e) => {
    const data = JSON.parse(e.data);
    onMessage(data);
  };
  evtSource.onerror = () => {
    onMessage({
      type: 'connection_error',
      message: `SSE 未连接到 ${API_BASE}/api/events`,
    });
    evtSource.close();
  };
  return () => evtSource.close();
}
