/*
 * 干(ほす): ぼうを たてて さおを わたし、せんたくものを ほす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ぼうの てっぺんに わたした 短い よこぼう(小鳥が とまる)
 *   2画目(一)  … せんたくものを かける 長い さお
 *   3画目(丨)  … 地面に たてた ぼう
 *
 * ながれ
 *   子どもが ぼうを「えいっ」と たてる → さおを わたす
 *   → くもりの日、ぬれた シャツを かごから とって さおに かける(ぽたぽた しずく)
 *   → くもが はれて お日さまが でる → シャツが かわいて、子どもは 大よろこび(小鳥も とまる)
 *   → ほね が ひかって、絵が うすくなり、字「干」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Dust, Hearts, LOOKS, PALETTE, Person, personRig, mixLimb, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '干'

/** くぎり の時間(秒) */
const PUSH = 0.2
const BARS = 1.3
const TO_BASKET = 2.3
const PICK = 3.2
const TO_POLE = 3.6
const HANG = 4.5
const SUNNY = 5.4
const CHEER = 6.1
const INK = 6.9
const DONE = 9.7
const DURATION = 10.5

const GROUND = 96
const HEIGHT = 44
const POLE_X = 54.5
/** 長い さお(2画目)の たかさ。短い よこぼう(1画目)は その上 */
const BAR_Y = 46
/** シャツを かける ばしょ(さお の 上) */
const HANG_X = 36
const BASKET_X = 11
const WORK_X = 41

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 子どもの 場所と かっこう(あるき・ふりむき・うで) */
function kidAt(t: number): PersonProps {
  const toBasket = walk(t, { from: WORK_X, to: BASKET_X + 9, start: BARS + 0.4, end: TO_BASKET + 0.5, build: 'child', height: HEIGHT })
  const toPole = walk(t, { from: BASKET_X + 9, to: HANG_X - 2, start: TO_POLE, end: HANG - 0.1, build: 'child', height: HEIGHT })
  const back = t >= PICK
  const walking = back ? toPole : toBasket
  const turn = t < PICK - 0.2 ? turnAround(t, BARS + 0.3, 'right', 'left') : turnAround(t, PICK + 0.1, 'left', 'right')
  const base: PersonProps = { ...walking, ...turn, y: GROUND, build: 'child', height: HEIGHT, look: LOOKS.girl }

  // 手の 目じるし: ぼうを おす → さおを おさえる → かごの シャツ → むねで かかえる → さおへ
  const push = span(t, PUSH, PUSH + 0.3) * (1 - span(t, BARS - 0.2, BARS))
  if (t < BARS + 0.3) {
    const hands = t < BARS - 0.2 ? { rightArm: { to: [POLE_X - 3, 72] as Pt }, leftArm: { to: [POLE_X - 4, 78] as Pt } } : { rightArm: { to: [WORK_X - 6, BAR_Y + 4] as Pt }, leftArm: { to: [WORK_X - 3, BAR_Y + 6] as Pt } }
    return { ...base, facing: 'right', squash: 1, lean: 4 * push, pose: { ...hands, torso: 6 * push }, face: t < BARS - 0.2 ? 'strain' : 'smile' }
  }
  if (t < PICK + 0.1) {
    const reach = span(t, TO_BASKET + 0.4, PICK, easeInOut)
    const down: Pt = [BASKET_X + 2, 86]
    return { ...base, pose: { ...walking.pose, torso: 8 * reach, leftArm: { to: lerpPt([WORK_X - 8, 70], down, reach) } }, face: 'worried' }
  }
  if (t < HANG) {
    const carry: Pt = [base.x + 7, 70]
    return { ...base, pose: { ...walking.pose, leftArm: { to: carry }, rightArm: { to: [base.x + 5, 72] } }, face: 'worried' }
  }
  // さおへ シャツを かける
  const up = span(t, HANG, HANG + 0.5, easeInOut)
  const down = span(t, SUNNY - 0.2, SUNNY + 0.3, easeInOut)
  // うでは まっすぐ 上へ のばす(顔の まえを よこぎらない)
  const raised = { swing: 125, bend: 8 }
  const hang = { swing: 4, bend: 10 }
  const arm = (carry: Pt): Limb => mixLimb(mixLimb({ to: carry }, raised, up), hang, down)
  if (t < CHEER) {
    return { ...base, pose: { leftArm: arm([base.x + 7, 70]), rightArm: arm([base.x + 5, 72]) }, face: t < SUNNY ? 'worried' : 'smile' }
  }
  const cheer = span(t, CHEER, CHEER + 0.45, easeOut)
  const arms = mixLimb(hang, { swing: 135, bend: 6 }, cheer)
  return { ...base, pose: { leftArm: arms, rightArm: arms }, lift: Math.abs(wave(t - CHEER, 0.5)) * 2.2 * cheer, face: 'joy' }
}

