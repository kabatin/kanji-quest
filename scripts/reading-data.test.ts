import { describe, expect, it } from 'vitest'
import { buildPartNames, buildReadings, cueSpeech, partNameIn, toHiragana } from './reading-data.mjs'

// フィクスチャ: 本物の データ(scripts/readings・scripts/part-names)は 使わない
const YOMI: Record<string, string> = { 院: 'いん', 休: 'やすむ', 社: 'しゃ', 者: 'しゃ' }
const yomiOf = (char: string) => YOMI[char]
const CHARS = Object.keys(YOMI)

describe('cueSpeech: 手がかり の 音声の文', () => {
  it('空白を とり、さいごに 。を つける', () => {
    expect(cueSpeech('がっこうを やすむ')).toBe('がっこうをやすむ。')
  })
  it('「の」の あとの よみ の前は、ひと息 おく(、)', () => {
    expect(cueSpeech('びょういん の いん')).toBe('びょういんの、いん。')
  })
  it('漢字まじりの文(cueVoice)に「、」が あれば、さいごの ことば の前に 入れて 区切りを そろえる', () => {
    expect(cueSpeech('がっこうを やすむ', '学校を、休む。')).toBe('がっこうを、やすむ。')
    expect(cueSpeech('びょういん の いん', '病院のいん。')).toBe('びょういんのいん。')
    expect(cueSpeech('びょういん の いん', '病院の、いん。')).toBe('びょういんの、いん。')
  })
  it('ことばが 1つなら そのまま', () => {
    expect(cueSpeech('やすむ', '休む、。')).toBe('やすむ。')
  })
})

describe('buildReadings: 読み と 手がかり', () => {
  it('データが ない字は、今の よみ だけに する(フォールバック)', () => {
    const result = buildReadings(CHARS, yomiOf, new Map())
    expect(result.byChar.get('院')).toEqual({ on: [], kun: ['いん'], cue: 'いん' })
    expect(result.missing).toEqual(CHARS)
    expect(result.problems).toEqual([])
    expect(result.speech.size).toBe(0)
  })

  it('音・訓・手がかり を 取りこみ、手がかり の 音声の文も 作る', () => {
    const source = new Map<string, unknown>([
      ['院', { on: ['イン'], kun: [], cue: 'びょういん の いん', cueVoice: '病院の、いん。' }],
      ['休', { on: ['キュウ'], kun: ['やすむ', 'やすまる'], cue: 'がっこうを やすむ', cueVoice: '学校を休む。' }],
    ])
    const result = buildReadings(CHARS, yomiOf, source)
    expect(result.byChar.get('院')).toEqual({ on: ['イン'], kun: [], cue: 'びょういん の いん' })
    expect(result.byChar.get('休')).toEqual({ on: ['キュウ'], kun: ['やすむ', 'やすまる'], cue: 'がっこうを やすむ' })
    expect(result.speech.get('院')).toBe('びょういんの、いん。')
    expect(result.speech.get('休')).toBe('がっこうをやすむ。')
    expect(result.missing).toEqual(['社', '者'])
    expect(result.problems).toEqual([])
  })

  it('前後の空白と、つづいた空白は 1つに そろえる', () => {
    const source = new Map<string, unknown>([['院', { on: ['イン'], kun: [], cue: ' びょういん  の　いん ' }]])
    expect(buildReadings(CHARS, yomiOf, source).byChar.get('院')?.cue).toBe('びょういん の いん')
  })

  it.each([
    [{ on: 'イン', kun: [], cue: 'びょういん の いん' }, 'on と kun は 配列'],
    [{ on: [], kun: [], cue: 'びょういん の いん' }, '読みが 1つも ない'],
    [{ on: ['いん'], kun: [], cue: 'びょういん の いん' }, 'on は カタカナ'],
    [{ on: ['イン'], kun: ['イン'], cue: 'びょういん の いん' }, 'kun は ひらがな'],
    [{ on: ['イン', 'イ', 'エ', 'オ'], kun: [], cue: 'びょういん の いん' }, '3つまで'],
    [{ on: ['エン'], kun: [], cue: 'びょういん の いん' }, '今の よみ'],
    [{ on: ['イン'], kun: [], cue: '病院 の いん' }, 'ひらがな・カタカナ'],
    [{ on: ['イン'], kun: [], cue: 'びょういん の いんいんいんいんいん' }, '16字まで'],
    [{ on: ['イン'], kun: [], cue: 'いんさつ' }, 'で おわる'],
    [{ on: ['イン'], kun: [], cue: 'い ん' }, 'よみ だけ'],
    ['イン', 'オブジェクト'],
  ])('こわれた データ(%j)は 理由を 出して、フォールバックに する', (entry, reason) => {
    const result = buildReadings(CHARS, yomiOf, new Map([['院', entry]]))
    expect(result.byChar.get('院')).toEqual({ on: [], kun: ['いん'], cue: 'いん' })
    expect(result.problems).toHaveLength(1)
    expect(result.problems[0]).toContain('院')
    expect(result.problems[0]).toContain(reason)
    expect(result.missing).toContain('院')
  })

  it('収録していない字は 理由を 出して すてる', () => {
    const result = buildReadings(CHARS, yomiOf, new Map([['鬱', { on: ['ウツ'], kun: [], cue: 'うつ' }]]))
    expect(result.problems).toEqual(['鬱: 収録していない字'])
  })

  it('cueVoice の まちがいは 知らせるが、読みは そのまま 使う(音声だけの もの)', () => {
    const source = new Map<string, unknown>([
      ['院', { on: ['イン'], kun: [], cue: 'びょういん の いん', cueVoice: '病院の、、いん。' }],
      ['休', { on: ['キュウ'], kun: ['やすむ'], cue: 'がっこうを やすむ', cueVoice: '学校を休む' }],
      ['社', { on: ['シャ'], kun: ['やしろ'], cue: 'かいしゃ の しゃ', cueVoice: 'Company' }],
    ])
    const result = buildReadings(CHARS, yomiOf, source)
    expect(result.byChar.get('院')?.on).toEqual(['イン'])
    expect(result.voiceProblems).toHaveLength(3)
    expect(result.voiceProblems.join('\n')).toMatch(/院: .*「、」は 1つまで/)
    expect(result.voiceProblems.join('\n')).toMatch(/休: .*。/)
    expect(result.voiceProblems.join('\n')).toMatch(/社: /)
    expect(result.problems).toEqual([])
  })
})

