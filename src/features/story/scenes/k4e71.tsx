/*
 * 乱(みだれる): したを だした 子犬が かけこんで、まっすぐな れつが くねくね みだれる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(舌) … 子犬が「はっ はっ」と だす した と くち(字の 左がわ。子犬は さいごに ここへ もどる)
 *   7画目(乙)   … まっすぐ だった れつが、くねくね まがって みだれた ならび(字の 右がわ)
 *   (字の画は <Ink> が 書く。絵は だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   子どもが 3人、ならんで まっすぐ あるいてくる(れつ)
 *   → うしろから 子犬が したを ぺろっと だして かけこんでくる
 *   → 子犬が 通ると、子どもは びっくり。ぴょん と はねて、よこへ よれる
 *   → 子犬は ひきかえして もどり、子どもの れつは ばらばら(くねくね)
 *   → 子どもは わらう → ほね が ひかって、絵が うすくなり、字「乱」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, CLOTHES, LOOKS, mixLimb, Notice, Person, personRig, Question, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '乱'

/** くぎり の時間(秒) */
const MARCH_START = 0.2
const MARCH_END = 2.5
/** 子犬が かけこむ(左→右)・ふりむく・もどる */
const DASH_START = 1.4
const DASH_END = 4.0
const TURN_END = 4.25
const BACK_END = 5.6
const INK = 6.3
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
/** 子犬は 子どもの てまえ を 通る(まえ うしろ が 入れかわらない ように) */
const PUPPY_Y = 99
const DASH_FROM = -15
const DASH_TO = 90
/** 子犬が さいごに すわる(舌の くち の 近く) */
const REST_X = 36
const PUPPY_SCALE = 1.25

/** 子どもが 立ちどまる 場所。れつは 横いっちょくせん */
const KIDS = [
  { x: 78, from: -10, dx: 6, dy: -3, look: LOOKS.boy },
  { x: 64, from: -24, dx: -4, dy: 2, look: LOOKS.girl },
  { x: 50, from: -38, dx: -6, dy: -2, look: { ...LOOKS.boy, top: CLOTHES.purple.top } },
] as const

/** 子犬が x の ところを 通る 時刻 */
function passTime(x: number): number {
  return DASH_START + ((DASH_END - DASH_START) * (x - DASH_FROM)) / (DASH_TO - DASH_FROM)
}

/** 子犬の x と、あるいた きょり(足の ふり に使う) */
function puppyTrack(t: number) {
  const dash = span(t, DASH_START, DASH_END)
  const back = span(t, TURN_END, BACK_END, easeInOut)
  const x = t < TURN_END ? DASH_FROM + (DASH_TO - DASH_FROM) * dash : DASH_TO + (REST_X - DASH_TO) * back
  const dist = (DASH_TO - DASH_FROM) * dash + (DASH_TO - REST_X) * back
  const moving = (dash > 0 && dash < 1) || (back > 0 && back < 1)
  return { x, dist, moving, dash }
}

/** 子犬の 足 1本。つけね から ふって、うく ときは すこし 上げる */
function Leg({ hip, angle, lift, color }: { readonly hip: readonly [number, number]; readonly angle: number; readonly lift: number; readonly color: string }) {
  const a = (angle * Math.PI) / 180
  const len = 6.4
  const foot: [number, number] = [hip[0] + Math.sin(a) * len, hip[1] + Math.cos(a) * len - lift]
  return (
    <>
      <line x1={hip[0]} y1={hip[1]} x2={foot[0]} y2={foot[1]} stroke={color} strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx={foot[0] + 0.5} cy={foot[1] + 0.2} rx="1.9" ry="1.2" fill={color} />
    </>
  )
}

