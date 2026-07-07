<template>
  <div class="error-boundary">
    <el-icon :size="40"><WarningFilled /></el-icon>
    <h3>页面加载异常</h3>
    <p>{{ message }}</p>
    <el-button type="primary" @click="$emit('retry')">重新加载</el-button>
  </div>
</template>

<script setup lang="ts">
import { WarningFilled } from '@element-plus/icons-vue'

withDefaults(
  defineProps<{
    message?: string
  }>(),
  {
    message: '数据加载失败，请检查网络连接后重试',
  }
)

defineEmits<{
  retry: []
}>()
</script>

<style scoped lang="scss">
.error-boundary {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: var(--space-xxl);
  color: var(--error-color);
  text-align: center;

  h3 {
    font-size: 1.2rem;
    color: var(--text-primary);
  }

  p {
    color: var(--text-secondary);
    font-size: 0.95rem;
  }
}
</style>