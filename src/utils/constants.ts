/** 应用常量 */
export const APP_NAME = 'AetherView'
export const APP_NAME_CN = '以太视图'
export const APP_VERSION = '1.0.0'

/** 数据刷新间隔（毫秒） */
export const DATA_REFRESH_INTERVAL = 5000

/** 时间刷新间隔（毫秒） */
export const TIME_REFRESH_INTERVAL = 1000

/** 赛博霓虹 —— 图表色板（与 variables.scss 同源） */
export const CYBER_PALETTE = {
  neonPurple: '#a78bfa',
  neonPurple2: '#7c3aed',
  neonCyan: '#22d3ee',
  neonCyan2: '#06b6d4',
  neonGreen: '#34d399',
  neonPink: '#f472b6',
  warnOrange: '#f59e0b',
  dangerRed: '#ef4444',
  textMain: '#e5e7f4',
  textMuted: '#94a3b8',
  border: 'rgba(167,139,250,0.28)',
  bgPanel: 'rgba(10,10,31,0.92)',
} as const

/** 统一的 ECharts tooltip 样式 */
export const CYBER_TOOLTIP = {
  backgroundColor: 'rgba(10,10,31,0.92)',
  borderColor: 'rgba(167,139,250,0.35)',
  borderWidth: 1,
  padding: 10,
  textStyle: { color: '#e5e7f4', fontSize: 12 },
} as const

/** 统一的 ECharts legend 样式 */
export const CYBER_LEGEND = {
  textStyle: { color: '#94a3b8', fontSize: 12 },
  icon: 'roundRect' as const,
}

/** 旧版图表颜色配置（仍被 Dashboard 等使用，请逐步迁移到 CYBER_PALETTE） */
export const CHART_COLORS = {
  primary: CYBER_PALETTE.neonPurple,
  success: CYBER_PALETTE.neonGreen,
  warning: CYBER_PALETTE.warnOrange,
  danger: CYBER_PALETTE.dangerRed,
  purple: CYBER_PALETTE.neonPurple,
  cyan: CYBER_PALETTE.neonCyan,
  orange: CYBER_PALETTE.warnOrange,
  pink: CYBER_PALETTE.neonPink,
}

/** 赛博霓虹图表颜色数组 */
export const CHART_COLOR_PALETTE = [
  CYBER_PALETTE.neonPurple,
  CYBER_PALETTE.neonCyan,
  CYBER_PALETTE.neonGreen,
  CYBER_PALETTE.neonPurple2,
  CYBER_PALETTE.neonCyan2,
  CYBER_PALETTE.neonPink,
]
