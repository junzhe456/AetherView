<template>
  <div class="dashboard">
    <!-- 头部 -->
    <header class="dashboard-header">
      <div class="container">
        <div class="header-content">
          <div class="title-section">
            <h1 class="dashboard-title">
              <el-icon :size="34" color="var(--primary-color)"><TrendCharts /></el-icon>
              <span class="title-text">AetherView 以太视图</span>
            </h1>
            <p class="subtitle">实时数据可视化大屏 | 从零开始学习数据大屏开发</p>
          </div>
          <div class="header-right">
            <el-button
              text
              :icon="isDark ? Sunny : Moon"
              class="theme-btn"
              @click="toggleTheme"
              title="切换主题"
            />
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
        <ErrorBoundary
          v-if="store.error && !store.loading"
          :message="store.error"
          @retry="store.fetchAllData()"
        />

        <!-- 加载状态 -->
        <div v-else-if="store.loading && !hasAnyData" class="page-loading">
          <Loading text="正在加载数据大屏..." :size="40" />
        </div>

        <!-- 数据大屏网格 -->
        <template v-else>
          <div class="dashboard-grid">
            <!-- 第1行：统计卡片 -->
            <div class="dashboard-card stat-cards-row" :style="cardStyle(0)">
              <StatCard
                title="总销售额"
                :value="store.totalSales"
                prefix="¥"
                :growth="12.5"
                icon="TrendCharts"
                color="var(--primary-color)"
              />
              <StatCard
                title="总用户数"
                :value="store.totalUsers"
                :growth="8.3"
                icon="User"
                color="var(--success-color)"
              />
              <StatCard
                title="项目平均进度"
                :value="store.avgProgress"
                suffix="%"
                icon="DataLine"
                color="var(--warning-color)"
              />
              <StatCard
                title="活跃度"
                :value="89"
                suffix="%"
                :growth="-2.1"
                icon="DataAnalysis"
                color="var(--info-color)"
              />
            </div>

            <!-- 第2行：销售额趋势（宽卡片） + 用户分布 -->
            <el-card class="dashboard-card card-wide animate-card" :style="cardStyle(1)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20" color="var(--primary-color)"><TrendCharts /></el-icon>
                  <span class="card-title">销售额趋势</span>
                  <span class="card-badge">双线对比</span>
                </div>
              </template>
              <BaseChart
                :option="salesChartOption"
                :loading="store.loading"
                :error="null"
                :show-toolbar="true"
                @refresh="store.fetchAllData()"
              />
            </el-card>

            <el-card class="dashboard-card animate-card" :style="cardStyle(2)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20" color="var(--success-color)"><PieChart /></el-icon>
                  <span class="card-title">用户分布</span>
                </div>
              </template>
              <BaseChart
                :option="userChartOption"
                :loading="store.loading"
              />
            </el-card>

            <!-- 第3行：地区热度 + 实时监控仪表盘 -->
            <el-card class="dashboard-card animate-card" :style="cardStyle(3)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20" color="var(--warning-color)"><MapLocation /></el-icon>
                  <span class="card-title">地区热度</span>
                </div>
              </template>
              <BaseChart
                :option="mapChartOption"
                :loading="store.loading"
                :error="null"
              />
            </el-card>

            <el-card class="dashboard-card animate-card" :style="cardStyle(4)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20" color="var(--error-color)"><Odometer /></el-icon>
                  <span class="card-title">实时监控仪表盘</span>
                  <span class="card-badge live">实时</span>
                </div>
              </template>
              <BaseChart
                :option="gaugeChartOption"
                :loading="store.loading"
              />
            </el-card>

            <!-- 第4行：项目进度（宽卡片） -->
            <el-card class="dashboard-card card-wide animate-card" :style="cardStyle(5)" shadow="never">
              <template #header>
                <div class="card-header">
                  <el-icon :size="20" color="var(--info-color)"><DataLine /></el-icon>
                  <span class="card-title">项目进度</span>
                </div>
              </template>
              <BaseChart
                :option="progressChartOption"
                :loading="store.loading"
              />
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
import {
  TrendCharts, MapLocation, DataLine,
  PieChart, Odometer, Sunny, Moon,
} from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'
import { useTheme } from '@/composables/useTheme'
import { DATA_REFRESH_INTERVAL, TIME_REFRESH_INTERVAL, CHART_COLOR_PALETTE } from '@/utils/constants'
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
const hasAnyData = computed(() =>
  store.salesData.length > 0 || store.userDistribution.length > 0
)

// 卡片入场动画延迟
function cardStyle(index: number) {
  return { animationDelay: `${0.1 + index * 0.08}s` }
}

