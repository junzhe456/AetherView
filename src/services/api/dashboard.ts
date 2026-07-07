import type { SalesParams, UserParams, RegionParams, ProjectParams, RealTimeMetrics } from './types'
import type { SalesData, UserDistributionItem, RegionData, ProjectProgress } from '@/types/chart'

/** 仪表盘数据服务接口 */
export interface IDashboardService {
  getSalesData(params: SalesParams): Promise<SalesData[]>
  getUserDistribution(params: UserParams): Promise<UserDistributionItem[]>
  getRegionalHeatmap(params: RegionParams): Promise<RegionData[]>
  getProjectProgress(params: ProjectParams): Promise<ProjectProgress[]>
  getRealTimeMetrics(): Promise<RealTimeMetrics>
}