/** 销售额查询参数 */
export interface SalesParams {
  startDate?: string
  endDate?: string
  type?: 'online' | 'offline' | 'all'
}

/** 用户分布查询参数 */
export interface UserParams {
  region?: string
  period?: 'day' | 'week' | 'month' | 'year'
}

/** 地区热度查询参数 */
export interface RegionParams {
  date?: string
  metric?: 'sales' | 'users' | 'orders'
}

/** 项目进度查询参数 */
export interface ProjectParams {
  status?: string
  category?: string
}

/** 实时监控指标 */
export interface RealTimeMetrics {
  cpu: number
  memory: number
  disk: number
  network: number
  timestamp: number
}