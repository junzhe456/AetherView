import type { App } from 'vue'

/** 浏览器端日志级别 */
type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVEL_MAP: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

/** 浏览器兼容的日志工具 */
class BrowserLogger {
  private level: LogLevel

  constructor() {
    this.level = (import.meta.env.VITE_LOG_LEVEL as LogLevel) || 'info'
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_MAP[level] >= LOG_LEVEL_MAP[this.level]
  }

  private formatMessage(level: LogLevel, message: string, ...args: unknown[]): void {
    const timestamp = new Date().toISOString()
    const prefix = `[AetherView][${level.toUpperCase()}][${timestamp}]`
    const consoleMethod = level === 'debug' ? 'log' : level

    if (args.length > 0) {
      console[consoleMethod](prefix, message, ...args)
    } else {
      console[consoleMethod](prefix, message)
    }
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) this.formatMessage('debug', message, ...args)
  }

  info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) this.formatMessage('info', message, ...args)
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) this.formatMessage('warn', message, ...args)
  }

  error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) this.formatMessage('error', message, ...args)
  }
}

export const logger = new BrowserLogger()

export const LoggerPlugin = {
  install(app: App) {
    // 全局属性
    app.config.globalProperties.$logger = logger

    // 提供/注入
    app.provide('logger', logger)

    // Vue 错误处理
    app.config.errorHandler = (err, _vm, info) => {
      logger.error('Vue 运行时错误', { err, info })
    }
  },
}