/*
 * 節(ふし・せつ): パンダが 竹の ふしに 足を かけて のぼる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(竹)   … 竹の てっぺんの はっぱ(1・4・6 は たれた はっぱ、2・5 は えだ)
 *                      4画目 の はっぱは パンダが つかんで たべる
 *   7〜11画目      … 左の きった 竹の たば(はっぱが ない。7 が てっぺん、8・9 が ふし、10 が よこ)
 *   12画目         … パンダの せなか と おしり(竹に だきついて のぼる)
 *   13画目         … 竹の みき(たてに のびる)。ふしは この みきに ある
 *
 * ながれ
 *   竹が のびる → はらぺこの パンダが きった 竹の たばを みる(はっぱが ない)
 *   → うえを みあげると はっぱが ある → 竹に だきついて のぼる → ふしに 足を かける
 *   → うでを のばして はっぱを とる → もぐもぐ たべて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「節」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE, Sigh } from '../sceneFigures'

const CHAR = '節'

/** くぎり の時間(秒) */
const HUNGRY = 1.0
const LOOK_UP = 2.6
const CLIMB = 3.2
const LANDED = 5.4
const REACH = 5.7
const PICK = 6.8
const EAT = 7.2
const INK = 8.6
const DONE = 11.4
const DURATION = 12

const GROUND = 96
/** 竹の みき の x(13画目) */
const STALK_X = 64
/** パンダが ふしに 足を かけた ときの 足もと の y */
const NODE_Y = 78
/** 竹の ふし の 高さ(みきに 5つ) */
const NODES = [92, 78, 64, 50, 36]

const BAMBOO = '#6fbf73'
const BAMBOO_DARK = '#4a9a56'
const BAMBOO_LIGHT = '#a6dfa4'
const PANDA_WHITE = '#fbfbf8'
const PANDA_SHADE = '#e4e4de'
const PANDA_BLACK = '#33302e'

type Point = readonly [number, number]

/** ほね の 2本の ぼね(かた→ひじ→手)を 手先から 求める。ひじは 外(うしろ)がわ へ まがる */
function twoBone(shoulder: Point, hand: Point, upper: number, lower: number): readonly [Point, Point, Point] {
  const dx = hand[0] - shoulder[0]
  const dy = hand[1] - shoulder[1]
  const dist = Math.min(Math.hypot(dx, dy), upper + lower - 0.01)
  const a = (upper * upper - lower * lower + dist * dist) / (2 * dist)
  const h = Math.sqrt(Math.max(0, upper * upper - a * a))
  const ux = dx / (Math.hypot(dx, dy) || 1)
  const uy = dy / (Math.hypot(dx, dy) || 1)
  // 手先の むきの 右がわ(うしろ = 画面の みぎ・した)へ ひじ を 出す
  const elbow: Point = [shoulder[0] + ux * a - uy * h, shoulder[1] + uy * a + ux * h]
  const end: Point = [shoulder[0] + ux * dist, shoulder[1] + uy * dist]
  return [shoulder, elbow, end]
}

