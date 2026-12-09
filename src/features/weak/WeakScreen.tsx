import { useCallback, useState } from 'react'
import { Burst } from '../../components/Burst'
import { TopBar } from '../../components/Hud'
import { KText } from '../../components/KText'
import { MascotSays } from '../../components/MascotSays'
import { MiniIcon } from '../../components/MiniIcon'
import { getKanji } from '../../data/kanji'
import { answerOf } from '../../lib/answerInput'
import type { AnswerInput } from '../../lib/answerLog'
import type { BossQuestion } from '../../lib/boss'
import type { WriteReport } from '../../lib/strokeHint'
import { useFeedback } from '../../lib/useFeedback'
import { buildWeakQuestions, WEAK_SIZE, weakChars, weakOutcome } from '../../lib/weak'
import { useProgress, type Gain } from '../../store/progress'
import { QuestionView } from '../boss/QuestionView'
import { useKanjiText } from '../../lib/useKanjiText'

type Phase =
  | { readonly name: 'intro' }
  | { readonly name: 'play'; readonly questions: readonly BossQuestion[]; readonly mistakes: readonly number[]; readonly answers: readonly AnswerInput[] }
  | { readonly name: 'result'; readonly right: readonly string[]; readonly wrong: readonly string[]; readonly gain: Gain }

type Props = {
  readonly onBack: () => void
  /** 字を もういちど学ぶ */
  readonly onOpen: (char: string) => void
}

const ROUND_LABEL = { model: '{見|み}て {書|か}く', blind: '{見|み}ないで {書|か}く' } as const

/**
 * にがて れんしゅう。ボスや ふくしゅう で まちがえた字を、見て書く → 見ないで書く の順に れんしゅう する。
 * 2回とも まちがえずに書けた字は、苦手の回数が1つ へる。まちがえても、回数は ふえない(何回でも やりなおせる)。
 */
