/*
 * 開(あける): こどもが 門の かんぬきを 両手で はずして、ぎいっと 門を あける。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … 門の ひだりの はしら
 *   2・3・4画目    … ひだりの とびら(かざりの こうし)
 *   5画目(丨)      … 右の とびらの ひだりがわ(かざりの こうし)
 *   6画目(亅)      … 右の はしら と 右の とびら の ふち
 *   7・8画目       … 右の とびらの かざりの こうし
 *   9画目(一)      … 両方の とびらを つなぐ 鉄の おび
 *   10画目(一)     … こどもが はずす かんぬき(とびらを とめる ぼう)
 *   11画目(ノ)     … ひだりの とびらの ななめの 鉄の ほきょう
 *   12画目(丨)     … 右の とびらの たての 鉄の おび
 *
 * ながれ
 *   門が 立つ → こどもが あるいてきて 門を おす → ひらかない(こまる)
 *   → 「はっ」かんぬきが かかっていた → 両手で もちあげて はずし、ごとん と おろす
 *   → もういちど おすと、ぎいっと 門が あいて、中から 小鳥が とびだす。こどもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「開」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, holdPose, mixLimb, Notice, PALETTE, Person, personRig, posture, Question, shade, Sigh, Sweat, turnAround, walkDepth, type Placement } from '../sceneFigures'

const CHAR = '開'

/** くぎり の時間(秒) */
const WALK = 0.9
const PUSH = 2.4
/** こまって、こちらを むく */
const TURN_WORRY = 3.2
/** かんぬきに 気づいて、門へ むきなおる */
const TURN_NOTICE = 4.3
const GRAB = 4.9
const LIFT = 5.2
const DROP = 5.9
const OPEN = 6.4
/** うれしくて、こちらを むく */
const TURN_JOY = 7.3
const INK = 8.3
const DONE = 11.0
const DURATION = 11.6

const GROUND = 96
/** こども の 足もと の x(門の まんなか) */
const KID_X = 54.5
const KID_HEIGHT = 44
/** 門の とびらの はし と あわせめ */
const DOOR_LEFT = 20
const DOOR_RIGHT = 89
const SEAM = 54.5
const DOOR_TOP = 13
/** かんぬき の はば と あつみ */
const BAR_WIDTH = 40
const BAR_THICK = 4.6

const WOOD = '#c99564'
const WOOD_DARK = '#6e4a30'
const IRON = '#4b5160'
const IRON_LIGHT = '#6f7686'

/** うしろむき で かんぬきを もつ ときの 手の いちと うで(うで は 体の おくに かくれる) */
const STAND: Placement = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'back', pose: {} }
const HOLD = holdPose(STAND, 'chest', BAR_WIDTH)

/** かんぬき が はまって いる ときの 高さ(こどもの むね の あたり) */
const BAR_Y = HOLD.at[1]
const BAR_RESTING = 93

/** とびら の 形。 side は ひだり か 右。open は 0(しまっている)〜1(ひらいた) */
function Door({ side, open, dx }: { readonly side: 'left' | 'right'; readonly open: number; readonly dx: number }) {
  const left = side === 'left'
  const hinge = left ? DOOR_LEFT : DOOR_RIGHT
  const x0 = left ? DOOR_LEFT : SEAM
  const x1 = left ? SEAM : DOOR_RIGHT
  const planks = left ? [27, 34, 41, 48] : [61, 68, 75, 82]
  const clip = left ? 'k958b-clip-left' : 'k958b-clip-right'
  // ひらくと、おくへ まわって ほそく 見える。あいだ は 少し くらく
  const squeeze = 1 - 0.76 * open
  return (
    <Layer x={dx} scaleX={squeeze} origin={[hinge, 60]}>
      <defs>
        <clipPath id={clip}>
          <rect x={x0} y={DOOR_TOP} width={x1 - x0} height={GROUND - DOOR_TOP} />
        </clipPath>
      </defs>
      <rect x={x0} y={DOOR_TOP} width={x1 - x0} height={GROUND - DOOR_TOP} fill={WOOD} />
      {/* いたの つなぎめ */}
      <path d={planks.map((x) => `M${x} ${DOOR_TOP + 24} V${GROUND}`).join(' ')} stroke={shade(WOOD, 0.82)} strokeWidth="0.9" fill="none" />
      {/* かざりの こうし(画の線) */}
      {(left ? [2, 3, 4] : [5, 7, 8]).map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={2.4} />
      ))}
      {!left && <path d="M89.7 14 V92" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" fill="none" />}
      <rect x={left ? 22.5 : 66.5} y={DOOR_TOP + 15} width={left ? 19.5 : 20} height="9" fill="#2e2a2a" opacity="0.18" />
      {/* 鉄の おび(画 9・11・12)。9は とびらの あわせめ で 左右に わけて 描く */}
      <g clipPath={`url(#${clip})`}>
        <Bone char={CHAR} n={9} color={IRON} width={3} />
        {left ? <Bone char={CHAR} n={11} color={IRON} width={3} /> : <Bone char={CHAR} n={12} color={IRON} width={3} />}
        <Bone char={CHAR} n={9} color={IRON_LIGHT} width={0.8} />
      </g>
      {/* かんぬき を うける かなぐ */}
      <rect x={left ? 35.5 : 71.5} y={BAR_Y - 4.6} width="4.2" height="9.2" rx="1.2" fill={IRON} />
      {/* あわせめ の かげ */}
      <line x1={left ? SEAM - 0.5 : SEAM + 0.5} y1={DOOR_TOP} x2={left ? SEAM - 0.5 : SEAM + 0.5} y2={GROUND} stroke={shade(WOOD, 0.7)} strokeWidth="1" />
      {open > 0 && <rect x={x0} y={DOOR_TOP} width={x1 - x0} height={GROUND - DOOR_TOP} fill="#2e2a2a" opacity={0.18 * open} />}
    </Layer>
  )
}

