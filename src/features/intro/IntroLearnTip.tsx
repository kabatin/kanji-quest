import './intro.css'
import { MascotSays } from '../../components/MascotSays'
import { learnTip, type IntroTip } from '../../lib/intro'
import { prefersReducedMotion } from '../../lib/motion'
import { useProgress } from '../../store/progress'
import { KText } from '../../components/KText'
import { useKanjiText } from '../../lib/useKanjiText'

const LINES: Partial<Record<IntroTip, string>> = {
  story: 'お{話|はなし}を {見|み}よう',
  kumi: '{部品|ぶひん}を {組|く}み{合|あ}わせよう',
  kaku: '{指|ゆび}で {書|か}いてみよう',
}

/** 学ぶ画面の 入り口で、すみまるが「何をするか」を ひとこと。タップで 消える。あそびの じゃまにならないよう、上のはしに出す。 */
export function IntroLearnTip({ step }: { readonly step: string }) {
  const intro = useProgress((s) => s.intro)
  const learnedCount = useProgress((s) => s.learned.length)
  const markIntroSeen = useProgress((s) => s.markIntroSeen)
  const skipIntro = useProgress((s) => s.skipIntro)
  const tip = learnTip(step, learnedCount, intro)
  const line = tip ? LINES[tip] : undefined
  const kt = useKanjiText()
  if (!tip || !line) return null
  return (
    <div className={`intro-tip ${prefersReducedMotion() ? 'is-still' : ''}`} data-intro-tip={tip}>
      <button type="button" className="intro-tip__body" onClick={() => markIntroSeen(tip)} aria-label={kt(`${line}(タップで {消|け}す)`)}>
        <MascotSays text={line} />
      </button>
      <button type="button" className="btn intro-skip intro-skip--small" onClick={skipIntro}>
        <KText text="{案内|あんない}を {飛|と}ばす" />
      </button>
    </div>
  )
}
