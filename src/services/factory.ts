import type { IDashboardService } from './api/dashboard'
import { MockDashboardService } from './mock/dashboard.mock'

/** 创建仪表盘服务实例 */
export function createDashboardService(): IDashboardService {
  const useMock = import.meta.env.VITE_USE_MOCK !== 'false'
  if (useMock) {
    return new MockDashboardService()
  }
  // TODO: 真实 API 实现
  return new MockDashboardService()
}