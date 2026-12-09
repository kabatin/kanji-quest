/*
 * 至(いたる): こどもが やを えいっと はなつ。ひゅうっと とんで、めあての ばしょ(まと)に とどく。
 *
 * ほね(画と絵の対応)  ※ 分けない字。人の 絵は 実物の 形を まもり、だいたい の 場所に のせる
 *   1画目(一)  … 空に ながれる 長い くも
 *   2・3画目   … 空の 小鳥(とんで にげる)
 *   4画目(一)  … とんでいく や(よこに まっすぐ)
 *   5画目(丨)  … まとを のせた たて(はしら)
 *   6画目(一)  … 地面
 *
 * ながれ
 *   まとが たつ → こどもが あるいてきて、遠い まとを 見て ちょっと こまる
 *   → 弓を かまえ、ぐーっと ひく(ぐっと 力を 入れる) → えいっと はなつ
 *   → や が ひゅうっと とんで、まとの まん中に ぱしっと とどく → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「至」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '至'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 1.6
const RAISE = 2.0 // 弓を かまえる
const DRAW = 2.5 // ひきはじめ
const FULL = 3.8 // ぐーっと ひききった
const RELEASE = 4.4 // はなつ
const HIT = 4.85 // まとに とどく
const CHEER = 5.1 // よろこぶ
const INK = 6.7
const DONE = 9.3
const DURATION = 10

const GROUND = 90
const CHILD_X = 10
const CHILD_HEIGHT = 44
/** 弓を もつ 手(左手)の 場所 と、や の たかさ */
const GRIP_X = 22
const ARROW_Y = 64
const ARROW_LEN = 16
/** まと(5画目の たて)の x と、まとの 手前がわ の めん */
const POST_X = 54.4
const BOARD_RX = 5
const FACE_X = POST_X - BOARD_RX
const BOARD_Y = 61
/** ひききった とき の 右手(や の おしり) の x */
const NOCK_REST = GRIP_X - 3
const NOCK_FULL = GRIP_X - 10
/** や の おしり が、まとに とどいた ときの x */
const TAIL_HIT = FACE_X + 3 - ARROW_LEN

const BOW_TIP = 14
const HANG = { swing: 3, bend: 8 } as const

/** ひく 深さ(0 = かまえ、1 = ひききった) */
const pullAt = (t: number) => span(t, DRAW, FULL, easeInOut)
/** はなった あとの や の おしり の x(ひゅうっと はやく) */
const flightTail = (t: number) => mix(t, RELEASE, HIT, NOCK_FULL, TAIL_HIT, easeIn)

/** 右手(や の おしり)の x。はなつと ぱっと もどる */
function nockX(t: number): number {
  const drawn = mix(t, DRAW, FULL, NOCK_REST, NOCK_FULL, easeInOut)
  return t < RELEASE ? drawn : mix(t, RELEASE, RELEASE + 0.12, NOCK_FULL, NOCK_REST - 1, easeOut)
}

function childAt(t: number): Placement & { readonly face: 'worried' | 'strain' | 'normal' | 'joy' | 'smile' } {
  const walking = walk(t, { from: -12, to: CHILD_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT })
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const raise = span(t, RAISE - 0.4, RAISE, easeOut)
  // 弓の うで は しっかり まえへ。ひく うで は ひじ を うしろへ
  const bowArm = mixLimb(HANG, { to: [GRIP_X, ARROW_Y] }, raise)
  const pullArm = mixLimb(
    mixLimb(HANG, { to: [NOCK_REST, ARROW_Y] }, raise),
    t < RELEASE + 0.2 ? { to: [nockX(t), ARROW_Y] } : { swing: 150, bend: 12 },
    t < RELEASE + 0.2 ? 1 : cheer,
  )
  const aiming = t >= RAISE && t < RELEASE + 0.3
  const pose: PersonPose = t < WALK_TO ? { ...walking.pose } : { leftArm: bowArm, rightArm: pullArm, torso: aiming ? -3 * pullAt(t) : 0, head: aiming ? 0 : -4 }
  const face = t < RAISE ? 'worried' : t < RELEASE ? 'strain' : t < HIT ? 'normal' : t < CHEER + 1.6 ? 'joy' : 'smile'
  // 大よろこびの ぴょん
  const lift = Math.abs(Math.sin(span(t, CHEER, CHEER + 1.5) * Math.PI * 2)) * 4 * (1 - span(t, CHEER + 1.0, CHEER + 1.5))
  return { ...walking, y: GROUND, pose, lift: t >= CHEER ? lift : 0, face }
}

