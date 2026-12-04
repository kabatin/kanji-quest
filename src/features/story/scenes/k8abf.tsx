/*
 * 調(しらべる): まわりの みんなに ぐるりと 聞いて、ノートに かきとめる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(言)  … 左がわ。左の 友だち が ことばで こたえる。ことば の 音(ふきだし の 波)が 口から ひろがる
 *   8〜15画目(周) … 右がわ。まんなかの 子が ぐるりと むきを かえて、右の 友だち にも 聞いて まわる
 *   絵は だいたい の 場所 だけ そろえる(人や ノート の 形は ゆがめない)
 *
 * ながれ
 *   はれた ひろば。子が おくから あるいてきて、「どう なんだろう?」と こまった かお(?)
 *   → 左の 友だち の ほうを むいて 聞く。友だち が 話す。子は ノートに かく
 *   → くるっと 右を むいて、右の 友だち にも 聞く。友だち が 話す。子は また かく
 *   → まんなかを むいて、ノートを 見せて「わかった!」と にっこり(すみずみまで しらべた)
 *   → ほね が ひかって、絵が うすくなり、字「調」が のこる
 *
 * 人は Person。あるきは walkDepth、ふりむきは turnAround。ノートと ことばの 波 は ここで 描く。
 */
import { backOut, during, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, turnAround, walkDepth, type Facing, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '調'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.5
const ARRIVE_TO = 1.9
const TURN_LEFT = 2.8
const ASK_LEFT_FROM = 3.1
const ASK_LEFT_TO = 4.6
const TURN_RIGHT = 4.8
const ASK_RIGHT_FROM = 5.3
const ASK_RIGHT_TO = 6.8
const TURN_FRONT = 7.0
const INK = 8.0
const DONE = 10.8
const DURATION = 11.5

const GROUND = 96
const KID_X = 60
const KID_HEIGHT = 47
const LEFT_X = 22
const RIGHT_X = 93
const RIGHT_HEIGHT = 49
/** ノートを もつ 高さ */
const PAD_Y = 73

type Pt = readonly [number, number]
const HANG: Limb = { swing: 3, bend: 8 }

/** 子の むき。おくから 正面で きて、左 → 右 → 正面 と ぐるりと まわる */
function kidFacing(t: number): { readonly facing: Facing; readonly squash: number } {
  if (t < TURN_LEFT) return { facing: 'front', squash: 1 }
  if (t < TURN_RIGHT) return turnAround(t, TURN_LEFT, 'front', 'left')
  if (t < TURN_FRONT) return turnAround(t, TURN_RIGHT, 'left', 'right', 0.25, 'front')
  return turnAround(t, TURN_FRONT, 'right', 'front')
}

/** 子が ノートを もって 書く(むき ごとの 手の 場所)。pencil は どちらの 手か */
function kidPose(facing: Facing, hold: number, writing: number, t: number) {
  const scribble = writing * (wave(t, 0.18) * 1.1)
  if (facing === 'left' || facing === 'right') {
    const dir = facing === 'left' ? -1 : 1
    const pad: Pt = [KID_X + dir * 8, PAD_Y]
    const tip: Pt = [pad[0] + dir * 0.4 + scribble, pad[1] - 1.5 + Math.abs(scribble) * 0.3]
    const padArm: Limb = { to: [pad[0] - dir * 1.5, pad[1] + 2] }
    const penArm: Limb = { to: [tip[0] + dir * 0.6, tip[1] - 4.6] }
    const near = facing === 'left' ? 'rightArm' : 'leftArm'
    const far = facing === 'left' ? 'leftArm' : 'rightArm'
    return { pad, tip, pencil: facing === 'left' ? ('right' as const) : ('left' as const), pose: { [near]: mixLimb(HANG, penArm, hold), [far]: mixLimb(HANG, padArm, hold), head: 8 * hold, torso: 4 * hold } }
  }
  // 正面: ノートを りょう手で 見せる
  const pad: Pt = [KID_X, PAD_Y - 1]
  return {
    pad,
    tip: pad,
    pencil: null,
    pose: { rightArm: mixLimb(HANG, { to: [KID_X - 5, PAD_Y + 2], depth: 8 }, hold), leftArm: mixLimb(HANG, { to: [KID_X + 5, PAD_Y + 2], depth: 8 }, hold) },
  }
}

function kidAt(t: number) {
  const arrive = walkDepth(t, { from: [KID_X, 80], to: [KID_X, GROUND], start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: 32, toHeight: KID_HEIGHT })
  const turn = kidFacing(t)
  const landed = t >= ARRIVE_TO
  const hold = span(t, TURN_LEFT + 0.1, TURN_LEFT + 0.5) * (1 - span(t, TURN_FRONT + 1.0, TURN_FRONT + 1.2)) + span(t, TURN_FRONT + 0.1, TURN_FRONT + 0.4) * span(t, TURN_FRONT + 1.0, TURN_FRONT + 1.2)
  const writing = Math.max(during(t, ASK_LEFT_FROM + 0.3, ASK_LEFT_TO, 0.1), during(t, ASK_RIGHT_FROM + 0.3, ASK_RIGHT_TO, 0.1))
  const held = kidPose(landed ? turn.facing : 'front', hold, writing, t)
  const worried = t >= ARRIVE_TO && t < TURN_LEFT + 0.2
  const face = t >= TURN_FRONT + 0.2 ? 'joy' : worried ? 'worried' : t >= TURN_LEFT ? (writing > 0 ? 'normal' : 'smile') : 'normal'
  const props: PersonProps = {
    ...arrive,
    ...(landed ? turn : {}),
    y: arrive.y,
    look: LOOKS.girl,
    face,
    pose: landed ? { ...held.pose } : arrive.pose,
    tools: landed && held.pencil && t < TURN_FRONT ? { [held.pencil]: { kind: 'pencil', tip: held.tip } } : undefined,
    hairSway: wave(t, 0.4) * (arrive.moving ? 6 : 0),
    opacity: span(t, ARRIVE_FROM - 0.05, ARRIVE_FROM + 0.1),
  }
  return { props, pad: held.pad, show: span(t, TURN_LEFT + 0.1, TURN_LEFT + 0.35) }
}

/** 友だち。子が 聞く あいだ だけ 話す(口を ぱくぱく、うで を ふる) */
function friendAt(t: number, side: 'left' | 'right'): PersonProps & { readonly talking: number } {
  const isLeft = side === 'left'
  const from = isLeft ? ASK_LEFT_FROM : ASK_RIGHT_FROM
  const to = isLeft ? ASK_LEFT_TO : ASK_RIGHT_TO
  const talking = during(t, from, to, 0.15)
  const open = talking > 0.5 && wave(t, 0.5) > 0
  const gesture: Limb = { swing: 25 + wave(t, 0.7) * 18 * talking, bend: 45 * talking }
  const pop = span(t, 0.2, 0.7, backOut)
  return {
    x: isLeft ? LEFT_X : RIGHT_X,
    y: GROUND,
    build: isLeft ? 'child' : 'teen',
    height: (isLeft ? 42 : RIGHT_HEIGHT) * Math.max(0.01, pop),
    facing: isLeft ? 'right' : 'left',
    look: isLeft ? { ...LOOKS.boy, top: '#59b88a' } : LOOKS.studentGirl,
    face: open ? 'joy' : 'smile',
    pose: { [isLeft ? 'leftArm' : 'rightArm']: gesture },
    talking,
  }
}

/** ことばの 波。友だち の 口から 子の ほうへ ひろがる */
function Voice({ t, from, to, dir, mouth }: { readonly t: number; readonly from: number; readonly to: number; readonly dir: number; readonly mouth: Pt }) {
  const show = during(t, from, to, 0.15)
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#f2a93b" strokeWidth="1.1" strokeLinecap="round">
      {[0, 1, 2].map((k) => {
        const p = (((t - from) * 1.5 + k / 3) % 1 + 1) % 1
        const r = 3 + p * 10
        const a = 0.7
        const x0 = mouth[0] + dir * r * Math.cos(a)
        const y0 = mouth[1] - r * Math.sin(a)
        const y1 = mouth[1] + r * Math.sin(a)
        return <path key={k} d={`M${x0.toFixed(2)} ${y0.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${dir > 0 ? 1 : 0} ${x0.toFixed(2)} ${y1.toFixed(2)}`} opacity={Math.sin(p * Math.PI) * show} />
      })}
    </g>
  )
}

