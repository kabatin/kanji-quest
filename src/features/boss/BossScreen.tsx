import { useState } from 'react'
import { Burst } from '../../components/Burst'
import { TopBar } from '../../components/Hud'
import { KText } from '../../components/KText'
import { MascotSays } from '../../components/MascotSays'
import { getKanji, KANJI } from '../../data/kanji'
import type { AnswerInput } from '../../lib/answerLog'
import { buildBoss, canRevive, cheerLine, REVIVE_MAX_MISSES, type BossDef, type BossQuestion } from '../../lib/boss'
import { dayKey } from '../../lib/date'
import { BOSS_CLEAR_SCORE, BOSS_REWARD } from '../../lib/rewards'
import { isCleared, triesLeft } from '../../lib/stages'
import { useFeedback } from '../../lib/useFeedback'
import { useProgress, type BossGain } from '../../store/progress'
import { BossMonster } from './BossMonster'
import { BossRun, type BossOutcome } from './BossRun'
import { RevivePractice } from './RevivePractice'
import { useKanjiText } from '../../lib/useKanjiText'

export type BossNext = { readonly label: string; readonly onNext: () => void }

type Phase =
  | { readonly name: 'intro' }
  | { readonly name: 'play'; readonly practice: boolean; readonly questions: readonly BossQuestion[]; readonly run: number; readonly revive?: boolean; readonly carry?: readonly AnswerInput[] }
  /** ふっかつ の前の れんしゅう(まちがえた字を書く) */
  | { readonly name: 'revive-practice'; readonly outcome: BossOutcome }
  /** revived: この ちょうせん で、もう ふっかつ を使った */
  | { readonly name: 'result'; readonly practice: boolean; readonly outcome: BossOutcome; readonly gain: BossGain; readonly revived: boolean }

type Props = {
  readonly boss: BossDef
  readonly onBack: () => void
  /** たおしたあとの行き先(つぎの ステージ など)。なければ出さない。 */
  readonly next?: BossNext
  /** まちがえた漢字を もういちど学ぶ */
  readonly onReview: (char: string) => void
  /** にがて れんしゅう へ行く */
  readonly onWeak?: () => void
}

/** のこりの回数を 丸で見せる。 */
function TryPips({ left, limit }: { readonly left: number; readonly limit: number }) {
  const kt = useKanjiText()
  return (
    <span className="try-pips" role="img" aria-label={kt(`{今日|きょう}は あと ${left}{回|かい}`)}>
      {Array.from({ length: limit }, (_, i) => (
        <span key={i} className={i < left ? 'is-on' : ''} />
      ))}
    </span>
  )
}

