import type { IDashboardService } from '../api/dashboard'
import type { SalesParams, UserParams, RegionParams, ProjectParams, RealTimeMetrics } from '../api/types'
import type { SalesData, UserDistributionItem, RegionData, ProjectProgress, HubNode } from '@/types/chart'
import { createRealtimeSimulator } from './realtimeSimulator'

/** Mock 仪表盘数据服务 — 纯前端模拟，数据会持续变化 */
export class MockDashboardService implements IDashboardService {
  private simulator = createRealtimeSimulator()

  /** 推进一帧（供外部层控制刷新节奏） */
  advanceFrame(): void {
    this.simulator.next()
  }

  async getSalesData(_params: SalesParams): Promise<SalesData[]> {
    await this.delay(50)
    return this.simulator.getState().salesData
  }

  async getUserDistribution(_params: UserParams): Promise<UserDistributionItem[]> {
    await this.delay(50)
    return this.simulator.getState().userDistribution
  }

  /** 以太数据中枢：抽象节点（无地理坐标） */
  async getCyberNodes(_params?: RegionParams): Promise<HubNode[]> {
    await this.delay(50)
    return this.simulator.getState().hubNodes
  }

  async getRegionalHeatmap(_params: RegionParams): Promise<RegionData[]> {
    await this.delay(50)
    return this.simulator.getState().regionalHeatmap
  }

  async getProjectProgress(_params: ProjectParams): Promise<ProjectProgress[]> {
    await this.delay(50)
    return this.simulator.getState().projectProgress
  }

  async getRealTimeMetrics(): Promise<RealTimeMetrics> {
    await this.delay(50)
    return this.simulator.getState().realTimeMetrics
  }

  private delay(ms = 50): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}