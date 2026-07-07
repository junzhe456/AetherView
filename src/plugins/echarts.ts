import type { App } from 'vue'
import ECharts from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import {
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  GaugeChart,
  RadarChart,
  SankeyChart,
  EffectScatterChart,
  LinesChart,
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
} from 'echarts/components'

/**
 * 按需注册 —— 本项目当前只使用 cartesian2d/饼图/仪表盘/条形图，
 * 不再使用 MapChart / GeoComponent / registerMap / 中国地图 GeoJSON。
 * 如需地图，请独立在使用端手动按需注册。
 */
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  EffectScatterChart,
  LinesChart,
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
])

export const EChartsPlugin = {
  install(app: App) {
    app.component('v-chart', ECharts)
  },
}
