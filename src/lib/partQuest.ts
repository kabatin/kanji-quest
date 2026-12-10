import type { Kanji, Part } from '../data/schema'

/** パーツ1つの あつまりぐあい */
export type PartProgress = {
  readonly part: Part
  /** この パーツを持つ漢字(その パーツ そのものの字は のぞく) */
  readonly users: readonly Kanji[]
  /** そのうち 覚えた字の数 */
  readonly known: number
  /** 1字でも覚えて、見つけた パーツか */
  readonly found: boolean
  /** この パーツを持つ字を、全部 覚えたか */
  readonly complete: boolean
}

/**
 * 字の一覧ごとの「パーツ → その パーツを持つ字(一覧の順)」の表。
 * パーツは 500 こ以上、字は 1000 字以上あるので、パーツごとに 字の一覧を はじめから さがすと
 * ホームを 出すたびに 何十万回も しらべることになる。表は 一覧ごとに 1回だけ作る。
 */
const partIndexes = new WeakMap<readonly Kanji[], ReadonlyMap<string, readonly Kanji[]>>()

function buildPartIndex(kanjiList: readonly Kanji[]): ReadonlyMap<string, readonly Kanji[]> {
  const index = new Map<string, Kanji[]>()
  for (const kanji of kanjiList) {
    for (const id of new Set(kanji.parts)) index.set(id, [...(index.get(id) ?? []), kanji])
  }
  return index
}

/** その パーツを持つ字(パーツ そのものの字も ふくむ)。 */
function kanjiWithPart(kanjiList: readonly Kanji[], partId: string): readonly Kanji[] {
  const cached = partIndexes.get(kanjiList)
  const index = cached ?? buildPartIndex(kanjiList)
  if (!cached) partIndexes.set(kanjiList, index)
  return index.get(partId) ?? []
}

export function partProgress(part: Part, kanjiList: readonly Kanji[], learned: ReadonlySet<string>): PartProgress {
  const withPart = kanjiWithPart(kanjiList, part.id)
  const users = withPart.filter((k) => k.char !== part.id)
  const known = users.filter((k) => learned.has(k.char)).length
  const found = withPart.some((k) => learned.has(k.char))
  return { part, users, known, found, complete: users.length > 0 && known === users.length }
}

/** 見つけた パーツ(覚えた字の どれかに 入っている パーツ)の数。 */
export function countFoundParts(parts: readonly Part[], kanjiList: readonly Kanji[], learned: ReadonlySet<string>): number {
  return parts.filter((part) => kanjiWithPart(kanjiList, part.id).some((k) => learned.has(k.char))).length
}

/** コンプリートしたのに、まだ ごほうびを受け取っていない パーツ。 */
export function claimableParts(parts: readonly Part[], kanjiList: readonly Kanji[], learned: ReadonlySet<string>, claimed: readonly string[]): Part[] {
  return parts.filter((part) => !claimed.includes(part.id) && partProgress(part, kanjiList, learned).complete)
}

export type PartQuest = {
  readonly part: Part
  /** コンプリートまで あと何字 */
  readonly remaining: number
  /** 次に学ぶと よい字 */
  readonly nextChar: string
}

/**
 * 今の「パーツ クエスト」。見つけた パーツのうち、コンプリートに いちばん近いもの。
 * 同じなら、なかまの多い(だいじな)パーツを えらぶ。全部コンプリートしたら null。
 */
export function currentQuest(parts: readonly Part[], kanjiList: readonly Kanji[], learned: ReadonlySet<string>): PartQuest | null {
  const candidates = parts
    .map((part) => partProgress(part, kanjiList, learned))
    .filter((p) => p.found && !p.complete && p.users.length >= 2)
    .sort((a, b) => a.users.length - a.known - (b.users.length - b.known) || b.users.length - a.users.length)
  const best = candidates[0]
  if (!best) return null
  const next = best.users.find((k) => !learned.has(k.char))
  if (!next) return null
  return { part: best.part, remaining: best.users.length - best.known, nextChar: next.char }
}

/** char を覚えたことで、新しく コンプリートした パーツ。 */
export function newlyCompleted(char: string, parts: readonly Part[], kanjiList: readonly Kanji[], learned: ReadonlySet<string>): Part[] {
  const before = new Set([...learned].filter((c) => c !== char))
  const kanji = kanjiList.find((k) => k.char === char)
  if (!kanji) return []
  return parts.filter((part) => kanji.parts.includes(part.id) && partProgress(part, kanjiList, learned).complete && !partProgress(part, kanjiList, before).complete)
}
