import './intro.css'
import { MascotSays } from '../../components/MascotSays'
import type { Handed } from '../../lib/handed'
import { prefersReducedMotion } from '../../lib/motion'
import { KText } from '../../components/KText'

type Props = {
  /** ききてを えらんだ(つぎは さいしょの1字を まなぶ) */
  readonly onPick: (handed: Handed) => void
  /** あんないを とばして ホームへ */
  readonly onSkip: () => void
}

const CHOICES: readonly { readonly handed: Handed; readonly label: string; readonly hint: string }[] = [
  // 画面の左に「ひだりて」、右に「みぎて」(手の ならび と 同じ)
  { handed: 'left', label: '{左手|ひだりて}', hint: '🤚' },
  { handed: 'right', label: '{右手|みぎて}', hint: '✋' },
]

/** はじめて あそぶ子の さいしょの画面。すみまるの あいさつと、どっちの手で かくか。 */
export function IntroWelcome({ onPick, onSkip }: Props) {
  return (
    <main className={`screen intro-welcome ${prefersReducedMotion() ? 'is-still' : ''}`} aria-label="はじめまして">
      <MascotSays text="はじめまして！ ぼくは すみまる。いっしょに {漢字|かんじ}を {覚|おぼ}えよう！" />
      <h1 className="intro-welcome__ask">
        <KText text="どっちの {手|て}で {書|か}く？" />
      </h1>
      <div className="intro-welcome__choices">
        {CHOICES.map((choice) => (
          <button key={choice.handed} type="button" className="btn btn--primary btn--big intro-welcome__choice" onClick={() => onPick(choice.handed)}>
            <span className="intro-welcome__hand" aria-hidden="true">
              {choice.hint}
            </span>
            <KText text={choice.label} />
          </button>
        ))}
      </div>
      <p className="intro-welcome__note">
        <KText text="{後|あと}で「{設定|せってい}」で {変|か}えられるよ" />
      </p>
      <button type="button" className="btn intro-skip" onClick={onSkip}>
        <KText text="{案内|あんない}を {飛|と}ばす" />
      </button>
    </main>
  )
}
