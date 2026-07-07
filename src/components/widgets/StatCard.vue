<template>
  <div class="stat-card" :style="{ borderLeftColor: color }">
    <div class="stat-icon" v-if="icon">
      <el-icon :size="28" :color="color"><component :is="icon" /></el-icon>
    </div>
    <div class="stat-content">
      <div class="stat-title">{{ title }}</div>
      <div class="stat-value" :style="{ color }">
        {{ prefix }}{{ formattedValue }}{{ suffix }}
      </div>
      <div v-if="growth !== undefined" class="stat-growth" :class="growthClass">
        {{ growth >= 0 ? '+' : '' }}{{ growth }}%
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '@/utils/formatters'

const props = withDefaults(
  defineProps<{
    title: string
    value: number
    prefix?: string
    suffix?: string
    growth?: number
    icon?: string
    color?: string
  }>(),
  {
    prefix: '',
    suffix: '',
    growth: undefined,
    icon: undefined,
    color: 'var(--primary-color)',
  }
)

const formattedValue = computed(() => formatNumber(props.value))

const growthClass = computed(() => ({
  positive: props.growth !== undefined && props.growth > 0,
  negative: props.growth !== undefined && props.growth < 0,
}))
</script>

<style scoped lang="scss">
.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  border-left: 4px solid var(--primary-color);
  transition: all var(--transition-medium);

  &:hover {
    background: var(--bg-tertiary);
    transform: translateX(4px);
  }
}

.stat-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-title {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 1.6rem;
  font-weight: bold;
  line-height: 1.2;
}

.stat-growth {
  font-size: 0.85rem;
  margin-top: 2px;
  color: var(--text-tertiary);

  &.positive {
    color: var(--success-color);
  }
  &.negative {
    color: var(--error-color);
  }
}
</style>