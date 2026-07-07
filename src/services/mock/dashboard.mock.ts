import type { IDashboardService } from '../api/dashboard'
import type { SalesParams, UserParams, RegionParams, ProjectParams, RealTimeMetrics } from '../api/types'
import type { SalesData, UserDistributionItem, RegionData, ProjectProgress } from '@/types/chart'

/** Mock 仪表盘数据服务 */
export class MockDashboardService implements IDashboardService {
  async getSalesData(_params: SalesParams): Promise<SalesData[]> {
    await this.delay()
    return [
      { month: '1月', online: 120, offline: 80 },
      { month: '2月', online: 200, offline: 150 },
      { month: '3月', online: 150, offline: 100 },
      { month: '4月', online: 300, offline: 200 },
      { month: '5月', online: 250, offline: 180 },
      { month: '6月', online: 400, offline: 300 },
      { month: '7月', online: 380, offline: 280 },
    ]
  }

  async getUserDistribution(_params: UserParams): Promise<UserDistributionItem[]> {
    await this.delay()
    return [
      { name: '搜索引擎', value: 1048 },
      { name: '直接访问', value: 735 },
      { name: '社交媒体', value: 580 },
      { name: '邮件营销', value: 484 },
      { name: '广告推广', value: 300 },
    ]
  }

  async getRegionalHeatmap(_params: RegionParams): Promise<RegionData[]> {
    await this.delay()
    return [
      { name: '北京', value: 1000 },
      { name: '上海', value: 850 },
      { name: '广东', value: 900 },
      { name: '浙江', value: 750 },
      { name: '江苏', value: 800 },
      { name: '山东', value: 650 },
      { name: '四川', value: 700 },
      { name: '湖北', value: 550 },
      { name: '湖南', value: 500 },
      { name: '福建', value: 600 },
      { name: '河南', value: 580 },
      { name: '河北', value: 520 },
    ]
  }

  async getProjectProgress(_params: ProjectParams): Promise<ProjectProgress[]> {
    await this.delay()
    return [
      { name: '需求分析', progress: 100, status: 'completed' },
      { name: 'UI设计', progress: 90, status: 'completed' },
      { name: '前端开发', progress: 75, status: 'in_progress' },
      { name: '后端开发', progress: 60, status: 'in_progress' },
      { name: '测试', progress: 30, status: 'pending' },
      { name: '上线', progress: 10, status: 'not_started' },
    ]
  }

  async getRealTimeMetrics(): Promise<RealTimeMetrics> {
    await this.delay(200)
    return {
      cpu: 45 + Math.random() * 20,
      memory: 60 + Math.random() * 15,
      disk: 35 + Math.random() * 10,
      network: 50 + Math.random() * 30,
      timestamp: Date.now(),
    }
  }

  private delay(ms = 300): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}