/** 弓。ふくらみ は まと の ほう、ひもは ひく 手 へ */
function Bow({ t, gx, gy }: { readonly t: number; readonly gx: number; readonly gy: number }) {
  const show = span(t, RAISE - 0.35, RAISE - 0.05)
  if (show <= 0) return null
  const topY = gy - BOW_TIP
  const botY = gy + BOW_TIP
  const tipX = gx - 4
  const nock = nockX(t)
  const pulled = t < RELEASE + 0.2
  // はなった あと、ひもが ぷるぷる ふるえる
  const shake = t >= RELEASE ? Math.sin((t - RELEASE) * 60) * 2.4 * Math.max(0, 1 - (t - RELEASE) * 4) : 0
  const sx = pulled ? nock : tipX + shake
  const stringX = pulled && t >= RELEASE ? tipX : sx
  return (
    <g opacity={show}>
      <path d={`M${tipX} ${topY} Q${gx + 6} ${gy} ${tipX} ${botY}`} fill="none" stroke="#9a6a3c" strokeWidth="1.7" strokeLinecap="round" />
      <path d={`M${tipX} ${topY} L${stringX} ${gy} L${tipX} ${botY}`} fill="none" stroke="#f4efe2" strokeWidth="0.55" strokeLinejoin="round" />
      <rect x={gx - 1.1} y={gy - 2.4} width="2.2" height="4.8" rx="1" fill="#6b4524" />
    </g>
  )
}

