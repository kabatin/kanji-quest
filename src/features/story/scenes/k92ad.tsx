/*
 * 銭(せん): 神社で、小さな お金(おさいせん)を ちゃりん と いれる。
 *
 * ほね(画と絵の対応)
 *   金(かね) 1〜8画目 … 左がわ。小さな 金ぞくの お金を なげる 子(あたま から ま下の からだ)
 *   戋(せん) 9〜14画目 … 右がわ。おさいせん箱(よこ の 格子 = 9〜11画目)と、うしろの 神社(やね・はしら)
 *   (絵が 字に ぴったり 重なる 必要は ない。おなじ あたり に 子 と 箱 が ある)
 *
 * ながれ
 *   鳥居の まえを とおって、子が おまいりに くる → ポケットから 小さな お金を とりだして じっと 見る
 *   → 箱の 口に むけて ぽん と なげる → お金が くるくる まわって おちる → ちゃりん と ひびく
 *   → 子が ぱん ぱん と 手を うって ふかく おじぎ → 顔を あげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「銭」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Expression, type LimbTarget } from '../sceneFigures'

const CHAR = '銭'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.5
/** ポケットから お金を とりだす */
const TAKE = 2.7
/** うでを ひいて、ぽん と なげる */
const WINDUP = 3.5
const TOSS = 3.95
/** お金が 箱に おちる */
const LAND = 4.7
/** ぱん ぱん と 手を うつ */
const CLAP = 5.0
/** おじぎ → 顔を あげる */
const BOW = 5.7
const RISE = 6.6
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
const GIRL_X = 44
const GIRL_HEIGHT = 44
/** 箱の まんなか の x と、口(うえ)の 高さ */
const BOX_X = 72
const BOX_W = 22
const SLOT_Y = 79

/** 子の 手が お金を もつ 場所と、なげる ときの 場所(体の まえ) */
const HOLD: LimbTarget = { to: [GIRL_X + 8, GROUND - 26] }
const BACK: LimbTarget = { to: [GIRL_X + 4, GROUND - 19] }
const THROW: LimbTarget = { to: [GIRL_X + 13, GROUND - 34] }
const PRAY: LimbTarget = { to: [GIRL_X + 8, GROUND - 25] }

/** 子の かっこう。あるく → お金を もつ → なげる → 手を あわせる → おじぎ → にっこり */
function girlAt(t: number) {
  const w = walk(t, { from: -22, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: GIRL_HEIGHT, armSwing: 14 })
  const walkArm = w.pose.leftArm ?? { swing: 4, bend: 8 }
  const hold = mixLimb(walkArm, HOLD, span(t, TAKE, TAKE + 0.4, easeInOut))
  const windup = mixLimb(hold, BACK, span(t, WINDUP, TOSS - 0.1, easeInOut))
  const thrown = mixLimb(windup, THROW, span(t, TOSS - 0.1, TOSS + 0.1, easeOut))
  const left = mixLimb(thrown, PRAY, span(t, LAND, CLAP, easeInOut))
  const praying = span(t, LAND, CLAP, easeInOut)
  // 手を うつ: ぱん ぱん と 2かい、りょうてが ちかづく
  const clap = during(t, CLAP, BOW, 0.05) * Math.max(0, wave(t - CLAP, 0.34)) * 2.2
  const rightArm = t < LAND ? (w.pose.rightArm ?? { swing: -4, bend: 8 }) : mixLimb(w.pose.rightArm ?? { swing: -4, bend: 8 }, { to: [PRAY.to[0] + clap, PRAY.to[1]] }, praying)
  const leftArm = t < LAND ? left : mixLimb(thrown, { to: [PRAY.to[0] - clap, PRAY.to[1]] }, praying)
  const bow = span(t, BOW, BOW + 0.5, easeInOut) * (1 - span(t, RISE - 0.5, RISE, easeInOut))
  const hop = Math.abs(wave(t - RISE, 0.5)) * 1.8 * during(t, RISE + 0.1, INK, 0.1)
  const face: Expression = t < TAKE ? 'normal' : t < TOSS ? 'normal' : t < LAND ? 'strain' : t < CLAP ? 'surprised' : t < RISE - 0.4 ? 'closed' : 'joy'
  const pose = t < TAKE ? w.pose : { ...w.pose, leftArm, rightArm, torso: bow * 32, head: bow * 6 + (t >= TAKE && t < WINDUP ? 8 : 0) }
  return { ...w, y: GROUND, pose, lift: hop, face }
}

