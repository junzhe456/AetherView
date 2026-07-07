<template>
  <div class="dashboard">
    <!-- 头部 -->
    <header class="dashboard-header">
      <div class="container">
        <div class="header-content">
          <div class="title-section">
            <h1 class="dashboard-title">
              <el-icon :size="34"><TrendCharts /></el-icon>
              <span class="title-text">AetherView 以太数据中枢</span>
            </h1>
            <p class="subtitle">实时数据可视化大屏 | 霓虹紫/青赛博科技风</p>
          </div>
          <div class="header-right">
            <el-button
              :icon="Refresh"
              :loading="store.loading"
              class="refresh-btn"
              @click="handleRefresh"
              title="刷新数据"
            >
              刷新数据
            </el-button>
            <el-button text :icon="isDark ? Sunny : Moon" class="theme-btn" @click="toggleTheme" title="切换主题" />
            <el-card class="time-card" shadow="never">
              <div class="current-time">{{ currentTime }}</div>
              <div class="current-date">{{ currentDate }}</div>
            </el-card>
          </div>
        </div>
      </div>
    </header>

    <!-- 主体内容 -->
    <main class="dashboard-main">
      <div class="container">
        <!-- 错误状态 -->
        <ErrorBoundary v-if="store.error && !store.loading" :message="store.error" @retry="store.fetchAllData()" />

        <!-- 加载状态 -->
        <div v-else-if="store.loading && !hasAnyData" class="page-loading">
          <Loading text="正在加载数据大屏..." :size="40" />
        </div>

        <!-- 数据大屏网格 -->
        <template v-else>
          <div class="dashboard-grid">
            <!-- 第1行：统计卡片 -->
            <div class="stat-cards-row" :style="cardStyle(0)">
              <StatCard
                title="总销售额"
                :value="store.totalSales"
                prefix="¥"
                :growth="12.5"
                icon="TrendCharts"
                color="var(--neon-purple)"
              />
              <StatCard
                title="总用户数"
                :value="store.totalUsers"
                :growth="8.3"
                icon="User"
                color="var(--neon-green)"
              />
              <StatCard
                title="项目平均进度"
                :value="store.avgProgress"
                suffix="%"
                icon="DataLine"
                color="var(--neon-cyan)"
              />
              <StatCard
                title="活跃度"
                :value="89"
                suffix="%"
                :growth="-2.1"
                icon="DataAnalysis"
                color="var(--neon-pink)"
              />
            </div>

            <!-- 第2行：销售额趋势 + 用户分布 -->
            <el-card class="dashboard-card animate-card card-wide" :style="cardStyle(1)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20"><TrendCharts /></el-icon>
                  <span class="card-title">销售额趋势</span>
                  <span class="card-badge">双线对比</span>
                </div>
              </template>
              <BaseChart :option="salesChartOption" :loading="store.loading" :show-toolbar="true" @refresh="store.fetchAllData()" />
            </el-card>

            <el-card class="dashboard-card animate-card" :style="cardStyle(2)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20"><PieChart /></el-icon>
                  <span class="card-title">用户分布</span>
                </div>
              </template>
              <BaseChart :option="userChartOption" :loading="store.loading" />
            </el-card>

            <!-- 第3行：以太数据中枢（中心节点 + 环绕业务节点 + 流光连线） -->
            <el-card class="dashboard-card animate-card card-wide hub-card" :style="cardStyle(3)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20"><Histogram /></el-icon>
                  <span class="card-title">以太数据中枢</span>
                  <span class="card-badge live">实时 · {{ store.hubNodes.length }} 节点</span>
                </div>
              </template>
              <BaseChart :option="hubChartOption" :loading="store.loading" />
            </el-card>

            <!-- 第4行：实时监控仪表盘 -->
            <el-card class="dashboard-card animate-card" :style="cardStyle(4)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20"><Odometer /></el-icon>
                  <span class="card-title">实时监控仪表盘</span>
                  <span class="card-badge live">实时</span>
                </div>
              </template>
              <BaseChart :option="gaugeChartOption" :loading="store.loading" />
            </el-card>

            <!-- 第5行：项目进度（宽卡片） -->
            <el-card class="dashboard-card animate-card card-wide" :style="cardStyle(5)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20"><DataLine /></el-icon>
                  <span class="card-title">项目进度</span>
                </div>
              </template>
              <BaseChart :option="progressChartOption" :loading="store.loading" />
            </el-card>
          </div>
        </template>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="dashboard-footer">
      <div class="container">
        <div class="footer-content">
          <span>© 2026 AetherView 以太视图 | MIT 开源协议</span>
          <span v-if="store.lastUpdated" class="update-time">
            数据更新于 {{ formatUpdateTime(store.lastUpdated) }}
          </span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { TrendCharts, Histogram, DataLine, PieChart, Odometer, Sunny, Moon, Refresh } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'
