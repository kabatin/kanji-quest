/*
 * 技(わざ): おじいさんが、てで えだを こつこつ けずって、ことりを つくる。みごとな わざ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌 = て) … おじいさんの 手と うで(まえへ のばして、えだを もつ・けずる)
 *   4・5画目(支 = えだ) … けずられる えだ と、その 小さな ふし
 *   6・7画目          … 足もとへ ちる けずりくず と、見ている 子の ほう へ さしだす ことり
 *   (絵は げんじつの 形を まもる。画は「だいたい 同じ 場所・同じ 向き」で 重なれば よい)
 *
 * ながれ
 *   おじいさんが こしかけて、えだを もつ → 子が あるいてきて、ふしぎそうに のぞく
 *   → ナイフで こつこつ けずる(けずりくずが ちる)。かしらが でき、おが でき、くちばしが でき…
 *   → ことりが できあがる。子は「わあっ」と びっくり、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「技」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Chair, CLOTHES, Hearts, LOOKS, mixColor, mixPose, Notice, PALETTE, Person, personRig, holdPose, posture, walk, type Expression, type Placement, type Point } from '../sceneFigures'

const CHAR = '技'

/** くぎり の時間(秒) */
const KID_COME = 0.9
const KID_STOP = 2.5
/** けずりはじめ と けずりおわり */
const CARVE_FROM = 2.6
const CARVE_TO = 6.0
/** ことりを 子に さしだす */
const OFFER = 6.3
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
const ELDER_X = 27
const KID_X = 74
/** ことりの おおきさ(はば) */
const WOOD_W = 13

const ELDER: Placement = { x: ELDER_X, y: GROUND, facing: 'right', build: 'elder', height: 54, pose: posture('sitChair', 'right') }
const KNIFE_BLADE = '#cfd6dd'
const WOOD_PALE = '#e9c48f'

/** おじいさんの うで: けずる あいだ は 手首で ナイフを こつこつ うごかす */
function elderPose(t: number) {
  const carve = span(t, CARVE_FROM, CARVE_TO)
  const hold = holdPose(ELDER, 'chest', WOOD_W)
  const offer = holdPose(ELDER, 'offer', WOOD_W)
  const give = span(t, OFFER, OFFER + 0.8, easeInOut)
  const knock = carve > 0 && carve < 1 ? Math.max(0, wave(t, 0.42)) : 0
  const pose = mixPose({ ...ELDER.pose, ...hold.pose, torso: 7 + knock * 2, head: 12 }, { ...ELDER.pose, ...offer.pose, torso: 2, head: 2 }, give)
  const at: Point = [mix(give, 0, 1, hold.at[0], offer.at[0]), mix(give, 0, 1, hold.at[1], offer.at[1])]
  return { pose, at, give, knock }
}

/** けずられる えだ → ことり。けずるほど(carve 0→1)かしら・おが ついて ことりに なる */
function Wood({ x, y, carve, t }: { readonly x: number; readonly y: number; readonly carve: number; readonly t: number }) {
  const body = mixColor(PALETTE.bark, WOOD_PALE, Math.min(1, carve * 2.2))
  const head = Math.max(0, backOut(span(carve, 0.25, 0.5)))
  const tail = Math.max(0, backOut(span(carve, 0.5, 0.75)))
  const beak = Math.max(0, backOut(span(carve, 0.75, 0.9)))
  const detail = span(carve, 0.88, 1)
  const hop = carve >= 1 ? Math.max(0, wave(t, 0.5)) * 0.5 : 0
  return (
    <g transform={`translate(${x} ${y - hop}) scale(1.35)`}>
      {/* えだの ふし(5画目 の あたり) */}
      <path d="M-0.8 -1.2 L-1 -3.4 L0.6 -3.4 L0.6 -1.2 Z" fill={PALETTE.bark} opacity={1 - carve} />
      {/* おが: うしろへ はね上がる */}
      <path d={`M${-4.4} ${0.6} L${-4.4 - 5 * tail} ${-1.2 * tail} L${-4.4 - 4.2 * tail} ${2 * tail} Z`} fill={mixColor(body, '#000000', 0.12)} opacity={tail} />
      {/* からだ(えだの まるい 形 から ことりの まるい おなかへ) */}
      <ellipse cx={0} cy={0.4} rx={5.8} ry={1.7 + carve * 2.3} fill={body} />
      <ellipse cx={0.4} cy={1.6 + carve * 0.6} rx={3.4} ry={1.4} fill="#ffffff" opacity={0.28 * carve} />
      {/* かしら */}
      <circle cx={4.2} cy={-2.2} r={2.6 * head} fill={body} />
      {/* くちばし */}
      <path d={`M${6.4} ${-2.6} L${6.4 + 3 * beak} ${-2} L${6.4} ${-1.2} Z`} fill="#f0a43c" opacity={beak} />
      <circle cx={4.9} cy={-2.8} r={0.45} fill="#3a2a22" opacity={detail} />
      <path d="M-1.6 0.2 Q1.4 -1.6 3.2 0.8" fill="none" stroke={mixColor(body, '#000000', 0.25)} strokeWidth="0.6" strokeLinecap="round" opacity={detail} />
    </g>
  )
}

