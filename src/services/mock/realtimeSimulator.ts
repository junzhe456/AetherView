import type {
  SalesData,
  UserDistributionItem,
  HubNode,
  RegionData,
  ProjectProgress,
} from '@/types/chart'
import type { RealTimeMetrics } from '@/services/api/types'

/** 一帧完整的大屏数据 */
export interface DashboardFrame {
  salesData: SalesData[]
  userDistribution: UserDistributionItem[]
  hubNodes: HubNode[]
  regionalHeatmap: RegionData[]
  projectProgress: ProjectProgress[]
  realTimeMetrics: RealTimeMetrics
  timestamp: number
}

// ─── 工具函数 ────────────────────────────────────────────────────────────

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1))
}

function jitterPercent(prev: number, percent: number, min = 0, max = Infinity): number {
  const delta = prev * (Math.random() * percent * 2 - percent)
  return clamp(Math.round(prev + delta), min, max)
}

function jitterAbs(prev: number, deltaRange: number, min = 0, max = Infinity): number {
  const delta = Math.random() * deltaRange * 2 - deltaRange
  return clamp(Math.round(prev + delta), min, max)
}

// ─── 初始化数据 ────────────────────────────────────────────────────────────

function initSalesData(): SalesData[] {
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

function initUserDistribution(): UserDistributionItem[] {
  return [
    { name: '搜索引擎', value: 1048 },
    { name: '直接访问', value: 735 },
    { name: '社交媒体', value: 580 },
    { name: '邮件营销', value: 484 },
    { name: '广告推广', value: 300 },
  ]
}

function initHubNodes(): HubNode[] {
  return [
    { id: 'core_api', name: '核心 API', value: 96, coord: [50, 14], status: 'good', description: '核心服务调用量持续高位' },
    { id: 'cache',    name: 'Redis 缓存', value: 88, coord: [80, 26], status: 'good', description: '命中率 98.4%' },
    { id: 'db',       name: '数据库',    value: 82, coord: [92, 50], status: 'warning', description: '主库连接池接近上限' },
    { id: 'queue',    name: '消息队列',  value: 71, coord: [84, 76], status: 'good', description: '积压 120 条，正常范围' },
    { id: 'log',      name: '日志采集',  value: 55, coord: [60, 90], status: 'good', description: '采集延迟 < 200ms' },
    { id: 'ml',       name: 'ML 推理',   value: 46, coord: [34, 88], status: 'warning', description: 'GPU 使用率偏高' },
    { id: 'cdn',      name: 'CDN 节点',  value: 64, coord: [12, 70], status: 'good', description: '边缘节点健康' },
    { id: 'firewall', name: '防火墙',    value: 80, coord: [6,  30], status: 'danger', description: '检测到异常 SYN 扫描' },
    { id: 'auth',     name: '认证中心',  value: 90, coord: [22, 12], status: 'good', description: '鉴权成功率 99.98%' },
    { id: 'web',      name: 'Web 前端',  value: 74, coord: [32, 22], status: 'good', description: '首屏 1.4s / FCP' },
    { id: 'monitor',  name: '可观测性',  value: 67, coord: [68, 46], status: 'good', description: 'Tracing / Metrics / Logs 三路正常' },
    { id: 'abnormal', name: '异常检测',  value: 52, coord: [16, 50], status: 'critical', description: '异常聚类：新模式 A-17' },
  ]
}

function initRegionalHeatmap(): RegionData[] {
  return [
    { name: '北京', value: 1000 },
    { name: '上海', value: 850 },
    { name: '广东', value: 900 },
    { name: '浙江', value: 750 },
    { name: '江苏', value: 800 },
  ]
}

function initProjectProgress(): ProjectProgress[] {
  return [
    { name: '需求分析', progress: 100, status: 'completed' },
    { name: 'UI设计', progress: 90, status: 'completed' },
    { name: '前端开发', progress: 75, status: 'in_progress' },
    { name: '后端开发', progress: 60, status: 'in_progress' },
    { name: '测试', progress: 30, status: 'pending' },
    { name: '上线', progress: 10, status: 'not_started' },
  ]
}

function initRealTimeMetrics(): RealTimeMetrics {
  return {
    cpu: 55,
    memory: 65,
    disk: 40,
    network: 60,
    timestamp: Date.now(),
  }
}

// ─── 推进一帧的具体逻辑 ───────────────────────────────────────────────

function nextSalesData(prev: SalesData[]): SalesData[] {
  return prev.map((item, idx) => {
    const isLatestMonth = idx >= prev.length - 2
    const percent = isLatestMonth ? 0.05 : 0.02
    return {
      ...item,
      online: jitterPercent(item.online, percent, 50, 5000),
      offline: jitterPercent(item.offline, percent, 30, 3000),
    }
  })
}

function nextUserDistribution(prev: UserDistributionItem[]): UserDistributionItem[] {
  const updated = prev.map((item) => ({
    ...item,
    value: jitterPercent(item.value, 0.03, 50, 5000),
  }))
  // 保持大体排序不变（不强制排序，让变化自然）
  return updated
}

function nextHubNodes(prev: HubNode[]): HubNode[] {
  return prev.map((node) => {
    const newValue = jitterAbs(node.value, 4, 40, 100)
    let newStatus: HubNode['status'] = 'good'
    if (node.id === 'firewall' || node.id === 'abnormal') {
      // 稳定告警节点：保持在 warning/danger 区间
      newStatus = newValue < 55 ? 'danger' : newValue < 70 ? 'warning' : 'good'
    } else {
      if (newValue >= 75) newStatus = 'good'
      else if (newValue >= 55) newStatus = 'warning'
      else newStatus = 'danger'
    }
    let newDescription = node.description
    if (newStatus === 'warning') newDescription = node.description + ' · 持续关注'
    if (newStatus === 'good' && newValue >= 85) newDescription = node.description + ' · 运行正常'
    return {
      ...node,
      value: newValue,
      status: newStatus,
      description: newDescription,
    }
  })
}

function nextRegionalHeatmap(prev: RegionData[]): RegionData[] {
  return prev.map((item) => ({
    ...item,
    value: item.value + randInt(5, 30),
  }))
}

function nextProjectProgress(prev: ProjectProgress[]): ProjectProgress[] {
  const updated = prev.map((p) => ({ ...p }))

  // 找到当前第一个非 completed 的阶段
  const activeIdx = updated.findIndex((p) => p.status !== 'completed')
  if (activeIdx === -1) {
    // 全部完成 -> 重置循环（教学场景，避免全部静止）
    return initProjectProgress()
  }

  const active = updated[activeIdx]!
  active.progress = clamp(active.progress + randInt(1, 3), 0, 100)
  if (active.progress >= 100) {
    active.progress = 100
    active.status = 'completed'
    // 把下一个阶段标记为 in_progress
    if (activeIdx + 1 < updated.length) {
      const nextStage = updated[activeIdx + 1]!
      if (nextStage.status === 'pending' || nextStage.status === 'not_started') {
        nextStage.status = 'in_progress'
      }
    }
  }
  return updated
}

function nextRealTimeMetrics(prev: RealTimeMetrics): RealTimeMetrics {
  return {
    cpu: clamp(Math.round(prev.cpu + (Math.random() * 10 - 5)), 30, 90),
    memory: clamp(Math.round(prev.memory + (Math.random() * 4 - 2)), 50, 85),
    disk: clamp(Math.round(prev.disk + (Math.random() * 2 - 0.5)), 30, 70),
    network: clamp(Math.round(prev.network + (Math.random() * 12 - 6)), 30, 95),
    timestamp: Date.now(),
  }
}

// ─── 工厂函数：创建模拟器实例 ───────────────────────────────────────

export function createRealtimeSimulator(): {
  next: () => DashboardFrame
  getState: () => DashboardFrame
} {
  const state: DashboardFrame = {
    salesData: initSalesData(),
    userDistribution: initUserDistribution(),
    hubNodes: initHubNodes(),
    regionalHeatmap: initRegionalHeatmap(),
    projectProgress: initProjectProgress(),
    realTimeMetrics: initRealTimeMetrics(),
    timestamp: Date.now(),
  }

  let frameCount = 0

  function next(): DashboardFrame {
    frameCount++

    // 高频：realTimeMetrics 每帧更新
    state.realTimeMetrics = nextRealTimeMetrics(state.realTimeMetrics)

    // 中频：hubNodes 每 2 帧更新
    if (frameCount % 2 === 0) {
      state.hubNodes = nextHubNodes(state.hubNodes)
    }

    // 低频：salesData / userDistribution 每 6 帧更新
    if (frameCount % 6 === 0) {
      state.salesData = nextSalesData(state.salesData)
      state.userDistribution = nextUserDistribution(state.userDistribution)
    }

    // 更低频：regionalHeatmap 每 10 帧更新
    if (frameCount % 10 === 0) {
      state.regionalHeatmap = nextRegionalHeatmap(state.regionalHeatmap)
    }

    // 最 低频：projectProgress 每 30 帧更新
    if (frameCount % 30 === 0) {
      state.projectProgress = nextProjectProgress(state.projectProgress)
    }

    state.timestamp = Date.now()
    return { ...state }
  }

  function getState(): DashboardFrame {
    return { ...state }
  }

  return { next, getState }
}