import { useTheme } from '@/composables/useTheme'
import { TIME_REFRESH_INTERVAL, CYBER_PALETTE, CYBER_TOOLTIP } from '@/utils/constants'
import type { CyberStatus, HubNode } from '@/types/chart'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/widgets/StatCard.vue'
import Loading from '@/components/common/Loading.vue'
import ErrorBoundary from '@/components/common/ErrorBoundary.vue'

defineOptions({ name: 'DashboardView' })

const store = useDashboardStore()
const { isDark, toggleTheme } = useTheme()

// 时间
const currentTime = ref('--:--:--')
const currentDate = ref('----年--月--日')

// 是否有任何数据
const hasAnyData = computed(() => store.salesData.length > 0 || store.userDistribution.length > 0)

// 卡片入场动画延迟
function cardStyle(index: number) {
  return { animationDelay: `${0.1 + index * 0.08}s` }
}

function formatUpdateTime(date: Date): string {
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function statusToColor(status: CyberStatus): string {
  if (status === 'good') return CYBER_PALETTE.neonGreen
  if (status === 'warning') return CYBER_PALETTE.warnOrange
  if (status === 'danger') return CYBER_PALETTE.neonPink
  return CYBER_PALETTE.dangerRed
}
function statusToLabel(status: CyberStatus): string {
  if (status === 'good') return '正常'
  if (status === 'warning') return '注意'
  if (status === 'danger') return '告警'
  return '严重'
}
function hubStatusLabel(nodes: HubNode[]): string {
  return `${nodes.length}`
}
void hubStatusLabel

// ============== 图表配置 ==============

// 销售额趋势
const salesChartOption = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis',
    ...CYBER_TOOLTIP,
  },
  legend: { data: ['线上销售额', '线下销售额'], textStyle: { color: CYBER_PALETTE.textMuted }, top: 0 },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: store.salesData.map((d) => d.month),
    axisLine: { lineStyle: { color: 'rgba(167,139,250,0.35)' } },
    axisLabel: { color: CYBER_PALETTE.textMuted },
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: 'rgba(167,139,250,0.35)' } },
    axisLabel: { color: CYBER_PALETTE.textMuted },
    splitLine: { lineStyle: { color: 'rgba(124,58,237,0.2)' } },
  },
  series: [
    {
      name: '线上销售额',
      type: 'line',
      smooth: true,
      data: store.salesData.map((d) => d.online),
      lineStyle: { color: CYBER_PALETTE.neonCyan, width: 2, shadowBlur: 8, shadowColor: 'rgba(34,211,238,0.5)' },
      itemStyle: { color: CYBER_PALETTE.neonCyan },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0, color: 'rgba(34,211,238,0.35)' },
          { offset: 1, color: 'rgba(34,211,238,0.02)' },
        ] },
      },
    },
    {
      name: '线下销售额',
      type: 'line',
      smooth: true,
      data: store.salesData.map((d) => d.offline),
      lineStyle: { color: CYBER_PALETTE.neonPurple, width: 2, shadowBlur: 8, shadowColor: 'rgba(167,139,250,0.5)' },
      itemStyle: { color: CYBER_PALETTE.neonPurple },
      areaStyle: {
        color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0, color: 'rgba(167,139,250,0.35)' },
          { offset: 1, color: 'rgba(167,139,250,0.02)' },
        ] },
      },
    },
  ],
}))

// 用户分布（空心环）
const userChartOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item', ...CYBER_TOOLTIP, formatter: '{b}: {c} ({d}%)' },
  legend: { orient: 'vertical', left: 'left', top: 'center', textStyle: { color: CYBER_PALETTE.textMuted } },
  series: [
    {
      name: '用户来源',
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['60%', '50%'],
      data: store.userDistribution,
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(167,139,250,0.5)' } },
      label: { color: CYBER_PALETTE.textMuted, fontSize: 11 },
      itemStyle: {
        color: (params: { dataIndex: number }) => {
          const pool = [CYBER_PALETTE.neonPurple, CYBER_PALETTE.neonCyan, CYBER_PALETTE.neonGreen, CYBER_PALETTE.neonPurple2, CYBER_PALETTE.neonCyan2]
          return pool[params.dataIndex % pool.length] as string
        },
        borderColor: 'rgba(10,10,31,0.95)',
        borderWidth: 2,
      },
    },
  ],
}))