/** 子犬(横むき・まえが 右)。体の つくりは 本ものどおり: 4本足・たれ耳・しっぽ・口から でた した */
function Puppy({ t }: SceneProps) {
  const { x, dist, moving, dash } = puppyTrack(t)
  if (t < DASH_START - 0.05 && dash <= 0) return null
  // よこむき の むき(ふりむく とき は 細く なって 入れかわる)
  const flip = 1 - 2 * span(t, DASH_END, TURN_END, easeInOut)
  const cyc = (dist / 9) * Math.PI * 2
  const amp = t < TURN_END ? 40 : 30
  const swing = (phase: number) => (moving ? Math.sin(cyc + phase) * amp : 0)
  const liftOf = (phase: number) => (moving ? Math.max(0, Math.cos(cyc + phase)) * 1.6 : 0)
  const bob = moving ? -Math.abs(Math.sin(cyc)) * 1.6 : wave(t, 0.5) * 0.3
  const settled = t > BACK_END
  // した: はしる ときは うしろへ なびき、すわって「はっ はっ」の ときは 大きく ゆれる
  const tongueLen = 2.4 + (settled ? 0.6 + wave(t, 0.4) * 0.6 : wave(t, 0.2) * 0.3)
  const tongueEnd: [number, number] = moving ? [16.4 - 1.6, -9.3 + tongueLen * 0.7] : [16.8, -9.2 + tongueLen]
  const wag = wave(t, moving ? 0.2 : 0.3) * 26
  const skin = '#dba468'
  const dark = '#a8693c'
  const belly = '#f2d9ae'
  const sx = PUPPY_SCALE * flip
  return (
    <g transform={`translate(${x.toFixed(2)} ${PUPPY_Y}) scale(${sx.toFixed(3)} ${PUPPY_SCALE})`}>
      <ellipse cx="2" cy="0.2" rx="13" ry="1.8" fill="#000000" opacity="0.1" />
      <g transform={`translate(0 ${bob.toFixed(2)})`}>
        {/* むこうがわ の 足 */}
        <Leg hip={[-5, -6.5]} angle={swing(Math.PI)} lift={liftOf(Math.PI)} color={dark} />
        <Leg hip={[5.2, -6.5]} angle={swing(Math.PI + 0.6)} lift={liftOf(Math.PI + 0.6)} color={dark} />
        {/* しっぽ(おしり から うえへ) */}
        <g transform={`rotate(${(wag - 35).toFixed(1)} -8.6 -10.5)`}>
          <path d="M-8.4 -10 Q-13 -10.4 -14.6 -8.6 Q-13 -12.4 -8.6 -11.6 Z" fill={skin} stroke={skin} strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        {/* どう と おなか */}
        <ellipse cx="0" cy="-10" rx="9.4" ry="5.2" fill={skin} />
        <ellipse cx="0.6" cy="-7.6" rx="6.6" ry="2.4" fill={belly} />
        {/* てまえ の 足 */}
        <Leg hip={[-5.4, -6.5]} angle={swing(0)} lift={liftOf(0)} color={skin} />
        <Leg hip={[5.6, -6.5]} angle={swing(0.6)} lift={liftOf(0.6)} color={skin} />
        {/* あたま・はな づら */}
        <circle cx="9.6" cy="-14.4" r="5.2" fill={skin} />
        <ellipse cx="13.9" cy="-12.5" rx="3.7" ry="2.7" fill={belly} />
        {/* した(くち から でて、さがる) */}
        <path d={`M14.4 -11.2 L${tongueEnd[0].toFixed(2)} ${tongueEnd[1].toFixed(2)}`} stroke="#f0627d" strokeWidth="2" strokeLinecap="round" />
        <path d={`M14.9 -11 L${(tongueEnd[0] + 0.2).toFixed(2)} ${(tongueEnd[1] - 0.6).toFixed(2)}`} stroke="#d94a68" strokeWidth="0.5" strokeLinecap="round" />
        <circle cx="16.9" cy="-14" r="1.3" fill="#3a2b25" />
        {/* たれ耳 と め */}
        <path d="M6.8 -18 Q3.2 -17 4 -11.4 Q8 -11.6 9.2 -15.2 Z" fill={dark} />
        <circle cx="11.6" cy="-15.6" r="0.95" fill="#2b211c" />
      </g>
    </g>
  )
}

/** 子ども 1人。れつで あるき、子犬が 通ると びっくりして はねて、よこへ よれる */
function Kid({ t, index }: { readonly t: number; readonly index: number }) {
  const kid = KIDS[index]
  const pass = passTime(kid.x)
  const w = walk(t, { from: kid.from, to: kid.x, start: MARCH_START, end: MARCH_END, build: 'child', height: 44, step: 15 })
  const shift = span(t, pass - 0.1, pass + 0.55, easeOut)
  const startle = during(t, pass - 0.15, pass + 0.9, 0.2)
  const hop = Math.sin(span(t, pass - 0.15, pass + 0.4) * Math.PI) * 5
  // わらい: みんなが よれた あと、子犬が もどって ほっと する
  const laugh = span(t, BACK_END - 0.2, BACK_END + 0.2)
  // くねくね: よれた あと、ふらふら ゆれる(わらうと おさまる)
  const sway = span(t, pass + 0.5, pass + 0.9) * (1 - laugh) * wave(t + index * 0.3, 0.9) * 6
  const hang = { swing: 4, bend: 8 }
  const up = { swing: 125, bend: 14 }
  const face: Expression = t < pass - 0.3 ? 'normal' : t < pass + 0.9 ? 'surprised' : t < BACK_END - 0.2 ? 'worried' : 'joy'
  const left = mixLimb(w.pose.leftArm ?? hang, up, startle)
  const right = mixLimb(w.pose.rightArm ?? hang, up, startle)
  const props = {
    ...w,
    ...turnAround(t, pass + 0.3, 'right', 'left'),
    x: w.x + kid.dx * shift,
    y: GROUND + kid.dy * shift,
    lift: hop,
    lean: sway,
    look: kid.look,
    face,
    pose: { ...w.pose, leftArm: left, rightArm: right },
  } as const
  const head = personRig(props).world.head
  return (
    <>
      <Person {...props} />
      <Notice x={head[0]} y={head[1]} r={5} show={during(t, pass - 0.1, pass + 0.5, 0.1)} dir={-1} />
      {index === 1 && <Question x={head[0] + 7} y={head[1] - 9} show={during(t, pass + 0.9, BACK_END - 0.2, 0.2)} t={t} size={7} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const items = [
    ...KIDS.map((kid, index) => {
      const pass = passTime(kid.x)
      const shift = span(t, pass - 0.1, pass + 0.55, easeOut)
      return { key: `kid${index}`, z: GROUND + kid.dy * shift, node: <Kid t={t} index={index} /> }
    }),
    { key: 'puppy', z: PUPPY_Y + 0.5, node: <Puppy t={t} /> },
  ]
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ByDepth items={items} />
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
    { at: 0, label: '子どもが ならんで まっすぐ あるく', sound: 'pop' },
    { at: DASH_START, label: '子犬が したを だして かけこむ' },
    { at: passTime(KIDS[1].x), label: 'びっくり! れつが くねくね みだれる', sound: 'pop' },
    { at: BACK_END, label: '子犬が もどって、みんな わらう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '乱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
