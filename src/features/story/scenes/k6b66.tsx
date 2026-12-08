/*
 * 武(ぶ): おまつりの ぎょうれつ。ほこを かついだ むしゃが、あしを そろえて ざっ、ざっ と すすむ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)     … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   2画目(一)     … ほこの よこに ひらいた はね(いちばん うえの あたり)
 *   3・5画目(丨)  … 先に いく むしゃの 左右の あし(ざっ ざっ と ふみだす あし)
 *   4・6画目       … ふみだした あしの うら(つま先)
 *   7画目(ノ)     … 主役の むしゃが もつ ほこ(え と、さきの やいば)
 *   8画目(丶)     … ほこの さきに ひらひら ゆれる 赤い はた
 *
 * ながれ
 *   先頭の むしゃが ざっ ざっ と あるいてくる → 2人目(主役)は はじめての ぎょうれつで ふあん、ほこが ふらふら
 *   → 道ばたの 子が「わあ」と 手を ふって おうえん → むねを はって ほこを まっすぐ たてる
 *   → 足を そろえて ざっ と とまる → ほね が ひかって、絵が うすくなり、字「武」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Dust, LOOKS, mixLimb, PALETTE, Person, walk, walkPrints, type Expression, type Look, type WalkPlan } from '../sceneFigures'

const CHAR = '武'

/** くぎり の時間(秒) */
const LEAD_START = 0.6
const LEAD_END = 3.4
const MAIN_START = 1.4
const MAIN_END = 4.7
/** 子が おうえんを はじめる */
const CHEER = 3.0
/** むねを はって ほこを まっすぐ たてる */
const PROUD = 3.5
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const HEIGHT = 58
/** 子(道ばた)の 場所 */
const KID_X = 95
const KID_FEET = 93
/** ほこの え の 手から さきまでの 長さ。さいごの ほこ(7画目)に だいたい かさなる */
const POLE = 44
/** 手の 位置(こし の x から まえへ)・高さ */
const GRIP_FORWARD = 8
const GRIP_Y = 58
/** まっすぐ たてた ときの ほこの かたむき(まえへ)。7画目の むき */
const POLE_TILT = 0.206

const LEAD_PLAN: WalkPlan = { from: 130, to: 34, start: LEAD_START, end: LEAD_END, build: 'adult', height: HEIGHT, step: HEIGHT * 0.36, armSwing: 14 }
const MAIN_PLAN: WalkPlan = { from: 144, to: 74, start: MAIN_START, end: MAIN_END, build: 'adult', height: HEIGHT, step: HEIGHT * 0.3, armSwing: 14 }

const LEAD_LOOK: Look = { ...LOOKS.man, top: CLOTHES.red.top }
const MAIN_LOOK: Look = { ...LOOKS.man, top: CLOTHES.purple.top }

