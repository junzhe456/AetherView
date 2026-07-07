import { createApp } from 'vue'
import { createPinia } from 'pinia'

import { ElementPlusPlugin } from './plugins/element-plus'
import { EChartsPlugin } from './plugins/echarts'
import { LoggerPlugin } from './plugins/logger'

import App from './App.vue'
import router from './router'

// 导入全局样式
import './assets/styles/index.scss'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlusPlugin)
app.use(EChartsPlugin)
app.use(LoggerPlugin)

app.mount('#app')
