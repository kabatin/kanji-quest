/*
 * 簡(かん): むかしは 紙が なかったので、細い 竹の 札(ふだ)に 短く 字を 書いた。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … 左の 竹の てっぺんに しげる 葉(竹の 字の 左がわ)
 *   4〜6画目   … 右の 竹の てっぺんに しげる 葉(竹の 字の 右がわ)
 *   7画目      … 左の 竹の みき
 *   8〜10画目  … 左の 竹に かけた、たば ねた 竹の 札(わく と ひも 2本)
 *   11〜14画目 … 右の 竹の みき(12画目 の たて)と、そこに ついた ふし
 *   15〜18画目 … 子どもが むねの まえで もつ 札(日)。どう の 前の 四角
 *
 * ながれ
 *   竹が のびて 葉が しげる → 子どもが 手ぶらで あるいてくる(紙が なくて こまる「?」)
 *   → 竹に かかった 札の たばに 気づく「はっ」 → 1まい ぬきとる
 *   → こちらを むいて、ふで で 札に 短く 字を 書く → できた! と にっこり
 *   → ほね が ひかって、絵が うすくなり、字「簡」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '簡'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
const NOTICE = 3.0
const REACH = 3.5
const PULL = 3.9
const PULL_END = 4.6
const TURN = 4.7
const SETTLE = 5.2
const WRITE = 5.4
const WRITE_END = 7.2
const INK = 7.8
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもが たちどまる ところ(はじめ は 左を むく。さいごは 正面) */
const KID_X = 54.5

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/* ───── 竹の 色 ───── */
const BAMBOO = '#7cc77a'
const BAMBOO_DARK = '#5aa863'
const BAMBOO_NODE = '#46904f'
const SLIP = '#ecd08a'
const SLIP_EDGE = '#c9a45a'
const SUMI = '#2b2b2b'

/* ───── 札の たば(左の 竹に かけて ある。8画目 の わく、9・10画目 の ひも) ───── */
const BUNDLE_LEFT = 24
const BUNDLE_TOP = 38
const BUNDLE_BOTTOM = 58
const SLIP_W = 4.2
const SLIP_LEN = 20
/** ぬき とる 1まい(たばの いちばん 右) */
const SLIP_HOME: Pt = [BUNDLE_LEFT + SLIP_W * 4.5, (BUNDLE_TOP + BUNDLE_BOTTOM) / 2]
/** 子どもが むねの まえで もつ ときの 札の まんなか(日 の 四角 の あたり) */
const SLIP_CHEST: Pt = [57, 80]

/** 札の まんなか の 位置。たば → ぬき とる → むねの まえ */
function slipCenter(t: number): Pt {
  const out: Pt = [SLIP_HOME[0] + 0.5, SLIP_HOME[1] + 21]
  if (t < PULL) return SLIP_HOME
  if (t < PULL_END) return lerpPt(SLIP_HOME, out, span(t, PULL, PULL_END, easeInOut))
  return lerpPt(out, SLIP_CHEST, span(t, PULL_END, SETTLE, easeInOut))
}

function Tall({ x, top }: { readonly x: number; readonly top: number }) {
  return (
    <g>
      <rect x={x - 2.2} y={top} width="4.4" height={GROUND + 3 - top} rx="1.6" fill={BAMBOO} />
      <rect x={x + 0.6} y={top} width="1.6" height={GROUND + 3 - top} rx="0.8" fill={BAMBOO_DARK} opacity="0.55" />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = top + 12 + i * 15
        return y < GROUND ? <rect key={i} x={x - 2.7} y={y} width="5.4" height="1.5" rx="0.7" fill={BAMBOO_NODE} /> : null
      })}
    </g>
  )
}

/** 竹: みき が のびて、てっぺんの 葉が しげる。風で ゆれる */
function Bamboo({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const leaves = span(t, 0.45, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.6
  return (
    <>
      <ellipse cx="22.3" cy="97.6" rx="8" ry="2.2" fill="#000000" opacity="0.1" />
      <ellipse cx="88" cy="97.6" rx="8" ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[22.3, GROUND]}>
        <Tall x={22.3} top={29} />
        <Bone char={CHAR} n={7} color={BAMBOO} width={4.4} />
      </Layer>
      <Layer scaleY={rise} origin={[88, GROUND]}>
        <Tall x={88} top={30} />
      </Layer>
      {/* えだ と 葉(竹の 字の 左右) */}
      <Layer scale={leaves} origin={[22.3, 29]} rotate={sway}>
        <path d="M22.3 29 Q24 25 28.5 22.8" fill="none" stroke={BAMBOO_DARK} strokeWidth="1.4" strokeLinecap="round" />
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n === 2 ? BAMBOO_DARK : PALETTE.leaf} width={n === 3 ? 2.6 : 3.4} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[88, 30]} rotate={-sway}>
        <path d="M88 30 Q82 24 66 20.4" fill="none" stroke={BAMBOO_DARK} strokeWidth="1.4" strokeLinecap="round" />
        {[4, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n === 5 ? BAMBOO_DARK : PALETTE.leaf} width={n === 6 ? 2.6 : 3.4} />
        ))}
      </Layer>
    </>
  )
}

/** 札 1まい(まんなか が cx, cy) */
function Slip({ cx, cy }: { readonly cx: number; readonly cy: number }) {
  return (
    <g>
      <rect x={cx - SLIP_W / 2} y={cy - SLIP_LEN / 2} width={SLIP_W} height={SLIP_LEN} rx="0.9" fill={SLIP} stroke={SLIP_EDGE} strokeWidth="0.4" />
      <rect x={cx - SLIP_W / 2 + 0.5} y={cy - SLIP_LEN / 2 + 1} width="0.7" height={SLIP_LEN - 2} rx="0.35" fill="#f6e2b0" />
    </g>
  )
}

