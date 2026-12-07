/*
 * 衣(ころも・い): こどもが きものを きて、えりを ぴしっと あわせる。
 *
 * ほね(画と絵の対応。だいたい おなじ 場所・むき)
 *   1画目(丶)  … あたまの 上、きもの かけ の てっぺん(かけ の 先)
 *   2画目(一)  … かたの 高さ の よこ(かけ の よこぼう / ひろげた そで)
 *   3画目(ノ)  … 左がわ の えり(右手 が おさえる 線)
 *   4・5画目   … えり の V の 内がわ(あわさる ところ)
 *   6画目(乀)  … 上に かさなる えり(左手 が ひっぱる 線)。ぴしっと あわさる
 *
 * ながれ
 *   へや。きもの かけ に、きもの が かかっている
 *   → うすぎの こどもが さむそうに あるいてくる(ぶるぶる)
 *   → 正面を むいて きものを とり、はおる。えり が ひらいて すーすー して こまる
 *   → りょうてで えり を つかみ、ぐっと あわせる(右が 上)。ぴしっ!
 *   → あたたかくて にっこり。ほね が ひかって、絵が うすくなり、字「衣」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround)。きもの は ここで 描く
 * (体の まえ・うで の おく に なるよう held に わたす。そで は 長そで の 服 の 色 で 見せる)。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Room, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '衣'

/** くぎり の 時間(秒) */
const WALK = 0.9
const TURN = 2.5
const REACH = 3.0
const TAKE = 3.5
const WEAR = 4.3
const GRAB = 4.7
const PULL = 5.1
const SNAP = 5.9
const INK = 6.9
const DONE = 9.9
const DURATION = 10.6

const FLOOR = 96
const KID_X = 54.5
const KID_HEIGHT = 44

/** きもの の 色(あかい きもの・しろい えり・きいろい おび) */
const KIMONO = '#d9534f'
const KIMONO_DARK = '#b83f3c'
const EDGE = '#f7f2e8'
const OBI = '#f4c542'
const UNDER = '#f4f1ea'
const UNDER_SHADE = '#ddd8cc'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きもの かけ の 場所(右はし)。よこぼう が 2画目の 高さ */
const RACK_X = 88
const RACK_BAR_Y = 32
const RACK_HALF = 16

