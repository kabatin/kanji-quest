/*
 * 飼(かう): 学校の うさぎ。かかりの子が まいにち にんじんを あげて、だいじに せわを する。
 *
 * ほね(画と絵の対応)
 *   飠(たべもの)の 8画 … 左がわ。かかりの子の あたま・どう・あし・うで が、
 *                        にんじんを さし出す しぐさ と だいたい 重なる
 *                        (7画目の たて線 = 子の どう と あし)
 *   司(し)の 5画      … 右がわ。うさぎ小屋(9画目の わく = 小屋の かべ・やね)と、
 *                        その中の うさぎ(11〜13画目)
 *
 * ながれ
 *   小屋の中で、おなかを すかせた うさぎ(みみが たれて、しょんぼり)
 *   → かかりの子が にんじんを もって いそいで やってくる
 *   → 小屋の とびら を あけて、えさばち に にんじんを いれてあげる
 *   → うさぎは みみを ぴんと立てて ぴょんと よってきて、むしゃむしゃ
 *   → 子は にっこり(ハートが ふわり)。うさぎも ごきげんで ひとはね
 *   → ほね が ひかって、絵が うすくなり、字「飼」が のこる
 *
 * 人は Person(あるきは walk)。うさぎ・にんじん・小屋 は ここで 小さな関数に して描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '飼'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
/** 手を とびらへ のばす → とびらが あく → にんじんを いれる → 手を もどす */
const REACH = 2.8
const DOOR = 3.0
const TOSS = 3.25
const TOSS_END = 3.7
const BACK = 3.9
const EAT = 3.9
const HAPPY = 5.3
const INK = 6.0
const DONE = 9.1
const DURATION = 10

const GROUND = 96
const KID_X = 31
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 小屋(9画目の わく が かべ と やね) ───── */
const HUT_LEFT = 52
const HUT_RIGHT = 92
const FLOOR_Y = 90
/** まどの わく(うさぎが 見える ところ) */
const WIN = { l: 56, r: 88, t: 58, b: FLOOR_Y - 1 }
/** とびら は まどの 左がわ。ちょうつがい が 左はし */
const DOOR_W = 14
const DOOR_HAND: Pt = [WIN.l + 1, 71]
const BOWL: Pt = [60, FLOOR_Y - 1.2]

const WOOD = '#d9a86c'
const WOOD_DARK = '#a5764b'
const WIRE = '#6a5646'
const ROOF = '#c75b4a'
const ROOF_DARK = '#a64a3c'

function Hut({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={rise} origin={[72, GROUND]} opacity={span(t, 0, 0.15)}>
      <rect x={HUT_LEFT + 2} y={FLOOR_Y + 1} width="3.4" height={GROUND - FLOOR_Y - 1} fill={WOOD_DARK} />
      <rect x={HUT_RIGHT - 5.4} y={FLOOR_Y + 1} width="3.4" height={GROUND - FLOOR_Y - 1} fill={WOOD_DARK} />
      <rect x={HUT_LEFT} y="44" width={HUT_RIGHT - HUT_LEFT} height={FLOOR_Y + 2 - 44} rx="1.2" fill={WOOD} />
      {/* まどの 中(うさぎ小屋の 中) */}
      <rect x={WIN.l} y={WIN.t} width={WIN.r - WIN.l} height={WIN.b - WIN.t} fill="#8a6a4a" />
      <rect x={WIN.l} y={WIN.b - 3} width={WIN.r - WIN.l} height="3" fill="#e8cf8a" />
      <path d={`M${HUT_LEFT - 3} 47 L72 25 L${HUT_RIGHT + 3} 47 Z`} fill={ROOF} />
      <path d={`M${HUT_LEFT - 3} 47 L${HUT_RIGHT + 3} 47 L${HUT_RIGHT + 1.8} 44.4 L${HUT_LEFT - 1.8} 44.4 Z`} fill={ROOF_DARK} />
      <circle cx="72" cy="39" r="3.2" fill="#8a6a4a" />
      <rect x={WIN.l - 1} y={WIN.t - 1} width={WIN.r - WIN.l + 2} height="1.2" fill={WOOD_DARK} />
      <rect x={WIN.l - 1} y={WIN.b} width={WIN.r - WIN.l + 2} height="1.4" fill={WOOD_DARK} />
    </Layer>
  )
}

