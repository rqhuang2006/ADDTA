// Mock 数据配置
export const USE_MOCK = true; // 设置为 false 时使用真实 API

// Mock 延迟模拟网络请求
export const mockDelay = (ms = 500) =>
  new Promise(resolve => setTimeout(resolve, ms));
