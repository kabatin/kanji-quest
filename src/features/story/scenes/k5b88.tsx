/*
 * 守(まもる): やねの したで、おにいちゃんが りょうてを ひろげて、いえの みんなを まもる。
 *
 * ほね(画と絵の対応)
 *   宀(やね)
 *   1画目(丶)  … やねの えんとつ
 *   2画目(ノ)  … やねの ひだりの はし(のき)
 *   3画目(乛)  … よこに ながい やね
 *   寸(すん)
 *   4画目(一)  … おにいちゃんが りょうてを よこに ひろげた うで
 *   5画目(亅)  … おにいちゃんの からだ(あたま から あし まで)
 *   6画目(丶)  … うでの したで まもられている ちいさな 子の あたま
 *
 * ながれ
 *   やねの ある いえが たつ → 子ども 2人が いえの まえで あそぶ
 *   → 空が くらくなり、つよい かぜと 雨が 右から ふきこむ → 子ども 2人は こわくて 左へ にげる
 *   → おにいちゃんが 「はっ」と して、右がわに たって りょうてを ひろげる(ふきこみ は ここで とまる)
 *   → ぐっと こらえる → 雨が やんで 空が はれる → みんな にっこり
 *   → ほね が ひかって、絵が うすくなり、字「守」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, Rain, turnAround, walk, Wind, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '守'

/** くぎり の時間(秒) */
const HOUSE = 0.9
/** 空が くらくなる */
const STORM = 1.6
/** ふきこみ が はじまる */
const SPRAY = 2.3
/** 子どもが にげる(はじまり) */
const RUN = 2.5
/** おにいちゃん が 気づいて、うでを ひろげる */
const NOTICE = 2.5
const ARMS = 3.3
const ARMS_FULL = 3.9
/** こわく なくなって、子どもが わらう */
const SAFE = 4.5
/** 雨が やむ */
const CLEAR = 5.4
const INK = 6.6
const DONE = 9.3
const DURATION = 10

const GROUND = 96
/** おにいちゃん(こし)の x。からだ が 5画目に のる */
const BROTHER_X = 68
const BROTHER_HEIGHT = 60
/** ちいさな 子(あたま が 6画目に のる) */
const TODDLER_X = 41
const TODDLER_HEIGHT = 28
const GIRL_X = 26
const GIRL_HEIGHT = 34
/** うでが とどく ふきこみ の とまる x(おにいちゃん の からだの 右がわ) */
const SHIELD_X = 78

/** 風 に ふかれる 前の 空と、くもり の ぐあい(0〜1) */
const overcastAt = (t: number) => mix(t, STORM, STORM + 0.8, 0, 1) * (1 - span(t, CLEAR, CLEAR + 0.8))

/** やね の ある いえ。やね は 1・2・3画目 の ほね を そのまま 使う(本来 その形の もの) */
function House({ t }: SceneProps) {
  const pop = span(t, 0, HOUSE, backOut)
  const dark = overcastAt(t)
  return (
    <Layer scale={Math.max(0, pop)} origin={[54, 97]}>
      {/* かべ(やね の した)。ひろい ので おにいちゃん と 子どもが 前に たてる */}
      <rect x="22" y="26" width="64" height="71" rx="1.4" fill={PALETTE.wall} />
      <rect x="22" y="26" width="64" height="5" fill="#000000" opacity="0.08" />
      {/* まど。あらしの あいだ は あかりが つく */}
      {[26, 48].map((x) => (
        <g key={x}>
          <rect x={x} y="34" width="9" height="9" rx="0.8" fill={dark > 0.3 ? PALETTE.windowLight : '#cfe6f5'} />
          <path d={`M${x + 4.5} 34 v9 M${x} 38.5 h9`} stroke="#d1b48a" strokeWidth="0.8" />
        </g>
      ))}
      {/* 地面に ちかい ゆか(木の だい) */}
      <rect x="20" y="95" width="68" height="3" rx="1" fill={PALETTE.soil} />
      {/* 3画目: ながい やね、2画目: ひだりの のき、1画目: えんとつ */}
      <Bone char={CHAR} n={1} color="#b0634a" width={6} />
      <Bone char={CHAR} n={3} color={PALETTE.roof} width={9} />
      <Bone char={CHAR} n={2} color={PALETTE.roof} width={5.4} />
      <path d="M21.5 31.4 C40 29.4 68 26 84.5 25.6" fill="none" stroke="#000000" strokeWidth="1.2" opacity="0.12" strokeLinecap="round" />
    </Layer>
  )
}

/** ふきこむ 雨かぜ。右から 左へ。うでを ひろげると、おにいちゃん の ところで とまって はねる */
function Spray({ t }: SceneProps) {
  const show = during(t, SPRAY, CLEAR + 0.3, 0.3)
  if (show <= 0) return null
  const stop = mix(t, ARMS, ARMS_FULL, 6, SHIELD_X, easeInOut)
  return (
    <g opacity={show} stroke={PALETTE.rain} strokeWidth="1" strokeLinecap="round" fill="none">
      {[50, 56, 62, 68, 74, 80, 86, 91].map((y, i) => {
        const p = (((t * 1.5 + i * 0.37) % 1) + 1) % 1
        const head = 114 - p * 120
        const tail = head + 9
        const hit = head < stop
        return (
          <g key={y}>
            {!hit && <path d={`M${tail.toFixed(1)} ${(y - 1.6).toFixed(1)} L${head.toFixed(1)} ${y}`} />}
            {hit && head > stop - 8 && <ellipse cx={stop + 0.6} cy={y} rx={0.8 + (stop - head) * 0.3} ry={0.5} strokeWidth="0.5" opacity={0.7} />}
          </g>
        )
      })}
    </g>
  )
}

