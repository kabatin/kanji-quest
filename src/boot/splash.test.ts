import { afterEach, describe, expect, it, vi } from 'vitest'
import { bootSplash, progressPercent, SPLASH_FADE_MS, SPLASH_ID } from './splash'

function mount() {
  document.body.innerHTML = `<div id="${SPLASH_ID}" class="boot"><div role="progressbar" aria-valuenow="5"><span class="boot__fill"></span></div></div>`
  const root = document.getElementById(SPLASH_ID) as HTMLElement
  return { root, bar: root.querySelector('[role="progressbar"]') as HTMLElement, fill: root.querySelector('.boot__fill') as HTMLElement }
}

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('progressPercent', () => {
  it('はじめから 少し すすんでいて、ぜんぶ 終わると 100', () => {
    expect(progressPercent(0, 3)).toBe(15)
    expect(progressPercent(3, 3)).toBe(100)
    expect(progressPercent(1, 2)).toBeGreaterThan(15)
    expect(progressPercent(1, 2)).toBeLessThan(100)
  })

  it('読みこむものが ないとき・数が おかしいときも、0〜100 に おさまる', () => {
    expect(progressPercent(0, 0)).toBe(100)
    expect(progressPercent(5, 3)).toBe(100)
    expect(progressPercent(-1, 3)).toBe(15)
  })
})

describe('bootSplash', () => {
  it('すすみぐあいを バーに出す', () => {
    const { bar, fill } = mount()
    bootSplash().progress(1, 2)
    expect(fill.style.width).toBe(`${progressPercent(1, 2)}%`)
    expect(bar).toHaveAttribute('aria-valuenow', String(progressPercent(1, 2)))
  })

  it('けすときは、ふわっと きえてから とりのぞく', () => {
    vi.useFakeTimers()
    const { root } = mount()
    bootSplash().hide()
    expect(root).toHaveClass('is-done')
    expect(document.getElementById(SPLASH_ID)).not.toBeNull()
    vi.advanceTimersByTime(SPLASH_FADE_MS)
    expect(document.getElementById(SPLASH_ID)).toBeNull()
  })

  it('画面が ないときは、なにもしない', () => {
    const splash = bootSplash()
    expect(() => {
      splash.progress(1, 2)
      splash.hide()
    }).not.toThrow()
  })
})