// 以太数据中枢（核心：cartesian2d + effectScatter + lines）
const hubChartOption = computed<EChartsOption>(() => {
  const nodes = store.hubNodes
  const center: [number, number] = [50, 50]

  // HUD 三层同心环（装饰性）
  const ringSeries = [22, 36, 46].map((r) => ({
    type: 'scatter' as const,
    coordinateSystem: 'cartesian2d' as const,
    symbolSize: r * 2,
    silent: true,
    data: [{ value: [...center] }],
    itemStyle: {
      color: 'transparent',
      borderColor: r === 46 ? 'rgba(167,139,250,0.18)' : r === 36 ? 'rgba(34,211,238,0.22)' : 'rgba(52,211,153,0.18)',
      borderWidth: 1,
      borderType: 'dashed',
    },
    z: 1,
  }))

  // 业务节点（effectScatter 脉冲）
  const nodeSeries = nodes.map((n, i) => ({
    name: n.name,
    type: 'effectScatter' as const,
    coordinateSystem: 'cartesian2d' as const,
    symbolSize: 12 + Math.max(0, n.value - 40) * 0.22,
    data: [{ value: [...n.coord, n.value], name: n.name }],
    rippleEffect: { brushType: 'stroke' as const, scale: 3.5, period: 3.5 + (i % 4) * 0.4 },
    itemStyle: {
      color: statusToColor(n.status),
      shadowBlur: 14,
      shadowColor: statusToColor(n.status),
      opacity: 0.98,
    },
    label: {
      show: true,
      position: 'top',
      formatter: n.name,
      color: '#c7d2fe',
      fontSize: 11,
      textBorderColor: 'rgba(10,10,31,0.85)',
      textBorderWidth: 3,
    },
    emphasis: { scale: 1.4 },
    z: 3,
  }))

  // 中心发光节点
  const centerSeries = {
    name: '数据中枢',
    type: 'scatter' as const,
    coordinateSystem: 'cartesian2d' as const,
    symbolSize: 96,
    data: [{ value: [...center, 100] }],
    itemStyle: {
      color: {
        type: 'radial' as const, x: 0.5, y: 0.5, r: 0.7,
        colorStops: [
          { offset: 0, color: '#ffffff' },
          { offset: 0.4, color: CYBER_PALETTE.neonPurple },
          { offset: 0.75, color: CYBER_PALETTE.neonPurple2 },
          { offset: 1, color: CYBER_PALETTE.neonCyan },
        ],
      },
      shadowBlur: 50,
      shadowColor: 'rgba(167,139,250,0.9)',
    },
    label: {
      show: true,
      position: 'inside',
      formatter: '数据\n中枢',
      color: '#ffffff',
      fontSize: 14,
      fontWeight: 700,
      lineHeight: 18,
      align: 'center' as const,
    },
    emphasis: { scale: 1.1 },
    z: 5,
  }

  // 流光连线（从中心节点到每个业务节点）
  const lineSeries = nodes.map((n, i) => ({
    name: `${n.name}-link`,
    type: 'lines' as const,
    coordinateSystem: 'cartesian2d' as const,
    effect: {
      show: true,
      period: 4 + (i % 5),
      trailLength: 0.25,
      symbol: 'arrow' as const,
      symbolSize: 6,
      color: statusToColor(n.status),
    },
    lineStyle: {
      color: statusToColor(n.status),
      width: 1.1,
      opacity: 0.6,
      curveness: 0.25,
      shadowBlur: 6,
      shadowColor: statusToColor(n.status),
    },
    data: [{ coords: [center, n.coord] }],
    silent: true,
    z: 2,
  }))

  return {
    tooltip: {
      trigger: 'item',
      ...CYBER_TOOLTIP,
      formatter: (params) => {
        const p = params as { seriesName?: string; data?: unknown }
        if (!p?.data) return ''
        const node = nodes.find((n: HubNode) => n.name === p.seriesName)
        if (p.seriesName === '数据中枢') {
          return `<b>以太数据中枢</b><br/>共驱动 ${nodes.length} 个业务节点`
        }
        if (!node) return ''
        return `<b>${node.name}</b><br/>活跃度：${node.value}<br/>状态：${statusToLabel(node.status)}<br/><span style="color:#94a3b8">${node.description}</span>`
      },
    },
    xAxis: { type: 'value' as const, min: 0, max: 100, show: false },
    yAxis: { type: 'value' as const, min: 0, max: 100, show: false, inverse: true },
    grid: { left: 8, right: 8, top: 8, bottom: 8, containLabel: false },
    series: [...ringSeries, ...lineSeries, ...nodeSeries, centerSeries],
  } as EChartsOption
})

