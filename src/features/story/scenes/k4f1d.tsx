/*
 * 伝(つたえる): ひとから ひとへ、ないしょ話で ことばを つたえていく「でんごんゲーム」。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … いちばん 左の 人(はじめに ことばを 知っている 子)。2画目 が その子の どう と あし
 *   3〜6画目(云) … 右がわ。ことばが 人から 人へ 雲のように ひろがっていく ようす(おおまかな 位置)
 *
 * ながれ
 *   ひみつの ことばを 思いついた 女の子 → となりの 子の 耳に こしょこしょ
 *   → 聞いた 子は びっくり、つぎに 3人目の 子へ こしょこしょ
 *   → 3人目は 大よろこび。ことばが つたわった → ほね が ひかって 字「伝」に なる
 */
import type { ComponentProps } from 'react'
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, type PersonPose } from '../sceneFigures'

const CHAR = '伝'

/** くぎり の時間(秒) */
const IDEA = 0.7
const WHISPER_1 = 1.9
const BUBBLE_1 = 2.4
const HEARD = 3.4
const TURN_B = 4.2
const WHISPER_2 = 4.7
const BUBBLE_2 = 5.2
const GOT = 6.1
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const HEIGHT = 44
/** 3人の x(こし)。いちばん左は 2画目 の 上 */
const A_X = 27.5
const B_X = 45.5
const C_X = 63.5

type Pt = readonly [number, number]

type Kid = ComponentProps<typeof Person>

const HANG_ARM = { swing: 4, bend: 8 }
const HANG: PersonPose = { leftArm: HANG_ARM, rightArm: HANG_ARM }

/** さいごの 子(つたえられる 子)。むこう(左)を むいて 聞く */
function kidC(t: number): Kid {
  const heard = span(t, WHISPER_2 + 0.5, GOT, easeOut)
  const cheer = span(t, GOT, GOT + 0.35, backOut)
  const face = t < WHISPER_2 ? 'normal' : t < GOT ? 'surprised' : 'joy'
  // 聞いている間は あたまを すこし かたむけ、わかった しゅんかん ばんざい
  const pose: PersonPose = {
    ...HANG,
    head: -3 * heard * (1 - cheer),
    leftArm: mixLimb(HANG_ARM, { swing: 150, bend: 20 }, cheer),
    rightArm: mixLimb(HANG_ARM, { swing: 150, bend: 20 }, cheer),
  }
  return { x: C_X, y: GROUND, build: 'child', height: HEIGHT, facing: 'left' as const, look: LOOKS.boy, face, lean: 0, pose }
}

/** まんなかの 子。左の 子の ことばを 聞いて、ふりむいて 右の 子に つたえる */
function kidB(t: number): Kid {
  const c = personRig(kidC(t)).world.head
  const turn = turnAround(t, TURN_B, 'left', 'right')
  const facing = t < TURN_B ? ('left' as const) : ('right' as const)
  const listen = span(t, WHISPER_1 + 0.4, HEARD, easeOut)
  const speak = span(t, TURN_B + 0.2, WHISPER_2, easeInOut) * (1 - span(t, GOT - 0.3, GOT + 0.2))
  // こしょこしょ する とき、てまえの うで の 手を 口の よこ から 相手の 耳へ
  const cup: Pt = [c[0] - 4.2, c[1] + 2]
  const lean = 9 * speak
  const face = t < WHISPER_1 + 0.4 ? 'normal' : t < TURN_B ? 'surprised' : t < GOT ? 'smile' : 'joy'
  const pose: PersonPose = {
    ...HANG,
    leftArm: mixLimb(HANG_ARM, { to: cup }, speak),
    head: 3 * listen * (1 - speak),
  }
  return { x: B_X, y: GROUND, build: 'child', height: HEIGHT, facing, ...(t < TURN_B ? {} : turn), look: LOOKS.boy, face, lean, pose }
}

/** いちばん 左の 子。ひみつを 思いついて、となりの 耳へ こしょこしょ */
function kidA(t: number): Kid {
  const b = personRig(kidB(t)).world.head
  const speak = span(t, WHISPER_1 - 0.5, WHISPER_1, easeInOut) * (1 - span(t, HEARD - 0.3, HEARD + 0.3, easeInOut))
  const cup: Pt = [b[0] - 4.2, b[1] + 2]
  const lean = 9 * speak
  const face = t < IDEA ? 'normal' : speak > 0.2 ? 'smile' : t < HEARD ? 'smile' : 'joy'
  const pose: PersonPose = {
    ...HANG,
    // 思いついた ときは 手を あごに(かんがえる)
    leftArm: mixLimb(HANG_ARM, { to: cup }, speak),
    head: 0,
  }
  return { x: A_X, y: GROUND, build: 'child', height: HEIGHT, facing: 'right' as const, look: LOOKS.girl, face, lean, pose }
}

