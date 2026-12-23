import { MascotSays } from '../../components/MascotSays'
import { restLine, todayDone } from '../../lib/playGate'
import { useProgress } from '../../store/progress'
import { dayKey } from '../../lib/date'
import './limit.css'
import { KText } from '../../components/KText'

type Props = {
  /** おうちの かた向けの入り口(暗証番号)へ */
  readonly onParent: () => void
  /** あそぶ人を かえる(2人以上いるときだけ) */
  readonly onSwitch?: () => void
}

/** 1日の時間に 来たときの「きょうは ここまで」。すみまるが ねぎらい、あしたも あそべると つたえる。 */
export function LimitScreen({ onParent, onSwitch }: Props) {
  const learnedOn = useProgress((s) => s.learnedOn)
  const answerDays = useProgress((s) => s.answerDays)
  const done = todayDone(learnedOn, answerDays, dayKey())

  return (
    <div className="screen limit" data-limit>
      <div className="limit__card">
        <h1 className="limit__title">
          <KText text="{今日|きょう}は ここまで" />
        </h1>
        <MascotSays text={restLine(done)} className="limit__says" />
        <p className="limit__tomorrow">
          <KText text="あしたも また {遊|あそ}べるよ。ゆっくり {休|やす}んでね。" />
        </p>
        <div className="limit__actions">
          {onSwitch && (
            <button type="button" className="btn" onClick={onSwitch}>
              <KText text="ほかの {人|ひと}に {代|か}わる" />
            </button>
          )}
          <button type="button" className="btn limit__parent" onClick={onParent}>
            <KText text="おうちの {方|かた}へ" />
          </button>
        </div>
      </div>
    </div>
  )
}
