import type { SalesParams, UserParams, RegionParams, ProjectParams, RealTimeMetrics } from './types'
import type { SalesData, UserDistributionItem, RegionData, ProjectProgress, HubNode } from '@/types/chart'

/** 仪表盘数据服务接口 */
export interface IDashboardService {
  /** 推进一帧（可选。mock 层实现，真实 API 层留空即可） */
  advanceFrame?: () => void

  getSalesData(params: SalesParams): Promise<SalesData[]>
  getUserDistribution(params: UserParams): Promise<UserDistributionItem[]>
  /** 以太数据中枢：抽象节点，与地理位置无关（替代旧的地区热度） */
  getCyberNodes(params?: RegionParams): Promise<HubNode[]>
  getRegionalHeatmap(params: RegionParams): Promise<RegionData[]>
  getProjectProgress(params: ProjectParams): Promise<ProjectProgress[]>
  getRealTimeMetrics(): Promise<RealTimeMetrics>
}