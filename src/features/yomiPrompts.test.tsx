import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import manifest from '../assets/voice-manifest.json'
import { PartCard } from '../components/PartCard'
import { getKanji } from '../data/kanji'
import { partIn, PARTS } from '../data/parts'
import type { Kanji } from '../data/schema'
import { buildParts } from '../lib/boss'
import { partProgress } from '../lib/partQuest'
import { buildQuestion } from '../lib/quiz'
import { voiceId } from '../lib/voice'
import { useProgress } from '../store/progress'
import { PartsPick } from './boss/PartsPick'
import { Kaku } from './kaku/Kaku'
import { Kumiawase } from './kumiawase/Kumiawase'
import { KanjiResult } from './learn/KanjiResult'
import { Nakama } from './nakama/Nakama'
import { PartDetail } from './parts/PartDetail'
import { Erabi } from './quiz/Erabi'

// フィクスチャ: 本物の 読み・部位の名前の データ(scripts/readings・scripts/part-names)に たよらないよう、
// 読み・手がかり・部位の名前は テストの 中で 決めた字で 見る
/** 字の 読みの データ が ない(今の よみ だけの)形 */
const noData = (char: string): Kanji => ({ ...getKanji(char), on: [], kun: [getKanji(char).yomi], cue: getKanji(char).yomi, partNames: undefined })
/** 部位の 名前の 上書きが ない形 */
const plain = (char: string): Kanji => ({ ...getKanji(char), partNames: undefined })
const mono: Kanji = { ...plain('者'), on: ['シャ'], kun: ['もの'], cue: 'さくしゃ の しゃ' }
const iku: Kanji = { ...getKanji('育'), on: ['イク'], kun: ['そだつ', 'そだてる'], cue: 'こどもが そだつ', partNames: { 月: { label: 'からだ', kind: 'imi', icon: '🫀' } } }

let spoken: string[] = []
let src: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  spoken = []
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; rate = 1; constructor(t: string) { this.text = t } })
  vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: (u: { text: string }) => spoken.push(u.text) })
  src = vi.spyOn(HTMLMediaElement.prototype, 'src', 'set')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  useProgress.setState({ learned: [] })
})

const clipCount = (id: string) => src.mock.calls.filter((call: readonly unknown[]) => String(call[0]).endsWith(`voice/${id}.mp3`)).length
const clipPlayed = (id: string) => clipCount(id) > 0
/** 手がかり の 音声が 鳴った回数(音声ファイルが あれば その音声、まだ なければ ブラウザの 読み上げで 手がかりを 読む) */
const cueCount = (kanji: Pick<Kanji, 'char' | 'cue'>) =>
  manifest.clips.includes(voiceId.cue(kanji.char)) ? clipCount(voiceId.cue(kanji.char)) : spoken.filter((text) => text === kanji.cue).length

describe('えらぶ問題(絵): 読みの お題', () => {
  it('音・訓 と ことばの 手がかり を 出し、手がかり の 音声を 鳴らす', () => {
    render(<Erabi question={{ type: 'erabi', kanji: mono, clue: 'picture', choices: ['者', '見', '花', '車'] }} onSolved={vi.fn()} />)
    const goal = screen.getByRole('button', { name: 'シャ・もの さくしゃ の しゃ は どれ' })
    expect(goal.querySelector('.yomi-clue__readings')).toHaveTextContent('シャ・もの')
    expect(goal.querySelector('.yomi-clue__cue')).toHaveTextContent('さくしゃ の しゃ')
    expect(goal.querySelector('.yomi-clue__cue strong')).toHaveTextContent('しゃ')
    expect(cueCount(mono)).toBe(1)
    expect(clipPlayed('word-8005')).toBe(false)
  })

  it('読みの データが ない字は、これまでどおり よみ だけ と 読みの 音声(word)', () => {
    render(<Erabi question={{ type: 'erabi', kanji: noData('者'), clue: 'picture', choices: ['者', '見', '花', '車'] }} onSolved={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'しゃ は どれ' })).toHaveTextContent('しゃ')
    expect(document.querySelector('.yomi-clue__cue')).toBeNull()
    expect(clipPlayed('word-8005')).toBe(true)
  })

  it('なりたちの お題は、これまでどおり 物語の 音声', () => {
    render(<Erabi question={{ type: 'erabi', kanji: mono, clue: 'story', choices: ['者', '見', '花', '車'] }} onSolved={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'おはなしを きく' })).toBeInTheDocument()
    expect(document.querySelector('.yomi-clue')).toBeNull()
    expect(clipPlayed('explain-8005')).toBe(true)
  })
})

describe('ボスの パーツえらび', () => {
  it('音・訓・手がかり の お題と 手がかり の 音声。部位の色は その字の中での 種類', () => {
    // フィクスチャ: この字では 月 を おと の 部位に した とき
    const kanji = { ...iku, partNames: { 月: { label: 'にく', kind: 'oto' as const } } }
    const question = buildParts(kanji, [kanji, plain('明'), plain('海'), plain('休'), plain('花')], () => 0.3)
    render(<PartsPick question={question} onSolved={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'イク・そだつ・そだてる こどもが そだつ の パーツを ぜんぶ えらぼう' })).toBeInTheDocument()
    expect(cueCount(kanji)).toBe(1)
    expect(document.querySelector('.parts-pick__choices [data-part="月"]')).toHaveClass('part-card--oto')
  })
})

