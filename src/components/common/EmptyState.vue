<template>
  <div class="empty-state">
    <el-icon :size="48"><FolderOpened /></el-icon>
    <p>{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
import { FolderOpened } from '@element-plus/icons-vue'

withDefaults(
  defineProps<{
    description?: string
  }>(),
  {
    description: '暂无数据',
  }
)
</script>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: var(--space-xl);
  color: var(--text-tertiary);

  p {
    font-size: 0.95rem;
  }
}
</style>