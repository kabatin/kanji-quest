/*
 * 功(こう): どうぐ(工)と ちから(力)で、おもい 岩を どける。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … てこ(長い ぼう)。上の よこぼう
 *   2画目(丨)  … てこを ささえる 小さな 石(しじく)。ぼうの したの たて
 *   3画目(一)  … 地面(ぼうの さきが 岩の したに もぐる)
 *   4・5画目   … 力を こめる 人。ぼうを おす うで と、まえへ かたむく からだ
 *               (字の 画は 絵の ずっと 上に あるので、「だいたい 同じ むき」で そろう)
 *
 * ながれ
 *   おもい 岩が みちを ふさぐ → 村の人が 来て、はっと して 手で おすが ぴくりとも しない
 *   → ためいき → 地面に ころがる 長い ぼうに 気づく(ひらめき) → ぼうを かついで 岩の ほうへ
 *   → 石を しじくに して ぼうを おしさげると、岩が ごろんと ころがる
 *   → 岩の あとに 花が さいて、人は 大よろこび → ほね が ひかって、絵が うすくなり、字「功」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, CLOTHES, Dust, Flower, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, Notice, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '功'

/** くぎり の時間(秒) */
const ENTER = 0.5 // 人が あるいて くる
const SEE = 1.7 // 岩に 気づく
const PUSH = 2.0 // 手で おす
const GIVE_UP = 3.0 // あきらめる
const TURN1 = 3.4 // ぼうの ほうへ むきを かえる
const FETCH = 3.8 // ぼうの ところへ あるく
const BEND = 4.6 // かがむ
const LIFT = 5.0 // ぼうを もちあげる
const TURN2 = 5.4 // 岩の ほうへ むきを かえる
const CARRY = 5.8 // ぼうを かついで あるく
const PRESS = 6.7 // ぼうを おしさげる
const ROLL = 7.3 // 岩が ころがる
const CHEER = 7.9 // 大よろこび
const INK = 8.6
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
const HEIGHT = 58
/** 手で おす ときの 人(こし)の x と、岩の みぎがわ の 手の 場所 */
const PUSH_X = 37
const ROCK_HAND: readonly [number, number] = [25, 80]
/** ぼう: ながさ、ころがって いる ところ(みぎはし)、しじく(石の うえ)、しじく から さきまで */
const POLE_LEN = 42
const POLE_LIE_X = 86
const PIVOT: readonly [number, number] = [30, 87.7]
const TIP_ARM = 11.8
/** 人が 立つ x(ぼうを おす とき) */
const PRESS_X = 63.5
/** かついで いる ときの 手の たかさ */
const CARRY_Y = 74.1
const ANGLE_START = 26.8
const ANGLE_END = 8

const rad = (deg: number) => (deg * Math.PI) / 180

/** ぼうの かたち。さき(tip)と、手を かけている みぎはし(end) */
type PoleShape = { readonly tip: readonly [number, number]; readonly end: readonly [number, number] }

/** しじく を まわりに おして いる とき の ぼう(angle は 水平から みぎがわ が 上がる 角度) */
function leverShape(angle: number): PoleShape {
  const a = rad(angle)
  const arm = POLE_LEN - TIP_ARM
  return {
    tip: [PIVOT[0] - TIP_ARM * Math.cos(a), PIVOT[1] + TIP_ARM * Math.sin(a)],
    end: [PIVOT[0] + arm * Math.cos(a), PIVOT[1] - arm * Math.sin(a)],
  }
}

/** 手 の 場所から きまる ぼう(さき は 地面を ひきずる) */
function carriedShape(hand: readonly [number, number]): PoleShape {
  const rise = hand[1] - GROUND - 1
  const run = Math.sqrt(Math.max(0, POLE_LEN * POLE_LEN - rise * rise))
  return { tip: [hand[0] - run, GROUND + 1], end: hand }
}

function Pole({ shape }: { readonly shape: PoleShape }) {
  const [tx, ty] = shape.tip
  const [ex, ey] = shape.end
  return (
    <>
      <line x1={tx} y1={ty} x2={ex} y2={ey} stroke={PALETTE.barkDark} strokeWidth="3.4" strokeLinecap="round" />
      <line x1={tx} y1={ty - 0.5} x2={ex} y2={ey - 0.5} stroke={PALETTE.bark} strokeWidth="2.2" strokeLinecap="round" />
    </>
  )
}

/** しじく の 小さな 石 */
function Stone() {
  return (
    <>
      <ellipse cx="30.2" cy="96.6" rx="6" ry="1.4" fill="#000000" opacity="0.1" />
      <path d="M25.6 96.4 Q25 91.6 28.2 89.8 Q30.4 88.9 32.6 89.8 Q35.4 91.6 34.8 96.4 Z" fill={PALETTE.rock} />
      <path d="M27 92.4 Q27.6 90.8 29.6 90.4 Q28.4 91.6 28.2 93.4 Z" fill={PALETTE.rockLight} />
    </>
  )
}

