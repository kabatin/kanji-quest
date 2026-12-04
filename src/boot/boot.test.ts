import { afterEach, describe, expect, it, vi } from 'vitest'
import { runBoot, type BootTask } from './boot'

const task = (name: string, run: () => Promise<unknown>, timeoutMs = 1000): BootTask => ({ name, run, timeoutMs })

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('runBoot', () => {
  it('ぜんぶ 読みこめたら、failed は 空。1つ 終わるたびに すすみぐあいを 知らせる', async () => {
    const seen: [number, number][] = []
    const report = await runBoot([task('a', () => Promise.resolve()), task('b', () => Promise.resolve())], (done, total) => seen.push([done, total]))
    expect(report.failed).toEqual([])
    expect(seen).toEqual([
      [0, 2],
      [1, 2],
      [2, 2],
    ])
  })

  it('読みこめないものが あっても とまらず、その名前を返す', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const seen: number[] = []
    const report = await runBoot([task('scene', () => Promise.reject(new Error('電波がない'))), task('art', () => Promise.resolve())], (done) => seen.push(done))
    expect(report.failed).toEqual(['scene'])
    expect(seen.at(-1)).toBe(2)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('時間が かかりすぎるものは、またずに 先へ すすむ', async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const never = new Promise<void>(() => undefined)
    const pending = runBoot([task('fonts', () => never, 4000), task('art', () => Promise.resolve())])
    let settled = false
    void pending.then(() => {
      settled = true
    })
    await vi.advanceTimersByTimeAsync(3999)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect((await pending).failed).toEqual(['fonts'])
  })

  it('間に合ったものは、あとで 時間切れに ならない', async () => {
    vi.useFakeTimers()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const report = await runBoot([task('a', () => Promise.resolve(), 100)])
    await vi.advanceTimersByTimeAsync(1000)
    expect(report.failed).toEqual([])
    expect(warn).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('読みこむものが なくても 終わる', async () => {
    expect((await runBoot([])).failed).toEqual([])
  })
})
