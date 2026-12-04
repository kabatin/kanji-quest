/*
 * 区(く): おもちゃばこの なかを、ばってんの しきりで わけて かたづける。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … おもちゃだなの 上の ふち(てんじょう の いた)
 *   4画目(L)     … おもちゃだなの 左の かべ と 底(右は あいている)
 *   2・3画目(×)  … 子どもが はめこむ、ばってんの しきり いた 2まい
 *
 * ながれ
 *   だなが できる。ごちゃごちゃ ちらかった おもちゃ(ボール・つみき・ほし)
 *   → 子どもが しきり いた(ばってん)を かかえて、こまった顔で あるいてくる
 *   → だなの 右の あいた ところから、ぐっと おして はめこむ(かちっ)
 *   → おもちゃを 1つずつ ひろって、しきりの したを ころがし、「ここは ボール」「ここは つみき」と わけて いれる
 *   → ぜんぶ かたづいて 大よろこび → ほね が ひかって、絵が うすくなり、字「区」が のこる
 *
 * 人は Person、あるきは walk。しきり は 手で もって はこぶ ので、手の 場所 に そろえて うごかす。
 * だな・おもちゃ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '区'

const WOOD = PALETTE.bark
const BOARD = '#d9a066'
const BOARD_EDGE = '#b9824a'
const INSIDE = '#f6e8cc'
const INSIDE_SHADE = '#e6d3ad'
const BALL = '#e8574c'
const CUBE = '#4f9be0'
const STAR = '#ffd24a'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.4
const ARRIVE = 2.3
/** しきり を おしこむ あいだ */
const PUSH_FROM = 2.35
const PUSH_TO = 3.0
/** 1つめ の おもちゃ を ひろいはじめる(あと は 0.95 秒ごと) */
const TOSS_FROM = 3.3
const TOSS_GAP = 0.95
const CHEER = 6.5
const INK = 7.3
const DONE = 10.1
const DURATION = 10.9

const GROUND = 96
const KID_HEIGHT = 54
/** 子ども の 立つ x(しきり を おしこめる ところ) */
const KID_X = 92
const KID_START_X = 150
/** しきり の 3画目の 右はし(手で もつ ところ) */
const GRIP: readonly [number, number] = [78, 72]
/** 手の まえ(からだ から この だけ はなれた ところ)で もって あるく */
const CARRY_REACH = 6

/** だなの ゆか(おもちゃの まんなか の y)。おもちゃの はんけい は TOY_R */
const TOY_R = 3.3
const SHELF_Y = 82.6
/** だな の 右の あいた ところ から はいる x */
const ENTRY_X = 84

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── おもちゃ ───── */

type ToyKind = 'ball' | 'cube' | 'star'

/** 3つの おもちゃ。ちらかった ところ(ground)・かたづく ところ(rest)・うごかしかた */
const TOYS: readonly { readonly kind: ToyKind; readonly ground: Pt; readonly tilt: number; readonly rest: number; readonly roll: boolean }[] = [
  { kind: 'ball', ground: [82, 93], tilt: 0, rest: 27, roll: true },
  { kind: 'cube', ground: [77, 93.2], tilt: 14, rest: 54, roll: false },
  { kind: 'star', ground: [72, 92.8], tilt: -16, rest: 83, roll: false },
]
const tossStart = (i: number): number => TOSS_FROM + TOSS_GAP * i
/** 手に とる(つかむ)・ふりかぶる・はなす 時間 */
const grabAt = (i: number): number => tossStart(i) + 0.25
const windAt = (i: number): number => tossStart(i) + 0.55
const releaseAt = (i: number): number => tossStart(i) + 0.8
const FLIGHT = 0.35

function starPoints(r: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const rr = i % 2 === 0 ? r : r * 0.5
    return `${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`
  }).join(' ')
}
const STAR_POINTS = starPoints(TOY_R * 1.25)

