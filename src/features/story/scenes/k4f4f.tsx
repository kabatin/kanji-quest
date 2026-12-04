/*
 * 住(すむ): つかれた人が かえってきて、まっくらな へやで あかりを ともす。あかりの ともる 家で くらす。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 人の あたまの てっぺん から せなか がわ の うで(だらんと たらした うで)
 *   2画目(丨)  … 人の どう と あし
 *   3画目(丶)  … ランプの ほのお(あかり)
 *   4画目(一)  … ランプの 上の 油ざら(ふち)
 *   5画目(丨)  … ランプの あし(まんなかの はしら)
 *   6画目(一)  … ランプの まんなかの わっか
 *   7画目(一)  … ランプの 土台
 *
 * ながれ
 *   くらい へやに つかれた人が かえってくる(あせ・ため息) → マッチを すって、ランプに 火を うつす
 *   → へやが ぱっと あかるくなり、人は ほっと にっこり(ガが よってくる)
 *   → 人と ランプ が ほね に なって 光り、絵が うすくなって 字「住」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, mixLimb, Person, personRig, Room, Sigh, Sweat, toolEnds, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '住'

/** くぎり の時間(秒) */
const WALK = 0.6
const ARRIVE = 3.0
/** マッチを とりだして、うでを あげはじめる */
const STRIKE = 3.2
/** ランプに 火が うつる */
const LIGHT = 4.4
/** うでを おろして ほっと する */
const RELAX = 4.8
const INK = 6.6
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
/** 人(こし)の x。どう と あし が 2画目に のる */
const STAND_X = 27
const HEIGHT = 78
/** ランプの ほのお の 場所(3画目) */
const WICK: readonly [number, number] = [62, 28]
/** マッチを もつ 手の 場所。ここから ほのお の ほうへ マッチを のばす */
const HAND_UP: readonly [number, number] = [37, 41]
/** マッチの むき(画面の 角度)。手から 芯の ほうへ */
const MATCH_ANGLE = -21

const BRASS = '#c9983c'
const BRASS_DARK = '#9a6f25'
const BRASS_LIGHT = '#e8c46a'

/** ランプ の ほんたい(ほのお いがい)。ほね を そのまま 使う */
function LampBody() {
  return (
    <>
      {/* 土台の かげ */}
      <ellipse cx="67" cy="91.6" rx="34" ry="3" fill="#000000" opacity="0.14" />
      {/* 油ざら の ふくらみ(4画目の ふち の 下) */}
      <path d="M45 41 Q49 55 65 55 Q81 55 88.5 40 Z" fill={BRASS} />
      <path d="M50 43 Q54 51 64 52" fill="none" stroke={BRASS_LIGHT} strokeWidth="1.4" strokeLinecap="round" />
      {/* しん を さす 小さな くび(ほのお の 下) */}
      <path d="M60.4 40 L61.2 32 Q64.5 30 67.8 32 L68.6 40 Z" fill={BRASS_DARK} />
      <rect x="62.6" y="29.4" width="3.4" height="3" rx="1" fill="#3e2c22" />
      <Bone char={CHAR} n={4} color={BRASS} width={3.6} />
      <Bone char={CHAR} n={5} color={BRASS_DARK} width={3.6} />
      <Bone char={CHAR} n={6} color={BRASS} width={2.8} />
      <Bone char={CHAR} n={7} color={BRASS_DARK} width={4.4} />
    </>
  )
}