/** あそぶ 子ども 1人。ふきこみが きたら 左へ にげる(まえむき → 左むき → まえむき) */
function Kid({ t, x0, x1, height, build, look, start, hopPhase }: SceneProps & { readonly x0: number; readonly x1: number; readonly height: number; readonly build: 'toddler' | 'child'; readonly look: typeof LOOKS.baby | typeof LOOKS.little; readonly start: number; readonly hopPhase: number }) {
  const end = start + 0.9
  const scared = t >= SPRAY - 0.2 && t < SAFE
  const face: Expression = scared ? 'worried' : t < SPRAY - 0.2 ? 'smile' : 'joy'
  const playing = during(t, 1.0, STORM + 0.3, 0.1)
  const hop = Math.abs(wave(t - hopPhase, 0.6)) * 1.6 * playing
  const base = { y: GROUND, build, height, look, face }
  if (t < start - 0.3) return <Person {...base} x={x0} facing="front" lift={hop} gaze={wave(t, 2.2) * 0.6} />
  if (t < start) return <Person {...base} x={x0} {...turnAround(t, start - 0.3, 'front', 'left')} />
  if (t < end) {
    const w = walk(t, { from: x0, to: x1, start, end, build, height, step: height * 0.42, armSwing: 20 })
    return <Person {...base} {...w} y={GROUND} pose={{ ...w.pose, head: 6 }} />
  }
  // ついたら おにいちゃんの ほうを ふりかえって、まもられて ほっとする
  const safe = span(t, SAFE, SAFE + 0.5)
  const pose: PersonPose = { rightArm: { swing: 6, bend: 10 }, leftArm: { swing: 6, bend: 10 }, head: 0 }
  return <Person {...base} x={x1} {...turnAround(t, end, 'left', 'front')} pose={pose} lift={Math.abs(wave(t - SAFE, 0.5)) * 1.8 * safe * (1 - span(t, CLEAR + 1, CLEAR + 1.4))} gaze={0.7} />
}

/** 主役の おにいちゃん。まえむき。うでを 4画目の ように よこへ ひろげて、みんなを まもる */
function Brother({ t }: SceneProps) {
  const open = span(t, ARMS, ARMS_FULL, easeOut)
  const hang = { swing: 5, bend: 8 }
  // 画面の 右の うで(体の 左うで) は 4画目の 右はし、左の うで(右うで) は 左はしへ のばす
  const leftArm = mixLimb(hang, { to: [91.6, 51.6] }, open)
  const rightArm = mixLimb(hang, { to: [15.6, 56.9] }, open)
  const face: Expression = t < NOTICE ? 'smile' : t < ARMS ? 'surprised' : t < CLEAR + 0.4 ? 'strain' : 'joy'
  const shake = during(t, ARMS_FULL, CLEAR, 0.2) * wave(t, 0.18) * 0.8
  const pose: PersonPose = { leftArm, rightArm, torso: shake }
  return <Person x={BROTHER_X} y={GROUND} build="teen" height={BROTHER_HEIGHT} look={LOOKS.student} facing="front" face={face} gaze={t < ARMS ? 0.8 : 0} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const dark = overcastAt(t)
  const storm = during(t, SPRAY - 0.4, CLEAR + 0.3, 0.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={dark} sun={[98, 14]} clouds={[[-4, 44, 1], [60, 50, 0.8]]} />
        <Rain t={t} amount={storm * 0.8} left={86} right={111} top={10} ground={98} />
        <House t={t} />
        <Layer opacity={span(t, 0.6, 0.9)}>
          <Kid t={t} x0={52} x1={TODDLER_X} height={TODDLER_HEIGHT} build="toddler" look={LOOKS.baby} start={RUN + 0.1} hopPhase={0.2} />
          <Kid t={t} x0={40} x1={GIRL_X} height={GIRL_HEIGHT} build="child" look={LOOKS.little} start={RUN} hopPhase={0.5} />
        </Layer>
        <Layer opacity={span(t, 0.4, 0.7)}>
          <Brother t={t} />
        </Layer>
        <Spray t={t} />
        <Wind t={t} x={112} y={14} dir={-1} reach={40} show={storm * 0.8} />
        <Notice x={BROTHER_X - 9} y={BROTHER_HEIGHT - 28} r={3.4} show={during(t, NOTICE, ARMS + 0.2, 0.15)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'やねの ある いえが たつ', sound: 'pop' },
    { at: STORM, label: '空が くらくなり、あらしが くる' },
    { at: RUN, label: '子どもが こわがって にげる', sound: 'pop' },
    { at: ARMS, label: 'おにいちゃんが てを ひろげて まもる', sound: 'pop' },
    { at: CLEAR, label: '雨が やんで、みんな にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '守 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