// 实时监控仪表盘（双盘）
const gaugeChartOption = computed<EChartsOption>(() => {
  const metrics = store.realTimeMetrics
  if (!metrics) return {}
  const axisLineColors: [number, string][] = [
    [0.3, CYBER_PALETTE.neonGreen],
    [0.7, CYBER_PALETTE.warnOrange],
    [1, CYBER_PALETTE.dangerRed],
  ]
  const baseGauge = {
    type: 'gauge' as const,
    startAngle: 210,
    endAngle: -30,
    min: 0,
    max: 100,
    splitNumber: 10,
    axisLine: { lineStyle: { width: 12, color: axisLineColors } },
    pointer: { length: '60%', width: 4, itemStyle: { color: 'auto' } },
    axisTick: { distance: -8, length: 6, lineStyle: { width: 1, color: CYBER_PALETTE.textMuted } },
    splitLine: { distance: -16, length: 14, lineStyle: { width: 2, color: CYBER_PALETTE.textMuted } },
    axisLabel: { color: CYBER_PALETTE.textMuted, distance: 20, fontSize: 10 },
    detail: {
      valueAnimation: true,
      formatter: '{value}%',
      color: CYBER_PALETTE.textMain,
      fontSize: 14,
      offsetCenter: [0, '65%'],
    },
    title: { offsetCenter: [0, '90%'], fontSize: 11, color: CYBER_PALETTE.textMuted },
  }
  return {
    tooltip: { ...CYBER_TOOLTIP },
    series: [
      { ...baseGauge, center: ['25%', '55%'], radius: '75%', data: [{ value: Math.round(metrics.cpu), name: 'CPU' }] },
      { ...baseGauge, center: ['75%', '55%'], radius: '75%', data: [{ value: Math.round(metrics.memory), name: '内存' }] },
    ],
  }
})

// 项目进度横向条
const progressChartOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis', ...CYBER_TOOLTIP, formatter: '{b}: {c}%' },
  grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
  xAxis: {
    type: 'value' as const,
    max: 100,
    axisLabel: { color: CYBER_PALETTE.textMuted, formatter: '{value}%' },
    splitLine: { lineStyle: { color: 'rgba(124,58,237,0.2)' } },
  },
  yAxis: {
    type: 'category' as const,
    data: store.projectProgress.map((d) => d.name),
    axisLabel: { color: CYBER_PALETTE.textMuted, fontSize: 12 },
    axisLine: { lineStyle: { color: 'rgba(167,139,250,0.35)' } },
  },
  series: [
    {
      type: 'bar',
      data: store.projectProgress.map((d) => ({
        value: d.progress,
        itemStyle: {
          color:
            d.status === 'completed' ? CYBER_PALETTE.neonGreen :
            d.status === 'in_progress' ? CYBER_PALETTE.neonCyan :
            d.status === 'pending' ? CYBER_PALETTE.neonPurple :
            '#64748b',
          borderRadius: [0, 4, 4, 0],
          shadowBlur: 8,
          shadowColor: 'rgba(167,139,250,0.35)',
        },
      })),
      barWidth: 18,
      label: { show: true, position: 'right', formatter: '{c}%', color: CYBER_PALETTE.textMuted, fontSize: 11 },
    },
  ],
}))

// ============== 生命周期 ==============
let timeTimer: ReturnType<typeof setInterval> | null = null

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  currentDate.value = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
}

function handleRefresh() {
  store.fetchAllData()
}

onMounted(async () => {
  updateTime()
  timeTimer = setInterval(updateTime, TIME_REFRESH_INTERVAL)
  await store.fetchAllData()
})

onUnmounted(() => {
  if (timeTimer) clearInterval(timeTimer)
  store.stopRealtime()
})
</script>

<style scoped lang="scss">
@use "../assets/styles/mixins.scss" as *;

.dashboard {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding-bottom: var(--space-lg);
}