/** 手に もっている ときの お金の 場所(右むき だから てまえ の うでは 左) */
function coinInHand(t: number): readonly [number, number] {
  return personRig(girlAt(t)).world.arms.left.end
}

/** お金: 金ぞくの 小さな まるい 玉。まん中に 四角い あな */
function Coin({ x, y, spin, shine = 0 }: { readonly x: number; readonly y: number; readonly spin: number; readonly shine?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.12, Math.abs(Math.cos(spin)))} 1)`}>
      <circle r="2.3" fill="#d9b44a" />
      <circle r="1.7" fill="#f2d675" />
      <rect x="-0.55" y="-0.55" width="1.1" height="1.1" fill="#8a6b1f" />
      {shine > 0 && <circle cx="-0.7" cy="-0.8" r="0.5" fill="#ffffff" opacity={shine} />}
    </g>
  )
}

/** おさいせん箱。うえの 格子の すきま から お金が おちる。お金が はいった とき ちょっと はずむ */
function OfferingBox({ t }: SceneProps) {
  const hit = span(t, LAND, LAND + 0.25)
  const squash = Math.sin(hit * Math.PI) * 0.05
  const left = BOX_X - BOX_W / 2
  return (
    <Layer scaleY={1 - squash} origin={[BOX_X, GROUND]}>
      <ellipse cx={BOX_X} cy={GROUND + 1.2} rx={BOX_W / 2 + 3} ry="2.4" fill="#000000" opacity="0.12" />
      {/* うしろ の いた(うえの 格子 の おく) */}
      <rect x={left} y={SLOT_Y - 2.4} width={BOX_W} height={4} rx="1" fill={PALETTE.barkDark} />
      {/* 箱の まえ */}
      <rect x={left} y={SLOT_Y + 1} width={BOX_W} height={GROUND - SLOT_Y - 1} rx="1.2" fill={PALETTE.bark} />
      <rect x={left} y={SLOT_Y + 1} width={BOX_W} height="2.6" fill="#a8734c" />
      {[0.25, 0.5, 0.75].map((k) => (
        <rect key={k} x={left + BOX_W * k - 0.5} y={SLOT_Y + 4} width="1" height={GROUND - SLOT_Y - 6} fill={PALETTE.barkDark} opacity="0.55" />
      ))}
      {/* 格子の ふた: よこ ぼう 3本 */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={left - 0.6} y={SLOT_Y - 3 + i * 1.5} width={BOX_W + 1.2} height="0.9" rx="0.45" fill="#a8734c" />
      ))}
      {/* 「さい銭」の ふだ の かわり に、赤い むすびめ の 飾り */}
      <circle cx={BOX_X} cy={SLOT_Y + 8.5} r="2.6" fill="#d9534f" />
      <circle cx={BOX_X} cy={SLOT_Y + 8.5} r="1.1" fill="#f7c9c5" />
    </Layer>
  )
}

/** なげられた お金。てから 山なりに とんで、箱の 口へ */
function FlyingCoin({ t }: SceneProps) {
  const hand = coinInHand(Math.min(t, TOSS))
  if (t < TAKE + 0.1) return null
  if (t < TOSS) {
    // 手の 中。じっと 見る ときに きらっと ひかる
    return <Coin x={hand[0]} y={hand[1] - 1.6} spin={0} shine={during(t, TAKE + 0.4, WINDUP, 0.2) * 0.9} />
  }
  const p = span(t, TOSS, LAND)
  if (p >= 1) return null
  const start = hand
  const x = mix(p, 0, 1, start[0], BOX_X - 1)
  const y = mix(p, 0, 1, start[1], SLOT_Y - 1) - Math.sin(p * Math.PI) * 18
  // 口に はいる さいご だけ ちいさく なる(格子の すきまへ おちる)
  const sink = span(p, 0.92, 1)
  return (
    <g opacity={1 - sink} transform={`translate(0 ${sink * 2})`}>
      <Coin x={x} y={y} spin={p * 22} shine={0.7} />
    </g>
  )
}

/** 「ちゃりん」の ひびき: 箱の 口から ひろがる 線と きらめき(文字は 使わない) */
function Chime({ t }: SceneProps) {
  const p = span(t, LAND, LAND + 0.9)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} stroke="#f2c230" strokeWidth="1.1" strokeLinecap="round" fill="none">
      {[-60, -30, 0, 30, 60].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180
        const r0 = 4 + p * 4
        const r1 = 7 + p * 9
        return <path key={deg} d={`M${BOX_X + Math.cos(a) * r0} ${SLOT_Y - 2 + Math.sin(a) * r0} L${BOX_X + Math.cos(a) * r1} ${SLOT_Y - 2 + Math.sin(a) * r1}`} />
      })}
    </g>
  )
}

/** 赤い 鳥居。子が とおりすぎる うしろに ある */
function Torii() {
  return (
    <g>
      <rect x="4" y="52" width="3.4" height={GROUND - 52} fill="#d9483b" />
      <rect x="22.6" y="52" width="3.4" height={GROUND - 52} fill="#d9483b" />
      <rect x="9" y="62" width="14" height="2.2" fill="#d9483b" />
      <path d="M0 52.5 Q15 55 30 52.5 L31.5 49 Q15 51.5 -1.5 49 Z" fill="#3a3a44" />
      <rect x="1.5" y="52" width="27" height="2.4" fill="#d9483b" />
    </g>
  )
}

/** うしろの 神社: 石の だい・はしら・かわら の やね・まっ白な 紙垂 の ついた なわ */
function Shrine({ x }: { readonly x: number }) {
  return (
    <g>
      <rect x={x - 19} y="84" width="38" height="8" rx="1" fill="#c9c4b8" />
      <rect x={x - 16} y="56" width="32" height="28" fill="#e9d6b0" />
      <rect x={x - 16} y="56" width="3" height="28" fill="#b9513f" />
      <rect x={x + 13} y="56" width="3" height="28" fill="#b9513f" />
      <rect x={x - 4.5} y="63" width="9" height="21" fill="#7b4a33" />
      <path d={`M${x - 24} 58 Q${x} 54 ${x + 24} 58 L${x + 14} 41 Q${x} 38 ${x - 14} 41 Z`} fill="#4b4f61" />
      <path d={`M${x - 24} 58 Q${x} 54 ${x + 24} 58 L${x + 22} 60 Q${x} 56.5 ${x - 22} 60 Z`} fill="#34374a" />
      {/* なわ と 紙垂 */}
      <path d={`M${x - 10} 62 Q${x} 65 ${x + 10} 62`} fill="none" stroke="#e8c36a" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${x - 6} 63.6 l-1.4 3.4 l2.4 0.4 l-1.2 3 M${x + 5} 63.6 l1.4 3.4 l-2.4 0.4 l1.2 3`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinejoin="round" />
    </g>
  )
}