/** ガ(ひるの ちょうちょ では なく 夜の むし)。あかりに よってきて ぐるぐる とぶ */
function Moth({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  const a = t * 3.2
  const x = WICK[0] + 3 + Math.cos(a) * 9
  const y = WICK[1] - 6 + Math.sin(a * 1.3) * 6
  const flap = 0.5 + Math.abs(wave(t, 0.18)) * 0.6
  return (
    <g opacity={show} transform={`translate(${x} ${y})`}>
      <ellipse cx="-1.6" cy="-0.6" rx="1.8" ry={1.5 * flap} fill="#fff6c8" />
      <ellipse cx="1.6" cy="-0.6" rx="1.8" ry={1.5 * flap} fill="#fff6c8" />
      <ellipse cx="0" cy="0.4" rx="0.5" ry="1.3" fill="#8a7a66" />
    </g>
  )
}

/** マッチ の ほのお(ちいさい)。ランプ に うつったら きえる */
function MatchFlame({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const show = during(t, STRIKE + 0.7, LIGHT + 0.3, 0.12)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <Flame t={t} x={tip[0]} y={tip[1] + 1} size={0.3 * (1 + wave(t, 0.3) * 0.06)} glow={false} />
    </g>
  )
}

/** マッチの むき: はじめは 下むき、ほのお の ところで 上むき */
function mixAngle(k: number): number {
  return 35 + (MATCH_ANGLE - 35) * k
}

/** 人の 場所と かっこう */
function personAt(t: number): Placement & { readonly face: 'sad' | 'normal' | 'smile' | 'joy' } {
  const walking = walk(t, { from: STAND_X - 50, to: STAND_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 12 })
  // うで を あげて マッチ を ランプ へ → おろす
  const raise = span(t, STRIKE, LIGHT - 0.4, easeInOut) * (1 - span(t, RELAX, RELAX + 0.9, easeInOut))
  const hang = { swing: 3, bend: 8 }
  const reachUp = mixLimb(hang, { to: [HAND_UP[0], HAND_UP[1]] }, raise)
  // つかれて うつむく → 火を 見あげる → ほっと
  const tired = 1 - span(t, ARRIVE, STRIKE + 0.5)
  const glad = span(t, LIGHT + 0.2, RELAX + 0.8, easeOut)
  const pose: PersonPose =
    t < ARRIVE
      ? { ...walking.pose, torso: 6, head: 8 }
      : { rightArm: { swing: 3, bend: 8 }, leftArm: reachUp, torso: 6 * tired, head: 8 * tired - 4 * (raise > 0.3 ? 1 : 0) - glad * 2 }
  const face = t < ARRIVE + 0.2 ? 'sad' : t < LIGHT + 0.2 ? 'normal' : t < RELAX + 0.9 ? 'smile' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const person = personAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const holdingMatch = t >= STRIKE + 0.2 && t < LIGHT + 0.35
  // うでを あげる ほど、マッチの 先も 上を むく
  const matchTool = { kind: 'stick', angle: mixAngle(span(t, STRIKE, LIGHT - 0.4, easeInOut)) } as const
  const matchTip = toolEnds(matchTool, hand, rig.scale).tip
  // ほのお が ともる(ぽん と ふくらむ)
  const lit = span(t, LIGHT, LIGHT + 0.6, easeOut)
  const flame = Math.max(0, span(t, LIGHT, LIGHT + 0.7, backOut))
  const glow = lit * (0.9 + wave(t, 0.5) * 0.1)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.5)}>
          <Room floor={80} time={2} window={[78, 8, 22, 20]} />
          <LampBody />
          {/* くらい へや: あかりが つくと ぱっと あかるく なる */}
          <rect x="-2" y="-2" width="113" height="113" fill="#141c3a" opacity={0.5 * (1 - lit)} />
          {/* あかりの ひかり(ほのお の まわり が ほんのり あたたかい) */}
          <circle cx={WICK[0]} cy={WICK[1]} r="44" fill="#ffd98a" opacity={0.16 * glow} />
          <circle cx={WICK[0]} cy={WICK[1]} r="26" fill="#ffd98a" opacity={0.2 * glow} />
          <Flame t={t} x={WICK[0]} y={WICK[1]} size={0.95 * flame} glow={false} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={LOOKS.man} tools={holdingMatch ? { left: matchTool } : undefined} />
          <MatchFlame t={t} tip={matchTip} />
          <Sweat t={t} x={head[0] - 9} y={head[1] - 6} show={during(t, WALK + 0.3, ARRIVE + 0.5, 0.25)} />
          <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, ARRIVE - 0.2, ARRIVE + 0.6, easeOut)} show={during(t, ARRIVE - 0.2, ARRIVE + 0.6, 0.2)} />
          <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, RELAX + 0.2, RELAX + 1.2, easeOut)} show={during(t, RELAX + 0.2, RELAX + 1.2, 0.2)} />
        </Layer>
        <Moth t={t} show={during(t, RELAX + 0.6, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'くらい へや', sound: 'pop' },
    { at: WALK, label: 'つかれた人が かえってくる' },
    { at: STRIKE, label: 'マッチを すって、ランプへ' },
    { at: LIGHT, label: 'あかりが ともる', sound: 'pop' },
    { at: RELAX, label: 'ほっと する。ここが おうち' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '住 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
