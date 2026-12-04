import { describe, expect, it } from 'vitest'
import { getKanji } from '../data/kanji'
import { strokeTones } from './strokeTones'

describe('strokeTones', () => {
  it('画の色は、その字の中での 部位の 種類(字ごとの 上書き)に したがう', () => {
    // 路 = 足(1〜7画、いみ)+ 各(8〜13画、おと)。本物の 上書き(scripts/part-names)は はずして 見る
    expect(strokeTones({ ...getKanji('路'), partNames: undefined })).toEqual([...Array(7).fill('imi'), ...Array(6).fill('oto')])
    // フィクスチャ: 各 を この字では いみ の 部位に した とき
    const changed = { ...getKanji('路'), partNames: { 各: { label: 'かく', kind: 'imi' as const, icon: '🚶' } } }
    expect(strokeTones(changed)).toEqual(Array(13).fill('imi'))
  })
})
