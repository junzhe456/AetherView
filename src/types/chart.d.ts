import type { EChartsOption } from 'echarts'

/** 图表公共属性 */
export interface BaseChartProps {
  option: EChartsOption
  loading?: boolean
  error?: string | null
  height?: string
  showToolbar?: boolean
  theme?: 'light' | 'dark'
}

/** 销售额数据 */
export interface SalesData {
  month: string
  online: number
  offline: number
}

/** 用户分布数据 */
export interface UserDistributionItem {
  name: string
  value: number
}

/** 地区热度数据（保留兼容，推荐迁移到 HubNode） */
export interface RegionData {
  name: string
  value: number
}

/** 以太数据中枢：节点状态 */
export type CyberStatus = 'good' | 'warning' | 'danger' | 'critical'

/** 枢纽节点：抽象坐标 [0..100, 0..100]，与地理位置无关 */
export interface HubNode {
  id: string
  name: string
  value: number
  coord: [number, number]
  status: CyberStatus
  description: string
  category?: string
}

/** graph 布局备选别名 */
export type TopologyNode = HubNode

/** 项目进度数据 */
export interface ProjectProgress {
  name: string
  progress: number
  status: 'completed' | 'in_progress' | 'pending' | 'not_started'
}

/** 实时监控指标 */
export interface RealTimeMetric {
  name: string
  value: number
  max: number
  unit: string
  threshold: number
  status: 'normal' | 'warning' | 'danger'
}

/** 统计卡片数据 */
export interface StatCardData {
  title: string
  value: number
  prefix?: string
  suffix?: string
  growth?: number
  icon?: string
  color?: string
}