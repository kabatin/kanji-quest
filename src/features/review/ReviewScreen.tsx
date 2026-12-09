import { useCallback, useState } from 'react'
import { Burst } from '../../components/Burst'
import { TopBar } from '../../components/Hud'
import { KText } from '../../components/KText'
import { Mascot } from '../../components/Mascot'
import { MiniIcon } from '../../components/MiniIcon'
import { getKanji, KANJI } from '../../data/kanji'
import { answerOf } from '../../lib/answerInput'
import type { AnswerInput } from '../../lib/answerLog'
import type { BossQuestion } from '../../lib/boss'
import { dayKey } from '../../lib/date'
import { levelInfo, mascotStage } from '../../lib/level'
import { buildReviewQuestion, isMastered, nextReviewLabel, REVIEW_INTERVALS, REVIEW_SIZE, todaysReview } from '../../lib/review'
import { useParent } from '../../store/parent'
import { itemName } from '../../lib/shop'
import type { WriteReport } from '../../lib/strokeHint'
import { useFeedback } from '../../lib/useFeedback'
import { currentReviewQueue, useReviewQueue } from '../../lib/useReviewQueue'
import { useProgress, type Gain } from '../../store/progress'
import { QuestionView } from '../boss/QuestionView'
import { useKanjiText } from '../../lib/useKanjiText'

type Outcome = { readonly char: string; readonly ok: boolean }

type Phase =
  | { readonly name: 'intro' }
  | { readonly name: 'play'; readonly questions: readonly BossQuestion[]; readonly index: number; readonly outcomes: readonly Outcome[]; readonly answers: readonly AnswerInput[] }
  | { readonly name: 'result'; readonly outcomes: readonly Outcome[]; readonly gain: Gain }

type Props = { readonly onHome: () => void; readonly onOpen: (char: string) => void }

/** ふくしゅう の すすみぐあい(1回目〜おぼえきった)を 点で見せる。 */
function StepDots({ step }: { readonly step: number }) {
  return (
    <span className="review-dots" role="img" aria-label={`${Math.min(step, REVIEW_INTERVALS.length)} / ${REVIEW_INTERVALS.length}`}>
      {REVIEW_INTERVALS.map((_, i) => (
        <span key={i} className={i < step ? 'is-on' : ''} />
      ))}
    </span>
  )
}

/**
 * きょうの ふくしゅう。覚えた字を、間をあけて もう一度とく。
 * 1回で できた字は 次は もっと先に、まちがえた字は あしたに また出る。
 * 1日に やる数は きまっていて(おうちの かた が えらぶ)、のこりは 次の日に回す。もっと やりたいときは「おかわり」。
 */