// 格式化更新时间
function formatUpdateTime(date: Date): string {
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

// ============== 图表配置 ==============

// 销售额趋势图
const salesChartOption = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
    borderColor: 'var(--border-color)',
    textStyle: { color: '#f1f5f9' },
  },
  legend: {
    data: ['线上销售额', '线下销售额'],
    textStyle: { color: '#94a3b8' },
    top: 0,
  },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: store.salesData.map((d) => d.month),
    axisLine: { lineStyle: { color: '#475569' } },
    axisLabel: { color: '#94a3b8' },
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#475569' } },
    axisLabel: { color: '#94a3b8' },
    splitLine: { lineStyle: { color: 'rgba(71, 85, 105, 0.3)' } },
  },
  series: [
    {
      name: '线上销售额',
      type: 'line',
      smooth: true,
      data: store.salesData.map((d) => d.online),
      lineStyle: { color: CHART_COLOR_PALETTE[0], width: 2 },
      itemStyle: { color: CHART_COLOR_PALETTE[0] },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(24,144,255,0.3)' }, { offset: 1, color: 'rgba(24,144,255,0.02)' }] } },
    },
    {
      name: '线下销售额',
      type: 'line',
      smooth: true,
      data: store.salesData.map((d) => d.offline),
      lineStyle: { color: CHART_COLOR_PALETTE[1], width: 2 },
      itemStyle: { color: CHART_COLOR_PALETTE[1] },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(82,196,26,0.3)' }, { offset: 1, color: 'rgba(82,196,26,0.02)' }] } },
    },
  ],
}))

// 用户分布饼图
const userChartOption = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
    borderColor: '#475569',
    textStyle: { color: '#f1f5f9' },
    formatter: '{b}: {c} ({d}%)',
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'center',
    textStyle: { color: '#94a3b8' },
  },
  series: [{
    name: '用户来源',
    type: 'pie',
    radius: ['45%', '75%'],
    center: ['55%', '50%'],
    data: store.userDistribution,
    emphasis: {
      itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' },
    },
    label: { color: '#94a3b8' },
    itemStyle: { borderColor: '#0f172a', borderWidth: 2 },
  }],
}))

// 地区热力图
const mapChartOption = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
    borderColor: '#475569',
    textStyle: { color: '#f1f5f9' },
    formatter: '{b}: {c}',
  },
  visualMap: {
    min: 0,
    max: 1000,
    text: ['高', '低'],
    calculable: true,
    inRange: { color: ['#1e3a8a', '#3b82f6', '#60a5fa', '#93c5fd', '#dbeafe'] },
    textStyle: { color: '#94a3b8' },
    left: 'left',
    bottom: 10,
  },
  series: [{
    type: 'map',
    map: 'china',
    roam: false,
    label: { show: false },
    data: store.regionalHeatmap,
    itemStyle: {
      areaColor: '#1e293b',
      borderColor: '#475569',
      borderWidth: 0.5,
    },
    emphasis: {
      label: { show: true, color: '#f1f5f9' },
      itemStyle: { areaColor: '#3b82f6' },
    },
  }],
}))

// 实时监控仪表盘
const gaugeChartOption = computed<EChartsOption>(() => {
  const metrics = store.realTimeMetrics
  if (!metrics) return {}
  return {
    tooltip: {
      backgroundColor: 'rgba(30, 41, 59, 0.95)',
      borderColor: '#475569',
      textStyle: { color: '#f1f5f9' },
    },
    series: [
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        center: ['25%', '55%'],
        radius: '75%',
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          show: true,
          lineStyle: {
            width: 12,
            color: [[0.3, '#52c41a'], [0.7, '#faad14'], [1, '#f5222d']],
          },
        },
        pointer: { length: '60%', width: 4, itemStyle: { color: 'auto' } },
        axisTick: { distance: -8, length: 6, lineStyle: { width: 1, color: '#94a3b8' } },
        splitLine: { distance: -16, length: 14, lineStyle: { width: 2, color: '#94a3b8' } },
        axisLabel: { color: '#94a3b8', distance: 20, fontSize: 10 },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: '#f1f5f9',
          fontSize: 14,
          offsetCenter: [0, '65%'],
        },
        title: { offsetCenter: [0, '90%'], fontSize: 11, color: '#94a3b8' },
        data: [{ value: Math.round(metrics.cpu), name: 'CPU' }],
      },
      {
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        center: ['75%', '55%'],
        radius: '75%',
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          show: true,
          lineStyle: {
            width: 12,
            color: [[0.3, '#52c41a'], [0.7, '#faad14'], [1, '#f5222d']],
          },
        },
        pointer: { length: '60%', width: 4, itemStyle: { color: 'auto' } },
        axisTick: { distance: -8, length: 6, lineStyle: { width: 1, color: '#94a3b8' } },
        splitLine: { distance: -16, length: 14, lineStyle: { width: 2, color: '#94a3b8' } },
        axisLabel: { color: '#94a3b8', distance: 20, fontSize: 10 },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: '#f1f5f9',
          fontSize: 14,
          offsetCenter: [0, '65%'],
        },
        title: { offsetCenter: [0, '90%'], fontSize: 11, color: '#94a3b8' },
        data: [{ value: Math.round(metrics.memory), name: '内存' }],
      },
    ],
  }
})

