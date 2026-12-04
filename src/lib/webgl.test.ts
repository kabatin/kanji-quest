import { afterEach, describe, expect, it, vi } from 'vitest'
import { canUseWebGL, forgetWebGLCheck } from './webgl'

afterEach(() => {
  forgetWebGLCheck()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('canUseWebGL', () => {
  it('テストの環境(jsdom)では 使えない', () => {
    expect(canUseWebGL()).toBe(false)
  })

  it('3D が出せる端末では true。しらべるのは 1回だけで、しらべた分は すぐ かえす', () => {
    vi.stubGlobal('WebGLRenderingContext', class {})
    const loseContext = vi.fn()
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ getExtension: () => ({ loseContext }) } as unknown as RenderingContext)
    expect(canUseWebGL()).toBe(true)
    expect(canUseWebGL()).toBe(true)
    expect(getContext).toHaveBeenCalledTimes(1)
    expect(loseContext).toHaveBeenCalledTimes(1)
  })

  it('3D の場所を もらえない端末では false', () => {
    vi.stubGlobal('WebGLRenderingContext', class {})
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    expect(canUseWebGL()).toBe(false)
  })

  it('しらべている とちゅうで こわれても false', () => {
    vi.stubGlobal('WebGLRenderingContext', class {})
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('だめ')
    })
    expect(canUseWebGL()).toBe(false)
  })
})