/** 竹に かけた 札の たば。ひも が 2本(9・10画目)。1まい ぬくと すきま が あく */
function Bundle({ t }: SceneProps) {
  const show = span(t, 0.7, 1.2, backOut)
  const taken = t >= PULL
  return (
    <Layer scale={show} origin={[33, BUNDLE_TOP]}>
      {/* かける えだ */}
      <path d="M22.5 36.5 L45 36.5" stroke={BAMBOO_DARK} strokeWidth="1.6" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (i === 3 && taken ? null : <Slip key={i} cx={BUNDLE_LEFT + SLIP_W * (i + 0.5) + i * 0.4} cy={(BUNDLE_TOP + BUNDLE_BOTTOM) / 2} />))}
      <path d="M23.5 48.3 L44.5 46.8 M23.7 57 L43.4 55.6" stroke="#b5683c" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: 116, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const slip = slipCenter(t)
  const grab: Pt = [slip[0], slip[1] - 3]
  const hang: PersonPose['leftArm'] = { swing: 4, bend: 8 }
  const look = span(t, NOTICE - 0.1, NOTICE + 0.3)
  // 立ちどまって 手を のばす → ぬく (左むき の てまえ の うで は 右)
  const reach = span(t, ARRIVE + 0.4, REACH + 0.2, easeInOut)
  const followHand = mixLimb({ swing: 4, bend: 10 }, { to: grab }, reach)
  // 正面 に なって から: 右手 で 書く、左手 で 札を もつ
  const tip = penTip(t)
  const writeHand = { to: [tip[0] - 0.8, tip[1] - 4.8] as Pt, depth: 8 }
  const settle = span(t, TURN + 0.2, SETTLE, easeInOut)
  const rightArm = t < TURN + 0.3 ? followHand : mixLimb({ to: [slip[0] - 1, slip[1] - 3] as Pt, depth: 5 }, writeHand, settle)
  const leftArm = t < PULL_END ? hang : mixLimb(hang, { to: [slip[0] + 0.5, slip[1] + 7] as Pt, depth: 6 }, span(t, PULL_END, SETTLE, easeInOut))
  const happy = t > WRITE_END
  const face = t < NOTICE ? 'worried' : t < NOTICE + 0.7 ? 'surprised' : happy ? 'joy' : t < WRITE ? 'smile' : 'normal'
  const standing: PersonPose = t < ARRIVE ? { ...walking.pose, torso: 4, head: 6 } : { rightArm, leftArm, head: -10 * look * (1 - span(t, PULL, PULL_END)) - (happy ? 2 : 0) }
  const place = t < ARRIVE ? walking : { ...walking, ...(t < TURN ? {} : turn) }
  return { ...place, y: GROUND, pose: standing, face: face as 'worried', slip }
}

/** ふでの 先: 札の 上から 下へ すこしずつ 書きすすむ */
function penTip(t: number): Pt {
  const p = span(t, WRITE, WRITE_END)
  const step = Math.min(3, Math.floor(p * 3.999))
  return [SLIP_CHEST[0] + Math.sin(p * 40) * 0.5 - 0.3, 73 + (p * 3.999 - step) * 2 + step * 3.2]
}

/** 札に 書いた 短い 字(ぎょう ごとに あらわれる) */
function Writing({ t }: SceneProps) {
  const p = span(t, WRITE, WRITE_END) * 3.999
  const cx = SLIP_CHEST[0]
  return (
    <g stroke={SUMI} strokeWidth="0.7" strokeLinecap="round" fill="none">
      {[0, 1, 2, 3].map((i) => {
        const k = Math.max(0, Math.min(1, p - i))
        if (k <= 0) return null
        const y = 72.8 + i * 3.2
        const half = i === 1 ? 1.2 : 1.5
        return <path key={i} d={`M${cx - half} ${y} L${cx - half + 2 * half * k} ${y - 0.3 * k}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const kid = kidAt(t)
  const { slip, ...kidProps } = kid
  const rig = personRig(kidProps)
  const head = rig.world.head
  const holding = t >= PULL
  const sparkleBump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bamboo t={t} />
        <Bundle t={t} />
        <Bird x={72} y={19.6} t={t} facing="left" size={0.9} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...(kidProps as Placement)} face={kid.face} look={LOOKS.boy} held={holding ? <Slip cx={slip[0]} cy={slip[1]} /> : undefined} tools={t >= TURN + 0.3 && t < DONE ? { right: { kind: 'brush', tip: penTip(t) } } : undefined} />
          {t >= TURN + 0.3 ? <Writing t={t} /> : null}
          <Question x={head[0] + 8} y={head[1] - 11} show={during(t, ARRIVE - 0.4, NOTICE + 0.1, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1] - 3} r={4} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, WRITE_END + 0.1, INK, 0.2)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + sparkleBump} origin={[54.5, 54.5]}>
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
    { at: 0, label: '竹が のびて 葉が しげる', sound: 'pop' },
    { at: WALK, label: '子どもが 手ぶらで あるいてくる' },
    { at: NOTICE, label: '竹の 札の たばに 気づく', sound: 'pop' },
    { at: PULL, label: '札を 1まい ぬきとる' },
    { at: WRITE, label: '札に 短く 字を 書く' },
    { at: WRITE_END, label: 'できた!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '簡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
