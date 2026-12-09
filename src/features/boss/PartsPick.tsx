import { useEffect, useState } from 'react'
import { PartCard, type CardState } from '../../components/PartCard'
import { PartIcon } from '../../components/PartIcon'
import { YomiClue } from '../../components/YomiClue'
import { partIn } from '../../data/parts'
import type { PartsQuestion } from '../../lib/boss'
import { promptLabel } from '../../lib/readings'
import { useFeedback } from '../../lib/useFeedback'
import { promptVoice } from '../../lib/voice'
import { KText } from '../../components/KText'
import { useKanjiText } from '../../lib/useKanjiText'

/** 全部えらびおわってから次へ進むまでの時間 */
export const PARTS_DONE_MS = 900

type Props = {
  readonly question: PartsQuestion
  /** 全部えらびおわったときに、まちがえた回数つきで呼ばれる */
  readonly onSolved: (mistakes: number) => void
}

/** その漢字を作っている部位を、6枚の中から全部えらぶ。お題は 音・訓 と ことばの 手がかり。部位は その字の中での 名前・色。 */
export function PartsPick({ question, onSolved }: Props) {
  const { kanji, answers } = question
  const { play, say } = useFeedback()
  const kt = useKanjiText()
  const [picked, setPicked] = useState<readonly string[]>([])
  const [wrong, setWrong] = useState<readonly string[]>([])
  const { clip, text } = promptVoice(kanji)
  const solved = picked.length >= answers.length
  const mistakes = wrong.length

  useEffect(() => {
    say(clip, text)
  }, [say, clip, text])

  useEffect(() => {
    if (!solved) return
    const timer = setTimeout(() => onSolved(mistakes), PARTS_DONE_MS)
    return () => clearTimeout(timer)
  }, [solved, mistakes, onSolved])

  const choose = (partId: string) => {
    if (answers.some((a) => a.id === partId)) {
      play(picked.length + 1 >= answers.length ? 'ok' : 'tap')
      setPicked((prev) => [...prev, partId])
      return
    }
    play('retry')
    setWrong((prev) => [...prev, partId])
  }

  const cardState = (partId: string): CardState => (picked.includes(partId) ? 'right' : wrong.includes(partId) ? 'wrong' : 'idle')

  return (
    <div className="parts-pick">
      <button type="button" className="kumi__goal" onClick={() => say(clip, text)} aria-label={`${promptLabel(kanji)} ${kt('の パーツを {全部|ぜんぶ} {選|えら}ぼう')}`}>
        <PartIcon id={kanji.icon} className="kumi__goal-icon" />
        <YomiClue kanji={kanji} />
        <span className="kumi__goal-text">
          <KText text="の パーツを {全部|ぜんぶ} {選|えら}ぼう" /> 🔊
        </span>
      </button>
      <p className="parts-pick__count" aria-live="polite">
        {picked.length} / {answers.length}
      </p>
      <div className="parts-pick__choices">
        {question.choices.map((partId) => (
          <PartCard
            key={partId}
            part={partIn(kanji, partId)}
            glyph={answers.find((a) => a.id === partId)?.glyph}
            showHint={false}
            state={solved && !picked.includes(partId) ? 'wrong' : cardState(partId)}
            onSelect={() => choose(partId)}
          />
        ))}
      </div>
      <p className="kumi__retry" aria-live="polite">
        {mistakes > 0 && !solved ? 'ちがう パーツも あるよ' : ''}
      </p>
    </div>
  )
}
