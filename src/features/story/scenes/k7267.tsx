/*
 * 牧(ぼく・まき): うしかいさんが むちを ならして、うしを まきばへ つれて いく。
 *
 * ほね(画と絵の対応)  牛(うし)=1〜4画目 + 攵(むち)=5〜8画目
 *   1〜4画目 … まきばの 大きな 木(2・4=えだ、3=みき、1=左へ のびた えだ)。うしは その 木の したへ あるいていく
 *   5画目(ノ) … うしかいさんが ふりあげた むち(うでから ななめに 下へ のびる)
 *   6画目(一) … むちが「ぴしっ」と のびた しゅんかん
 *   7・8画目  … うしかいさんの 体と あし(うしろ から うしを おっていく ようす)
 *   (字の 画は ぴったり 重ならなくて よい。さいごの 絵は だいたい 同じ 場所・向き)
 *
 * ながれ
 *   木が そだつ → 草を たべている うしの うしろへ うしかいさんが やって来る
 *   → うしは うごかない。うしかいさんは こまる → むちを ふりあげ「ぴしっ」と ならす(うしろへ とぶ小鳥)
 *   → うしは はっと 顔を あげて あるきだし、うしかいさんも おって あるく
 *   → 木の したに ついて、うしは また もぐもぐ。うしかいさんは むちを かかげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「牧」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Dust, Flower, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, walk, type Expression, type LimbAngles, type Point } from '../sceneFigures'

const CHAR = '牧'

/** くぎり の時間(秒) */
const COME = 1.0
const ARRIVED = 2.6
/** むちを ふりあげはじめる */
const WIND = 3.2
/** 「ぴしっ」 */
const CRACK = 3.95
/** うしが あるきだす・つく */
const GO = 4.3
const REACH = 6.4
const INK = 7.7
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
const HERDER_HEIGHT = 58
/** うしかいさん が たつ 場所(来たとき・おわり) */
const HERDER_IN = 92
const HERDER_END = 72
/** うしの こし(まんなか)の x。はじめ と 木の したに ついた とき */
const OX_START = 62
const OX_END = 35
/** うしの 大きさ(ぜんぶ この 倍率で 小さく する。ほね の 長さ は 約53) */
const OX_SCALE = 0.88
/** うしの あしの 1歩の 周期(秒)。ゆかを すべらない ように 速さに 合わせた */
const OX_STEP_PERIOD = 0.95

const OX = { body: '#b5764a', shade: '#97603b', light: '#f1d5b8', horn: '#f6ecd2', hoof: '#4a3a30' } as const
const WHIP = '#8a5a34'

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="35.4" cy="97.6" rx={16 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[35.4, 96]}>
        <path d="M27 97 Q33 91 32 83 L39 83 Q38.6 91 44 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={8} />
        <path d="M33.6 60 q1.4 5 0 11 M37 76 q-1.2 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[35, 40]}>
        {[1, 2, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 4.6 : 5} />
        ))}
      </Layer>
      <Canopy x={35} y={20} r={31} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** うしの 1本の あし。つけねから ひづめ まで、足あと の とおりに ふる */
function OxLeg({ hip, phase, stride, color }: { readonly hip: number; readonly phase: number; readonly stride: number; readonly color: string }) {
  const swing = -stride * Math.sin(phase)
  const lift = stride > 0 ? 2.6 * Math.max(0, Math.cos(phase)) : 0
  return (
    <>
      <path d={`M${hip} -17 L${hip + swing} ${-2.2 - lift}`} stroke={color} strokeWidth="4.2" strokeLinecap="round" fill="none" />
      <ellipse cx={hip + swing} cy={-1.3 - lift} rx="2.5" ry="1.4" fill={OX.hoof} />
    </>
  )
}

/**
 * うし(よこむき・ひだりむき)。x = からだの まんなか、y = 地面。
 * head = 0 で 顔を あげる、1 で 草を たべる。stride は あるく ときの あしの ふり。
 */