/** 門の むこう の にわ。あいた ときに 見える あかるい ところ */
function Yard({ open }: { readonly open: number }) {
  return (
    <>
      <rect x={DOOR_LEFT} y={DOOR_TOP} width={DOOR_RIGHT - DOOR_LEFT} height={GROUND - DOOR_TOP} fill="#fff3bf" />
      <rect x={DOOR_LEFT} y="64" width={DOOR_RIGHT - DOOR_LEFT} height="33" fill="#b6e39c" />
      <path d="M46 97 L63 97 L58.5 66 L50.5 66 Z" fill="#ead6a2" />
      {/* とおくの 木 */}
      <rect x="69" y="52" width="2.4" height="14" fill={PALETTE.bark} />
      <circle cx="70.2" cy="48" r="7" fill={PALETTE.leaf} />
      <circle cx="37" cy="62" r="5.4" fill={PALETTE.leafDark} />
      <circle cx="38" cy="60" r="4" fill={PALETTE.leaf} />
      {/* あいたら ひかが さしこむ */}
      <ellipse cx={SEAM} cy="70" rx="26" ry="30" fill="#ffffff" opacity={0.35 * open} />
    </>
  )
}

/** 門 ぜんたい(はしら・やね・かべ・とびら)。 id は ほかの 場面と かさならない ように */
function Gate({ rise, open, dx }: { readonly rise: number; readonly open: number; readonly dx: number }) {
  return (
    <Layer scaleY={rise} origin={[54.5, GROUND]} opacity={Math.min(1, rise * 2)}>
      {/* ひくい かべ */}
      <rect x="0" y="72" width="19" height="25" fill="#d9ccb4" />
      <rect x="90" y="72" width="19" height="25" fill="#d9ccb4" />
      <rect x="0" y="70" width="19" height="4" rx="1.6" fill="#b9ab90" />
      <rect x="90" y="70" width="19" height="4" rx="1.6" fill="#b9ab90" />
      <Yard open={open} />
      <Door side="left" open={open} dx={dx} />
      <Door side="right" open={open} dx={-dx} />
      {/* はしら(1画目 と 6画目) */}
      <Bone char={CHAR} n={1} color={WOOD_DARK} width={6.4} />
      <path d="M89.7 13 V96" stroke={WOOD_DARK} strokeWidth="6.4" fill="none" />
      <rect x="14" y="94" width="14" height="4" rx="1.6" fill="#a89a82" />
      <rect x="81" y="94" width="14" height="4" rx="1.6" fill="#a89a82" />
      {/* かわら の やね */}
      <path d="M12 12 Q54.5 4 97 12 L94 15 L15 15 Z" fill={PALETTE.roofTile} />
      <path d="M12 12 Q54.5 4 97 12" fill="none" stroke={PALETTE.roofTileLight} strokeWidth="1.2" strokeLinecap="round" />
      <rect x="15" y="14.6" width="79" height="2.2" fill={PALETTE.roofTileDark} />
    </Layer>
  )
}

/** かんぬき(10画目)。x は まんなか、y は ぼうの まんなか */
function Bar({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <rect x={x - BAR_WIDTH / 2} y={y - BAR_THICK / 2} width={BAR_WIDTH} height={BAR_THICK} rx="2.3" fill="#6b4a33" />
      <rect x={x - BAR_WIDTH / 2 + 2} y={y - BAR_THICK / 2 + 0.6} width={BAR_WIDTH - 4} height="1.1" rx="0.55" fill="#a2754f" />
    </g>
  )
}

/** かんぬき の 高さ: とめて ある → もちあげ → おちて ごとん → すこし はねる */
function barY(t: number): number {
  const lift = easeOut(span(t, LIFT, LIFT + 0.45)) * 7
  const fall = easeIn(span(t, DROP, DROP + 0.32))
  const falling = BAR_Y - lift + (BAR_RESTING - (BAR_Y - 7)) * fall
  const bounce = Math.sin(span(t, DROP + 0.32, DROP + 0.62) * Math.PI) * 1.6
  return falling - bounce
}