/** うさぎ より 手前の あみ と とびら */
function HutFront({ t }: SceneProps) {
  const open = span(t, DOOR, DOOR + 0.4, easeInOut)
  const rise = span(t, 0, 0.5, backOut)
  const wire = []
  for (let x = WIN.l + DOOR_W + 3; x < WIN.r; x += 3.6) wire.push(<path key={x} d={`M${x} ${WIN.t} V${WIN.b}`} />)
  const doorBars = []
  for (let x = WIN.l + 3.4; x < WIN.l + DOOR_W - 1; x += 3.6) doorBars.push(<path key={x} d={`M${x} ${WIN.t} V${WIN.b}`} />)
  return (
    <Layer scaleY={rise} origin={[72, GROUND]} opacity={span(t, 0, 0.15)}>
      <g stroke={WIRE} strokeWidth="0.5" fill="none">
        {wire}
        <path d={`M${WIN.l + DOOR_W} ${WIN.t} V${WIN.b}`} strokeWidth="1" />
      </g>
      <Layer scaleX={1 - open * 0.88} origin={[WIN.l, 70]}>
        <g stroke={WIRE} strokeWidth="0.5" fill="none">
          {doorBars}
        </g>
        <rect x={WIN.l} y={WIN.t} width={DOOR_W} height="1.2" fill={WOOD_DARK} />
        <rect x={WIN.l} y={WIN.b - 1.2} width={DOOR_W} height="1.2" fill={WOOD_DARK} />
        <rect x={WIN.l + DOOR_W - 1.2} y={WIN.t} width="1.2" height={WIN.b - WIN.t} fill={WOOD_DARK} />
        <circle cx={WIN.l + DOOR_W - 2.4} cy="72" r="0.9" fill="#f2d16b" />
      </Layer>
    </Layer>
  )
}

/* ───── にんじん・えさばち ───── */