/** や。かまえた とき は 手の 中、はなつと とんで まとに ささる */
function Arrow({ t }: { readonly t: number }) {
  const show = span(t, RAISE + 0.1, RAISE + 0.3)
  if (show <= 0) return null
  const tail = t < RELEASE ? nockX(t) : flightTail(t)
  const hit = t >= HIT
  // さささった あと、おしり が ぶるぶる
  const shake = hit ? Math.sin((t - HIT) * 55) * 0.9 * Math.max(0, 1 - (t - HIT) * 2.2) : 0
  const headX = tail + ARROW_LEN
  const y = ARROW_Y
  return (
    <g opacity={show}>
      <g transform={`rotate(${shake * 2.4} ${headX} ${y})`}>
        <path d={`M${tail} ${y} L${headX - 3} ${y}`} stroke="#c9a06a" strokeWidth="1.1" strokeLinecap="round" />
        <path d={`M${headX - 3.4} ${y - 1.5} L${headX + 0.8} ${y} L${headX - 3.4} ${y + 1.5} Z`} fill="#8e99a6" />
        <path d={`M${tail} ${y} l-2 -2 M${tail + 1.6} ${y} l-2 -2 M${tail} ${y} l-2 2 M${tail + 1.6} ${y} l-2 2`} stroke="#e9605c" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** とんでいく や の うしろに ながれる 風の すじ */
function Whoosh({ t }: { readonly t: number }) {
  const fly = span(t, RELEASE, HIT)
  if (fly <= 0 || fly >= 1) return null
  const tail = flightTail(t)
  return (
    <g stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity={0.85 * (1 - fly * 0.4)}>
      <path d={`M${tail - 2} ${ARROW_Y - 3} h${-6 - fly * 4}`} />
      <path d={`M${tail - 3} ${ARROW_Y + 3} h${-5 - fly * 4}`} />
      <path d={`M${tail - 4} ${ARROW_Y} h${-8 - fly * 5}`} />
    </g>
  )
}

/** まと。5画目の たて(はしら)の 上に のる わっか。手前の めん を 少し ななめ から 見ている */
function Target({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const hitPulse = Math.sin(span(t, HIT, HIT + 0.35) * Math.PI)
  return (
    <>
      <ellipse cx={POST_X} cy="91" rx={9 * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[POST_X, GROUND]}>
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={3.2} />
        <Layer scaleX={1 + hitPulse * 0.06} origin={[POST_X, BOARD_Y]}>
          <ellipse cx={POST_X} cy={BOARD_Y} rx={BOARD_RX} ry="14" fill="#f2ead4" />
          <ellipse cx={POST_X} cy={BOARD_Y} rx={BOARD_RX * 0.78} ry="10.8" fill="#e9605c" />
          <ellipse cx={POST_X} cy={BOARD_Y} rx={BOARD_RX * 0.5} ry="7" fill="#f2ead4" />
          <ellipse cx={POST_X} cy={BOARD_Y} rx={BOARD_RX * 0.28} ry="3.6" fill="#e9605c" />
        </Layer>
      </Layer>
    </>
  )
}

/** 空に ながれる 長い くも(1画目) */
function LongCloud({ t }: SceneProps) {
  const drift = wave(t, 5) * 1.2
  return (
    <g fill="#ffffff" opacity="0.95" transform={`translate(${drift} 0)`}>
      <rect x="22" y="15.5" width="63" height="5.4" rx="2.7" />
      <circle cx="40" cy="15.6" r="3.8" />
      <circle cx="62" cy="14.8" r="4.6" />
    </g>
  )
}

/** まとに とどいた しゅんかん の ぱっ(まわりに 小さな すじ) */
function Impact({ t }: { readonly t: number }) {
  const p = span(t, HIT, HIT + 0.4, easeOut)
  if (p <= 0 || p >= 1) return null
  const spokes = [-60, -30, 0, 30, 60]
  return (
    <g stroke="#ffd24a" strokeWidth="1" strokeLinecap="round" opacity={1 - p}>
      {spokes.map((deg) => {
        const rad = (deg * Math.PI) / 180
        const r0 = 4 + p * 3
        const r1 = 7 + p * 6
        const cx = FACE_X - 1
        return <path key={deg} d={`M${cx - Math.cos(rad) * r0} ${ARROW_Y + Math.sin(rad) * r0} L${cx - Math.cos(rad) * r1} ${ARROW_Y + Math.sin(rad) * r1}`} />
      })}
    </g>
  )
}

/** 空の 小鳥。や の おとに びっくりして とんでいく(2・3画目 の あたり を とおる) */
function StartledBird({ t }: SceneProps) {
  const rest = span(t, 0.8, 1.2)
  const flee = span(t, HIT, HIT + 1.3, easeIn)
  if (rest <= 0) return null
  const x = 70 + flee * 40
  const y = 36 - flee * 26
  return (
    <g opacity={rest}>
      <Bird x={x} y={y} t={t} flying={t >= HIT || wave(t, 3) > 0.9} facing="right" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const child = childAt(t)
  const head = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <LongCloud t={t} />
        <StartledBird t={t} />
        <Target t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...child} look={LOOKS.boy} />
          <Bow t={t} gx={GRIP_X} gy={ARROW_Y} />
          <Arrow t={t} />
        </Layer>
        <Whoosh t={t} />
        <Impact t={t} />
        <g opacity={during(t, HIT, HIT + 1.3, 0.2)}>
          <path d={`M${head[0] + 5} ${head[1] - 7} l2 -3 M${head[0] + 8} ${head[1] - 4} l3.5 -1.4 M${head[0] + 2} ${head[1] - 9} l0 -3.6`} stroke="#ffd24a" strokeWidth="1" strokeLinecap="round" />
        </g>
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
    { at: 0, label: 'まとが たつ', sound: 'pop' },
    { at: WALK_FROM, label: 'こどもが あるいてきて、遠い まとを 見る' },
    { at: RAISE, label: '弓を かまえて、ぐーっと ひく' },
    { at: RELEASE, label: 'えいっ! や が ひゅうっと とぶ', sound: 'pop' },
    { at: HIT, label: 'まとに ぱしっと とどく', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '至 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