/** みちを ふさぐ おもい 岩。左下の かどを じくに ころがる */
function Boulder({ t, tipRise }: { readonly t: number; readonly tipRise: number }) {
  const push = during(t, PUSH + 0.1, GIVE_UP, 0.1)
  // 手で おして いる 間は、ぴくりとも しない(ほんの すこし ゆれる だけ)
  const shake = wave(t, 0.5) * 0.5 * push
  const roll = span(t, ROLL, ROLL + 0.9, easeIn)
  const tilt = -Math.asin(Math.min(1, tipRise / 18)) * (180 / Math.PI)
  const pop = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleX={Math.max(0, pop)} scaleY={Math.max(0, pop) * 1.2} origin={[13, 96]}>
      <Layer x={-22 * roll} rotate={tilt - 78 * roll + shake} origin={[2, 96]}>
        <path d="M2 96.4 C0.4 86 3 76 11 73 C18 70.4 24 77 24.6 87 C24.9 91 24.6 94 24 96.4 Z" fill={PALETTE.rock} />
        <path d="M4.6 87 C4.4 81 7.6 77.4 12 76 C9.2 79 8.4 83 8.8 89 Z" fill={PALETTE.rockLight} />
        <path d="M2 96.4 C8 94.6 18 94.8 24 96.4 Z" fill={PALETTE.rockDark} />
        <path d="M16 80 q2.6 1.4 2.4 4.4 M12.6 90 q2.6 -0.6 4.4 0.6" fill="none" stroke={PALETTE.rockDark} strokeWidth="0.9" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

type Man = {
  readonly props: Parameters<typeof Person>[0]
  readonly hand: readonly [number, number]
  readonly pole: PoleShape
}

/** 主役の 村の人の 場所・かっこう・ぼうの かたち を、時間から きめる */
function manAt(t: number): Man {
  const enter = walk(t, { from: 110, to: PUSH_X, start: ENTER, end: SEE - 0.1, build: 'adult', height: HEIGHT, step: HEIGHT * 0.42, armSwing: 20 })
  const fetch = walk(t, { from: PUSH_X, to: POLE_LIE_X - 6, start: FETCH, end: BEND, build: 'adult', height: HEIGHT, step: HEIGHT * 0.42, armSwing: 20 })
  const carry = walk(t, { from: POLE_LIE_X - 6, to: PRESS_X, start: CARRY, end: PRESS - 0.1, build: 'adult', height: HEIGHT, step: HEIGHT * 0.36, armSwing: 8 })
  const turn1 = turnAround(t, TURN1, 'left', 'right')
  const turn2 = turnAround(t, TURN2, 'right', 'left')

  const x = t < TURN1 ? enter.x : t < TURN2 ? fetch.x : carry.x
  const facing = t < TURN1 ? 'left' : t < TURN2 ? turn1.facing : turn2.facing
  const squash = t < TURN1 ? 1 : t < TURN2 ? turn1.squash : turn2.squash
  // 手が まえ(+)・うしろ(-)のどちら に あるか(ふりむく とちゅう で なめらかに かわる)
  const front = t < TURN2 ? 1 : 1 - 2 * span(t, TURN2, TURN2 + 0.3, easeInOut)

  // --- 手の たかさ と ぼう ---
  const handY = mix(t, LIFT, TURN2, GROUND - 2.8, CARRY_Y, easeOut)
  const gripX = x + 6 * front
  let pole: PoleShape
  let hand: readonly [number, number]
  const pressK = span(t, PRESS, PRESS + 0.7, easeInOut)
  const release = span(t, CHEER, CHEER + 0.35, easeIn)
  if (t < PRESS) {
    hand = t < LIFT ? [POLE_LIE_X, GROUND - 2.8] : [gripX, handY]
    pole = carriedShape(hand)
  } else {
    // おしさげる → 岩が どいたら 手を はなし、ぼうの さきが 地面に おちる
    const angle = ANGLE_START + (ANGLE_END - ANGLE_START) * pressK + (ANGLE_START - ANGLE_END) * release
    pole = leverShape(angle)
    hand = release > 0 ? leverShape(ANGLE_END).end : pole.end
  }

  // --- からだ ---
  const pushK = span(t, PUSH - 0.1, PUSH + 0.2) * (1 - span(t, GIVE_UP, GIVE_UP + 0.15))
  const grunt = wave(t, 0.5) * pushK
  const bend = span(t, BEND - 0.05, BEND + 0.3) * (1 - span(t, LIFT, TURN2))
  const cheer = span(t, CHEER, CHEER + 0.5, easeOut)

  let pose: PersonPose = {}
  let lean = 0
  let face: Expression = 'normal'
  if (t < SEE - 0.1) {
    pose = { ...enter.pose, torso: 3 }
  } else if (t < TURN1) {
    // 岩に 気づく → 手で おす → あきらめる
    const sag = span(t, GIVE_UP, GIVE_UP + 0.3)
    const reach = { to: [ROCK_HAND[0], ROCK_HAND[1] + grunt * 1.2] as const }
    const arm = mixLimb({ swing: 4, bend: 8 }, reach, pushK)
    pose = { leftArm: arm, rightArm: arm, torso: 6 * sag, head: 12 * sag }
    lean = 18 * pushK + 2 * grunt
    face = t < PUSH ? 'surprised' : t < GIVE_UP ? 'strain' : 'sad'
  } else if (t < BEND) {
    pose = t < FETCH ? { head: -4 } : { ...fetch.pose, torso: 4 }
    face = t < FETCH + 0.2 ? 'surprised' : 'smile'
  } else if (t < CARRY) {
    // かがんで ぼうの はしを つかみ、おこす。ふりむいても 手は ぼうの はし
    const grip = { to: hand }
    pose = { leftArm: grip, rightArm: grip, torso: 34 * bend }
    face = 'smile'
  } else if (t < PRESS) {
    const grip = { to: hand }
    pose = { ...carry.pose, leftArm: grip, rightArm: grip, torso: 5 }
    face = 'smile'
  } else {
    // おしさげる: からだごと 体重を のせる → 岩が ころがったら ばんざい
    const grip = { to: hand }
    const up = mixLimb(grip, { swing: 158, bend: 12 }, cheer)
    pose = { leftArm: up, rightArm: up, torso: 8 * pressK * (1 - cheer), head: -4 * cheer }
    lean = 10 * pressK * (1 - cheer)
    face = t < CHEER ? 'strain' : 'joy'
  }
  const hop = t >= CHEER + 0.3 ? Math.abs(wave(t - CHEER, 0.55)) * 2.4 * during(t, CHEER + 0.3, INK + 0.2, 0.15) : 0
  const props = { x, y: GROUND, facing, squash, build: 'adult', height: HEIGHT, look: { ...LOOKS.man, hat: 'straw', top: CLOTHES.yellow.top }, face, pose, lean, lift: hop } as const
  return { props, hand, pole }
}

/** 岩が どいた あとに、花が さく */
function Blossoms({ t }: SceneProps) {
  const base = ROLL + 0.8
  return (
    <>
      <Flower x={8} y={95.5} color="#f07f9e" grow={span(t, base, base + 0.5)} sway={wave(t, 1.6) * 3} />
      <Flower x={15} y={96} color="#ffd24a" grow={span(t, base + 0.15, base + 0.65)} sway={wave(t, 1.6, 0.3) * 3} size={0.9} />
      <Flower x={21} y={95.5} color="#ffffff" grow={span(t, base + 0.3, base + 0.8)} sway={wave(t, 1.6, 0.6) * 3} size={0.8} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const man = manAt(t)
  const rig = personRig(man.props)
  const head = rig.world.head
  const facingDir = man.props.facing === 'right' ? 1 : -1
  // 岩が もちあがった 高さ(ぼうの さき が 地面から うく 高さ)
  const tipRise = Math.max(0, GROUND + 1 - man.pole.tip[1])
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone />
        <Layer opacity={span(t, 0.2, 0.5)}>
          <Pole shape={man.pole} />
        </Layer>
        <Boulder t={t} tipRise={t < PRESS ? 0 : tipRise} />
        <Blossoms t={t} />
        <Dust x={9} y={96} p={span(t, ROLL + 0.55, ROLL + 1.15)} reach={9} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.1)}>
          <Person {...man.props} />
          <Notice x={head[0] + facingDir * 5} y={head[1] - 2} r={4} show={during(t, SEE, SEE + 0.5, 0.1) + during(t, FETCH - 0.05, FETCH + 0.4, 0.1)} dir={facingDir} />
          <Sweat t={t} x={head[0] - facingDir * 3} y={head[1] - 5} show={during(t, PUSH + 0.3, GIVE_UP + 0.4, 0.2)} dir={-facingDir} />
          <Sigh x={head[0] + facingDir * 4} y={head[1] + 4} p={span(t, GIVE_UP + 0.1, TURN1 + 0.2, easeOut)} show={during(t, GIVE_UP + 0.1, TURN1 + 0.2, 0.15)} dir={facingDir} />
        </Layer>
        {t > ROLL + 1 ? <Butterfly x={14 + wave(t, 2.4) * 9} y={82 + wave(t, 1.7) * 4} t={t} /> : null}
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
    { at: 0, label: 'おもい 岩が みちを ふさぐ', sound: 'pop' },
    { at: SEE, label: '村の人が 来て、はっと する' },
    { at: PUSH, label: '手で おすが、ぴくりとも しない', sound: 'pop' },
    { at: FETCH, label: '長い ぼうに 気づく' },
    { at: CARRY, label: 'ぼうを かついで 岩の ほうへ' },
    { at: PRESS, label: 'ぼうで ぐっと おす。岩が ごろん', sound: 'pop' },
    { at: CHEER, label: '大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '功 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