describe('書き取り(テスト)の お題', () => {
  it('音・訓・手がかり を 出し、はじめに 手がかり の 音声を 鳴らす(おすと もう一度)', () => {
    render(<Kaku kanji={mono} strict onDone={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'シャ・もの さくしゃ の しゃ を きく' })).toBeInTheDocument()
    expect(document.querySelector('.kaku__goal .yomi-clue__cue')).toHaveTextContent('さくしゃ の しゃ')
    expect(cueCount(mono)).toBe(1)
    screen.getByRole('button', { name: /を きく$/ }).click()
    expect(cueCount(mono)).toBe(2)
  })

  it('読みの データが ない字は よみ だけ', () => {
    render(<Kaku kanji={noData('山')} strict onDone={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'やま を きく' })).toHaveTextContent('やま')
    expect(document.querySelector('.kaku__goal .yomi-clue__cue')).toBeNull()
    expect(clipPlayed('word-5c71')).toBe(true)
  })
})

describe('学びおえた画面', () => {
  const gain = { xp: 10, coins: 0, levelBefore: 1, levelAfter: 1, isNew: false }
  const next = { label: 'つぎへ', onNext: vi.fn() }
  const show = (kanji: Kanji) => render(<KanjiResult kanji={kanji} learnGain={gain} writeGain={null} onOpen={vi.fn()} onWrite={vi.fn()} onStory={vi.fn()} next={next} />)

  it('読みの データが ある字は 音・訓 を 出す(手がかり は 出さない。読み上げは よみ)', () => {
    show(mono)
    expect(document.querySelector('.result__readings')).toHaveTextContent('シャ・もの')
    expect(document.querySelector('.result__readings .yomi-clue__cue')).toBeNull()
    screen.getByRole('button', { name: 'しゃ を きく' }).click()
    expect(clipPlayed('word-8005')).toBe(true)
  })

  it('読みの データが ない字は これまでどおり(よみ だけ)', () => {
    show(noData('者'))
    expect(document.querySelector('.result__readings')).toBeNull()
  })

  it('できた字の 部位の色は、その字の中での 種類', () => {
    const ro = { ...getKanji('路'), partNames: { 各: { label: 'かく', kind: 'imi' as const, icon: '🚶' } } }
    show(ro)
    expect(document.querySelectorAll('.result__kanji .glyph-oto')).toHaveLength(0)
    expect(document.querySelectorAll('.result__kanji .glyph-imi').length).toBeGreaterThan(0)
  })
})

describe('部位の 名前の 上書き', () => {
  it('partIn: くみあわせ の カードは その字の中での 名前と 絵', () => {
    const question = { ...buildQuestion(iku, 0, [iku, plain('明')], () => 0.4) }
    render(<Kumiawase question={question} showHint onSolved={vi.fn()} />)
    const card = document.querySelector('[data-part="月"]')
    expect(card).toHaveTextContent('からだ')
    expect(card).not.toHaveTextContent('つき')
  })

  it('覚えた漢字の 部位でも、名前を かえた ときは 漢字ではなく その字での 名前を 出す', () => {
    useProgress.setState({ learned: ['月'] })
    render(
      <>
        <PartCard part={partIn(iku, '月')} showHint />
        <PartCard part={partIn(plain('明'), '月')} showHint />
      </>,
    )
    const [body, moon] = [...document.querySelectorAll('.part-card__label')]
    expect(body).toHaveTextContent('からだ')
    expect(moon).toHaveTextContent('月')
  })

  it('なかま: その字の中での 名前で 出し、同じ 名前の字だけ ならべる', () => {
    // フィクスチャ: ほかの字には ない 名前に した 月 は、なかまが いないので 出さない
    render(<Nakama kanji={{ ...iku, partNames: { 月: { label: 'ためしのなまえ', kind: 'imi', icon: '🧪' } } }} onOpen={vi.fn()} />)
    expect(document.querySelector('[data-nakama="月"]')).toBeNull()
  })

  it('パーツずかん: 部位の まとめ は もとの 名前。その字では 名前が ちがう字に、その字での 名前を そえる', () => {
    const moon = PARTS.find((p) => p.id === '月')
    if (!moon) throw new Error('月 が ない')
    const list = [plain('朝'), plain('明'), iku]
    render(<PartDetail progress={partProgress(moon, list, new Set(['育']))} learned={new Set(['育'])} claimed={false} onClaim={vi.fn()} onOpen={vi.fn()} />)
    expect(document.querySelector('.parts__head')).toHaveTextContent('つき')
    expect(screen.getByRole('button', { name: '育 そだつ(この字では からだ) おぼえた' })).toHaveTextContent('からだ')
    expect(screen.getByRole('button', { name: '朝 あさ' })).not.toHaveTextContent('からだ')
  })
})