export function ReviewScreen({ onHome, onOpen }: Props) {
  const reviews = useProgress((s) => s.reviews)
  const xp = useProgress((s) => s.xp)
  const hat = useProgress((s) => s.equipped.hat)
  const kt = useKanjiText()
  const finishReview = useProgress((s) => s.finishReview)
  const { play } = useFeedback()
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const today = dayKey()
  // 保護者が えらんだ字は、日が来ていなくても 先に出る
  const due = useReviewQueue()
  const mastered = Object.values(reviews).filter(isMastered).length
  const done = useProgress((s) => s.reviewDone)
  const limit = useParent((s) => s.reviewPerDay)
  const { left, later } = todaysReview(due.length, done, today, limit)
  // きょうの ぶん が のこっていれば その数まで。おわっていれば「おかわり」(次の日の ぶん を 先に やる)
  const batch = Math.min(left > 0 ? left : later, REVIEW_SIZE)

  const start = () => {
    play('tap')
    const chars = due.slice(0, batch)
    setPhase({ name: 'play', questions: chars.map((char) => buildReviewQuestion(getKanji(char), reviews[char], KANJI)), index: 0, outcomes: [], answers: [] })
  }

  const handleSolved = useCallback(
    (mistakes: number, report?: WriteReport) => {
      if (phase.name !== 'play') return
      const question = phase.questions[phase.index]
      const outcomes = [...phase.outcomes, { char: question.kanji.char, ok: mistakes === 0 }]
      const answers = [...phase.answers, answerOf(question, mistakes, report)]
      if (phase.index + 1 < phase.questions.length) {
        play(mistakes === 0 ? 'hit' : 'miss')
        setPhase({ ...phase, index: phase.index + 1, outcomes, answers })
        return
      }
      const gain = finishReview({ right: outcomes.filter((o) => o.ok).map((o) => o.char), wrong: outcomes.filter((o) => !o.ok).map((o) => o.char), answers })
      play('fanfare')
      setPhase({ name: 'result', outcomes, gain })
    },
    [phase, play, finishReview],
  )

  if (phase.name === 'play') {
    const question = phase.questions[phase.index]
    return (
      <div className="screen review-run" data-kanji={question.kanji.char} data-type={question.type}>
        <header className="bar">
          <button type="button" className="btn btn--back" onClick={() => setPhase({ name: 'intro' })}>
            ← やめる
          </button>
          <h1 className="bar__title">
            <KText text="{復習|ふくしゅう}" />
          </h1>
          <span className="quiz__pips" role="img" aria-label={`${phase.index + 1} / ${phase.questions.length}`}>
            {phase.questions.map((q, i) => (
              <span key={q.kanji.char} className={i < phase.index ? (phase.outcomes[i]?.ok ? 'is-done' : 'is-miss') : i === phase.index ? 'is-now' : ''} />
            ))}
          </span>
          <span className="bar__spacer" />
          <span className="bar__step">
            {phase.index + 1} / {phase.questions.length}
          </span>
        </header>
        <QuestionView key={phase.index} question={question} onSolved={handleSolved} />
      </div>
    )
  }

  if (phase.name === 'result') {
    const reviewsNow = useProgress.getState().reviews
    const queueNow = currentReviewQueue(today)
    const leftNow = todaysReview(queueNow.length, useProgress.getState().reviewDone, today, limit).left
    const perfect = phase.outcomes.every((o) => o.ok)
    return (
      <div className="screen review-result">
        {perfect && <Burst />}
        <div className="review-result__main">
          <Mascot stage={mascotStage(levelInfo(xp).level)} hat={itemName(hat)} happy className="review-result__mascot" />
          <h1 className="review-result__title">
            <KText text={perfect ? '{全部|ぜんぶ} {覚|おぼ}えてた！' : '{復習|ふくしゅう} おしまい！'} />
          </h1>
          <ul className="gains">
            <li className="gains__xp">
              <KText text="{経験値|けいけんち}" /> ＋{phase.gain.xp}
            </li>
            <li className="gains__coin">
              <span className="coin" aria-hidden="true" /> ＋{phase.gain.coins}
            </li>
            {phase.gain.levelAfter > phase.gain.levelBefore && <li className="gains__level">レベル {phase.gain.levelAfter} に アップ！</li>}
          </ul>
        </div>
        <div className="review-result__side">
          <ul className="review-list" aria-label={kt('{結果|けっか}')}>
            {phase.outcomes.map((outcome) => {
              const card = reviewsNow[outcome.char]
              return (
                <li key={outcome.char} className={`review-item ${outcome.ok ? 'is-ok' : 'is-miss'}`}>
                  <button type="button" className="review-item__char" onClick={() => onOpen(outcome.char)} aria-label={`${outcome.char} ${kt('を {見直|みなお}す')}`}>
                    {outcome.char}
                  </button>
                  <span className="review-item__mark" aria-label={kt(outcome.ok ? 'できた' : 'もう{一度|いちど}')}>
                    {outcome.ok ? '◯' : '△'}
                  </span>
                  {card && <StepDots step={card.step} />}
                  <span className="review-item__next">
                    <KText text={card ? `{次|つぎ}は ${nextReviewLabel(card, today)}` : ''} />
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="review-result__actions">
            {leftNow > 0 && (
              <button type="button" className="btn btn--primary btn--big" onClick={() => setPhase({ name: 'intro' })}>
                <KText text="{続|つづ}けて {復習|ふくしゅう}" />
              </button>
            )}
            {leftNow === 0 && queueNow.length > 0 && (
              <button type="button" className="btn" onClick={() => setPhase({ name: 'intro' })}>
                もっと やる
              </button>
            )}
            <button type="button" className={leftNow > 0 ? 'btn' : 'btn btn--primary btn--big'} onClick={onHome}>
              ホームへ
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen review">
      <TopBar onBack={onHome} backLabel="ホーム" title="{今日|きょう}の {復習|ふくしゅう}" />
      <div className="review__body">
        <div className="review__hero">
          <MiniIcon name="kurikaeshi" className="review__icon" />
          {left > 0 ? (
            <>
              <p className="review__count">
                <strong>{left}</strong> <KText text="{字|じ}" />
              </p>
              <p className="review__lead">
                <KText text="{前|まえ}に {覚|おぼ}えた {漢字|かんじ}を、{忘|わす}れないうちに もう{一度|いちど}！" />
              </p>
              <div className="review__chars" aria-label={kt('{復習|ふくしゅう} する {漢字|かんじ}')}>
                {due.slice(0, batch).map((char) => (
                  <span key={char}>？</span>
                ))}
              </div>
              <button type="button" className="btn btn--primary btn--big" onClick={start}>
                <KText text={`{始|はじ}める（${batch}{問|もん}）`} />
              </button>
            </>
          ) : later > 0 ? (
            <>
              <p className="review__done">
                <KText text="{今日|きょう}の {分|ぶん}は おしまい！" />
              </p>
              <p className="review__lead">
                <KText text="よく がんばったね。{続|つづ}きは あした。もっと やりたい ときは おかわり も できるよ" />
              </p>
              <button type="button" className="btn" onClick={start}>
                <KText text={`おかわり（${batch}{問|もん}）`} />
              </button>
            </>
          ) : (
            <>
              <p className="review__done">
                <KText text="{今日|きょう}の {復習|ふくしゅう} は {終|お}わり！" />
              </p>
              <p className="review__lead">
                <KText text="{新|あたら}しい {漢字|かんじ}を {覚|おぼ}えると、あしたから ここに {出|で}てくるよ" />
              </p>
            </>
          )}
        </div>
        <ul className="review__how">
          <li>
            <span className="review__how-step">1</span><KText text="{覚|おぼ}えた {次|つぎ}の {日|ひ}" />
          </li>
          <li>
            <span className="review__how-step">2</span><KText text="3{日|にち} {後|ご}" />
          </li>
          <li>
            <span className="review__how-step">3</span><KText text="7{日|にち} {後|ご}" />
          </li>
          <li>
            <span className="review__how-step">4</span><KText text="14{日|にち} {後|ご}" />
          </li>
          <li>
            <span className="review__how-step">5</span><KText text="30{日|にち} {後|ご}" />
          </li>
          <li className="review__how-goal">
            <KText text="{覚|おぼ}えきった {漢字|かんじ}" /> <strong>{mastered}</strong>
          </li>
        </ul>
      </div>
    </div>
  )
}