/** ぼうと さお。ぼうが たち、さおが よこから わたされる */
function Pole({ t }: SceneProps) {
  const rise = span(t, PUSH, BARS - 0.2, easeOut)
  const slide = 1 - span(t, BARS - 0.2, BARS + 0.7, easeOut)
  const sway = wave(t, 4) * 0.2
  return (
    <>
      <Layer scaleY={rise} origin={[POLE_X, GROUND]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.6} />
      </Layer>
      {/* ぼうの もとの つちもり */}
      <ellipse cx={POLE_X} cy="96.6" rx={7 * rise} ry="1.9" fill={PALETTE.barkDark} opacity="0.6" />
      <Layer x={-slide * 70 + sway} opacity={span(t, BARS - 0.2, BARS + 0.1)}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
      </Layer>
      <Layer x={slide * 60} opacity={span(t, BARS - 0.1, BARS + 0.2)}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3} />
      </Layer>
    </>
  )
}

/** シャツ(てっぺん が さおに かかる ところ が 0,0)。wet 1 = ぬれて こい色 */
function Shirt({ wet }: { readonly wet: number }) {
  const body = wet > 0.5 ? '#6f97c9' : '#8cc0ee'
  const dry = wet > 0.5 ? '#5b82b3' : '#6fa7dc'
  return (
    <>
      <path d="M-2.4 0 Q0 2 2.4 0 L6.4 1.4 L10 5 L8 8 L6.4 6.6 L6.4 17 L-6.4 17 L-6.4 6.6 L-8 8 L-10 5 L-6.4 1.4 Z" fill={body} />
      <path d="M-6.4 12 L6.4 12 L6.4 17 L-6.4 17 Z" fill={dry} opacity="0.55" />
      <path d="M-2.4 0 Q0 2 2.4 0" fill="none" stroke={dry} strokeWidth="0.8" />
    </>
  )
}

/** ぬれた シャツから おちる しずく */
function Drips({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.45, 0.9].map((offset, i) => {
        const p = ((t * 1.6 + offset) % 1.35) / 1.35
        return <ellipse key={offset} cx={x - 4 + i * 4} cy={y + 1 + p * (96 - y - 4)} rx="0.8" ry="1.2" opacity={1 - p * 0.5} />
      })}
    </g>
  )
}

/** さおの うえの シャツ。かごから 手に もたれ、さおに かかる */
function Laundry({ t, hand }: { readonly t: number; readonly hand: Pt }) {
  const inBasket = t < PICK
  const hung = t >= HANG + 0.5
  const k = span(t, HANG + 0.35, HANG + 0.6)
  const top: Pt = inBasket ? [BASKET_X, 88] : lerpPt(hand, [HANG_X, BAR_Y], k)
  const wet = 1 - span(t, SUNNY, SUNNY + 1.1)
  const swing = hung ? wave(t, 2.2) * 3 * (0.4 + 0.6 * span(t, SUNNY, SUNNY + 1)) : 0
  // かごの なかは かごの ふちに かくれて 見える だけ
  if (inBasket) return null
  return (
    <>
      <Layer x={top[0]} y={top[1]} rotate={swing + (hung ? 0 : -10 * (1 - k))} origin={[0, 0]}>
        <Shirt wet={wet} />
      </Layer>
      <Drips t={t} x={top[0]} y={top[1] + 17} show={hung ? wet * 0.9 : 0.8 * span(t, PICK + 0.2, PICK + 0.4)} />
    </>
  )
}

/** さおの 上の 小鳥。お日さまが でたころ に とんできて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, SUNNY + 0.2, SUNNY + 1.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={125 - arrive * 52} y={4 + arrive * 10.2 - Math.sin(arrive * Math.PI) * 7 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} />
}

/** ぬれた ものを ほす 湯気 */
function Steam({ t }: SceneProps) {
  const show = during(t, SUNNY + 0.2, SUNNY + 1.8, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = ((t - SUNNY + i * 0.35) % 1.1) / 1.1
        const x = HANG_X - 5 + i * 5
        return <path key={i} d={`M${x} ${BAR_Y + 14 - p * 9} q1.6 -2 0 -4 q-1.6 -2 0 -4`} opacity={Math.sin(Math.max(0, p) * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const sunny = span(t, SUNNY - 0.4, SUNNY + 0.4)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1 - sunny} />
        <Pole t={t} />
        <Dust x={POLE_X} y={96} p={span(t, PUSH + 0.5, PUSH + 1.2)} reach={9} />
        {/* かご(まだ ぬれた せんたくもの が はいっている) */}
        <Basket x={BASKET_X} y={92.5} width={13} items={t < PICK ? ['#8cc0ee', '#f4a6b6'] : ['#f4a6b6']} />
        {/* かけた シャツは 子どもの うしろ、かかえている シャツは 子どもの まえ */}
        {t >= HANG + 0.5 && <Laundry t={t} hand={hand} />}
        <Layer opacity={span(t, PUSH, PUSH + 0.2)}>
          <Person {...kid} />
        </Layer>
        {t < HANG + 0.5 && <Laundry t={t} hand={hand} />}
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, PUSH + 0.1, BARS - 0.3, 0.15)} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - 8} show={during(t, CHEER + 0.2, INK - 0.1, 0.25)} />
        <Songbird t={t} />
        <Steam t={t} />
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
    { at: 0, label: '子どもが ぼうを たてる', sound: 'pop' },
    { at: BARS, label: 'さおを わたす' },
    { at: TO_BASKET, label: 'ぬれた シャツを とりに いく' },
    { at: HANG, label: 'さおに シャツを かける', sound: 'pop' },
    { at: SUNNY, label: 'お日さまが でて、シャツが かわく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '干 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