function Ox({ t, x, y, head, stride, phase, happy }: { readonly t: number; readonly x: number; readonly y: number; readonly head: number; readonly stride: number; readonly phase: number; readonly happy: boolean }) {
  const neckEnd: Point = [mix(head, 0, 1, -22, -22), mix(head, 0, 1, -32, -13)]
  const tilt = mix(head, 0, 1, 14, 80) + (head > 0.5 ? wave(t, 0.5) * 2 : 0)
  const chew = head > 0.5 ? wave(t, 0.42) * 0.9 : 0
  const bob = stride > 0 ? Math.abs(Math.sin(phase)) * 0.7 : 0
  const swish = wave(t, 1.3) * 14
  return (
    <g transform={`translate(${x} ${y}) scale(${OX_SCALE})`}>
      <ellipse cx="0" cy="0.4" rx="24" ry="3" fill="#000000" opacity="0.1" />
      {/* むこうがわの あし → こちらがわの あし(ななめの 2本 が いっしょに うごく) */}
      <OxLeg hip={-8} phase={phase + Math.PI} stride={stride} color={OX.shade} />
      <OxLeg hip={10} phase={phase} stride={stride} color={OX.shade} />
      <g transform={`translate(0 ${-bob})`}>
        <OxLeg hip={-8} phase={phase} stride={stride} color={OX.body} />
        <OxLeg hip={10} phase={phase + Math.PI} stride={stride} color={OX.body} />
        {/* しっぽ */}
        <g transform={`translate(18 -30) rotate(${swish})`}>
          <path d="M0 0 q4 3 3 12" stroke={OX.shade} strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <ellipse cx="3" cy="13.4" rx="1.7" ry="2.8" fill={OX.hoof} />
        </g>
        <ellipse cx="2" cy="-25" rx="17" ry="9.5" fill={OX.body} />
        <ellipse cx="-8" cy="-28" rx="9" ry="9" fill={OX.body} />
        <ellipse cx="3" cy="-18.6" rx="14" ry="2.6" fill={OX.shade} opacity="0.45" />
        {/* くび */}
        <path d={`M-10 -28 L${neckEnd[0]} ${neckEnd[1]}`} stroke={OX.body} strokeWidth="11" strokeLinecap="round" fill="none" />
        <g transform={`translate(${neckEnd[0]} ${neckEnd[1]}) rotate(${-tilt})`}>
          <path d="M-1 -4.5 Q-2 -9 -7 -9.6" stroke={OX.horn} strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <ellipse cx="2" cy="-3.6" rx="3.6" ry="1.7" transform="rotate(-20 2 -3.6)" fill={OX.shade} />
          <ellipse cx="-5" cy="0" rx="8" ry="5.2" fill={OX.body} />
          <ellipse cx="-11" cy={1.5 + chew} rx="4.2" ry="3.6" fill={OX.light} />
          <circle cx="-13" cy={0.8 + chew} r="0.65" fill={OX.hoof} />
          {happy ? <path d="M-6.4 -1.4 q1.4 -1.4 2.8 0" stroke={OX.hoof} strokeWidth="0.8" strokeLinecap="round" fill="none" /> : <circle cx="-5" cy="-1.5" r="0.95" fill={OX.hoof} />}
        </g>
      </g>
    </g>
  )
}

/** むちの ひも の かたち(にぎり の てっぺん から の ずれ) */
type Lash = { readonly tip: Point; readonly ctl: Point }
const LASH_HANG: Lash = { tip: [-2, 16], ctl: [1, 8] }
const LASH_BACK: Lash = { tip: [14, -10], ctl: [8, -10] }
const LASH_FLY: Lash = { tip: [-32, 3], ctl: [-16, -9] }

function mixLash(a: Lash, b: Lash, k: number): Lash {
  return {
    tip: [a.tip[0] + (b.tip[0] - a.tip[0]) * k, a.tip[1] + (b.tip[1] - a.tip[1]) * k],
    ctl: [a.ctl[0] + (b.ctl[0] - a.ctl[0]) * k, a.ctl[1] + (b.ctl[1] - a.ctl[1]) * k],
  }
}

/** むちの ひもは ふりあげる とき うしろへ、ならす しゅんかん まっすぐ のびて、そのあと たれる */
function lashAt(t: number): Lash {
  const back = mixLash(LASH_HANG, LASH_BACK, span(t, WIND, CRACK - 0.1, easeInOut))
  const fly = mixLash(back, LASH_FLY, span(t, CRACK - 0.1, CRACK + 0.05, easeOut))
  return mixLash(fly, { ...LASH_HANG, ctl: [LASH_HANG.ctl[0] + wave(t, 0.9) * 1.2, LASH_HANG.ctl[1]] }, span(t, CRACK + 0.2, CRACK + 0.8, easeInOut))
}

