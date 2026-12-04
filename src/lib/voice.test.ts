import { afterEach, describe, expect, it, vi } from 'vitest'
import manifest from '../assets/voice-manifest.json'
import { getKanji, KANJI } from '../data/kanji'
import { getNarration } from '../data/narration'
import { hasCue } from './readings'
import { playVoice, promptVoice, voiceId } from './voice'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('音声データ', () => {
  it('すべての漢字に、読み・(手がかり)・説明・段階ごとのお題の音声がある', () => {
    for (const kanji of KANJI) {
      const narration = getNarration(kanji.char)
      expect(narration.word).toBe(kanji.yomi)
      expect(narration.goals).toHaveLength(kanji.steps.length)
      // 手がかり の 音声の文は、手がかり の ある字だけに ある
      expect(narration.cue !== undefined).toBe(hasCue(kanji))
      const ids = [
        voiceId.word(kanji.char),
        ...(hasCue(kanji) ? [voiceId.cue(kanji.char)] : []),
        voiceId.explain(kanji.char),
        ...kanji.steps.map((_, i) => voiceId.goal(kanji.char, i)),
      ]
      for (const id of ids) expect(manifest.clips).toContain(id)
    }
  })

  it('説明がない漢字はエラーになる', () => {
    expect(() => getNarration('鬱')).toThrow('説明が見つかりません')
  })
})

describe('promptVoice: お題で 鳴らす 音声', () => {
  it('手がかり が ある字は 手がかり の 音声(cue-<16進>)', () => {
    const kanji = { ...getKanji('院'), on: ['イン'], kun: [], cue: 'びょういん の いん' }
    expect(voiceId.cue('院')).toBe('cue-9662')
    expect(promptVoice(kanji)).toEqual({ clip: 'cue-9662', text: 'びょういん の いん' })
  })
  it('手がかり が ない字(読みの データが ない字)は、これまでの 読みの 音声', () => {
    expect(promptVoice({ ...getKanji('院'), on: [], kun: ['いん'], cue: 'いん' })).toEqual({ clip: 'word-9662', text: 'いん' })
  })
  it('手がかり の 音声が まだ 作られていない ときは、ブラウザの 読み上げで 手がかりを 読む', () => {
    const spoken: string[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; rate = 1; constructor(t: string) { this.text = t } })
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: (u: { text: string }) => spoken.push(u.text) })
    // 収録していない字(音声は ぜったいに ない)で ためす
    const { clip, text } = promptVoice({ ...getKanji('院'), char: '鬱', on: ['イン'], kun: [], cue: 'びょういん の いん' })
    expect(manifest.clips).not.toContain(clip)
    expect(playVoice(clip, text, true)).toBe('speech')
    expect(spoken).toEqual(['びょういん の いん'])
    vi.unstubAllGlobals()
  })
})

describe('playVoice', () => {
  it('オフのときは鳴らさない', () => {
    expect(playVoice(voiceId.word('海'), 'うみ', false)).toBe('none')
  })

  it('クリップがあれば、その音声ファイルを再生する', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const src = vi.spyOn(HTMLMediaElement.prototype, 'src', 'set')
    expect(playVoice(voiceId.word('海'), 'うみ', true)).toBe('clip')
    expect(play).toHaveBeenCalledOnce()
    expect(src).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}voice/word-6d77.mp3`)
  })

  it('クリップがなければ、読み上げで代わりに読む', () => {
    const spoken: string[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; rate = 1; constructor(t: string) { this.text = t } })
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: (u: { text: string }) => spoken.push(u.text) })
    expect(playVoice('word-nai', 'ない', true)).toBe('speech')
    expect(spoken).toEqual(['ない'])
    vi.unstubAllGlobals()
    expect(playVoice('word-nai', 'ない', true)).toBe('none')
  })

  it('ファイルを読めなかったときだけ、読み上げに切り替える', async () => {
    const spoken: string[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; lang = ''; rate = 1; constructor(t: string) { this.text = t } })
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: (u: { text: string }) => spoken.push(u.text) })
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play')

    play.mockRejectedValueOnce(new DOMException('interrupted', 'AbortError'))
    playVoice(voiceId.word('海'), 'うみ', true)
    await Promise.resolve()
    await Promise.resolve()
    expect(spoken).toEqual([])

    play.mockRejectedValueOnce(new DOMException('missing', 'NotSupportedError'))
    playVoice(voiceId.word('海'), 'うみ', true)
    await Promise.resolve()
    await Promise.resolve()
    expect(spoken).toEqual(['うみ'])
    vi.unstubAllGlobals()
  })
})