/** ことば の ふきだし(まるい ふきだし に 3つの てん)。x, y は まんなか */
function Word({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0 || size <= 0) return null
  return (
    <g opacity={Math.min(1, show)} transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-1.6 4.4 L0.4 7.2 L1.6 4.4 Z" fill="#ffffff" />
      <ellipse cx="0" cy="0" rx="6.4" ry="4.8" fill="#ffffff" />
      <ellipse cx="0" cy="0" rx="6.4" ry="4.8" fill="#ffd24a" opacity="0.28" />
      {[-3, 0, 3].map((dx) => (
        <circle key={dx} cx={dx} cy="0" r="1" fill="#f07f9e" />
      ))}
    </g>
  )
}

/** こしょこしょ の しるし: 手の よこに ならぶ 小さな 弧 */
function Whisper({ t, at, dir, show }: { readonly t: number; readonly at: Pt; readonly dir: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#8a7fb8" strokeWidth="0.8" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const k = (((t * 2.2 + i * 0.33) % 1) + 1) % 1
        const x = at[0] + dir * (1.2 + i * 1.7)
        return <path key={i} opacity={Math.sin(k * Math.PI)} d={`M${x} ${at[1] - 2.2} q${dir * 1.4} 2.2 0 4.4`} />
      })}
    </g>
  )
}

/** ことばの 場所: A の あたまの 上 → B → C と 手わたされる */
function wordPos(t: number, a: Pt, b: Pt, c: Pt): { readonly x: number; readonly y: number; readonly size: number } {
  const top = (h: Pt): Pt => [h[0], h[1] - 12]
  const A = top(a)
  const B = top(b)
  const C = top(c)
  const hop = (from: Pt, to: Pt, k: number): Pt => [mix(k, 0, 1, from[0], to[0]), mix(k, 0, 1, from[1], to[1]) - Math.sin(k * Math.PI) * 7]
  const k1 = span(t, BUBBLE_1, BUBBLE_1 + 0.8, easeInOut)
  const k2 = span(t, BUBBLE_2, BUBBLE_2 + 0.8, easeInOut)
  const [x, y] = t < BUBBLE_2 ? hop(A, B, k1) : hop(B, C, k2)
  // 手わたしの とちゅう で すこし ちいさく なり、ついたら ぽん と もどる
  const size = t < BUBBLE_1 ? backOut(span(t, IDEA, IDEA + 0.4)) : 1 - 0.25 * Math.sin((t < BUBBLE_2 ? k1 : k2) * Math.PI)
  return { x, y, size: Math.max(0, size) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const a = kidA(t)
  const b = kidB(t)
  const c = kidC(t)
  const ra = personRig(a).world
  const rb = personRig(b).world
  const rc = personRig(c).world
  const word = wordPos(t, ra.head, rb.head, rc.head)
  const whisper1 = during(t, WHISPER_1 - 0.1, HEARD - 0.2, 0.15)
  const whisper2 = during(t, WHISPER_2 - 0.1, GOT - 0.4, 0.15)
  const appear = (from: number) => span(t, from, from + 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={mix(t, 0, DURATION, 118, -10)} y={28 + wave(t, 1.6) * 2} t={t} flying />
        <Layer opacity={appear(0.05)}>
          <Person {...a} />
        </Layer>
        <Layer opacity={appear(0.2)}>
          <Person {...b} />
        </Layer>
        <Layer opacity={appear(0.35)}>
          <Person {...c} />
        </Layer>
        <Notice x={ra.head[0] + 3} y={ra.head[1] - 6} r={4} show={during(t, IDEA, IDEA + 0.7, 0.15)} dir={1} />
        <Word {...word} show={span(t, IDEA, IDEA + 0.2)} />
        <Whisper t={t} at={ra.arms.left.end} dir={1} show={whisper1} />
        <Whisper t={t} at={rb.arms.left.end} dir={1} show={whisper2} />
        <Hearts t={t} x={rc.head[0]} y={rc.head[1] - 8} show={during(t, GOT, INK - 0.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '3人の 子が ならぶ', sound: 'pop' },
    { at: IDEA, label: 'ひみつの ことばを おもいつく', sound: 'pop' },
    { at: WHISPER_1, label: 'となりの 耳に こしょこしょ' },
    { at: TURN_B, label: 'つぎの 子へ ふりむく' },
    { at: GOT, label: 'ことばが つたわった！', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '伝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
