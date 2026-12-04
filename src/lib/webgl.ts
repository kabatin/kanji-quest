/** しらべた結果。しらべるたびに 3D の場所(コンテキスト)を 1つ使うので、1回だけ しらべて 覚えておく */
let cached: boolean | undefined

function probe(): boolean {
  if (typeof WebGLRenderingContext === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!gl) return false
    // しらべる ために作った分は、すぐ かえす(端末が持てる数には かぎりがある)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/** この端末で WebGL(3D)が使えるか。テストの環境(jsdom)では使えない。 */
export function canUseWebGL(): boolean {
  cached ??= probe()
  return cached
}

/** テスト用: 覚えた結果を わすれる。 */
export function forgetWebGLCheck(): void {
  cached = undefined
}
