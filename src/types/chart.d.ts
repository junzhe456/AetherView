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

/** 地区热度数据 */
export interface RegionData {
  name: string
  value: number
}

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