/** こども の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'surprised' | 'joy'; readonly squash?: number } {
  const come = walkDepth(t, { from: [KID_X, 108], to: [KID_X, GROUND + 1], start: WALK, end: PUSH, build: 'child', height: 52, toHeight: KID_HEIGHT })
  const toWorry = turnAround(t, TURN_WORRY, 'back', 'front', 0.3, 'right')
  const toNotice = turnAround(t, TURN_NOTICE, 'front', 'back', 0.3, 'right')
  const toJoy = turnAround(t, TURN_JOY, 'back', 'front', 0.3, 'right')
  const turn = t >= TURN_JOY ? toJoy : t >= TURN_NOTICE ? toNotice : t >= TURN_WORRY ? toWorry : {}
  // うで: 門を おす(おくへ のばす)→ たらす → かんぬき を もつ → はなす → さいごに ばんざい
  const hang = { swing: 8, bend: 6 }
  const grip = mixLimb(hang, HOLD.pose.leftArm ?? hang, span(t, GRAB, GRAB + 0.4, easeOut))
  const release = span(t, DROP - 0.05, DROP + 0.3)
  const holding = mixLimb(grip, hang, release)
  const joy = t >= TURN_JOY
  const arm = joy ? mixLimb(hang, posture('banzai', 'front').leftArm ?? hang, span(t, TURN_JOY + 0.5, TURN_JOY + 0.9, backOut)) : holding
  const worry = t >= TURN_WORRY && t < TURN_NOTICE
  const shrug = worry ? { swing: 18 + wave(t, 0.5) * 6, bend: 30 } : arm
  const hop = joy ? Math.abs(wave(t - TURN_JOY - 0.8, 0.6)) * 2.4 * during(t, TURN_JOY + 0.8, INK, 0.2) : 0
  const face = joy ? 'joy' : worry ? 'worried' : t >= TURN_NOTICE ? 'surprised' : 'normal'
  return { ...come, ...turn, y: come.y, lift: hop, pose: { ...come.pose, leftArm: shrug, rightArm: shrug, head: worry ? wave(t, 0.7) * 5 : 0 }, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const rise = span(t, 0, 0.7, backOut)
  const open = easeInOut(span(t, OPEN, OPEN + 1.0))
  // ひらかない とき の がたがた
  const shake = wave(t, 0.22) * 0.3 * during(t, PUSH + 0.3, TURN_WORRY, 0.15)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, facing: kid.facing })
  const head = rig.world.head
  const barOn = t < DROP + 0.3
  // 小鳥: とびらが あくと 中から とびだす
  const fly = span(t, OPEN + 0.5, OPEN + 1.9, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Gate rise={Math.max(0.0001, rise)} open={open} dx={shake} />
        {rise > 0.9 && <Bar x={KID_X} y={barY(t)} />}
        {/* かんぬき は こどもの むこう がわ(門の ほう)に おちる。ごとん と 地面 */}
        {!barOn && (
          <>
            <Dust x={KID_X - BAR_WIDTH / 2} y={BAR_RESTING + 2} p={span(t, DROP + 0.3, DROP + 0.9)} reach={7} />
            <Dust x={KID_X + BAR_WIDTH / 2} y={BAR_RESTING + 2} p={span(t, DROP + 0.3, DROP + 0.9)} reach={7} />
          </>
        )}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} look={{ hairStyle: 'short', hair: PALETTE.hair, skin: PALETTE.skin, top: '#f2a93b', bottom: '#4a6fa5', shoes: '#7a4a2e' }} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 3} show={during(t, PUSH + 0.3, TURN_WORRY + 0.5, 0.2)} />
          <Question x={head[0] + 7} y={head[1] - 9} show={during(t, TURN_WORRY + 0.5, TURN_NOTICE, 0.2)} t={t} size={7} />
          <Sigh x={head[0] - 7} y={head[1] + 4} p={span(t, TURN_WORRY + 0.4, TURN_NOTICE, easeOut)} show={during(t, TURN_WORRY + 0.4, TURN_NOTICE, 0.2)} dir={-1} />
          <Notice x={head[0]} y={head[1] - 3} r={7} show={during(t, TURN_NOTICE + 0.5, GRAB + 0.2, 0.15)} />
        </Layer>
        {fly > 0 && <Bird x={KID_X + 8 + fly * 40} y={66 - fly * 52 - Math.sin(fly * Math.PI) * 4} t={t} flying size={1} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05} origin={[54.5, 54.5]}>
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
    { at: 0, label: '門が 立つ', sound: 'pop' },
    { at: WALK, label: 'こどもが あるいてくる' },
    { at: PUSH, label: '門を おすが ひらかない' },
    { at: TURN_NOTICE, label: 'かんぬきに 気づく', sound: 'pop' },
    { at: LIFT, label: '両手で かんぬきを はずす' },
    { at: OPEN, label: 'ぎいっと 門が あく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '開 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
