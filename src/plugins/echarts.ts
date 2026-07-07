import type { App } from 'vue'
import ECharts from 'vue-echarts'
import { use, registerMap } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import {
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  MapChart,
  GaugeChart,
  RadarChart,
  SankeyChart,
} from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  ToolboxComponent,
  VisualMapComponent,
  AriaComponent,
  GeoComponent,
} from 'echarts/components'

// 按需注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  MapChart,
  GaugeChart,
  RadarChart,
  SankeyChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  ToolboxComponent,
  VisualMapComponent,
  AriaComponent,
  GeoComponent,
])

// 中国地图 GeoJSON 数据（简化版 - 省级行政区划）
let chinaMapRegistered = false

async function loadChinaMap(): Promise<void> {
  if (chinaMapRegistered) return
  try {
    const response = await fetch(
      'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json'
    )
    const geoJson = await response.json()
    registerMap('china', geoJson)
    chinaMapRegistered = true
  } catch {
    console.warn('中国地图数据加载失败，地图图表将使用备用数据展示')
  }
}

export const EChartsPlugin = {
  install(app: App) {
    // 全局注册v-chart组件
    app.component('v-chart', ECharts)
    // 预加载中国地图
    loadChinaMap()
  },
}
