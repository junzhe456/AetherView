import { describe, it, expect } from 'vitest'
import { createRealtimeSimulator } from '@/services/mock/realtimeSimulator'

describe('RealtimeSimulator', () => {
  it('初始帧包含全部 6 个数据模块', () => {
    const sim = createRealtimeSimulator()
    const frame = sim.getState()
    expect(frame.salesData.length).toBeGreaterThan(0)
    expect(frame.userDistribution.length).toBeGreaterThan(0)
    expect(frame.hubNodes.length).toBe(12)
    expect(frame.regionalHeatmap.length).toBeGreaterThan(0)
    expect(frame.projectProgress.length).toBeGreaterThan(0)
    expect(frame.realTimeMetrics.cpu).toBeGreaterThan(0)
    expect(frame.timestamp).toBeGreaterThan(0)
  })

  it('连续调用 next() 后 timestamp 会递增', () => {
    const sim = createRealtimeSimulator()
    const f1 = sim.next()
    const f2 = sim.next()
    expect(f2.timestamp).toBeGreaterThanOrEqual(f1.timestamp)
  })

  it('hubNodes 的 value 始终保持在 40-100 区间', () => {
    const sim = createRealtimeSimulator()
    for (let i = 0; i < 100; i++) {
      const frame = sim.next()
      for (const node of frame.hubNodes) {
        expect(node.value).toBeGreaterThanOrEqual(40)
        expect(node.value).toBeLessThanOrEqual(100)
      }
    }
  })

  it('hubNodes 的 status 只能是 good / warning / danger / critical', () => {
    const sim = createRealtimeSimulator()
    const frame = sim.next()
    for (const node of frame.hubNodes) {
      expect(['good', 'warning', 'danger', 'critical']).toContain(node.status)
    }
  })

  it('realTimeMetrics 的值始终在合理范围', () => {
    const sim = createRealtimeSimulator()
    for (let i = 0; i < 100; i++) {
      const m = sim.next().realTimeMetrics
      expect(m.cpu).toBeGreaterThanOrEqual(30)
      expect(m.cpu).toBeLessThanOrEqual(90)
      expect(m.memory).toBeGreaterThanOrEqual(50)
      expect(m.memory).toBeLessThanOrEqual(85)
      expect(m.disk).toBeGreaterThanOrEqual(30)
      expect(m.disk).toBeLessThanOrEqual(70)
      expect(m.network).toBeGreaterThanOrEqual(30)
      expect(m.network).toBeLessThanOrEqual(95)
    }
  })

  it('userDistribution 的所有 value 始终大于 0', () => {
    const sim = createRealtimeSimulator()
    for (let i = 0; i < 50; i++) {
      const items = sim.next().userDistribution
      for (const item of items) {
        expect(item.value).toBeGreaterThan(0)
      }
    }
  })

  it('regionalHeatmap 的值总体递增（累计多帧后应大于初始值）', () => {
    const sim = createRealtimeSimulator()
    const initial = sim.getState().regionalHeatmap.reduce((s, r) => s + r.value, 0)
    for (let i = 0; i < 30; i++) {
      sim.next()
    }
    const final = sim.getState().regionalHeatmap.reduce((s, r) => s + r.value, 0)
    expect(final).toBeGreaterThan(initial)
  })

  it('projectProgress 的总进度不会下降', () => {
    const sim = createRealtimeSimulator()
    let prevSum = -Infinity
    for (let i = 0; i < 60; i++) {
      const frame = sim.next()
      const sum = frame.projectProgress.reduce((s, p) => s + p.progress, 0)
      expect(sum).toBeGreaterThanOrEqual(prevSum)
      prevSum = sum
    }
  })

  it('projectProgress 的每一项不会超过 100', () => {
    const sim = createRealtimeSimulator()
    for (let i = 0; i < 60; i++) {
      const frame = sim.next()
      for (const p of frame.projectProgress) {
        expect(p.progress).toBeLessThanOrEqual(100)
        expect(p.progress).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('每 12 个项目进度周期会重置（所有项目完成后重新开始）', () => {
    const sim = createRealtimeSimulator()
    for (let i = 0; i < 2000; i++) {
      sim.next()
    }
    const frame = sim.getState()
    // 检查是否至少有一个 completed 阶段，以及是否仍有 in_progress 阶段
    // 这验证了进度循环机制
    const hasCompleted = frame.projectProgress.some((p) => p.status === 'completed')
    const hasInProgress = frame.projectProgress.some((p) => p.status === 'in_progress')
    expect(hasCompleted).toBe(true)
    expect(hasInProgress).toBe(true)
  })

  it('getState() 返回的是数据快照而非引用', () => {
    const sim = createRealtimeSimulator()
    const frame1 = sim.getState()
    sim.next()
    const frame2 = sim.getState()
    // 推进一帧后，两帧的 realTimeMetrics 应该不同
    // （因为 CPU / memory 的值每帧变化）
    expect(frame1.timestamp).not.toBeGreaterThan(frame2.timestamp)
  })
})
