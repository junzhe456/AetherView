import { ref } from 'vue'

/** 主题切换 */
export function useTheme() {
  const isDark = ref(true)

  function toggleTheme() {
    isDark.value = !isDark.value
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
  }

  return { isDark, toggleTheme }
}