import { describe, expect, it } from 'vitest'
import { getKanji, KANJI } from '../data/kanji'
import { PARTS } from '../data/parts'
import { findRelated } from './related'

const chars = (target: string, partId: string) =>
  findRelated(getKanji(target), KANJI, PARTS)
    .find((g) => g.part.id === partId)
    ?.kanji.map((k) => k.char)

describe('findRelated', () => {
  it('さんずいの仲間: 海 → 活・汽・池(3年生の 泳・温 なども 入る)', () => {
    const nakama = chars('海', '氵') ?? []
    expect(nakama).not.toContain('海')
    expect(nakama.slice(0, 3)).toEqual(['活', '汽', '池'])
    expect(nakama).toEqual(expect.arrayContaining(['泳', '温', '漢']))
  })

  it('木の仲間に、林・森・休が入る', () => {
    const nakama = chars('木', '木') ?? []
    for (const char of ['林', '森', '休']) expect(nakama).toContain(char)
  })

  it('日の仲間: 明 → 日・時・晴 など', () => {
    const nakama = chars('明', '日') ?? []
    for (const char of ['日', '時', '晴', '間']) expect(nakama).toContain(char)
  })

  it('自分自身は含まない', () => {
    for (const group of findRelated(getKanji('林'), KANJI, PARTS)) {
      expect(group.kanji.map((k) => k.char)).not.toContain('林')
    }
  })

  it('仲間がいない部位は出さない', () => {
    for (const kanji of KANJI) {
      for (const group of findRelated(kanji, KANJI, PARTS)) expect(group.kanji.length).toBeGreaterThan(0)
    }
  })

  it('字の中で 名前が ちがう 部位は、その名前で 出し、同じ 名前の字だけを なかまに する', () => {
    // フィクスチャ: 本物の 部位の名前(scripts/part-names)は はずし、育 と 有 の 月 だけ「からだ」(にくづき)に する
    const plain = KANJI.map((k) => ({ ...k, partNames: undefined }))
    const body = { label: 'からだ', kind: 'imi' as const, icon: '🫀' }
    const iku = { ...getKanji('育'), partNames: { 月: body } }
    const list = plain.map((k) => (k.char === '育' ? iku : k.char === '有' ? { ...k, partNames: { 月: body } } : k))
    const group = findRelated(iku, list, PARTS).find((g) => g.part.id === '月')
    expect(group?.part).toMatchObject({ label: 'からだ', icon: '🫀', renamed: true })
    expect(group?.kanji.map((k) => k.char)).toEqual(['有'])
    // つき の 月(明)の なかまには、からだ の 育・有 は 入らない
    const moon = findRelated({ ...getKanji('明'), partNames: undefined }, list, PARTS).find((g) => g.part.id === '月')
    expect(moon?.part.label).toBe('つき')
    expect(moon?.kanji.map((k) => k.char)).toEqual(expect.arrayContaining(['月', '朝']))
    expect(moon?.kanji.map((k) => k.char)).not.toContain('育')
    // 同じ 名前の字が ほかに なければ、その部位の なかまは 出さない(路 の 各 は「ろ」、客 の 各 は「かく」)
    const ro = { ...getKanji('路'), partNames: { 各: { label: 'ろ', kind: 'oto' as const } } }
    expect(findRelated(ro, plain.map((k) => (k.char === '路' ? ro : k)), PARTS).find((g) => g.part.id === '各')).toBeUndefined()
  })

  it('知らない部位を持つ漢字はエラーになる', () => {
    const broken = { ...getKanji('海'), parts: ['nai'] }
    expect(() => findRelated(broken, KANJI, PARTS)).toThrow('部位が見つかりません')
  })
})
