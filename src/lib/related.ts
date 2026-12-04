import { withPartName, type PartView } from '../data/parts'
import type { Kanji, Part } from '../data/schema'

export type RelatedGroup = {
  /** この字の中での 部位(字ごとの 名前の 上書き つき) */
  readonly part: PartView
  /** 同じ部位を持つ漢字 */
  readonly kanji: readonly Kanji[]
}

/** 同じ 名前・種類 として 使われているか(育 の 月 =「からだ」と、明 の 月 =「つき」は ちがう) */
const sameName = (a: PartView, b: PartView): boolean => a.label === b.label && a.kind === b.kind

/**
 * ある漢字の「なかま」を、共通する部位ごとにまとめて返す。仲間がいない部位は省く。
 * 部位の 名前は その字の中での 名前で、なかま も その字と 同じ 名前で 使っている字だけにする。
 */
export function findRelated(target: Kanji, kanjiList: readonly Kanji[], parts: readonly Part[]): RelatedGroup[] {
  return target.parts
    .map((partId) => {
      const base = parts.find((p) => p.id === partId)
      if (!base) throw new Error(`部位が見つかりません: ${partId}`)
      const part = withPartName(base, target)
      const kanji = kanjiList.filter((k) => k.char !== target.char && k.parts.includes(partId) && sameName(withPartName(base, k), part))
      return { part, kanji }
    })
    .filter((group) => group.kanji.length > 0)
}