/** きもの かけ と、かかっている きもの(T の かたち) */
function Rack({ t }: SceneProps) {
  const hung = t < TAKE
  const grow = span(t, 0.1, 0.7, backOut)
  const sway = wave(t, 3) * 0.3
  return (
    <Layer scale={grow} origin={[RACK_X, FLOOR]}>
      {/* あし と はしら */}
      <ellipse cx={RACK_X} cy={FLOOR + 1.4} rx="12" ry="2.2" fill="#000000" opacity="0.1" />
      <path d={`M${RACK_X - 10} ${FLOOR + 1} L${RACK_X + 10} ${FLOOR + 1}`} stroke={PALETTE.barkDark} strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${RACK_X} ${FLOOR} L${RACK_X} ${RACK_BAR_Y - 5}`} stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
      {/* かけの 先(1画目) */}
      <circle cx={RACK_X} cy={RACK_BAR_Y - 6.5} r="2.1" fill={PALETTE.barkDark} />
      <path d={`M${RACK_X - RACK_HALF - 1} ${RACK_BAR_Y - 1} L${RACK_X + RACK_HALF + 1} ${RACK_BAR_Y - 1}`} stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
      {hung && <HangingKimono x={RACK_X + sway} />}
    </Layer>
  )
}

/** かけに ひろげて かけた きもの: かた から まっすぐ たれ、そで が よこへ ひろがる */
function HangingKimono({ x }: { readonly x: number }) {
  const top = RACK_BAR_Y
  const bottom = FLOOR - 4
  return (
    <>
      <path d={`M${x - 9} ${top} L${x + 9} ${top} L${x + 11} ${bottom} L${x - 11} ${bottom} Z`} fill={KIMONO} stroke={KIMONO} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={`M${x - 11} ${top} L${x - 2.5} ${top} L${x - 5} ${top + 4} Z`} fill={EDGE} />
      <path d={`M${x + 2.5} ${top} L${x + 11} ${top} L${x + 5} ${top + 4} Z`} fill="none" />
      <path d={`M${x - 2.5} ${top} L${x + 5} ${bottom} M${x + 2.5} ${top} L${x - 5} ${bottom}`} stroke={EDGE} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d={`M${x - RACK_HALF} ${top} L${x - 8} ${top} L${x - 8} ${top + 18} Q${x - 12} ${top + 21} ${x - RACK_HALF} ${top + 18} Z`} fill={KIMONO_DARK} stroke={KIMONO_DARK} strokeWidth="1" strokeLinejoin="round" />
      <path d={`M${x + RACK_HALF} ${top} L${x + 8} ${top} L${x + 8} ${top + 18} Q${x + 12} ${top + 21} ${x + RACK_HALF} ${top + 18} Z`} fill={KIMONO_DARK} stroke={KIMONO_DARK} strokeWidth="1" strokeLinejoin="round" />
      <rect x={x - 9.6} y={top + 18} width="19.2" height="4.2" rx="1" fill={OBI} />
    </>
  )
}

/** 体に あわせた きもの の かたち(あたま・くび・こし の 場所から きめる) */
type Fit = {
  readonly nx: number
  readonly y0: number
  readonly y1: number
  readonly sw: number
  readonly hw: number
}

function fitOf(rig: ReturnType<typeof personRig>): Fit {
  const { neck, pelvis, arms } = rig.world
  const sw = Math.abs(arms.left.root[0] - arms.right.root[0]) / 2 + 0.4
  return { nx: neck[0], y0: neck[1] + 0.6, y1: pelvis[1] + (FLOOR - pelvis[1]) * 0.55, sw, hw: sw + 1.8 }
}

/** えり の 線(うえから した へ)。open 1 = ひらいた、0 = あわさった */
function lapelEdges(f: Fit, open: number) {
  const close = 1 - open
  const rTop: Pt = [f.nx + 2, f.y0]
  const lTop: Pt = [f.nx - 2, f.y0]
  const rBot: Pt = [f.nx + 3.2 * open - 6 * close, f.y1]
  const lBot: Pt = [f.nx - 3.2 * open + 1 * close, f.y1]
  return { rTop, lTop, rBot, lBot }
}

/** 線の 上の 点(上から した へ k = 0〜1) */
const along = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 体に きた きもの。人の held に わたす(うで の おく、どう の まえ) */
function WornKimono({ fit, open, tied }: { readonly fit: Fit; readonly open: number; readonly tied: number }) {
  const { nx, y0, y1, sw, hw } = fit
  const { rTop, lTop, rBot, lBot } = lapelEdges(fit, open)
  // 2本の えり が まじわる 点(あわさった とき の V の いちばん 下)
  const crossK = (rTop[0] - lTop[0]) / (rTop[0] - lTop[0] + (lBot[0] - rBot[0]))
  const crossing = along(lTop, lBot, crossK)
  const gap = lBot[0] > rBot[0] ? 'cross' : 'open'
  const under = gap === 'open' ? `M${lTop[0]} ${lTop[1]} L${rTop[0]} ${rTop[1]} L${rBot[0]} ${rBot[1]} L${lBot[0]} ${lBot[1]} Z` : `M${lTop[0]} ${lTop[1]} L${rTop[0]} ${rTop[1]} L${crossing[0]} ${crossing[1]} Z`
  const obiY = lerp(y0, y1, 0.5)
  return (
    <>
      {/* うしろ みごろ(きもの ぜんたい) */}
      <path d={`M${nx - sw} ${y0} L${nx + sw} ${y0} L${nx + hw} ${y1} L${nx - hw} ${y1} Z`} fill={KIMONO} stroke={KIMONO} strokeWidth="1.2" strokeLinejoin="round" />
      {/* ひらいた むねもと(うすぎ が 見える) */}
      <path d={under} fill={UNDER} stroke={UNDER_SHADE} strokeWidth="0.4" strokeLinejoin="round" />
      <path d={`M${lTop[0]} ${lTop[1]} L${gap === 'open' ? lBot[0] : crossing[0]} ${gap === 'open' ? lBot[1] : crossing[1]}`} stroke={EDGE} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      {/* うえに かさなる えり(右の えり。画の 6画目 の むき) */}
      <path d={`M${rTop[0]} ${rTop[1]} L${nx + sw} ${y0} L${nx + hw} ${y1} L${rBot[0]} ${rBot[1]} Z`} fill={KIMONO} stroke={KIMONO} strokeWidth="0.8" strokeLinejoin="round" />
      <path d={`M${rTop[0]} ${rTop[1]} L${rBot[0]} ${rBot[1]}`} stroke={EDGE} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      {/* おび は えり が あわさって から しめる */}
      <rect x={nx - hw + 0.6} y={obiY} width={(hw - 0.6) * 2} height="4" rx="1" fill={OBI} opacity={tied} />
    </>
  )
}

/** さむくて ぶるぶる: あたま の よこ に 小さな ふるえ の すじ */
function Shiver({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const k = wave(t, 0.18)
  return (
    <g opacity={show} stroke="#6aa8e6" strokeWidth="0.9" strokeLinecap="round" fill="none">
      {[-1, 1].map((dir) => (
        <path key={dir} d={`M${x + dir * 9} ${y - 3 + k * 0.5} q${dir * 1.4} 1.6 0 3.2 q${dir * -1.4} 1.6 0 3.2`} />
      ))}
    </g>
  )
}

/** えり が あわさった しゅんかん の「ぴしっ」 */
function Snap({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="1" strokeLinecap="round">
      {[-40, 0, 40].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180
        return <path key={deg} d={`M${x + Math.cos(a) * 9} ${y + Math.sin(a) * 9} L${x + Math.cos(a) * 12.5} ${y + Math.sin(a) * 12.5}`} />
      })}
    </g>
  )
}

/** こどもの 場所と かっこう(きものを とる まで は うすぎ) */
function kidProps(t: number): PersonProps {
  const walking = walk(t, { from: -12, to: KID_X, start: WALK, end: TURN - 0.05, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const dressed = t >= TAKE + 0.35
  const base: PersonProps = {
    ...walking,
    ...(t < TURN ? {} : turn),
    y: FLOOR,
    look: dressed ? { ...LOOKS.boy, top: KIMONO, bottom: UNDER, bottomKind: 'shorts', sleeves: 'long' } : { ...LOOKS.boy, top: UNDER, bottom: '#8fb4e8', bottomKind: 'shorts', sleeves: 'short' },
  }
  // きもの かけ に とどく ように、左手(画面の 右)を のばす
  const reachHand: Limb = { to: [KID_X + 14, 52], depth: 2 }
  const down: Limb = { swing: 8, bend: 10 }
  const lift = span(t, REACH, REACH + 0.4, easeInOut) * (1 - span(t, TAKE, TAKE + 0.4, easeInOut))
  const rig0 = personRig({ ...base, pose: undefined })
  const fit = fitOf(rig0)
  const open = mix(t, PULL, SNAP, 1, 0, easeInOut)
  const edges = lapelEdges(fit, open)
  const gripY = 0.28
  const rGrip = along(edges.rTop, edges.rBot, gripY)
  const lGrip = along(edges.lTop, edges.lBot, gripY)
  // 左手 = 画面の 右 は 右の えり(上に かさなる えり)、右手 = 画面の 左 は 左の えり
  const grab = span(t, GRAB - 0.3, GRAB, easeInOut)
  const outward = 3 * (1 - grab)
  const release = span(t, SNAP + 0.2, SNAP + 0.6, easeInOut)
  const leftHand: Limb = mixLimb(mixLimb(down, { to: [rGrip[0] + outward, rGrip[1]], depth: 4 }, grab), { swing: 14, bend: 10 }, release)
  const rightHand: Limb = mixLimb(mixLimb(down, { to: [lGrip[0] - outward, lGrip[1]], depth: 4 }, grab), { swing: 14, bend: 10 }, release)
  const reaching = mixLimb(down, reachHand, lift)
  const walkingNow = t < TURN
  const pose = walkingNow ? { ...walking.pose, torso: 4 } : t < WEAR ? { leftArm: reaching, rightArm: { swing: 10 + 18 * lift, bend: 14 } } : { leftArm: leftHand, rightArm: rightHand }
  const face = t < TAKE ? 'sad' : t < GRAB ? 'worried' : t < SNAP ? 'strain' : 'joy'
  return { ...base, pose, face, gaze: t >= REACH && t < TAKE + 0.4 ? 0.7 : 0, gazeY: t >= GRAB && t < SNAP ? 0.9 : 0 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidProps(t)
  const rig = personRig(kid)
  const fit = fitOf(personRig({ ...kid, pose: undefined }))
  const open = mix(t, PULL, SNAP, 1, 0, easeInOut)
  // きもの かけ から とんで きて、体に かさなる(かけ の きもの は きえる)
  const fly = span(t, TAKE, TAKE + 0.5, easeInOut)
  const rackKimono = 1 - span(t, TAKE + 0.25, TAKE + 0.5)
  const wornOn = span(t, TAKE + 0.35, TAKE + 0.55)
  const head = rig.world.head
  // さいごの はずみ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const tied = span(t, SNAP - 0.1, SNAP + 0.15)
  const worn = (
    <g opacity={wornOn}>
      <WornKimono fit={fit} open={open} tied={tied} />
    </g>
  )
  const shake = t < TAKE + 0.5 && t >= WALK ? wave(t, 0.16) * 0.35 * (t > TURN ? 1 : 0.4) : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={[8, 18, 26, 26]} />
        <Rack t={t} />
        {t >= TAKE && rackKimono > 0 && (
          <Layer x={-(RACK_X - KID_X) * fly} y={fly * 12} opacity={rackKimono} scale={1 - fly * 0.4} origin={[RACK_X, 60]}>
            <HangingKimono x={RACK_X} />
          </Layer>
        )}
        <Layer x={shake}>
          <Person {...kid} held={worn} />
          <Shiver t={t} x={head[0]} y={head[1]} show={during(t, WALK + 0.3, WEAR, 0.3)} />
        </Layer>
        <Snap x={fit.nx} y={fit.y0 + 6} show={during(t, SNAP - 0.05, SNAP + 0.35, 0.1)} />
        <Hearts t={t} x={head[0] + 11} y={head[1] - 2} show={during(t, SNAP + 0.3, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'きものかけ に きもの が かかっている', sound: 'pop' },
    { at: WALK, label: 'うすぎの こどもが さむそうに くる' },
    { at: TAKE, label: 'きものを とって はおる', sound: 'pop' },
    { at: GRAB, label: 'えり が ひらいて すーすー する' },
    { at: PULL, label: 'りょうてで えり を ぐっと あわせる' },
    { at: SNAP, label: 'ぴしっ! あたたかくて にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '衣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
