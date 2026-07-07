import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { createDashboardService } from '@/services/factory'
import type { SalesData, UserDistributionItem, RegionData, ProjectProgress } from '@/types/chart'
import type { RealTimeMetrics } from '@/services/api/types'

export const useDashboardStore = defineStore('dashboard', () => {
  // 状态
  const salesData = ref<SalesData[]>([])
  const userDistribution = ref<UserDistributionItem[]>([])
  const regionalHeatmap = ref<RegionData[]>([])
  const projectProgress = ref<ProjectProgress[]>([])
  const realTimeMetrics = ref<RealTimeMetrics | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastUpdated = ref<Date | null>(null)

  const service = createDashboardService()

  // 计算属性
  const totalSales = computed(() =>
    salesData.value.reduce((sum, item) => sum + item.online + item.offline, 0)
  )

  const totalUsers = computed(() =>
    userDistribution.value.reduce((sum, item) => sum + item.value, 0)
  )

  const avgProgress = computed(() => {
    if (projectProgress.value.length === 0) return 0
    const total = projectProgress.value.reduce((sum, item) => sum + item.progress, 0)
    return Math.round(total / projectProgress.value.length)
  })

  // 操作
  async function fetchAllData() {
    loading.value = true
    error.value = null
    try {
      const [sales, users, regions, projects, metrics] = await Promise.all([
        service.getSalesData({}),
        service.getUserDistribution({}),
        service.getRegionalHeatmap({}),
        service.getProjectProgress({}),
        service.getRealTimeMetrics(),
      ])
      salesData.value = sales
      userDistribution.value = users
      regionalHeatmap.value = regions
      projectProgress.value = projects
      realTimeMetrics.value = metrics
      lastUpdated.value = new Date()
    } catch (err) {
      error.value = '数据加载失败，请稍后重试'
      console.error('Dashboard data fetch error:', err)
    } finally {
      loading.value = false
    }
  }

  async function refreshMetrics() {
    try {
      realTimeMetrics.value = await service.getRealTimeMetrics()
      lastUpdated.value = new Date()
    } catch (err) {
      console.error('Metrics refresh error:', err)
    }
  }

  return {
    salesData,
    userDistribution,
    regionalHeatmap,
    projectProgress,
    realTimeMetrics,
    loading,
    error,
    lastUpdated,
    totalSales,
    totalUsers,
    avgProgress,
    fetchAllData,
    refreshMetrics,
  }
})