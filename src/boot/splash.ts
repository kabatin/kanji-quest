/** index.html に はじめから書いてある「よみこみちゅう」の画面(JavaScript が とどく前から 見えている)。 */
export const SPLASH_ID = 'boot'
/** きえる動き(index.html の .boot.is-done の transition)が 終わってから、とりのぞく */
export const SPLASH_FADE_MS = 350
/** アプリ本体が とどいた時点で、ここまで すすんだ ことにする(のこりを、読みこみの数で 分ける) */
const START_PERCENT = 15

export type Splash = {
  /** 読みこみが どこまで すすんだか を、バーに出す */
  readonly progress: (done: number, total: number) => void
  /** 画面を けす(ふわっと きえてから、とりのぞく) */
  readonly hide: () => void
}

export function progressPercent(done: number, total: number): number {
  if (total <= 0) return 100
  const ratio = Math.min(Math.max(done / total, 0), 1)
  return Math.round(START_PERCENT + (100 - START_PERCENT) * ratio)
}

/** 「よみこみちゅう」の画面を あやつる。画面が ないとき(テストなど)は、なにもしない。 */
export function bootSplash(doc: Document = document): Splash {
  const root = doc.getElementById(SPLASH_ID)
  const bar = root?.querySelector<HTMLElement>('[role="progressbar"]')
  const fill = root?.querySelector<HTMLElement>('.boot__fill')
  return {
    progress: (done, total) => {
      const percent = progressPercent(done, total)
      bar?.setAttribute('aria-valuenow', String(percent))
      if (fill) fill.style.width = `${percent}%`
    },
    hide: () => {
      if (!root) return
      root.classList.add('is-done')
      setTimeout(() => root.remove(), SPLASH_FADE_MS)
    },
  }
}
