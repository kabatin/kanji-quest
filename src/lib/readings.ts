import type { Kanji } from '../data/schema'

/** 読みに かかわる ところ だけ(テストで ためしの 読みを わたせるように) */
type Readable = Pick<Kanji, 'yomi' | 'on' | 'kun' | 'cue'>

/** カタカナを ひらがなに(音読み と 訓読み・よみ を くらべるため) */
const toHiragana = (text: string): string => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

/** その字の 読み(ひらがなに そろえる): 音・訓・よみ */
export function readingsOf(kanji: Readable): ReadonlySet<string> {
  return new Set([...kanji.on.map(toHiragana), ...kanji.kun, kanji.yomi])
}

/**
 * 2つの字が 同じ読みを 1つでも 持つか(カタカナ・ひらがな の ちがいは みない)。
 * 「しゃ は どれ？」で 社 と 者 が ならぶと、どちらか 分からないので、えらぶ問題の はずれ から のぞく。
 */
export function sharesReading(a: Readable, b: Readable): boolean {
  return sharesReadingWith(a)(b)
}

/** sharesReading の 先に 1字ぶんの 読みを まとめておく形(たくさんの 字と くらべるとき) */
export function sharesReadingWith(a: Readable): (b: Readable) => boolean {
  const mine = readingsOf(a)
  return (b) => mine.has(b.yomi) || b.kun.some((r) => mine.has(r)) || b.on.some((r) => mine.has(toHiragana(r)))
}

/** お題に 出す 読みの ならび: 音(カタカナ)→ 訓(ひらがな)。読みが 1つも ないときは 今の よみ。 */
export function readingList(kanji: Readable): readonly string[] {
  const list = [...kanji.on, ...kanji.kun]
  return list.length > 0 ? list : [kanji.yomi]
}

/** ことばの 手がかり(例「びょういん の いん」)が あるか。よみ だけ(読みの データが まだ ない字)なら ない。 */
export function hasCue(kanji: Readable): boolean {
  return kanji.cue.replace(/\s/g, '') !== kanji.yomi
}

/** 読み上げソフト・テスト向けの お題の ことば(例「シャ・もの さくしゃ の しゃ」) */
export function promptLabel(kanji: Readable): string {
  const line = readingList(kanji).join('・')
  return hasCue(kanji) ? `${line} ${kanji.cue}` : line
}

/** 手がかりを「まえ」と「さいごの よみ」に 分ける(よみ を 目立たせるため)。よみ で おわらなければ 全部 まえ。 */
export function cueParts(kanji: Readable): { readonly head: string; readonly tail: string } {
  if (!kanji.cue.endsWith(kanji.yomi)) return { head: kanji.cue, tail: '' }
  return { head: kanji.cue.slice(0, kanji.cue.length - kanji.yomi.length), tail: kanji.yomi }
}

/** 読みの ならびの 長さで きめる 文字の大きさ: s = ふつう / m = すこし 小さく / l = 小さく して 2行まで */
export type ReadingSize = 's' | 'm' | 'l'

const SIZE_M_FROM = 9
const SIZE_L_FROM = 17

export function readingSize(kanji: Readable): ReadingSize {
  const length = readingList(kanji).join('・').length
  if (length >= SIZE_L_FROM) return 'l'
  return length >= SIZE_M_FROM ? 'm' : 's'
}