function Limb({ points, width }: { readonly points: readonly [Point, Point, Point]; readonly width: number }) {
  const [a, b, c] = points
  return <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}`} fill="none" stroke={PANDA_BLACK} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

/** 竹: みき・ふし・はっぱ。 みきは 下から のびる */
function Bamboo({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.2
  const picked = span(t, PICK - 0.2, PICK + 0.2)
  return (
    <>
      <ellipse cx={STALK_X} cy="97.8" rx={9 * grow} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0.001, grow)} origin={[STALK_X, GROUND + 3]}>
        {/* みき(13画目の 上へ のびた ところ) */}
        <path d={`M${STALK_X} 100 L${STALK_X} 10`} stroke={BAMBOO} strokeWidth="4.6" strokeLinecap="round" />
        <path d={`M${STALK_X - 1.2} 98 L${STALK_X - 1.2} 14`} stroke={BAMBOO_LIGHT} strokeWidth="1" strokeLinecap="round" opacity="0.8" />
        <Bone char={CHAR} n={13} color={BAMBOO} width={4.6} />
        {NODES.map((y) => (
          <rect key={y} x={STALK_X - 3.6} y={y - 1} width="7.2" height="2.2" rx="1.1" fill={BAMBOO_DARK} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[STALK_X, 14]} rotate={sway}>
        <Bone char={CHAR} n={2} color={BAMBOO_DARK} width={1.8} />
        <Bone char={CHAR} n={5} color={BAMBOO_DARK} width={1.8} />
        {[1, 3, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={3.4} />
        ))}
        <Bone char={CHAR} n={4} color={PALETTE.leaf} width={3.8} opacity={1 - picked} />
        <Bone char={CHAR} n={4} color={PALETTE.leafLight} width={1} opacity={1 - picked} />
      </Layer>
    </>
  )
}

/** きった 竹の たば(7〜11画目)。はっぱが ない ので パンダは たべられない */
function CutBundle({ t }: SceneProps) {
  const rise = span(t, 0.3, 0.9, backOut)
  return (
    <Layer scaleY={Math.max(0.001, rise)} origin={[36, 95]}>
      {[27, 37.5, 47.5].map((x, i) => (
        <g key={x}>
          <rect x={x - 5} y={41.5 + (i === 1 ? 1.5 : 0)} width="10" height={53 - (i === 1 ? 1.5 : 0)} rx="1.6" fill={i === 1 ? BAMBOO : BAMBOO_LIGHT} />
          <rect x={x - 5} y={41.5 + (i === 1 ? 1.5 : 0)} width="2.4" height={53 - (i === 1 ? 1.5 : 0)} fill={BAMBOO_DARK} opacity="0.25" />
          {[52.4, 64.4].map((y) => (
            <rect key={y} x={x - 5.4} y={y - 1.1} width="10.8" height="2.2" rx="1.1" fill={BAMBOO_DARK} />
          ))}
        </g>
      ))}
      {/* たばねる なわ */}
      <path d="M21 79 L53 79 M21 82.5 L53 82.5" stroke={PALETTE.bark} strokeWidth="1.6" strokeLinecap="round" />
    </Layer>
  )
}

type PandaFace = 'sad' | 'surprised' | 'joy' | 'normal'

/** パンダの 顔(左むき)。head は あたまの まんなか。tilt は うえを むく かたむき(度) */
function PandaHead({ x, y, tilt, face, chew }: { readonly x: number; readonly y: number; readonly tilt: number; readonly face: PandaFace; readonly chew: number }) {
  const jaw = Math.abs(chew) * 1.2
  return (
    <g transform={`translate(${x} ${y}) rotate(${-tilt} 0 8)`}>
      {/* うしろの 耳 と まえの 耳 */}
      <circle cx="5.6" cy="-7" r="3.2" fill={PANDA_BLACK} />
      <circle cx="-1.6" cy="-8" r="3" fill={PANDA_BLACK} />
      <ellipse cx="0" cy="0" rx="9" ry="8" fill={PANDA_WHITE} />
      <ellipse cx="2.4" cy="3.6" rx="6" ry="3.6" fill={PANDA_SHADE} opacity="0.6" />
      {/* 目の まわり の くろい ところ */}
      <ellipse cx="-3.2" cy="-0.8" rx="2.5" ry="3.3" fill={PANDA_BLACK} transform="rotate(25 -3.2 -0.8)" />
      <ellipse cx="3.2" cy="-1" rx="2.2" ry="3" fill={PANDA_BLACK} transform="rotate(-20 3.2 -1)" opacity="0.9" />
      {face === 'joy' ? (
        <>
          <path d="M-4.6 -1.2 Q-3.2 -3 -1.8 -1.2" fill="none" stroke={PANDA_WHITE} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M1.8 -1.3 Q3.2 -3 4.6 -1.3" fill="none" stroke={PANDA_WHITE} strokeWidth="0.9" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="-3.3" cy={face === 'surprised' ? -1.4 : -0.6} r={face === 'surprised' ? 1.2 : 0.95} fill={PANDA_WHITE} />
          <circle cx="3.2" cy={face === 'surprised' ? -1.4 : -0.8} r={face === 'surprised' ? 1.1 : 0.9} fill={PANDA_WHITE} />
        </>
      )}
      {face === 'sad' && <path d="M-6 -4.8 L-1.4 -3.6 M6 -4.8 L1.6 -3.6" stroke={PANDA_BLACK} strokeWidth="0.9" strokeLinecap="round" />}
      {/* はな と くち */}
      <ellipse cx="-7.2" cy="2.6" rx="2.1" ry="1.5" fill={PANDA_BLACK} />
      {face === 'joy' ? (
        <path d={`M-6 4.4 Q-3 ${6.6 + jaw} 0 4.6`} fill="none" stroke={PANDA_BLACK} strokeWidth="0.9" strokeLinecap="round" />
      ) : face === 'sad' ? (
        <path d="M-5.4 6 Q-3 4.4 -0.8 6" fill="none" stroke={PANDA_BLACK} strokeWidth="0.9" strokeLinecap="round" />
      ) : face === 'surprised' ? (
        <ellipse cx="-4" cy="5.6" rx="1.2" ry="1.5" fill={PANDA_BLACK} />
      ) : (
        <path d="M-5.6 5 Q-3 6.2 -0.6 5" fill="none" stroke={PANDA_BLACK} strokeWidth="0.9" strokeLinecap="round" />
      )}
      <circle cx="-0.6" cy="3.6" r="1.5" fill="#ffb3b3" opacity="0.7" />
    </g>
  )
}

/** パンダの 手の 場所(かた は あたまの した)。時間で 場面の きまり を 返す */
function pandaPlan(t: number) {
  const pop = span(t, 0.7, 1.2, backOut)
  const climb = span(t, CLIMB, LANDED - 0.2, easeInOut)
  // 地面(足もと 96)から ふし(78)まで。のぼる あいだ 足と 手を こうごに 動かす
  const lift = (GROUND - NODE_Y) * climb
  const hug = t < CLIMB ? 0 : t < LANDED ? 1 : 0
  const step = hug * wave(t, 0.7)
  const reach = span(t, REACH, PICK - 0.3, easeInOut)
  const bite = span(t, PICK + 0.1, EAT, easeInOut)
  const eating = t >= EAT && t < INK - 0.4
  return { pop, climb, lift, step, reach, bite, eating }
}

function Panda({ t }: SceneProps) {
  const plan = pandaPlan(t)
  if (plan.pop <= 0) return null
  const rest = GROUND - NODE_Y
  const oy = rest - plan.lift
  // 体: 竹に だきつく たちすがた(左むき)。みき の みぎがわ
  const bodyX = 76.5
  const bodyY = 56 + oy
  const shoulder: Point = [bodyX - 5, bodyY - 8]
  const hip: Point = [bodyX + 1, bodyY + 12]
  const chew = plan.eating ? wave(t, 0.34) : 0
  const bob = plan.eating ? chew * 0.5 : 0
  const hungry = span(t, HUNGRY, HUNGRY + 0.3) * (1 - span(t, LOOK_UP, LOOK_UP + 0.2))
  const sees = t >= LOOK_UP
  const face: PandaFace = t >= PICK + 0.2 ? 'joy' : t >= LOOK_UP && t < LOOK_UP + 0.5 ? 'surprised' : t >= LOOK_UP ? 'normal' : 'sad'
  const tilt = mix(t, LOOK_UP, LOOK_UP + 0.5, 0, 22, easeOut) * (1 - span(t, PICK, PICK + 0.6) * 0.6)

  // 手の 目あて: はじめ は おなか(はらぺこ)→ 竹に だきつく → はっぱ → くち
  const belly: Point = [bodyX - 4, bodyY + 3]
  const trunkHold: Point = [STALK_X + 1.2, 52 + oy + plan.step * 3]
  const leafTip: Point = [56, 29]
  const mouth: Point = [bodyX - 9.4, 40 + oy]
  const toStalk = mix(t, CLIMB - 0.3, CLIMB, 0, 1)
  const hungryHand = belly
  const idleHand: Point = [hungryHand[0] + (trunkHold[0] - hungryHand[0]) * toStalk, hungryHand[1] + (trunkHold[1] - hungryHand[1]) * toStalk]
  const toLeaf: Point = [idleHand[0] + (leafTip[0] - idleHand[0]) * plan.reach, idleHand[1] + (leafTip[1] - idleHand[1]) * plan.reach]
  const front: Point = plan.bite > 0 ? [toLeaf[0] + (mouth[0] - toLeaf[0]) * plan.bite, toLeaf[1] + (mouth[1] - toLeaf[1]) * plan.bite] : toLeaf
  // うしろの うで は 竹を つかんだ まま(のぼる とき だけ こうごに うごく)
  const backHand: Point = [STALK_X + 1.4, 58 + oy - plan.step * 3 + (t < CLIMB - 0.3 ? 10 : 0)]
  const backArm = twoBone([shoulder[0] + 2.5, shoulder[1] + 1], t < CLIMB - 0.3 ? [bodyX + 8, bodyY + 4] : backHand, 10, 10)
  const frontArm = twoBone(shoulder, front, 10.5, 10.5)

  // 足: ふしに かかる まで、竹に そって こうごに ふむ。さいごは ふしの 上
  const footY = plan.climb < 1 ? GROUND + 0.2 - plan.lift : NODE_Y
  const footBack: Point = [STALK_X + 3.4, footY - 2.2 - plan.step * 1.5]
  const footFront: Point = [STALK_X + 3.2, footY + (plan.climb > 0 && plan.climb < 1 ? 4 * plan.step : 0)]
  const legBack = twoBone([hip[0] + 2, hip[1]], [Math.max(footBack[0], hip[0] - 8), footBack[1]], 8, 8)
  const legFront = twoBone(hip, [Math.max(footFront[0], hip[0] - 9), footFront[1]], 9, 9)

  return (
    <Layer scale={Math.max(0.001, plan.pop)} origin={[bodyX, GROUND]} opacity={Math.min(1, plan.pop * 2)}>
      <g transform={`translate(0 ${bob})`}>
        {/* うしろの 足 と うで */}
        <Limb points={legBack} width={5.6} />
        <Limb points={backArm} width={4.8} />
        {/* ひだり(まえ)の 足 */}
        <Limb points={legFront} width={6.2} />
        {/* どう: 白い おなか と くろい かた の おび */}
        <ellipse cx={bodyX} cy={bodyY} rx="12" ry="17" fill={PANDA_WHITE} />
        <ellipse cx={bodyX + 3} cy={bodyY + 3} rx="8" ry="13" fill={PANDA_SHADE} opacity="0.55" />
        <path d={`M${bodyX - 10.5} ${bodyY - 8} Q${bodyX} ${bodyY - 13.5} ${bodyX + 11.5} ${bodyY - 7} L${bodyX + 10} ${bodyY - 1} Q${bodyX} ${bodyY - 6} ${bodyX - 9.4} ${bodyY - 2} Z`} fill={PANDA_BLACK} />
        <PandaHead x={bodyX - 1.6} y={bodyY - 19.5} tilt={tilt} face={face} chew={chew} />
        <Limb points={frontArm} width={5.2} />
        {/* たべかけの はっぱ */}
        {plan.bite > 0 && t < INK + 0.2 && (
          <path
            d="M0 0 Q-1.6 -3.4 -0.2 -8 Q2.4 -4 0 0 Z"
            fill={PALETTE.leaf}
            transform={`translate(${front[0] + 1} ${front[1] - 0.5}) rotate(${-20 + chew * 10}) scale(${Math.max(0, 1 - span(t, EAT, INK - 0.8) * 0.85)})`}
          />
        )}
      </g>
      <Hearts t={t} x={bodyX - 15} y={bodyY - 26} show={during(t, EAT + 0.4, INK - 0.3, 0.3)} />
      <Sigh x={bodyX - 15} y={bodyY - 14} p={span(t, HUNGRY + 0.2, LOOK_UP, easeOut)} show={hungry} />
      <Notice x={bodyX - 3} y={bodyY - 31} r={4} show={during(t, LOOK_UP, LOOK_UP + 0.7, 0.15)} dir={-1} />
      {/* 手が ふしに とどいた しゅんかん の わっか */}
      <circle cx={STALK_X} cy={NODE_Y} r={2 + span(t, LANDED - 0.2, LANDED + 0.4) * 6} fill="none" stroke={BAMBOO_LIGHT} strokeWidth="1.2" opacity={during(t, LANDED - 0.2, LANDED + 0.5, 0.1) * 0.9} />
      {sees ? null : null}
    </Layer>
  )
}

/** たべる ときに ちる はっぱの かけら */
function Crumbs({ t }: SceneProps) {
  const show = during(t, EAT + 0.3, INK - 0.5, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.leafLight}>
      {[0, 0.5, 1].map((o, i) => {
        const p = (((t - EAT) / 0.9 + o) % 1 + 1) % 1
        return <circle key={o} cx={66 - p * 5 - i * 1.5} cy={46 + p * 22} r={0.7 + i * 0.1} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 10]} clouds={[[-6, 52, 0.8]]} />
        <CutBundle t={t} />
        <Bamboo t={t} />
        <Panda t={t} />
        <Crumbs t={t} />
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
    { at: 0, label: '竹が のびる', sound: 'pop' },
    { at: HUNGRY, label: 'はらぺこの パンダ。きった 竹には はっぱが ない' },
    { at: LOOK_UP, label: 'うえに はっぱが ある', sound: 'pop' },
    { at: CLIMB, label: '竹に だきついて のぼる' },
    { at: LANDED, label: 'ふしに 足を かける', sound: 'pop' },
    { at: PICK, label: 'はっぱを とって もぐもぐ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '節 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
