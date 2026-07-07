<template>
  <div class="stat-card" :style="{ borderLeftColor: color }">
    <div class="stat-icon" v-if="icon">
      <el-icon :size="24" :color="color"><component :is="icon" /></el-icon>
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
    color: 'var(--neon-purple)',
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
  padding: 14px 16px;
  background: linear-gradient(180deg, rgba(18, 18, 46, 0.9), rgba(10, 10, 31, 0.95));
  border: 1px solid rgba(167, 139, 250, 0.28);
  border-left-width: 3px;
  border-radius: 6px;
  position: relative;
  overflow: hidden;
  transition: transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease;

  &::after {
    content: '';
    position: absolute;
    inset: auto -1px -1px auto;
    width: 12px;
    height: 12px;
    border-bottom: 2px solid rgba(34, 211, 238, 0.9);
    border-right: 2px solid rgba(34, 211, 238, 0.9);
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 0 14px rgba(167, 139, 250, 0.45), 0 8px 24px rgba(0, 0, 0, 0.55);
    border-color: rgba(167, 139, 250, 0.6);
  }

  .stat-icon {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(124, 58, 237, 0.16);
    border-radius: 6px;
    filter: drop-shadow(0 0 6px rgba(167, 139, 250, 0.5));
  }

  .stat-content {
    flex: 1;
    min-width: 0;
  }

  .stat-title {
    font-size: 0.82rem;
    letter-spacing: 2px;
    color: var(--text-secondary);
    margin-bottom: 2px;
  }

  .stat-value {
    font-size: 1.65rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 1px;
    line-height: 1.2;
    text-shadow: 0 0 8px currentColor;
  }

  .stat-growth {
    font-size: 0.78rem;
    margin-top: 2px;
    color: var(--text-tertiary);
    &.positive {
      color: var(--neon-green);
      text-shadow: 0 0 6px rgba(52, 211, 153, 0.5);
    }
    &.negative {
      color: #f87171;
      text-shadow: 0 0 6px rgba(239, 68, 68, 0.35);
    }
  }
}
</style>