/** ノート。白い 紙に 線、青い とじめ。かいた ぶんだけ 線が ふえる */
function Pad({ at, show, lines }: { readonly at: Pt; readonly show: number; readonly lines: number }) {
  if (show <= 0) return null
  const [x, y] = at
  return (
    <Layer scale={show} origin={[x, y]}>
      <rect x={x - 4.2} y={y - 5.2} width="8.4" height="10.4" rx="0.9" fill="#fffdf5" stroke="#d7cdb8" strokeWidth="0.4" />
      <rect x={x - 4.2} y={y - 5.2} width="1.6" height="10.4" rx="0.8" fill="#4f9be0" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x - 1.4} ${y - 3 + i * 3} h${(4.6 * Math.min(1, Math.max(0, lines - i))).toFixed(2)}`} stroke="#6b5a4a" strokeWidth="0.55" strokeLinecap="round" />
      ))}
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const left = friendAt(t, 'left')
  const right = friendAt(t, 'right')
  const kidHead = personRig(kid.props).world.head
  const leftHead = personRig(left).world.head
  const rightHead = personRig(right).world.head
  const lines = span(t, ASK_LEFT_FROM + 0.3, ASK_LEFT_TO) + span(t, ASK_RIGHT_FROM + 0.3, ASK_RIGHT_TO) + 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdP = span(t, 1.2, 4.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {birdP > 0 && birdP < 1 && <Bird x={120 - birdP * 140} y={14 + Math.sin(birdP * 5) * 3} t={t} flying facing="left" />}
        <Person {...left} />
        <Person {...right} />
        <Voice t={t} from={ASK_LEFT_FROM} to={ASK_LEFT_TO} dir={1} mouth={[leftHead[0] + 5, leftHead[1] + 2]} />
        <Voice t={t} from={ASK_RIGHT_FROM} to={ASK_RIGHT_TO} dir={-1} mouth={[rightHead[0] - 5, rightHead[1] + 2]} />
        <Person {...kid.props} />
        <Pad at={kid.pad} show={kid.show} lines={Math.min(3, lines * 1.5)} />
        <Question x={kidHead[0] + 8} y={kidHead[1] - 10} show={during(t, ARRIVE_TO - 0.1, TURN_LEFT + 0.1, 0.2)} t={t} />
        <Notice x={kidHead[0] + 8} y={kidHead[1] - 7} r={5} show={during(t, TURN_FRONT + 0.3, TURN_FRONT + 1.2, 0.2)} />
        <Hearts t={t} x={kidHead[0] - 9} y={kidHead[1] - 8} show={during(t, TURN_FRONT + 0.5, INK - 0.1, 0.2)} />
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
    { at: 0, label: 'はれた ひろばに 友だちが いる', sound: 'pop' },
    { at: ARRIVE_FROM, label: '子が あるいてきて、どうしようかな?' },
    { at: ASK_LEFT_FROM, label: '左の 友だちに 聞いて、ノートに かく', sound: 'pop' },
    { at: ASK_RIGHT_FROM, label: 'ぐるりと 右の 友だちにも 聞く', sound: 'pop' },
    { at: TURN_FRONT + 0.3, label: 'わかった!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '調 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
