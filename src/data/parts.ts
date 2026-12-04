import { z } from 'zod'
import raw from './generated/parts.json'
import { partSchema, type Kanji, type Part } from './schema'

// 中身は scripts/build-data.mjs が scripts/kanji-source.mjs から作る
export const PARTS: readonly Part[] = z.array(partSchema).parse(raw)

const PART_BY_ID = new Map(PARTS.map((p) => [p.id, p]))

export function getPart(id: string): Part {
  const part = PART_BY_ID.get(id)
  if (!part) throw new Error(`部位が見つかりません: ${id}`)
  return part
}

/** ある字の中での 部位。renamed = その字では 名前・種類・絵が もとの 部位と ちがう */
export type PartView = Part & { readonly renamed?: true }

/**
 * 部位に、その字の中での 名前・種類・絵(kanji.partNames)を かさねる。形(glyph)は もとの まま。
 * 上書きに 絵が なければ 絵は なし(もとの 絵を のこすと、ちがう いみの 絵が 出るため)。
 */
export function withPartName(part: Part, kanji: Pick<Kanji, 'partNames'>): PartView {
  const name = kanji.partNames?.[part.id]
  if (!name) return part
  const { icon: _baseIcon, ...rest } = part
  return { ...rest, label: name.label, kind: name.kind, ...(name.icon ? { icon: name.icon } : {}), renamed: true }
}

/**
 * この字の中の この部位(育 の 月 は「からだ」、路 の 各 は「ろ」の おと)。
 * 特定の 字の 問題・物語・結果 で 部位の 名前・種類・絵・色 を 出すときは、getPart ではなく これを使う。
 */
export function partIn(kanji: Pick<Kanji, 'partNames'>, id: string): PartView {
  return withPartName(getPart(id), kanji)
}