/** むち(えと ひも)。hand = にぎった てのひら の 場所 */
function Whip({ t, hand }: { readonly t: number; readonly hand: Point }) {
  const top: Point = [hand[0], hand[1] - 6]
  const lash = lashAt(t)
  const ctl: Point = [top[0] + lash.ctl[0], top[1] + lash.ctl[1]]
  const tip: Point = [top[0] + lash.tip[0], top[1] + lash.tip[1]]
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${hand[0]} ${hand[1] + 2} L${top[0]} ${top[1]}`} stroke={WHIP} strokeWidth="1.9" />
      <path d={`M${top[0]} ${top[1]} Q${ctl[0]} ${ctl[1]} ${tip[0]} ${tip[1]}`} stroke="#6c4526" strokeWidth="0.9" />
    </g>
  )
}

/** 「ぴしっ」。むちの 先から ひろがる 小さな すじ */
function CrackBurst({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const r = 2.4 + (1 - show) * 3.4
  return (
    <g opacity={show} stroke="#f0a43c" strokeWidth="1" strokeLinecap="round">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3
        return <line key={i} x1={x + Math.cos(a) * r} y1={y + Math.sin(a) * r} x2={x + Math.cos(a) * (r + 3)} y2={y + Math.sin(a) * (r + 3)} />
      })}
    </g>
  )
}

/** うしかいさん(おとな・ひだりむき)。うしの うしろから ついて いく。右手に むち */
function Herder({ t }: SceneProps) {
  const come = walk(t, { from: 128, to: HERDER_IN, start: COME, end: ARRIVED, build: 'adult', height: HERDER_HEIGHT, armSwing: 14 })
  const follow = walk(t, { from: HERDER_IN, to: HERDER_END, start: GO + 0.2, end: REACH, build: 'adult', height: HERDER_HEIGHT, armSwing: 12 })
  const w = t < GO ? come : follow
  const hx = w.x
  const base: LimbAngles = w.pose.rightArm && 'swing' in w.pose.rightArm ? (w.pose.rightArm as LimbAngles) : { swing: 4, bend: 8 }
  // うで(右手 が こちらがわ): ふりあげ → ぴしっ → むちを たかく かかげたまま あるく
  const windTarget: LimbAngles = { to: [hx + 7, 31] } as unknown as LimbAngles
  const crackTarget: LimbAngles = { to: [hx - 8, 37] } as unknown as LimbAngles
  const holdTarget: LimbAngles = { to: [hx - 4, 37] } as unknown as LimbAngles
  const up = span(t, WIND, CRACK - 0.1, easeInOut)
  const hit = span(t, CRACK - 0.1, CRACK + 0.05, easeOut)
  const hold = span(t, CRACK + 0.2, CRACK + 0.8, easeInOut)
  const arm = mixLimb(mixLimb(mixLimb(base, windTarget, up), crackTarget, hit), holdTarget, hold)
  const torso = -8 * up * (1 - hit) + 5 * hit * (1 - hold)
  const face: Expression = t < ARRIVED ? 'normal' : t < WIND ? 'worried' : t < CRACK + 0.4 ? 'strain' : t < REACH ? 'smile' : 'joy'
  const props = { ...w, y: GROUND, look: { ...LOOKS.man, hat: 'straw' as const }, face, pose: { ...w.pose, rightArm: arm, torso: (w.pose.torso ?? 0) + torso } }
  const rig = personRig(props)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  return (
    <>
      <Person {...props} />
      <Whip t={t} hand={hand} />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, ARRIVED + 0.1, WIND + 0.2, 0.2)} />
      <CrackBurst x={hand[0] - 8 + lashAt(t).tip[0] + 0} y={hand[1] - 6 + lashAt(t).tip[1]} show={during(t, CRACK + 0.02, CRACK + 0.4, 0.15)} />
    </>
  )
}

/** 小鳥: 木の 上で とまって いて、「ぴしっ」の おとに おどろいて とんでいく */
function Songbird({ t }: SceneProps) {
  const fly = span(t, CRACK + 0.05, CRACK + 1.4, easeIn)
  const show = span(t, 1.0, 1.3)
  if (show <= 0) return null
  if (fly <= 0) {
    return (
      <Layer opacity={show}>
        <Bird x={60} y={24} t={t} facing="left" size={0.9} />
      </Layer>
    )
  }
  return <Bird x={60 + fly * 62} y={24 - fly * 20 - Math.sin(fly * Math.PI) * 4} t={t} flying facing="right" size={0.9} />
}

function easeIn(p: number): number {
  return p * p
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // うし: 草を たべる(はじめ)→ はっと 顔を あげる → あるく → 木の したで また たべる
  const walkP = span(t, GO, REACH, easeInOut)
  const oxX = mix(walkP, 0, 1, OX_START, OX_END)
  const moving = walkP > 0 && walkP < 1
  const head = Math.min(1, 1 - span(t, CRACK + 0.1, CRACK + 0.5, easeOut) + span(t, REACH - 0.3, REACH + 0.4, easeInOut))
  const stride = moving ? 3.6 : 0
  const phase = ((t - GO) / OX_STEP_PERIOD) * Math.PI * 2
  const oxPop = span(t, 0.5, 1.0, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={52} y={97} grow={span(t, 0.4, 0.9)} sway={wave(t, 2.6)} size={0.8} />
        <Flower x={100} y={98} color="#f4d35e" grow={span(t, 0.5, 1)} sway={wave(t, 2.9)} size={0.8} />
        <Tree t={t} />
        <Songbird t={t} />
        <Layer scale={Math.max(0, oxPop)} origin={[OX_START, GROUND]}>
          <Ox t={t} x={oxX} y={GROUND} head={head} stride={stride} phase={phase} happy={t > REACH + 0.5} />
        </Layer>
        <Notice x={oxX - 19} y={50} r={4.5} show={during(t, CRACK + 0.1, CRACK + 0.8, 0.15)} />
        <Dust x={oxX + 18} y={GROUND - 0.5} p={span(t, GO, GO + 0.7)} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.2)}>
          <Herder t={t} />
        </Layer>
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
    { at: 0, label: '木が そだつ。うしは 草を もぐもぐ', sound: 'pop' },
    { at: COME, label: 'うしかいさんが やって来る' },
    { at: WIND, label: 'うしが うごかない。むちを ふりあげる' },
    { at: CRACK, label: 'ぴしっ と むちを ならす', sound: 'pop' },
    { at: GO, label: 'うしが あるきだす' },
    { at: REACH, label: 'まきばの 木の したに ついた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '牧 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