/** いしだたみ の 小道 */
function StonePath() {
  return (
    <g>
      <rect x="0" y="92" width="109" height="8" fill="#d6d2c6" />
      {[8, 28, 49, 68, 90, 106].map((x) => (
        <rect key={x} x={x} y="93.4" width="9" height="2.6" rx="1" fill="#c3beb0" />
      ))}
    </g>
  )
}

/** 神社の やね に とまる 小鳥(やわらかい にぎやかし) */
function RoofBird({ t }: SceneProps) {
  const arrive = span(t, 1.2, 2.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 22} y={14 + arrive * 18 - Math.sin(arrive * Math.PI) * 6} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const girl = girlAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const shrinePop = span(t, 0, 0.7, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={shrinePop} origin={[88, 92]}>
          <Shrine x={88} />
        </Layer>
        <Layer opacity={span(t, 0.1, 0.6)}>
          <Torii />
        </Layer>
        <StonePath />
        <RoofBird t={t} />
        <Layer opacity={span(t, 0.3, 0.8)}>
          <OfferingBox t={t} />
        </Layer>
        <Person {...girl} look={LOOKS.girl} />
        <FlyingCoin t={t} />
        <Chime t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '神社の 鳥居と 社', sound: 'pop' },
    { at: WALK, label: '子が おまいりに くる' },
    { at: TAKE, label: '小さな お金を とりだす' },
    { at: TOSS, label: 'お金を ぽん と なげる', sound: 'pop' },
    { at: LAND, label: 'ちゃりん と はいる', sound: 'pop' },
    { at: CLAP, label: '手を うって おじぎ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '銭 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