// 项目进度横向条形图
const progressChartOption = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(30, 41, 59, 0.95)',
    borderColor: '#475569',
    textStyle: { color: '#f1f5f9' },
    formatter: '{b}: {c}%',
  },
  grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
  xAxis: {
    type: 'value',
    max: 100,
    axisLabel: { color: '#94a3b8', formatter: '{value}%' },
    splitLine: { lineStyle: { color: 'rgba(71, 85, 105, 0.3)' } },
  },
  yAxis: {
    type: 'category',
    data: store.projectProgress.map((d) => d.name),
    axisLabel: { color: '#94a3b8', fontSize: 12 },
    axisLine: { lineStyle: { color: '#475569' } },
  },
  series: [{
    type: 'bar',
    data: store.projectProgress.map((d) => ({
      value: d.progress,
      itemStyle: {
        color: (() => {
          const statusColors: Record<string, string> = {
            completed: CHART_COLOR_PALETTE[1] ?? '#4caf50',
            in_progress: CHART_COLOR_PALETTE[0] ?? '#1890ff',
            pending: CHART_COLOR_PALETTE[2] ?? '#faad14',
            not_started: '#64748b',
          }
          return statusColors[d.status] ?? CHART_COLOR_PALETTE[0] ?? '#1890ff'
        })(),
        borderRadius: [0, 4, 4, 0],
      },
    })),
    barWidth: 20,
    label: {
      show: true,
      position: 'right',
      formatter: '{c}%',
      color: '#94a3b8',
      fontSize: 11,
    },
  }],
}))

// ============== 生命周期 ==============

let timeTimer: ReturnType<typeof setInterval> | null = null
let dataTimer: ReturnType<typeof setInterval> | null = null

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  currentDate.value = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
}

onMounted(async () => {
  updateTime()
  timeTimer = setInterval(updateTime, TIME_REFRESH_INTERVAL)

  // 初始加载数据
  await store.fetchAllData()

  // 定时刷新实时指标
  dataTimer = setInterval(() => {
    store.refreshMetrics()
  }, DATA_REFRESH_INTERVAL)
})

onUnmounted(() => {
  if (timeTimer) clearInterval(timeTimer)
  if (dataTimer) clearInterval(dataTimer)
})
</script>

<style scoped lang="scss">
@use "../assets/styles/mixins.scss" as *;

.dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  display: flex;
  flex-direction: column;
}

// ========== 头部 ==========
.dashboard-header {
  padding: var(--space-lg) 0;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);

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
      font-size: 2rem;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: var(--space-sm);

      .title-text {
        @include text-gradient(var(--primary-color), var(--primary-light));
      }

      @include mobile {
        font-size: 1.5rem;
      }
    }
    .subtitle {
      color: var(--text-secondary);
      font-size: 0.95rem;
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
    &:hover {
      color: var(--primary-color);
    }
  }

  .time-card {
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    :deep(.el-card__body) {
      padding: 6px 16px;
      text-align: center;
    }
    .current-time {
      font-size: 1.3rem;
      font-weight: bold;
      color: var(--primary-color);
    }
    .current-date {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
  }
}

// ========== 主体 ==========
.dashboard-main {
  flex: 1;
  padding: var(--space-lg) 0;
}

.page-loading {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-lg);

  @include tablet {
    grid-template-columns: repeat(2, 1fr);
  }
  @include mobile {
    grid-template-columns: 1fr;
  }
}

// ========== 卡片 ==========
.dashboard-card {
  background: var(--bg-tertiary) !important;
  border: 1px solid var(--border-color) !important;
  border-radius: var(--radius-md) !important;
  @include card-hover;
  @include card-enter-animation;

  &.card-wide {
    grid-column: span 2;

    @include mobile {
      grid-column: span 1;
    }
  }

  :deep(.el-card__header) {
    border-bottom: 1px solid var(--border-color);
    padding: 12px var(--space-md);
    background: var(--bg-secondary);
  }

  :deep(.el-card__body) {
    padding: var(--space-md);
    height: 280px;
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    .card-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .card-badge {
      font-size: 0.7rem;
      padding: 1px 8px;
      border-radius: 10px;
      background: rgba(24, 144, 255, 0.15);
      color: var(--primary-color);
      &.live {
        background: rgba(245, 34, 45, 0.15);
        color: var(--error-color);
        animation: pulse 1.5s infinite;
      }
    }
  }
}

// 统计卡片行
.stat-cards-row {
  grid-column: span 2;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  background: transparent !important;
  border: none !important;
  padding: 0 !important;

  :deep(.el-card__body) {
    display: none;
  }

  @include tablet {
    grid-template-columns: repeat(2, 1fr);
  }
  @include mobile {
    grid-template-columns: 1fr;
    grid-column: span 1;
  }
}

// ========== 页脚 ==========
.dashboard-footer {
  padding: var(--space-md) 0;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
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
    color: var(--primary-light);
  }
}
</style>