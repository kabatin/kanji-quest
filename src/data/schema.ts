import { z } from 'zod'

/** ある漢字の「何画目と何画目」を指す(画番号は1始まり)。 */
export const glyphRefSchema = z.object({
  source: z.string().min(1),
  strokes: z.array(z.number().int().min(1)).min(1),
})

export const partSchema = z.object({
  /** 部位そのものの文字(氵、木 など) */
  id: z.string().min(1),
  /** カードに出す ひらがなの名前。おとパーツは「その部位がくれる読み」。 */
  label: z.string().min(1),
  /** imi = いみパーツ(絵がある) / oto = おとパーツ(読み方のヒント) */
  kind: z.enum(['imi', 'oto']),
  /** 手描きアイコンの名前、または絵文字 */
  icon: z.string().min(1).optional(),
  glyph: glyphRefSchema,
})

export const layoutSchema = z.enum(['yoko', 'tate', 'kakomu'])

export const stepSchema = z.object({
  fixed: z.string().min(1),
  answer: z.string().min(1),
  layout: layoutSchema,
  fixedGlyph: glyphRefSchema,
  answerGlyph: glyphRefSchema,
  /** 途中の段階でできあがる部位(最後の段階では省略し、漢字そのものになる) */
  makes: z.string().min(1).optional(),
})

export const patternSchema = z.enum(['tantai', 'kurikaeshi', 'sayuu', 'jouge', 'kakomu', 'fukusuu'])

/** その字の中での 部位の 名前・種類・絵(育 の 月 は「からだ」、路 の 各 は「ろ」の おと など) */
export const partNameSchema = z.object({
  label: z.string().min(1),
  kind: z.enum(['imi', 'oto']),
  icon: z.string().min(1).optional(),
})

export const kanjiSchema = z.object({
  char: z.string().min(1),
  /** 習う学年 */
  grade: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
  /** 字の 名前として 使う 読み(1つ)。ずかん・カード・音声の word クリップ など */
  yomi: z.string().min(1),
  /** 音読み(カタカナ)。読みの データが まだ ない字は 空 */
  on: z.array(z.string().min(1)),
  /** 訓読み(ひらがな、送りがな まで)。読みの データが まだ ない字は [yomi] */
  kun: z.array(z.string().min(1)),
  /** ことばの 手がかり(例「びょういん の いん」。yomi で おわる)。データが まだ ない字は yomi だけ */
  cue: z.string().min(1),
  /** 手描きアイコンの名前、または絵文字 */
  icon: z.string().min(1),
  pattern: patternSchema,
  /** この漢字が持っている(またはこの漢字そのものである)部位 */
  parts: z.array(z.string().min(1)),
  steps: z.array(stepSchema),
  /** この字の中では 名前が ちがう 部位(部位ID → 名前)。ある字だけ */
  partNames: z.record(z.string(), partNameSchema).optional(),
})

export type GlyphRef = z.infer<typeof glyphRefSchema>
export type Part = z.infer<typeof partSchema>
export type Layout = z.infer<typeof layoutSchema>
export type Step = z.infer<typeof stepSchema>
export type Pattern = z.infer<typeof patternSchema>
export type PartName = z.infer<typeof partNameSchema>
export type Kanji = z.infer<typeof kanjiSchema>
export type Grade = Kanji['grade']
