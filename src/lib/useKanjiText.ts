import { useMemo } from 'react'
import { useProgress } from '../store/progress'
import { resolveText } from './kanjiText'

/**
 * 覚えた字の一覧(配列)ごとの Set。文字(KText)は 1画面に 何十こ もあるので、
 * それぞれで 1000字の Set を作りなおさず、同じ一覧からは 同じ Set を使い回す。
 */
const learnedSets = new WeakMap<readonly string[], ReadonlySet<string>>()

export function learnedSetOf(learned: readonly string[]): ReadonlySet<string> {
  const cached = learnedSets.get(learned)
  if (cached) return cached
  const set: ReadonlySet<string> = new Set(learned)
  learnedSets.set(learned, set)
  return set
}

/** いま覚えている漢字の集まり。 */
export function useLearnedSet(): ReadonlySet<string> {
  return learnedSetOf(useProgress((s) => s.learned))
}

/** 印つきの文章を、覚えた漢字に合わせた文字列にする関数を返す(aria-label など文字列が必要な所で使う)。 */
export function useKanjiText(): (markup: string) => string {
  const learned = useLearnedSet()
  return useMemo(() => (markup: string) => resolveText(markup, learned), [learned])
}
