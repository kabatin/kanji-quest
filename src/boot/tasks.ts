import { canUseWebGL } from '../lib/webgl'
import type { BootTask } from './boot'

/** ホームの 3D(three.js)。大きいので 時間を 長めに まつ */
const SCENE_TIMEOUT_MS = 20_000
const ART_TIMEOUT_MS = 8_000
/** 文字は なくても 端末の文字で読めるので、長くは またない */
const FONT_TIMEOUT_MS = 4_000

/** ホームに ならぶ ボタンの絵 */
const HOME_ART: readonly string[] = Object.values(import.meta.glob<string>('../assets/art/icon-*.webp', { eager: true, query: '?url', import: 'default' }))

/** 画面で使う文字(index.html の Google Fonts と そろえる) */
const FONTS = ['700 1em "Zen Maru Gothic"', '500 1em "Zen Maru Gothic"', '1em "Mochiy Pop One"'] as const
/** 日本語の文字は 細かく分けて くばられる。よく出る かな・数字の分を 先に読んでおく */
const FONT_SAMPLE = 'あいうえおかんじをよみこみちゅうアイウエオクエスト漢字0123456789'

export type BootEnv = {
  readonly webgl: boolean
  readonly loadScene: () => Promise<unknown>
  readonly loadImage: (url: string) => Promise<unknown>
  /** 文字を読みこむ しくみ(ない環境では undefined) */
  readonly fonts?: Pick<FontFaceSet, 'load'>
}

function loadImage(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = resolve
    img.onerror = () => reject(new Error(`絵を読みこめません: ${url}`))
    img.src = url
  })
}

const defaultEnv = (): BootEnv => ({
  webgl: canUseWebGL(),
  // IslandCanvas が あとで読むのと 同じもの。ここで先に読んでおけば、ホームを開いたとき すぐ しま が出る
  loadScene: () => import('../features/home/scene/islandScene'),
  loadImage,
  fonts: typeof document === 'undefined' ? undefined : document.fonts,
})

/** アプリを はじめる前に 読んでおくもの。 */
export function bootTasks(env: BootEnv = defaultEnv()): readonly BootTask[] {
  const { fonts } = env
  return [
    // 3D が使えない端末では、three.js を読まない(絵の森を見せる)
    ...(env.webgl ? [{ name: 'scene', run: env.loadScene, timeoutMs: SCENE_TIMEOUT_MS }] : []),
    { name: 'art', run: () => Promise.all(HOME_ART.map(env.loadImage)), timeoutMs: ART_TIMEOUT_MS },
    ...(fonts ? [{ name: 'fonts', run: () => Promise.all(FONTS.map((font) => fonts.load(font, FONT_SAMPLE))), timeoutMs: FONT_TIMEOUT_MS }] : []),
  ]
}