// ========== 头部：霓虹标题 + 右上时间卡 ==========
.dashboard-header {
  padding: var(--space-lg) 0;
  background: linear-gradient(180deg, rgba(124, 58, 237, 0.22), rgba(10, 10, 31, 0));
  border-bottom: 1px solid rgba(167, 139, 250, 0.25);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.8), transparent);
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-md);
    @include mobile {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  .title-section {
    .dashboard-title {
      font-size: 1.85rem;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: var(--space-sm);
      letter-spacing: 4px;
      filter: drop-shadow(0 0 10px rgba(167, 139, 250, 0.45));

      .title-text {
        background: linear-gradient(90deg, #e0e7ff, #a78bfa 50%, #22d3ee);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      @include mobile { font-size: 1.45rem; }
    }
    .subtitle {
      color: var(--text-secondary);
      font-size: 0.9rem;
      letter-spacing: 1px;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: var(--space-md);
  }

  .theme-btn {
    color: var(--text-secondary);
    font-size: 1.2rem;
    &:hover { color: var(--neon-cyan); }
  }

  .refresh-btn {
    @include cyber-border(var(--neon-purple));
    background: linear-gradient(135deg, rgba(18, 18, 46, 0.9), rgba(20, 20, 50, 0.95));
    color: var(--neon-purple);
    padding: 10px 22px;
    height: auto;
    font-weight: 600;
    letter-spacing: 2px;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: linear-gradient(135deg, rgba(30, 30, 70, 0.9), rgba(40, 40, 85, 0.95));
      color: #fff;
      box-shadow: 0 0 16px rgba(167, 139, 250, 0.55), 0 0 4px rgba(167, 139, 250, 0.9);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .time-card {
    @include cyber-border(var(--neon-cyan));
    background: linear-gradient(180deg, rgba(18, 18, 46, 0.9), rgba(10, 10, 31, 0.95));
    padding: 8px 18px;
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .current-time {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--neon-cyan);
      letter-spacing: 3px;
      text-shadow: 0 0 10px rgba(34, 211, 238, 0.7);
      font-variant-numeric: tabular-nums;
    }
    .current-date {
      color: var(--text-secondary);
      font-size: 0.78rem;
      letter-spacing: 1px;
    }

    &::before {
      content: '';
      position: absolute;
      top: 10px;
      right: 10px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      @include cyber-pulse(var(--neon-green));
    }
  }
}

// ========== 主体 ==========
.dashboard-main {
  flex: 1;
  padding: var(--space-md) 0;
  min-height: 0;
  overflow: auto;

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, var(--neon-purple-2), var(--neon-cyan-2));
    border-radius: 4px;
  }
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
  @include mobile { grid-template-columns: 1fr; }
}

// ========== 面板 ==========
.dashboard-card {
  background: linear-gradient(180deg, rgba(18, 18, 46, 0.92), rgba(10, 10, 31, 0.92)) !important;
  @include cyber-border(var(--neon-purple));
  @include cyber-hover;
  border-radius: 6px !important;
  @include card-enter-animation;

  &.card-wide {
    grid-column: span 2;
    @include mobile { grid-column: span 1; }
  }

  &.hub-card :deep(.el-card__body) {
    height: 360px;
  }

  :deep(.el-card__header) {
    background: linear-gradient(90deg, rgba(124, 58, 237, 0.2), rgba(34, 211, 238, 0.08));
    border-bottom: 1px solid rgba(167, 139, 250, 0.25);
    padding: 10px 16px;
  }

  :deep(.el-card__body) {
    padding: 8px 12px;
    height: 280px;
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);

    .el-icon {
      color: var(--neon-cyan);
      filter: drop-shadow(0 0 4px rgba(34, 211, 238, 0.7));
    }

    .card-title {
      font-size: 1rem;
      font-weight: 600;
      letter-spacing: 2px;
      color: var(--text-primary);
    }

    .card-badge {
      margin-left: auto;
      font-size: 0.72rem;
      letter-spacing: 2px;
      padding: 2px 10px;
      border-radius: 999px;
      color: var(--neon-cyan);
      background: rgba(34, 211, 238, 0.10);
      border: 1px solid rgba(34, 211, 238, 0.45);

      &.live {
        color: var(--neon-pink);
        background: rgba(244, 114, 182, 0.10);
        border-color: rgba(244, 114, 182, 0.5);
        @include cyber-pulse(var(--neon-pink));
      }
    }
  }
}

// ========== 顶部指标卡行（跨两列） ==========
.stat-cards-row {
  grid-column: span 2;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  @include mobile {
    grid-template-columns: 1fr;
    grid-column: span 1;
  }
}

// ========== 页脚 ==========
.dashboard-footer {
  padding: var(--space-md) 0;
  border-top: 1px solid rgba(167, 139, 250, 0.25);
  color: var(--text-secondary);
  font-size: 0.85rem;

  .footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-sm);
  }
  .update-time {
    color: var(--neon-cyan);
    text-shadow: 0 0 6px rgba(34, 211, 238, 0.6);
  }
}
</style>
