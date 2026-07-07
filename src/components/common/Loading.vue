<template>
  <div class="loading-overlay">
    <el-icon class="loading-spin" :size="size"><Loading /></el-icon>
    <span v-if="text" class="loading-text">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'

defineOptions({ name: 'LoadingOverlay' })

withDefaults(
  defineProps<{
    text?: string
    size?: number
  }>(),
  {
    text: '加载中...',
    size: 32,
  }
)
</script>

<style scoped lang="scss">
.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: var(--space-xl);
  color: var(--text-secondary);
}

.loading-spin {
  animation: rotate 1s linear infinite;
  color: var(--primary-color);
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 0.95rem;
}
</style>