/** ボス(ステージの ボス・そつぎょうしけん)の、はじまり・たたかい・けっか。 */
export function BossScreen({ boss, onBack, next, onReview, onWeak }: Props) {
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const tries = useProgress((s) => s.tries)
  const cleared = useProgress((s) => isCleared(s.clears, boss.id))
  const startBoss = useProgress((s) => s.startBoss)
  const finishBoss = useProgress((s) => s.finishBoss)
  const { play } = useFeedback()
  const kt = useKanjiText()
  const limit = boss.triesPerDay
  const left = triesLeft(tries, boss.id, limit, dayKey())
  const king = boss.kind === 'exam'
  const total = boss.plan.select + boss.plan.model + boss.plan.blind

  const start = (practice: boolean) => {
    // ほんばんは、その日の回数を1つ使う。たおしたあとは、何回でも れんしゅう できる
    if (!practice && !startBoss(boss.id, boss.kind, dayKey(), limit)) return
    play(practice ? 'tap' : 'bossAppear')
    // 苦手な字(まちがえた回数が のこっている字)を 優先して出す
    const questions = buildBoss(boss.kanji.map(getKanji), KANJI, boss.plan, Math.random, useProgress.getState().misses)
    setPhase({ name: 'play', practice, questions, run: phase.name === 'play' ? phase.run + 1 : Date.now() })
  }

  if (phase.name === 'revive-practice') {
    const { outcome } = phase
    return (
      <RevivePractice
        chars={outcome.missed}
        onQuit={() => setPhase({ name: 'intro' })}
        onDone={(carry) => {
          play('bossAppear')
          setPhase({ name: 'play', practice: false, questions: outcome.missedQuestions, run: Date.now(), revive: true, carry })
        }}
      />
    )
  }

  if (phase.name === 'play') {
    const { practice, revive = false, carry = [] } = phase
    return (
      <BossRun
        key={phase.run}
        boss={boss}
        questions={phase.questions}
        revive={revive}
        showLives={!practice && !revive}
        onQuit={() => setPhase({ name: 'intro' })}
        onFinish={(outcome) => {
          const gain = finishBoss({ id: boss.id, kind: boss.kind, perfect: outcome.perfect, total: outcome.total, practice, revive, missed: outcome.missed, solved: outcome.solved, answers: [...carry, ...outcome.answers] })
          play(gain.cleared ? 'bossDown' : gain.score === BOSS_CLEAR_SCORE ? 'fanfare' : 'retry')
          setPhase({ name: 'result', practice, outcome, gain, revived: revive })
        }}
      />
    )
  }

  if (phase.name === 'result') {
    const { gain, outcome, practice, revived } = phase
    const won = gain.score === BOSS_CLEAR_SCORE
    const revivable = !won && canRevive({ practice, revived, missedQuestions: outcome.missedQuestions.length })
    return (
      <div className="screen boss-result" data-won={won} data-revived={revived || undefined}>
        {gain.cleared && <Burst />}
        <div className="boss-result__main">
          <BossMonster seed={boss.seed} king={king} mood={won ? 'down' : 'phew'} className="boss-result__monster" label={boss.name} />
          {/* ふっかつ戦の てんすう は、のこりの問題だけの ものなので 出さない */}
          {revived ? (
            <p className="boss-result__revived">
              <KText text={won ? '{復活|ふっかつ} {成功|せいこう}！' : '{復活|ふっかつ} ならず…'} />
            </p>
          ) : (
            <p className="boss-result__score">
              <strong>{gain.score}</strong> <KText text="{点|てん}" />
            </p>
          )}
          <h1 className="boss-result__title">
            <KText text={gain.cleared ? `${boss.name}を たおした！` : won ? '{練習|れんしゅう} ばっちり！' : practice ? '{練習|れんしゅう} おつかれさま' : `${boss.name}に にげられた…`} />
          </h1>
          <MascotSays text={cheerLine({ cleared: gain.cleared, won, practice, missed: outcome.missed.length, canRevive: revivable })} happy={won} className="boss-result__cheer" />
        </div>
        <div className="boss-result__side">
          <ul className="gains">
            <li className="gains__xp">
              <KText text="{経験値|けいけんち}" /> ＋{gain.xp}
            </li>
            {gain.coins > 0 && (
              <li className="gains__coin">
                <span className="coin" aria-hidden="true" /> ＋{gain.coins}
              </li>
            )}
            {gain.levelAfter > gain.levelBefore && <li className="gains__level">レベル {gain.levelAfter} に アップ！</li>}
          </ul>
          {outcome.missed.length > 0 && (
            <section className="boss-result__missed" aria-label={kt('{復習|ふくしゅう}')}>
              <h2>
                <KText text="{復習|ふくしゅう}" />
              </h2>
              <div>
                {outcome.missed.map((char) => (
                  <button key={char} type="button" className="btn boss-result__char" onClick={() => onReview(char)} aria-label={`${getKanji(char).yomi} ${kt('を {復習|ふくしゅう}')}`}>
                    {char}
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="boss-result__actions">
            {gain.cleared && next && (
              <button type="button" className="btn btn--primary btn--big" onClick={next.onNext}>
                <KText text={next.label} />
              </button>
            )}
            {revivable && (
              <button
                type="button"
                className="btn btn--primary btn--big boss-result__revive"
                onClick={() => {
                  play('tap')
                  setPhase({ name: 'revive-practice', outcome })
                }}
              >
                <KText text="{復活|ふっかつ} チャンス！" />
                <small>
                  <KText text={`{練習|れんしゅう} して、まちがえた ${outcome.missedQuestions.length}{問|もん} だけ もう{一度|いちど}`} />
                </small>
              </button>
            )}
            {!gain.cleared && !practice && left > 0 && (
              <button type="button" className={revivable ? 'btn' : 'btn btn--primary btn--big'} onClick={() => start(false)}>
                <KText text="もう{一度|いちど} {戦|たたか}う" />
                <TryPips left={left} limit={limit} />
              </button>
            )}
            {!gain.cleared && !practice && left === 0 && <p className="boss-result__tomorrow"><KText text="{今日|きょう}は ここまで。あした また ちょうせん しよう！" /></p>}
            {outcome.missed.length > 0 && onWeak && (
              <button type="button" className="btn" onClick={onWeak}>
                <KText text="{苦手|にがて}な {漢字|かんじ}を {練習|れんしゅう}" />
              </button>
            )}
            <button type="button" className="btn" onClick={() => start(true)}>
              <KText text="{練習|れんしゅう} する" />
            </button>
            <button type="button" className="btn" onClick={onBack}>
              もどる
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="screen boss-intro" data-king={king}>
      <TopBar onBack={onBack} title={boss.title} />
      <div className="boss-intro__body">
        <div className="boss-intro__stage">
          <BossMonster seed={boss.seed} king={king} mood={cleared ? 'down' : 'idle'} className="boss-intro__monster" label={boss.name} />
          <p className="boss-intro__name">{boss.name}</p>
          {cleared && <p className="boss-intro__cleared">たおした！</p>}
        </div>
        <div className="boss-intro__side">
          <ul className="boss-rules">
            <li>
              <span aria-hidden="true">⚔️</span>
              <span>
                <KText text="{問題|もんだい}は" /> <strong>{total}</strong> <KText text="{問|もん}。まちがえずに {解|と}くと、ボスの HPが {減|へ}るよ" />
              </span>
            </li>
            <li>
              <span aria-hidden="true">💯</span>
              <span>
                <KText text="{全部|ぜんぶ} できて" />{' '}
                <strong>
                  <KText text="100{点|てん}" />
                </strong>
                に なると、たおせる！
              </span>
            </li>
            <li>
              <span aria-hidden="true">🔥</span>
              <span>
                まちがえても{' '}
                <strong>
                  <KText text={`${REVIVE_MAX_MISSES}{問|もん}`} />
                </strong>{' '}
                <KText text="までは だいじょうぶ！ {練習|れんしゅう} して、{1回|1かい}だけ {復活|ふっかつ} できるよ" />
              </span>
            </li>
            <li>
              <span aria-hidden="true">✍️</span>
              <span>
                <KText text="{書|か}く {問題|もんだい}は、{書|か}き{順|じゅん}も {大事|だいじ}" />
              </span>
            </li>
          </ul>
          {!cleared && (
            <p className="boss-intro__tries">
              <KText text="{今日|きょう}は あと" /> <strong>{left}</strong> <KText text="{回|かい}" />
              <TryPips left={left} limit={limit} />
            </p>
          )}
          <p className="boss-intro__reward">
            たおすと　<KText text="{経験値|けいけんち}" /> ＋{BOSS_REWARD[boss.kind].xp}　<span className="coin" aria-hidden="true" /> ＋{BOSS_REWARD[boss.kind].coins}
          </p>
          <div className="boss-intro__actions">
            {!cleared && (
              <button type="button" className="btn btn--primary btn--big" disabled={left === 0} onClick={() => start(false)}>
                <KText text={left === 0 ? 'あした また ちょうせん' : '{戦|たたか}う！'} />
              </button>
            )}
            <button type="button" className={cleared ? 'btn btn--primary btn--big' : 'btn'} onClick={() => start(true)}>
              <KText text="{練習|れんしゅう} する" />
            </button>
          </div>
          {!cleared && <p className="boss-intro__note"><KText text="「{戦|たたか}う」は、とちゅうで やめても {1回|1かい} {使|つか}うよ" /></p>}
        </div>
      </div>
    </div>
  )
}