export function WeakScreen({ onBack, onOpen }: Props) {
  const misses = useProgress((s) => s.misses)
  const learned = useProgress((s) => s.learned)
  const finishWeak = useProgress((s) => s.finishWeak)
  const { play } = useFeedback()
  const kt = useKanjiText()
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const weak = weakChars(misses, learned)

  const start = () => {
    play('tap')
    setPhase({ name: 'play', questions: buildWeakQuestions(weak.slice(0, WEAK_SIZE).map(getKanji)), mistakes: [], answers: [] })
  }

  const handleSolved = useCallback(
    (count: number, report?: WriteReport) => {
      if (phase.name !== 'play') return
      const mistakes = [...phase.mistakes, count]
      const answers = [...phase.answers, answerOf(phase.questions[phase.mistakes.length], count, report)]
      if (mistakes.length < phase.questions.length) {
        play(count === 0 ? 'hit' : 'miss')
        setPhase({ ...phase, mistakes, answers })
        return
      }
      const outcome = weakOutcome(phase.questions, mistakes)
      const gain = finishWeak({ ...outcome, answers })
      play('fanfare')
      setPhase({ name: 'result', ...outcome, gain })
    },
    [phase, play, finishWeak],
  )

  if (phase.name === 'play') {
    const index = phase.mistakes.length
    const question = phase.questions[index]
    const round = question.type === 'write' && !question.model ? 'blind' : 'model'
    return (
      <div className="screen review-run" data-kanji={question.kanji.char} data-type={question.type} data-round={round}>
        <header className="bar">
          <button type="button" className="btn btn--back" onClick={() => setPhase({ name: 'intro' })}>
            ← やめる
          </button>
          <h1 className="bar__title">
            <KText text="{苦手|にがて} {練習|れんしゅう}" />
          </h1>
          <span className="quiz__pips" role="img" aria-label={`${index + 1} / ${phase.questions.length}`}>
            {phase.questions.map((_, i) => (
              <span key={i} className={i < index ? (phase.mistakes[i] === 0 ? 'is-done' : 'is-miss') : i === index ? 'is-now' : ''} />
            ))}
          </span>
          <span className="bar__spacer" />
          <span className="boss-run__round">
            <KText text={ROUND_LABEL[round]} />
          </span>
          <span className="bar__step">
            {index + 1} / {phase.questions.length}
          </span>
        </header>
        <QuestionView key={index} question={question} onSolved={handleSolved} />
      </div>
    )
  }

  if (phase.name === 'result') {
    const perfect = phase.wrong.length === 0
    const rest = weak.length
    return (
      <div className="screen review-result">
        {perfect && <Burst />}
        <div className="review-result__main">
          <MascotSays text={perfect ? '{全部|ぜんぶ} {書|か}けたね！ すごい！' : 'がんばったね！ もう {一度|いちど} やれば きっと {書|か}けるよ'} className="review-result__cheer" />
          <h1 className="review-result__title">
            <KText text={perfect ? '{苦手|にがて}を やっつけた！' : '{練習|れんしゅう} おしまい！'} />
          </h1>
          <ul className="gains">
            <li className="gains__xp">
              <KText text="{経験値|けいけんち}" /> ＋{phase.gain.xp}
            </li>
            {phase.gain.coins > 0 && (
              <li className="gains__coin">
                <span className="coin" aria-hidden="true" /> ＋{phase.gain.coins}
              </li>
            )}
            {phase.gain.levelAfter > phase.gain.levelBefore && <li className="gains__level">レベル {phase.gain.levelAfter} に アップ！</li>}
          </ul>
        </div>
        <div className="review-result__side">
          <ul className="review-list" aria-label={kt('{結果|けっか}')}>
            {[...phase.right, ...phase.wrong].map((char) => {
              const ok = phase.right.includes(char)
              return (
                <li key={char} className={`review-item ${ok ? 'is-ok' : 'is-miss'}`}>
                  <button type="button" className="review-item__char" onClick={() => onOpen(char)} aria-label={`${char} ${kt('を {見直|みなお}す')}`}>
                    {char}
                  </button>
                  <span className="review-item__mark" aria-label={kt(ok ? 'できた' : 'もう{一度|いちど}')}>
                    {ok ? '◯' : '△'}
                  </span>
                  <span className="review-item__next">
                    <KText text={ok ? ((misses[char] ?? 0) > 0 ? 'あと {少|すこ}し！' : 'もう {苦手|にがて} じゃない！') : 'また {練習|れんしゅう} しよう'} />
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="review-result__actions">
            {rest > 0 && (
              <button type="button" className="btn btn--primary btn--big" onClick={() => setPhase({ name: 'intro' })}>
                <KText text="{続|つづ}けて {練習|れんしゅう}" />
              </button>
            )}
            <button type="button" className={rest > 0 ? 'btn' : 'btn btn--primary btn--big'} onClick={onBack}>
              もどる
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen review weak">
      <TopBar onBack={onBack} backLabel="もどる" title="{苦手|にがて} {練習|れんしゅう}" />
      <div className="review__body">
        <div className="review__hero">
          <MiniIcon name="mato" className="review__icon" />
          {weak.length > 0 ? (
            <>
              <p className="review__count">
                <strong>{weak.length}</strong> <KText text="{字|じ}" />
              </p>
              <p className="review__lead">
                <KText text="まちがえた {漢字|かんじ}を、ここで {練習|れんしゅう} しよう。{何回|なんかい} やっても だいじょうぶ！" />
              </p>
              <div className="review__chars weak__chars" aria-label={kt('{練習|れんしゅう} する {漢字|かんじ}')}>
                {weak.slice(0, WEAK_SIZE).map((char) => (
                  <span key={char}>{char}</span>
                ))}
              </div>
              <button type="button" className="btn btn--primary btn--big" onClick={start}>
                <KText text={`{始|はじ}める（${Math.min(weak.length, WEAK_SIZE)}{字|じ}）`} />
              </button>
            </>
          ) : (
            <>
              <p className="review__done">
                <KText text="{苦手|にがて}な {漢字|かんじ}は ないよ！" />
              </p>
              <p className="review__lead">
                <KText text="ボスや {復習|ふくしゅう} で まちがえた {漢字|かんじ}が、ここに {出|で}てくるよ" />
              </p>
            </>
          )}
        </div>
        <ul className="review__how">
          <li>
            <span className="review__how-step">1</span><KText text="{見本|みほん}を {見|み}て {書|か}く" />
          </li>
          <li>
            <span className="review__how-step">2</span><KText text="{見本|みほん} なしで {書|か}く" />
          </li>
          <li className="review__how-goal"><KText text="{2回|2かい} とも {書|か}けたら、{苦手|にがて}が 1つ {減|へ}るよ" /></li>
        </ul>
      </div>
    </div>
  )
}
