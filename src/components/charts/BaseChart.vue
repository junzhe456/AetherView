<template>
  <div class="base-chart" :style="{ height: height || '100%' }">
    <!-- 加载状态 -->
    <div v-if="loading" class="chart-loading">
      <el-icon class="loading-icon" :size="32"><Loading /></el-icon>
      <span>图表加载中...</span>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="chart-error">
      <el-icon :size="32"><WarningFilled /></el-icon>
      <span>{{ error }}</span>
      <el-button size="small" type="primary" @click="$emit('retry')">重试</el-button>
    </div>

    <!-- 空状态 -->
    <div v-else-if="isEmpty" class="chart-empty">
      <el-icon :size="32"><FolderOpened /></el-icon>
      <span>暂无数据</span>
    </div>

    <!-- 图表 -->
    <template v-else>
      <div v-if="showToolbar" class="chart-toolbar">
        <el-tooltip content="刷新数据" placement="top">
          <el-button text size="small" @click="$emit('refresh')">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="全屏查看" placement="top">
          <el-button text size="small" @click="toggleFullscreen">
            <el-icon><FullScreen /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
      <v-chart
        :option="option"
        :autoresize="true"
        :theme="theme"
        class="chart-instance"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Loading, WarningFilled, FolderOpened, Refresh, FullScreen } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'

withDefaults(
  defineProps<{
    option: EChartsOption
    loading?: boolean
    error?: string | null
    isEmpty?: boolean
    height?: string
    showToolbar?: boolean
    theme?: 'light' | 'dark'
  }>(),
  {
    loading: false,
    error: null,
    isEmpty: false,
    height: '100%',
    showToolbar: false,
    theme: undefined,
  }
)

defineEmits<{
  retry: []
  refresh: []
}>()

const isFullscreen = ref(false)

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value
}
</script>

<style scoped lang="scss">
.base-chart {
  position: relative;
  width: 100%;
  min-height: 200px;
}

.chart-loading,
.chart-error,
.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.chart-error {
  color: var(--error-color);
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.chart-toolbar {
  position: absolute;
  top: 4px;
  right: 8px;
  z-index: 10;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.base-chart:hover .chart-toolbar {
  opacity: 1;
}

.chart-instance {
  width: 100%;
  height: 100%;
}
</style>