/** にんじん。x, y は まんなか。angle 0 で はっぱが 右、さきが 左 */
function Carrot({ x, y, angle = 0, size = 1 }: { readonly x: number; readonly y: number; readonly angle?: number; readonly size?: number }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path d="M-5.2 0 Q-4 -1.9 0 -1.9 L3 -1.9 Q3.8 0 3 1.9 L0 1.9 Q-4 1.9 -5.2 0 Z" fill="#f08a2c" />
      <path d="M-1.4 -1.2 h1.6 M0.4 1.1 h1.6" stroke="#d26f1c" strokeWidth="0.35" strokeLinecap="round" />
      <path d="M3 0 Q5 -1.8 6.4 -2.4 M3 0 Q5.4 0 7 0.2 M3 0 Q5 1.8 6.4 2.4" fill="none" stroke={PALETTE.leaf} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

function Bowl() {
  return (
    <>
      <path d={`M${BOWL[0] - 5} ${BOWL[1] - 2.4} H${BOWL[0] + 5} L${BOWL[0] + 3.6} ${BOWL[1] + 1.2} H${BOWL[0] - 3.6} Z`} fill="#7aa7d6" />
      <rect x={BOWL[0] - 5} y={BOWL[1] - 2.8} width="10" height="0.9" rx="0.4" fill="#a9c8ea" />
    </>
  )
}

/* ───── うさぎ ───── */

type RabbitMood = 'hungry' | 'alert' | 'eating' | 'happy'

/** うさぎ(左むき)。x は 体の まんなか、y は 足もと。ears 0 = ぴんと、1 = たれる */
function Rabbit({ x, y, t, mood, ears, bob = 0 }: { readonly x: number; readonly y: number; readonly t: number; readonly mood: RabbitMood; readonly ears: number; readonly bob?: number }) {
  const chew = mood === 'eating' ? Math.abs(wave(t, 0.34)) : 0
  const headDy = bob + (mood === 'eating' ? chew * 1.1 + 1.2 : 0)
  const earAngle = ears * 70 + 4
  return (
    <g transform={`translate(${x} ${y}) scale(1.35)`}>
      {/* しっぽ → うしろあし → 体 → まえあし → みみ → あたま の じゅん */}
      <circle cx="7.2" cy="-4" r="1.9" fill="#ffffff" />
      <ellipse cx="2.6" cy="-4.4" rx="6.8" ry="4.5" fill="#f4efe6" />
      <ellipse cx="4.4" cy="-3.7" rx="3.8" ry="3.4" fill="#e6ddd0" />
      <ellipse cx="3.2" cy="-0.8" rx="3.4" ry="1.2" fill="#f4efe6" />
      <rect x="-4.4" y="-4" width="2.2" height="4" rx="1.1" fill="#f4efe6" />
      <g transform={`translate(0 ${headDy})`}>
        {/* みみ は あたまの 上から 出て、たれると うしろ(右)へ たおれる */}
        <g transform={`rotate(${earAngle} -4.4 -10.4)`}>
          <ellipse cx="-4.4" cy="-14.6" rx="1.3" ry="4.3" fill="#f4efe6" />
          <ellipse cx="-4.4" cy="-14.4" rx="0.6" ry="3" fill="#f2a9b4" />
        </g>
        <ellipse cx="-5.6" cy="-8.2" rx="4" ry="3.4" fill="#f4efe6" />
        <ellipse cx="-9.2" cy="-7.6" rx="0.9" ry="0.7" fill="#e8808f" />
        <circle cx="-7.2" cy="-6.6" r="1" fill="#f2a9b4" opacity="0.7" />
        {mood === 'happy' ? (
          <path d="M-8.2 -8.8 Q-7.2 -10.2 -6.2 -8.8" fill="none" stroke="#3a2a22" strokeWidth="0.6" strokeLinecap="round" />
        ) : mood === 'hungry' ? (
          <path d="M-8 -8.7 H-6.2" stroke="#3a2a22" strokeWidth="0.6" strokeLinecap="round" />
        ) : (
          <circle cx="-7.1" cy="-8.8" r="0.7" fill="#3a2a22" />
        )}
        {mood === 'eating' && <path d={`M-9 ${-6.2 + chew * 0.8} h1.6`} stroke="#b9606c" strokeWidth="0.5" strokeLinecap="round" />}
      </g>
    </g>
  )
}

/** うさぎの 場所(x, 高さ)。おなかが すいて 小屋の おく → 子に 気づいて ぴょんと えさばちへ */
function rabbitAt(t: number): { readonly x: number; readonly y: number } {
  const REST_X = 76
  const BOWL_X = 69
  const hop1 = span(t, 2.55, 3.05)
  // まず 少し 手前へ、にんじんが 入ると もう1ど ぴょんと えさばち の そばへ
  const hop2 = span(t, TOSS_END - 0.1, TOSS_END + 0.4)
  const x = lerp(REST_X, 72, easeInOut(hop1)) + (BOWL_X - 72) * easeInOut(hop2)
  const air = Math.sin(hop1 * Math.PI) * 2.6 + Math.sin(hop2 * Math.PI) * 2.6
  const happyHop = Math.abs(Math.sin(span(t, HAPPY, HAPPY + 0.9) * Math.PI * 2)) * 2.4
  return { x, y: FLOOR_Y - 1 - air - happyHop }
}

/* ───── かかりの子 ───── */

function kidAt(t: number): PersonProps {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14, step: KID_HEIGHT * 0.38 })
  const hang: Limb = { swing: 3, bend: 8 }
  const carry = w.pose.leftArm ?? hang
  // にんじんを もつ 手は ぜんぶ 同じ 手(てまえの 左手)。のばす → もどす
  const reach = span(t, WALK_TO + 0.05, REACH, easeInOut)
  const back = span(t, BACK, BACK + 0.5, easeInOut)
  const leftArm = mixLimb(mixLimb(carry, { to: DOOR_HAND }, reach), hang, back)
  const smiling = t >= TOSS
  return {
    ...w,
    y: GROUND,
    look: { ...LOOKS.girl, hairStyle: 'ponytail' },
    face: smiling ? 'smile' : t < WALK_TO ? 'worried' : 'normal',
    gaze: 0,
    hairSway: wave(t, 0.4) * (w.moving ? 6 : 0),
    pose: { ...w.pose, leftArm, torso: 4 * reach * (1 - back) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head

  // にんじん: 手に もつ → えさばち へ ふわっと なげ入れる → ばち の中 で たべられて ちぢむ
  const toss = span(t, TOSS, TOSS_END, easeOut)
  const inBowl = t >= TOSS_END
  const carrotPos: Pt = inBowl ? [BOWL[0] - 0.4, BOWL[1] - 3.2] : [lerp(hand[0] + 1, BOWL[0] - 0.4, toss), lerp(hand[1], BOWL[1] - 3.2, toss) - Math.sin(toss * Math.PI) * 7]
  const carrotSize = inBowl ? 1 - 0.7 * span(t, EAT + 0.3, HAPPY, easeInOut) : 1
  const carrotAngle = inBowl ? 14 : lerp(-20, 14, toss)
  const showCarrot = span(t, WALK_FROM - 0.2, WALK_FROM) > 0

  const rb = rabbitAt(t)
  const noticed = span(t, 2.4, 2.6)
  const ears = (1 - noticed) * 0.9 + 0.0
  const earsNow = t >= HAPPY ? 0.1 : t >= EAT ? 0.25 : ears
  const mood: RabbitMood = t >= HAPPY ? 'happy' : t >= EAT + 0.2 ? 'eating' : t >= 2.4 ? 'alert' : 'hungry'

  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const rabbitHeadPos: Pt = [rb.x - 7.5, rb.y - 15]

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[22, 14]} clouds={[[96, 12, 0.7]]} tufts={[6, 100]} />
        <Hut t={t} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <Bowl />
          <Rabbit x={rb.x} y={rb.y} t={t} mood={mood} ears={earsNow} />
          {inBowl && <Carrot x={carrotPos[0]} y={carrotPos[1]} angle={carrotAngle} size={carrotSize} />}
        </Layer>
        <HutFront t={t} />
        <Sigh x={rabbitHeadPos[0] + 4} y={rabbitHeadPos[1] - 6} p={span(t, 1.0, 2.0)} show={during(t, 1.0, 2.3, 0.3)} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, WALK_FROM + 0.3, WALK_TO, 0.2)} />
          <Hearts t={t} x={head[0] + 4} y={head[1] - 8} show={during(t, TOSS_END + 0.3, HAPPY + 1, 0.3)} />
        </Layer>
        {showCarrot && !inBowl && <Carrot x={carrotPos[0]} y={carrotPos[1]} angle={carrotAngle} />}
        <Bird x={mix(t, 0.5, 3.0, 130, 100)} y={mix(t, 0.5, 3.0, 8, 26)} t={t} flying={t < 3.0} />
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
    { at: 0, label: '小屋の中で、うさぎが おなかを すかせている', sound: 'pop' },
    { at: WALK_FROM, label: 'かかりの子が にんじんを もって いそぐ' },
    { at: DOOR, label: 'とびら を あける', sound: 'pop' },
    { at: TOSS, label: 'えさばち に にんじんを いれる' },
    { at: EAT, label: 'うさぎが むしゃむしゃ。子も にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '飼 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
