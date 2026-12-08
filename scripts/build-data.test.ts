import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildAll } from './build-data.mjs'

// KanjiVG の SVG(.kanjivg、git に 入れない)が ある PC だけで 走る。読み・部位の名前・物語は フィクスチャ
const KVG = join(process.cwd(), '.kanjivg')

const HAS_KVG = existsSync(KVG)

// skipIf でも describe の 中身は 走るので、SVG が ない所(CI)では ここで やめる
describe.skipIf(!HAS_KVG)('build-data: 読み と 字ごとの 部位の名前 を 取りこむ', () => {
  if (!HAS_KVG) {
    it('KanjiVG の SVG が ないので とばす', () => {})
    return
  }
  const { kanji, parts, narration, report } = buildAll(KVG, {
    // 物語を わたさないと、自動の 説明(「AとBで、C」)に なる
    stories: new Map(),
    markups: new Map(),
    readings: new Map<string, unknown>([
      ['院', { on: ['イン'], kun: [], cue: 'びょういん の いん', cueVoice: '病院の、いん。' }],
      ['社', { on: 'シャ', kun: [], cue: 'かいしゃ の しゃ' }],
    ]),
    partNames: new Map<string, unknown>([
      ['育', { 月: 'からだ imi 🫀' }],
      ['路', { 各: 'ろ oto' }],
      ['線', { 泉: 'わきみず imi ⛲' }],
    ]),
  })
  const byChar = new Map(kanji.map((k: { char: string }) => [k.char, k]))

  it('読みの ある字は 音・訓・手がかり と、手がかり の 音声の文', () => {
    expect(byChar.get('院')).toMatchObject({ yomi: 'いん', on: ['イン'], kun: [], cue: 'びょういん の いん' })
    expect(narration['院'].cue).toBe('びょういんの、いん。')
  })

  it('読みの ない字・こわれた字は 今の よみ だけ。音声の cue も つけない', () => {
    expect(byChar.get('社')).toMatchObject({ on: [], kun: ['しゃ'], cue: 'しゃ' })
    expect(narration['社'].cue).toBeUndefined()
    expect(report.missingReadings).toHaveLength(1025)
    expect(report.readingProblems.join()).toContain('社')
  })

  it('部位の名前の 上書きは その字にだけ つき、部位の一覧(パーツずかん)は もとの まま', () => {
    expect(byChar.get('育').partNames).toEqual({ 月: { label: 'からだ', kind: 'imi', icon: '🫀' } })
    expect(byChar.get('朝').partNames).toBeUndefined()
    expect(parts.find((p: { id: string }) => p.id === '月')).toMatchObject({ label: 'つき', kind: 'imi' })
    expect(report.partNameCount).toBe(3)
  })

  it('自動の 説明と お題は、その字の中での 名前を 使う', () => {
    expect(narration['育'].speech).toMatch(/^からだと、/)
    expect(narration['育'].caption).toMatch(/^からだ と /)
    expect(narration['路'].caption).toContain('「ろ」の おと')
    expect(narration['線'].goals[0]).toBe('わきみずを、つくろう。')
    // 絵の 上書きは、物語の 絵(actors)にも 入る
    expect(narration['育'].actors.map((a: { picture: string }) => a.picture)).toContain('🫀')
  })
})
