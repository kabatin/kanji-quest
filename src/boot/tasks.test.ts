import { describe, expect, it, vi } from 'vitest'
import { runBoot } from './boot'
import { bootTasks, type BootEnv } from './tasks'

const env = (over: Partial<BootEnv> = {}): BootEnv => ({
  webgl: true,
  loadScene: vi.fn(() => Promise.resolve()),
  loadImage: vi.fn(() => Promise.resolve()),
  fonts: { load: vi.fn(() => Promise.resolve([])) },
  ...over,
})

describe('bootTasks', () => {
  it('3D・絵・文字を 読みこむ', async () => {
    const e = env()
    const tasks = bootTasks(e)
    expect(tasks.map((t) => t.name)).toEqual(['scene', 'art', 'fonts'])
    expect((await runBoot(tasks)).failed).toEqual([])
    expect(e.loadScene).toHaveBeenCalledTimes(1)
    // ホームの ボタンの絵(ぼうけん・チャレンジ・はんこ・きせかえ・パーツ・ずかん)
    expect(vi.mocked(e.loadImage).mock.calls.length).toBeGreaterThanOrEqual(6)
    expect(e.fonts?.load).toHaveBeenCalledWith('1em "Mochiy Pop One"', expect.any(String))
  })

  it('3D が使えない端末では、three.js を読まない', () => {
    const e = env({ webgl: false })
    expect(bootTasks(e).map((t) => t.name)).toEqual(['art', 'fonts'])
  })

  it('文字を読みこむ しくみが ない環境では、文字を またない', () => {
    expect(bootTasks(env({ fonts: undefined })).map((t) => t.name)).toEqual(['scene', 'art'])
  })

  it('テストの環境(3D も 文字の しくみ も ない)では、絵だけ', () => {
    expect(bootTasks().map((t) => t.name)).toEqual(['art'])
  })
})
