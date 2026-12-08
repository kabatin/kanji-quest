/*
 * 護(まもる): おちた ことりを、手で そっと つつみ、「だいじょうぶ」と 声を かける。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(言)  … 子どもが ことりに かける「だいじょうぶ」の 声(口から ひろがる 音の すじ)。
 *                    字の 左がわ、子どもの あたまの まわり
 *   8〜10画目(艹) … 木の えだと、ことりの すの ふち
 *   11〜18画目(隹) … すから おちた ことり(まんなか の たかい ところ。おちる ところ・手の 中)
 *   19・20画目(又) … ことりを つつむ 子どもの 手(下の ほう)
 *
 * ながれ
 *   木が そだち、すに ひなが かおを 出す → ひなが すから おちる
 *   → 子どもが あるいてきて 見つけ、「はっ」と して しゃがむ
 *   → 両手で そっと すくって、立ちあがる → 「だいじょうぶ」と 声を かける(ことりが おちつく)
 *   → 手を たかく のばすと、ことりは すへ はばたいて もどる
 *   → ほね が ひかって、絵が うすくなり、字「護」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')。ことり は Bird(おちる・もどる は ここで計算)。
 * 木は Tree、すと えだ は ここで 描く。
 */
import { backOut, during, easeIn, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Tree, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '護'

/** くぎり の時間(秒) */
const HATCH = 0.9
const FALL = 1.6
const LANDED = 2.25
const WALK_FROM = 1.3
const WALK_TO = 3.1
const SQUAT = 3.25
const SCOOP = 3.9
const RISE = 4.5
const SPEAK = 5.0
const LIFT = 6.2
const FLY = 6.6
const BACK = 7.2
const INK = 7.6
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const KID_X = 33
const KID_HEIGHT = 44
/** 木(みき の ねもと)と、すの 場所 */
const TREE_X = 93
const NEST: readonly [number, number] = [74, 47]
/** ことりが おちて すわる ところ */
const LANDING: readonly [number, number] = [53, 93.6]
const BIRD_SIZE = 1.3

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 子どもの 両手が あつまる ところ(しゃがんで すくう → むねの まえ → たかく さしあげる) */
function handsAt(t: number): Pt {
  const chest: Pt = [KID_X + 15, 73]
  const high: Pt = [KID_X + 19, 50]
  const scoop = lerpPt(LANDING, [LANDING[0] - 1, LANDING[1] - 1], 0)
  if (t < SCOOP) return scoop
  if (t < SPEAK - 0.1) return lerpPt(scoop, chest, span(t, RISE - 0.1, SPEAK - 0.1, easeInOut))
  return lerpPt(chest, high, span(t, LIFT - 0.3, LIFT + 0.4, easeInOut))
}

/** 木と、えだの上の すの かご */
function TreeAndNest({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const nest = span(t, 0.5, 0.9, backOut)
  return (
    <>
      <Tree x={TREE_X} y={GROUND + 1} height={72} grow={grow} sway={wave(t, 3.4) * 1.2} />
      <Layer scale={nest} origin={[NEST[0], NEST[1]]}>
        {/* えだ → すの そこ → ふち(わら) */}
        <path d={`M${TREE_X - 2} 52 Q${NEST[0] + 10} 51 ${NEST[0] - 3} 50`} fill="none" stroke={PALETTE.bark} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx={NEST[0]} cy={NEST[1] + 2.4} rx="8" ry="4.4" fill="#b98a4e" />
        <ellipse cx={NEST[0]} cy={NEST[1] + 0.4} rx="7.4" ry="3" fill="#8a6234" />
      </Layer>
    </>
  )
}

/** すの ふち(手前の わら)。ひなの 前に かさねて、すに すわって いる ように 見せる */
function NestRim({ t }: SceneProps) {
  const nest = span(t, 0.5, 0.9, backOut)
  return (
    <Layer scale={nest} origin={[NEST[0], NEST[1]]}>
      <path d={`M${NEST[0] - 8} ${NEST[1] + 1.2} Q${NEST[0]} ${NEST[1] + 8.6} ${NEST[0] + 8} ${NEST[1] + 1.2} Q${NEST[0]} ${NEST[1] + 5.2} ${NEST[0] - 8} ${NEST[1] + 1.2} Z`} fill="#b98a4e" />
      <path d={`M${NEST[0] - 5} ${NEST[1] + 3.4} l3 1.6 M${NEST[0] + 1} ${NEST[1] + 4.6} l3 -1.4`} stroke="#8a6234" strokeWidth="0.7" strokeLinecap="round" fill="none" />
    </Layer>
  )
}

/** ことり の 場所・かたむき・とんでいるか */
function birdAt(t: number, hands: Pt): { readonly x: number; readonly y: number; readonly tilt: number; readonly flying: boolean; readonly show: boolean } {
  const inNest: Pt = [NEST[0], NEST[1] - 0.4]
  if (t < HATCH) return { x: inNest[0], y: inNest[1], tilt: 0, flying: false, show: false }
  if (t < FALL) {
    // すから ちょこんと 顔を 出して ゆれる
    const pop = span(t, HATCH, HATCH + 0.3, backOut)
    return { x: inNest[0], y: inNest[1] - pop * 1.2 - Math.max(0, wave(t, 0.5)) * 0.8, tilt: wave(t, 0.6) * 6, flying: false, show: true }
  }
  if (t < LANDED) {
    // すの ふちを こえて ころがり おちる
    const p = span(t, FALL, LANDED, easeIn)
    return { x: lerp(inNest[0], LANDING[0], p), y: lerp(inNest[1], LANDING[1], p), tilt: p * 540, flying: false, show: true }
  }
  if (t < SCOOP) {
    // じめんで ぷるぷる ふるえる
    return { x: LANDING[0] + wave(t, 0.18) * 0.35, y: LANDING[1], tilt: 0, flying: false, show: true }
  }
  if (t < FLY) {
    // 手の 中。手の まんなか(手の ひらの 上)
    const calm = span(t, SPEAK + 0.5, SPEAK + 1.2)
    const shiver = (1 - calm) * wave(t, 0.18) * 0.3
    return { x: hands[0] + shiver, y: hands[1] - 1.5, tilt: 0, flying: false, show: true }
  }
  if (t < BACK) {
    const p = span(t, FLY, BACK, easeInOut)
    const from: Pt = [hands[0], hands[1] - 1.5]
    return { x: lerp(from[0], inNest[0], p), y: lerp(from[1], inNest[1], p) - Math.sin(p * Math.PI) * 6, tilt: 0, flying: true, show: true }
  }
  return { x: inNest[0], y: inNest[1] - 0.4, tilt: 0, flying: false, show: true }
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -18, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const squat = posture('squat', 'right')
  const stand = posture('stand', 'right')
  // しゃがむ → すくって そのまま 立ちあがる
  const down = span(t, SQUAT, SQUAT + 0.45, easeInOut) * (1 - span(t, RISE, RISE + 0.5, easeInOut))
  const body = mixPose(stand, squat, down)
  const hands = handsAt(t)
  // 両手で つつむ(てまえ=左手 と むこう=右手 を ほんの少し ずらす)
  const near: Limb = { to: [hands[0] - 1.2, hands[1] + 0.6] }
  const far: Limb = { to: [hands[0] + 1.2, hands[1] - 0.4] }
  const reachK = span(t, SQUAT + 0.25, SCOOP, easeInOut)
  const armsDown = (limb: Limb | undefined, fallback: Limb): Limb => limb ?? fallback
  const hang: Limb = { swing: 4, bend: 8 }
  const leftArm = t < SQUAT ? armsDown(walking.pose.leftArm, hang) : mixLimb(armsDown(body.leftArm, hang), near, reachK)
  const rightArm = t < SQUAT ? armsDown(walking.pose.rightArm, hang) : mixLimb(armsDown(body.rightArm, hang), far, reachK)
  const spoke = t >= SPEAK && t < LIFT
  const face = t < WALK_TO ? 'sad' : t < SQUAT + 0.3 ? 'surprised' : t < SPEAK ? 'worried' : t < FLY ? 'smile' : 'joy'
  const wob = t >= SPEAK && t < LIFT ? wave(t, 0.5) * 2 : 0
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: t >= SQUAT && t < LIFT ? 1 : 0,
    opacity: span(t, WALK_FROM, WALK_FROM + 0.1),
    pose: t < SQUAT ? walking.pose : { ...body, leftArm, rightArm, head: spoke ? 8 + wob : t >= FLY ? -10 : body.head },
  }
}

/** 「だいじょうぶ」の 声: 口から ことりへ むけて ひろがる 音の すじ(3本) */
function Voice({ t, mouth }: { readonly t: number; readonly mouth: Pt }) {
  const show = during(t, SPEAK, LIFT - 0.15, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f2a93b" strokeWidth="1.1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (((t - SPEAK) * 1.4 - i * 0.3) % 1 + 1) % 1
        const r = 3 + p * 8
        const a = 0.7
        return (
          <path
            key={i}
            opacity={Math.sin(p * Math.PI)}
            d={`M${mouth[0] + Math.cos(-a) * r} ${mouth[1] + Math.sin(-a) * r} A${r} ${r} 0 0 1 ${mouth[0] + Math.cos(a) * r} ${mouth[1] + Math.sin(a) * r}`}
          />
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 20)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const mouth: Pt = [head[0] + headR * 1.05, head[1] + headR * 0.35]
  const hands = handsAt(t)
  const bird = birdAt(t, hands)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const inHands = t >= SCOOP && t < FLY
  const birdNode = bird.show ? (
    <Layer rotate={bird.tilt} origin={[bird.x, bird.y]}>
      <Bird x={bird.x} y={bird.y} t={t} flying={bird.flying} facing={bird.flying ? "right" : "left"} size={BIRD_SIZE} color="#e8c36a" dark="#b98a3a" />
    </Layer>
  ) : null
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={104} clouds={[[28, 14, 0.7]]} />
        <TreeAndNest t={t} />
        {!inHands && birdNode}
        <NestRim t={t} />
        <Person {...kid} held={inHands ? birdNode : undefined} />
        <Notice x={head[0] + 1} y={head[1] - 6} r={headR} show={during(t, WALK_TO - 0.1, SQUAT + 0.2, 0.15)} dir={1} />
        <Voice t={t} mouth={mouth} />
        <Hearts t={t} x={hands[0] + 2} y={hands[1] - 7} show={during(t, SPEAK + 0.7, LIFT, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木が そだち、すに ひなが いる', sound: 'pop' },
    { at: FALL, label: 'ひなが すから おちる' },
    { at: WALK_TO, label: '子どもが 見つけて、しゃがむ', sound: 'pop' },
    { at: SCOOP, label: '両手で そっと すくう' },
    { at: SPEAK, label: '「だいじょうぶ」と 声を かける' },
    { at: FLY, label: 'ことりは すへ もどる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '護 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