describe('buildPartNames: 字ごとの 部位の 名前', () => {
  const parts = new Map([
    ['月', { id: '月', label: 'つき', kind: 'imi', icon: 'moon' }],
    ['𠫓', { id: '𠫓', label: 'こども', kind: 'imi', icon: '👶' }],
    ['足', { id: '足', label: 'あし', kind: 'imi', icon: '🦶' }],
    ['各', { id: '各', label: 'かく', kind: 'oto' }],
  ])
  const kanjiParts = new Map([
    ['育', ['月', '𠫓']],
    ['路', ['足', '各']],
  ])

  it('「なまえ 種類 [絵]」を 読み、その字の 部位にだけ つける', () => {
    const source = new Map<string, unknown>([
      ['育', { 月: 'からだ imi 🫀' }],
      ['路', { 各: 'ろ oto' }],
    ])
    const result = buildPartNames(kanjiParts, parts, source)
    expect(result.byChar.get('育')).toEqual({ 月: { label: 'からだ', kind: 'imi', icon: '🫀' } })
    expect(result.byChar.get('路')).toEqual({ 各: { label: 'ろ', kind: 'oto' } })
    expect(result.problems).toEqual([])
  })

  it('もとの 部位と 同じ 名前なら つけない', () => {
    const result = buildPartNames(kanjiParts, parts, new Map([['路', { 各: 'かく oto' }]]))
    expect(result.byChar.has('路')).toBe(false)
  })

  it.each([
    ['鬱', { 月: 'からだ imi 🫀' }, '収録していない字'],
    ['育', { 足: 'あし imi 🦶' }, 'この字の 部位では ない'],
    ['育', { 月: 'からだ imu 🫀' }, '種類は imi か oto'],
    ['育', { 月: 'からだ imi' }, '絵'],
    ['育', { 月: 'からだ imi 🫀 よぶん' }, 'なまえ 種類'],
    ['育', { 月: 3 }, 'なまえ 種類'],
    ['育', '月 からだ', 'オブジェクト'],
  ])('こわれた 行(%s %j)は 理由を 出して すてる', (char, row, reason) => {
    const result = buildPartNames(kanjiParts, parts, new Map([[char, row]]))
    expect(result.byChar.size).toBe(0)
    expect(result.problems).toHaveLength(1)
    expect(result.problems[0]).toContain(reason)
  })

  it('partNameIn: 字の 中の 部位(上書きが なければ もとの まま)', () => {
    const names = new Map([['育', { 月: { label: 'からだ', kind: 'imi', icon: '🫀' } }]])
    expect(partNameIn(parts, names, '育', '月')).toEqual({ id: '月', label: 'からだ', kind: 'imi', icon: '🫀' })
    expect(partNameIn(parts, names, '育', '𠫓')).toEqual(parts.get('𠫓'))
    expect(partNameIn(parts, new Map([['路', { 各: { label: 'ろ', kind: 'oto' } }]]), '路', '各')).toEqual({ id: '各', label: 'ろ', kind: 'oto' })
    // 絵の ない 上書きは、もとの 絵を のこさない
    const noIcon = new Map([['育', { 月: { label: 'にく', kind: 'oto' } }]])
    expect(partNameIn(parts, noIcon, '育', '月')).toEqual({ id: '月', label: 'にく', kind: 'oto' })
  })
})

describe('toHiragana', () => {
  it('カタカナを ひらがなに する(長音は そのまま)', () => {
    expect(toHiragana('シャ')).toBe('しゃ')
    expect(toHiragana('ジョウ・ー')).toBe('じょう・ー')
  })
})