function Toy({ kind, x, y, rot }: { readonly kind: ToyKind; readonly x: number; readonly y: number; readonly rot: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`}>
      {kind === 'ball' && (
        <>
          <circle r={TOY_R} fill={BALL} />
          <path d={`M${-TOY_R} 0 H${TOY_R}`} stroke="#ffffff" strokeWidth="0.9" />
          <circle cx="-1" cy="-1.2" r="0.8" fill="#ffffff" opacity="0.6" />
        </>
      )}
      {kind === 'cube' && (
        <>
          <rect x={-TOY_R} y={-TOY_R} width={TOY_R * 2} height={TOY_R * 2} rx="0.7" fill={CUBE} />
          <rect x={-TOY_R} y={-TOY_R} width={TOY_R * 2} height="1.6" rx="0.7" fill="#8cc4f2" />
          <circle r="0.9" cy="0.7" fill="#ffffff" opacity="0.85" />
        </>
      )}
      {kind === 'star' && <polygon points={STAR_POINTS} fill={STAR} stroke="#e0a92a" strokeWidth="0.4" strokeLinejoin="round" />}
    </g>
  )
}

/* ───── 子ども ───── */

/** 子どもの 場所と かっこう。しきり を かかえて あるき、おして はめ、おもちゃ を ひろって いれる */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_START_X, to: KID_X, start: ARRIVE_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.4 })
  const push = span(t, PUSH_FROM, PUSH_TO, easeInOut)
  const grip: Limb = { to: [GRIP[0] + unitShift(t), GRIP[1]] }
  const gripFinal: Limb = { to: [GRIP[0], GRIP[1]] }
  const hang: Limb = { swing: 4, bend: 10 }

  const toyHand = (i: number): Limb => ({ to: [TOYS[i].ground[0] - 1, TOYS[i].ground[1] - 3] })
  const wind: Limb = { to: [KID_X + 3, 62] }
  const release: Limb = { to: [KID_X - 12, 64] }
  const rightKeys: (readonly [number, Limb])[] = [[PUSH_TO, gripFinal]]
  const torsoKeys: (readonly [number, number])[] = [[PUSH_TO, 14]]
  TOYS.forEach((_, i) => {
    rightKeys.push([tossStart(i), i === 0 ? gripFinal : release], [grabAt(i), toyHand(i)], [windAt(i), wind], [releaseAt(i), release])
    torsoKeys.push([tossStart(i), 4], [grabAt(i), 30], [windAt(i), 2], [releaseAt(i), 8])
  })
  const last = releaseAt(TOYS.length - 1)
  rightKeys.push([last + 0.35, hang])
  torsoKeys.push([last + 0.35, 0])
  const cheer = span(t, CHEER, CHEER + 0.35, easeOut)
  const up: Limb = { swing: 125, bend: 4 + wave(t, 0.4) * 3 }
  const rightArm = t < PUSH_FROM ? mixLimb(hang, grip, 1) : mixLimb(keyed<Limb>(t, rightKeys, mixLimb), up, cheer)
  const carrying: Limb = { to: [GRIP[0] + unitShift(t), GRIP[1]] }
  const leftArm = t < PUSH_TO ? mixLimb(walking.pose.leftArm ?? hang, carrying, span(t, ARRIVE_FROM, ARRIVE_FROM + 0.25)) : mixLimb(hang, up, cheer)
  const torso = t < PUSH_FROM ? 8 : mix(t, PUSH_FROM, PUSH_TO, 8, 14, easeInOut) * (1 - push) + keyed(t, torsoKeys, lerp) * push
  const jump = span(t, CHEER, CHEER + 0.6)
  const face = t >= CHEER ? 'joy' : t >= PUSH_TO + 0.1 ? 'smile' : t >= PUSH_FROM ? 'strain' : 'worried'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: Math.sin(jump * Math.PI) * 3,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(jump * Math.PI) * wave(t, 0.36) * 12,
    pose: { ...walking.pose, rightArm, leftArm, torso, head: t < PUSH_FROM ? 6 : 2 },
  }
}

/**
 * しきり の ずれ(右へ どれだけ はみ出して いるか)。
 * あるく あいだは 手の まえ に そろえ、おしこむ と 0 に なる。
 */
function unitShift(t: number): number {
  const walking = walk(t, { from: KID_START_X, to: KID_X, start: ARRIVE_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.4 })
  const carried = walking.x - KID_X + CARRY_REACH
  return carried * (1 - span(t, PUSH_FROM, PUSH_TO, easeInOut))
}

/* ───── だな ───── */

function Shelf({ t }: SceneProps) {
  const build = span(t, 0, 0.8, easeOut)
  const back = span(t, 0.3, 0.8)
  return (
    <>
      <ellipse cx="57" cy="97.6" rx={40 * build} ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="22" y="22" width="72" height="65" fill={INSIDE} opacity={back} />
      <rect x="22" y="22" width="72" height="5" fill={INSIDE_SHADE} opacity={back} />
      <Bone char={CHAR} n={4} color={WOOD} width={4.4} to={build} />
      <Bone char={CHAR} n={1} color={WOOD} width={3.6} to={span(t, 0.1, 0.8, easeOut)} />
    </>
  )
}

/** ばってんの しきり。いた 2まい が 組まれて いる(2画目 が 3画目 の うしろ) */
function Divider({ t }: SceneProps) {
  const shift = unitShift(t)
  if (t < ARRIVE_FROM) return null
  return (
    <Layer x={shift}>
      <Bone char={CHAR} n={2} color={BOARD_EDGE} width={3.8} />
      <Bone char={CHAR} n={2} color={BOARD} width={2.6} />
      <Bone char={CHAR} n={3} color={BOARD_EDGE} width={3.8} />
      <Bone char={CHAR} n={3} color={BOARD} width={2.6} />
    </Layer>
  )
}

/** おもちゃ の いま の 場所。ちらかって いる → 手に とる → なげる → だなの ゆかを ころがる */
function toyPlace(t: number, i: number, handAt: (time: number) => Pt): { readonly x: number; readonly y: number; readonly rot: number } {
  const toy = TOYS[i]
  const [gx, gy] = toy.ground
  if (t < grabAt(i)) return { x: gx, y: gy, rot: toy.tilt }
  if (t < releaseAt(i)) {
    const [hx, hy] = handAt(t)
    return { x: hx - 1.5, y: hy - 1.5, rot: toy.tilt * (1 - span(t, grabAt(i), grabAt(i) + 0.2)) }
  }
  const [rx, ry] = handAt(releaseAt(i))
  const fly = span(t, releaseAt(i), releaseAt(i) + FLIGHT)
  const entryY = SHELF_Y
  const entryX = toy.roll || toy.kind === 'cube' ? ENTRY_X : toy.rest
  if (fly < 1) return { x: lerp(rx - 1.5, entryX, fly), y: lerp(ry - 1.5, entryY, fly * fly) - Math.sin(fly * Math.PI) * 5, rot: fly * 200 }
  const slideTime = toy.roll ? 1.0 : toy.kind === 'cube' ? 0.6 : 0
  const slide = slideTime > 0 ? span(t, releaseAt(i) + FLIGHT, releaseAt(i) + FLIGHT + slideTime, easeOut) : 1
  const x = lerp(entryX, toy.rest, slide)
  const bounce = slideTime > 0 ? 0 : Math.abs(Math.sin(span(t, releaseAt(i) + FLIGHT, releaseAt(i) + FLIGHT + 0.25) * Math.PI)) * 1.2
  const rot = toy.roll ? 200 - ((entryX - x) / TOY_R) * (180 / Math.PI) : 200 + (toy.kind === 'cube' ? 0 : 20 * (1 - span(t, releaseAt(i) + FLIGHT, releaseAt(i) + FLIGHT + 0.3)))
  return { x, y: SHELF_Y - bounce, rot: toy.kind === 'cube' ? 0 : rot }
}

/** 小鳥: ちらかった 空を よこぎる(にぎやかし) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.5, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={9 + Math.sin(p * 6) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const kid = kidAt(t)
  const handAt = (time: number): Pt => personRig(kidAt(time)).world.arms.right.end
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const popToys = span(t, 0.35, 0.8, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PassingBird t={t} />
        <Shelf t={t} />
        <Divider t={t} />
        <Person {...kid} opacity={span(t, ARRIVE_FROM, ARRIVE_FROM + 0.1)} />
        <Sigh x={head[0] - 4} y={head[1] + 5} p={span(t, ARRIVE - 0.2, ARRIVE + 0.4, easeOut)} show={during(t, ARRIVE - 0.2, ARRIVE + 0.4, 0.15)} />
        <Layer scale={popToys} origin={[78, 96]}>
          {TOYS.map((toy, i) => {
            const place = toyPlace(t, i, handAt)
            return <Toy key={toy.kind} kind={toy.kind} x={place.x} y={place.y} rot={place.rot} />
          })}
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
    { at: 0, label: 'おもちゃだなが できる。おもちゃが ちらかって いる', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'しきり を かかえた子が こまった顔で やってくる' },
    { at: PUSH_FROM, label: 'ばってんの しきり を ぐっと おしこむ', sound: 'pop' },
    { at: TOSS_FROM, label: 'おもちゃを 1つずつ わけて いれる' },
    { at: CHEER, label: 'ぜんぶ かたづいて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '区 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