/** ほこ の さき: やいば・よこに ひらいた はね・ゆれる 赤い はた。tip が ほこの さき、tilt は まえ へ の かたむき(ラジアン) */
function HokoHead({ t, tip, tilt, flutter }: { readonly t: number; readonly tip: readonly [number, number]; readonly tilt: number; readonly flutter: number }) {
  const s = wave(t, 0.5) * 1.4 * flutter
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${(-tilt * 180) / Math.PI})`}>
      {/* 赤い はた: ほこの さきの すこし下から うしろ(右)へ ひらひら */}
      <path d={`M0 4 Q6 ${3.4 + s} 12.4 ${7.2 + s * 1.4} Q6.4 ${9.4 + s * 0.5} 0 9.6 Z`} fill="#d9473f" />
      {/* よこに ひらいた はね(まえ がわ) */}
      <path d="M0 -1.2 Q-5.4 -2.6 -6.6 1.6 Q-3.4 0.2 0 1.6 Z" fill="#aeb8c4" />
      {/* やいば */}
      <path d="M-1.9 1.4 L0 -9.6 L1.9 1.4 Z" fill="#d7dee6" />
      <path d="M0 -9.6 L1.9 1.4 L0 1.4 Z" fill="#aeb8c4" />
      <rect x="-1.6" y="1.2" width="3.2" height="1.4" rx="0.6" fill={PALETTE.bark} />
    </g>
  )
}

type MarcherProps = {
  readonly t: number
  readonly plan: WalkPlan
  readonly look: Look
  readonly face: Expression
  /** ほこの かたむき(ラジアン)。ふあん な ときは まえへ たおれる */
  readonly tilt: number
  readonly flutter: number
  /** あるきおわって 立ちどまった あとの 小さな ゆれ(むねを はる など) */
  readonly lift?: number
}

/** ほこを もって あるく むしゃ。1人を 1か所 だけで 描く */
function Marcher({ t, plan, look, face, tilt, flutter, lift = 0 }: MarcherProps) {
  const w = walk(t, plan)
  const grip: readonly [number, number] = [w.x - GRIP_FORWARD, GRIP_Y]
  const tip: readonly [number, number] = [grip[0] - Math.sin(tilt) * POLE, grip[1] - Math.cos(tilt) * POLE]
  // 立ちどまった あとは、うでを ほこに かけたまま 立つ(あるき の ふり は のこさない)
  const pose = { ...w.pose, rightArm: { to: [grip[0], grip[1]] as [number, number] }, ...(w.moving ? {} : { torso: -2 }) }
  return (
    <>
      <Person {...w} y={GROUND} look={look} face={face} lift={lift} pose={pose} tools={{ right: { kind: 'stick', tip: [tip[0], tip[1] - lift] } }} />
      <HokoHead t={t} tip={[tip[0], tip[1] - lift]} tilt={tilt} flutter={flutter} />
    </>
  )
}

/** ふみだした あしの うしろに たつ 「ざっ」の つちけむり */
function FootDust({ t, plan }: { readonly t: number; readonly plan: WalkPlan }) {
  return (
    <>
      {walkPrints(plan).map((p) => (
        <Dust key={p.at} x={p.x - (p.facing === 'left' ? -3 : 3)} y={GROUND - 0.4} p={span(t, p.at, p.at + 0.4)} reach={5} />
      ))}
    </>
  )
}

/** 道ばたの 子。しずかに 見ていて、むしゃが とおると「わあ」と 手を ふって おうえん */
function Kid({ t }: SceneProps) {
  const cheer = span(t, CHEER, CHEER + 0.35, easeOut)
  const calm = 1 - span(t, CHEER + 1.7, CHEER + 2.3)
  const wavePart = wave(t, 0.46) * 16 * cheer * calm
  const arm = mixLimb({ swing: 6, bend: 6 }, { swing: 155 + wavePart, bend: 18 }, cheer * calm)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 1.6 * during(t, CHEER, CHEER + 1.8, 0.2)
  const face: Expression = t < CHEER - 0.2 ? 'normal' : cheer * calm > 0.3 ? 'joy' : 'smile'
  // むしゃの ほうを 見る(来る ときは 右、行きすぎたら 左)
  const gaze = t < CHEER ? 0.8 : -0.5
  return <Person x={KID_X} y={KID_FEET} facing="front" build="child" height={40} look={LOOKS.girl} face={face} gaze={gaze} lift={hop} pose={{ leftArm: arm, rightArm: { swing: 8, bend: 6 } }} />
}

/** 「わあ」の こえ。子の くちの よこから ひろがる 3本の すじ */
function Cheer({ t }: SceneProps) {
  const show = during(t, CHEER + 0.1, CHEER + 1.9, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - CHEER + offset) % 1) / 1
        return <path key={offset} d={`M${103 + p * 7} ${52 - p * 1.4} Q${105 + p * 7} 54.6 ${103 + p * 7} ${57.2 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // 主役の きもち: ふあん → おうえんされて むねを はる
  const confident = span(t, CHEER + 0.2, PROUD + 0.6, easeInOut)
  const wobble = wave(t, 0.9) * 0.1 * (1 - confident)
  const mainTilt = POLE_TILT + (0.36 * (1 - confident) + wobble)
  const mainFace: Expression = t < CHEER ? 'worried' : t < PROUD + 0.4 ? 'surprised' : t < MAIN_END ? 'smile' : 'joy'
  // さいごに ざっ と とまった とき、ほこを ぐっと つき上げる(ちいさく はずむ)
  const bounce = Math.sin(span(t, MAIN_END, MAIN_END + 0.35) * Math.PI) * 1.4
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const leadFace: Expression = t < LEAD_END ? 'normal' : 'smile'
  const flutter = 1 + 0.6 * span(t, MAIN_START, MAIN_START + 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0.15, 0.5)}>
          <Kid t={t} />
          <Cheer t={t} />
        </Layer>
        <FootDust t={t} plan={LEAD_PLAN} />
        <FootDust t={t} plan={MAIN_PLAN} />
        {t >= LEAD_START - 0.3 && <Marcher t={t} plan={LEAD_PLAN} look={LEAD_LOOK} face={leadFace} tilt={POLE_TILT + 0.04 * wave(t, 0.8) * (t < LEAD_END ? 1 : 0)} flutter={flutter} />}
        {t >= MAIN_START - 0.3 && <Marcher t={t} plan={MAIN_PLAN} look={MAIN_LOOK} face={mainFace} tilt={mainTilt} flutter={flutter} lift={bounce} />}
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
    { at: 0, label: 'おまつりの ぎょうれつ', sound: 'pop' },
    { at: LEAD_START, label: 'むしゃが ざっ ざっ と あるいてくる' },
    { at: MAIN_START, label: '2人目の むしゃは ふあん' },
    { at: CHEER, label: '子が「わあ」と おうえん', sound: 'pop' },
    { at: PROUD, label: 'むねを はって ほこを まっすぐ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '武 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