/** てに にぎる ナイフ。ぼうの さきに みじかい は */
function Knife({ end, angle }: { readonly end: Point; readonly angle: number }) {
  return (
    <g transform={`translate(${end[0]} ${end[1]}) rotate(${angle})`}>
      <rect x={-1.5} y={-0.9} width={3.6} height={1.8} rx={0.8} fill={PALETTE.barkDark} />
      <path d="M2 -0.8 L7.4 0.1 L2 0.9 Z" fill={KNIFE_BLADE} />
    </g>
  )
}

/** けずりくず: ナイフの あたりから ぽろぽろ おちる。1こずつ おちる時間を ずらす */
const CHIPS = [0.0, 0.17, 0.33, 0.5, 0.64, 0.8, 0.92] as const

function Chips({ t, from }: { readonly t: number; readonly from: Point }) {
  return (
    <>
      {CHIPS.map((k, i) => {
        const born = CARVE_FROM + 0.3 + k * (CARVE_TO - CARVE_FROM - 0.8)
        const p = span(t, born, born + 0.8)
        if (p <= 0) return null
        const settle = p >= 1
        const fall = easeOut(Math.min(1, p))
        const side = i % 2 === 0 ? 1 : -1
        const landX = from[0] + 3 + (i % 4) * 2.4 + side * 1.2
        const x = settle ? landX : from[0] + (landX - from[0]) * fall
        const y = settle ? GROUND + 0.8 : from[1] + (GROUND + 0.8 - from[1]) * p * p
        return <path key={i} d="M-1.3 0 Q0 -0.9 1.3 0 Q0 0.9 -1.3 0 Z" fill={WOOD_PALE} stroke={PALETTE.barkDark} strokeWidth="0.25" transform={`translate(${x} ${y}) rotate(${settle ? side * 10 : p * 300})`} />
      })}
    </>
  )
}

function Elder({ t }: SceneProps) {
  const { pose, at, give, knock } = elderPose(t)
  const carve = span(t, CARVE_FROM, CARVE_TO)
  const proud = t >= CARVE_TO
  const face: Expression = proud ? 'joy' : t < CARVE_FROM ? 'smile' : 'normal'
  const props = { ...ELDER, pose, face, look: LOOKS.elder }
  const rig = personRig(props)
  const hand = rig.world.arms.left.end
  const knife = Knife({ end: [hand[0] - 0.4, hand[1] + 0.8 + knock * 1.2], angle: 18 - knock * 18 })
  return (
    <>
      <Chair {...props} />
      <Person {...props} held={<Wood x={at[0]} y={at[1]} carve={carve} t={t} />} />
      {/* ナイフ は てまえの 手から。わたす とき は しまう */}
      <g opacity={1 - span(t, CARVE_TO, CARVE_TO + 0.3)}>{knife}</g>
      <Chips t={t} from={[at[0] + 1, at[1] + 3]} />
      <Notice x={rig.world.head[0] + 6} y={rig.world.head[1] - 8} r={2} show={during(t, CARVE_TO + 0.1, CARVE_TO + 0.7, 0.15) * (give > 0 ? 1 : 0)} dir={1} />
    </>
  )
}

function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 126, to: KID_X, start: KID_COME, end: KID_STOP, build: 'child', height: 44 })
  const look = { ...LOOKS.boy, top: CLOTHES.red.top }
  const surprise = span(t, OFFER, OFFER + 0.3)
  const face: Expression = t < KID_STOP ? 'normal' : t < OFFER ? 'surprised' : t < OFFER + 1.2 ? 'surprised' : 'joy'
  const joy = span(t, OFFER + 1.2, OFFER + 1.6)
  // 見ている あいだは のぞきこむ。よろこぶと りょうてを あげて ぴょんぴょん
  const hop = Math.abs(wave(t - OFFER - 1.2, 0.55)) * 2.8 * during(t, OFFER + 1.2, INK + 0.4, 0.15)
  const lean = t >= KID_STOP ? 6 : 0
  const arms = joy > 0 ? { leftArm: { swing: 150 * joy, bend: 18 }, rightArm: { swing: 150 * joy, bend: 18 } } : {}
  const pose = t < KID_STOP ? { ...walking.pose } : { ...walking.pose, ...arms, torso: lean * (1 - joy), head: 6 * (1 - joy) }
  const props = { ...walking, y: GROUND, look, face, lift: hop, pose }
  const rig = personRig(props)
  return (
    <>
      <Person {...props} />
      <Notice x={rig.world.head[0] - 4} y={rig.world.head[1] - 9} r={2} show={during(t, OFFER + 0.1, OFFER + 0.7, 0.15) * surprise} dir={-1} />
      <Hearts t={t} x={rig.world.head[0]} y={rig.world.head[1] - 6} show={during(t, OFFER + 1.4, INK, 0.2)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0.1, 0.6)}>
          <Elder t={t} />
        </Layer>
        <Kid t={t} />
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
    { at: 0, label: 'おじいさんが えだを もって こしかける', sound: 'pop' },
    { at: KID_COME, label: '子が あるいてきて のぞく' },
    { at: CARVE_FROM, label: 'ナイフで こつこつ けずる', sound: 'pop' },
    { at: OFFER, label: 'ことりが できあがる。みごとな わざ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '技 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
