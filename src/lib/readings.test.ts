import { describe, expect, it } from 'vitest'
import { getKanji, KANJI } from '../data/kanji'
import { cueParts, hasCue, promptLabel, readingList, readingSize, readingsOf, sharesReading } from './readings'

// フィクスチャ: 本物の 読みの データ(scripts/readings)に たよらないよう、読みは テストの 中で 決めた字で 見る
const sha = { ...getKanji('社'), on: ['シャ'], kun: ['やしろ'], cue: 'かいしゃ の しゃ' }
const mono = { ...getKanji('者'), on: ['シャ'], kun: ['もの'], cue: 'さくしゃ の しゃ' }
const yasumu = { ...getKanji('休'), on: ['キュウ'], kun: ['やすむ', 'やすまる'], cue: 'がっこうを やすむ' }

describe('読みの データ(生成物)', () => {
  it('どの字も 音・訓・手がかり を 持ち、データが ない字は 今の よみ だけ', () => {
    for (const kanji of KANJI) {
      expect(kanji.on.length + kanji.kun.length).toBeGreaterThan(0)
      expect(kanji.cue.endsWith(kanji.yomi)).toBe(true)
      expect([...kanji.on.map((r) => r.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))), ...kanji.kun]).toContain(kanji.yomi)
    }
  })
})

describe('readingList: お題の 読みの ならび', () => {
  it('音(カタカナ)→ 訓(ひらがな)の 順', () => {
    expect(readingList(mono)).toEqual(['シャ', 'もの'])
    expect(readingList(yasumu)).toEqual(['キュウ', 'やすむ', 'やすまる'])
  })
  it('読みが ない ときは 今の よみ', () => {
    expect(readingList({ ...getKanji('院'), on: [], kun: [] })).toEqual(['いん'])
    expect(readingList({ ...getKanji('院'), on: [], kun: ['いん'], cue: 'いん' })).toEqual(['いん'])
  })
})

describe('手がかり', () => {
  it('cue が よみ だけ(フォールバック)なら 手がかりは ない', () => {
    expect(hasCue({ ...getKanji('院'), on: [], kun: ['いん'], cue: 'いん' })).toBe(false)
    expect(hasCue(mono)).toBe(true)
  })
  it('さいごの よみ を 分けて 目立たせる', () => {
    expect(cueParts(mono)).toEqual({ head: 'さくしゃ の ', tail: 'しゃ' })
    expect(cueParts(yasumu)).toEqual({ head: 'がっこうを ', tail: 'やすむ' })
    // よみ で おわらない(こわれた)ときは 全部を まえ に
    expect(cueParts({ ...mono, cue: 'もの' })).toEqual({ head: 'もの', tail: '' })
  })
})

describe('promptLabel', () => {
  it('読みの 行と 手がかり(手がかりが なければ 読みだけ)', () => {
    expect(promptLabel(mono)).toBe('シャ・もの さくしゃ の しゃ')
    expect(promptLabel({ ...getKanji('院'), on: [], kun: ['いん'], cue: 'いん' })).toBe('いん')
  })
})

describe('同じ読みの字', () => {
  it('音・訓・よみ を ひらがなに そろえて あつめる', () => {
    expect([...readingsOf(mono)].sort()).toEqual(['しゃ', 'もの'])
  })
  it('1つでも 同じ読みが あれば 同じ読みの字(カタカナ・ひらがな の ちがいは みない)', () => {
    expect(sharesReading(sha, mono)).toBe(true)
    expect(sharesReading(sha, yasumu)).toBe(false)
    // 音読み シャ と、べつの字の よみ「しゃ」も 同じ
    expect(sharesReading({ ...getKanji('車'), on: ['シャ'], kun: ['くるま'], cue: 'くるま' }, { ...getKanji('者'), on: [], kun: ['しゃ'], cue: 'しゃ' })).toBe(true)
  })
  it('生成した データでも、同じ よみ の字は 同じ読みの字', () => {
    expect(sharesReading(getKanji('社'), getKanji('者'))).toBe(true)
    expect(sharesReading(getKanji('員'), getKanji('院'))).toBe(true)
    expect(sharesReading(getKanji('社'), getKanji('院'))).toBe(false)
  })
})

describe('readingSize: 読みの 長さで 文字の 大きさを かえる', () => {
  it('みじかい・ながい・とても ながい', () => {
    expect(readingSize(mono)).toBe('s')
    expect(readingSize(yasumu)).toBe('m')
    expect(readingSize({ ...mono, on: ['ジョウ', 'ショウ', 'チョウ'], kun: ['うまれる', 'あたらしい', 'おこなう'] })).toBe('l')
  })
})
