/*
 * 委(まかせる): おじいさんが、かりとった いねの たばを、おんなの子に わたして「たのんだよ」。
 *
 * ほね(画と絵の対応)
 *   禾(いね)
 *   1画目(ノ)  … いねの ほが たれた ところ(先が おもくて、おじぎ している)
 *   2画目(一)  … ひろがった 長い いねの は
 *   3画目(丨)  … たばの まんなかの くき
 *   4・5画目   … 左右に たれた いねの は
 *   女(おんな)
 *   6・7画目   … おんなの子の からだ(あたま から あし へ)
 *   8画目(一)  … おじいさんと 女の子の うで。ふたりが たばを 手わたす(うでが 一本に つながる)
 *
 * ながれ
 *   おじいさんが おもい いねの たばを かかえて、あせを かいて あるいてくる(つかれた)
 *   → 立ちどまって ふう。むこうに いた 女の子が 気づいて、かけよって うでを のばす
 *   → 「たのんだよ」「うん!」 たばが ふたりの 手の あいだで ささえられる
 *   → ほね が ひかって、絵が うすくなり、字「委」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Sigh, Sweat, walk, type Expression, type Limb, type Placement } from '../sceneFigures'

const CHAR = '委'

/** くぎり の時間(秒) */
const WALK = 0.5
const ARRIVE = 2.9
/** 女の子が 気づく */
const NOTICE = 3.3
const COME = 3.8
const COME_END = 4.9
/** 手を のばして たばを ささえる */
const REACH = 4.6
/** 「たのんだよ」「うん!」 */
const ASK = 5.3
const JOY = 6.1
const INK = 6.8
const DONE = 10.0
const DURATION = 10.6

const GROUND = 98
/** おじいさんが 立ちどまる x。たばの まんなかの くき(3画目)の 少し ひだり */
const GRANDPA_X = 33
const GIRL_FROM = 90
const GIRL_X = 70
const GRANDPA_HEIGHT = 54
const GIRL_HEIGHT = 46

/** たばの くき の x(3画目)。おじいさんが 立ちどまった とき この 場所に くる */
const STEM_X = 54.8
/** 手が たばを にぎる たかさ */
const GRIP_Y = 66.5
/** おじいさんの 手先 と たばの くき の きょり */
const CARRY_GAP = 21.8

/** たばは 字より 小さく(人が かかえられる 大きさ)。3画目の くき の 下 を じくに ちぢめる */
const SHEAF_SCALE = 0.62
const STRAW = '#e6b73e'
const STRAW_DARK = '#c99425'
const ROPE = '#a9753f'

/** 金色の いね の ほ(とおくの いねかり ばたけ) */
function FarRice({ t, x }: { readonly t: number; readonly x: number }) {
  const sway = wave(t + x * 0.1, 2.6) * 1.1
  return (
    <g>
      {[0, 3.4, 6.6].map((dx, i) => {
        const h = 14 - i * 1.6
        const top = [x + dx + sway, GROUND - h] as const
        return (
          <g key={dx}>
            <path d={`M${x + dx} ${GROUND} Q${x + dx} ${GROUND - h * 0.6} ${top[0]} ${top[1]}`} fill="none" stroke={STRAW_DARK} strokeWidth="0.9" strokeLinecap="round" />
            <path d={`M${top[0]} ${top[1]} q3 0.4 3.6 3.6`} fill="none" stroke={STRAW} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}

/** かりとった いねの たば。くき と 2本の は と ほ は 字の画(ほね)と おなじ形。ひもで くくる */
function Sheaf({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <Layer x={x} y={y}>
      <Layer scale={SHEAF_SCALE} origin={[STEM_X, GRIP_Y]}>
      {/* 手で にぎる ねもと(3画目の 下) */}
      <rect x={STEM_X - 3.2} y="50" width="6.4" height="19.5" rx="2.4" fill={STRAW} />
      <path d={`M${STEM_X - 0.8} 52 V69`} stroke={STRAW_DARK} strokeWidth="0.7" strokeLinecap="round" />
      <Bone char={CHAR} n={3} color={STRAW} width={4.2} />
      <Bone char={CHAR} n={4} color={STRAW} width={3.6} />
      <Bone char={CHAR} n={5} color={STRAW} width={3.6} />
      <Bone char={CHAR} n={2} color={STRAW_DARK} width={2.8} />
      {/* ほ(1画目): おもくて たれる */}
      <Bone char={CHAR} n={1} color="#f2c94c" width={4.6} />
      <path d="M62 14.6 l1.6 3 M56.6 16.4 l1.6 3 M51 17.8 l1.4 3.2 M45 19.2 l1.2 3.2 M39 20.4 l1 3.2" stroke={STRAW_DARK} strokeWidth="1.1" strokeLinecap="round" />
      {/* ひも */}
      <rect x={STEM_X - 4.6} y="56" width="9.2" height="3.4" rx="1.4" fill={ROPE} />
      </Layer>
    </Layer>
  )
}

/** おじいさん: こしを さげ、たばを かかえて あるく。ついたら ほっと して えがお */
function grandpaAt(t: number): Placement & { readonly face: Expression; readonly hold: number } {
  const w = walk(t, { from: -44, to: GRANDPA_X, start: WALK, end: ARRIVE, build: 'elder', height: GRANDPA_HEIGHT, armSwing: 8 })
  const relief = span(t, ARRIVE + 0.2, ARRIVE + 0.7)
  const face: Expression = t < ARRIVE + 0.3 ? 'worried' : t < ASK - 0.2 ? 'normal' : 'smile'
  // 手は たばの ねもとを 左右から にぎる(あるいて いる あいだも)
  const grip: Limb = { to: [w.x + CARRY_GAP - 2.4, GRIP_Y + 0.6] }
  const grip2: Limb = { to: [w.x + CARRY_GAP - 1.2, GRIP_Y - 0.4] }
  return { ...w, y: GROUND, face, hold: relief, pose: { ...w.pose, leftArm: grip, rightArm: grip2, torso: (w.pose.torso ?? 0) + 4 * (1 - relief), head: 6 * (1 - relief) } }
}

/** 女の子: とおくで 空を 見ている → 気づく → かけよって たばを ささえる → うれしい */
function girlAt(t: number): Placement & { readonly face: Expression } {
  const w = walk(t, { from: GIRL_FROM, to: GIRL_X, start: COME, end: COME_END, build: 'child', height: GIRL_HEIGHT, step: GIRL_HEIGHT * 0.38 })
  const reach = span(t, REACH, REACH + 0.5, easeInOut)
  const grip: Limb = { to: [STEM_X + 2.4, GRIP_Y + 0.4] }
  const grip2: Limb = { to: [STEM_X + 1.4, GRIP_Y - 0.6] }
  const hang: Limb = { swing: 4, bend: 8 }
  const armR = mixLimb(w.pose.rightArm ?? hang, grip, reach)
  const armL = mixLimb(w.pose.leftArm ?? hang, grip2, reach)
  // 「うん!」と うなずく
  const nod = Math.sin(span(t, ASK + 0.5, ASK + 1.1) * Math.PI * 2) * 7
  const face: Expression = t < NOTICE ? 'normal' : t < COME ? 'surprised' : t < ASK + 0.4 ? 'smile' : t < JOY ? 'strain' : 'joy'
  const lean = reach * 4
  return { ...w, facing: 'left', y: GROUND, face, lean, pose: { ...w.pose, rightArm: armR, leftArm: armL, head: nod } }
}

/** 「たのんだよ」の こえ。おじいさんの くちから 女の子の ほうへ ひろがる 3本の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, ASK, JOY, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - ASK + offset) % 1) / 1
        return <path key={offset} d={`M${x + p * 7} ${y - 3 - p} Q${x + 2 + p * 7} ${y} ${x + p * 7} ${y + 3 + p}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const grandpa = grandpaAt(t)
  const girl = girlAt(t)
  const gHead = personRig(grandpa).world.head
  const kHead = personRig(girl).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // たばは おじいさんの 手に ついて うごく(おわりに 3画目の 場所)
  const sheafDx = grandpa.x - GRANDPA_X
  const appear = span(t, WALK + 0.55, WALK + 0.8)
  const glide = appear
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <FarRice t={t} x={97} />
        <Layer opacity={glide}>
          <Sheaf x={sheafDx} y={0} />
        </Layer>
        <Person {...grandpa} look={LOOKS.elder} />
        <Person {...girl} look={LOOKS.girl} />
        <Sweat t={t} x={gHead[0] - 6} y={gHead[1] - 5} show={during(t, WALK + 0.3, ARRIVE, 0.25)} />
        <Sigh x={gHead[0] - 5} y={gHead[1] + 4} p={span(t, ARRIVE, ARRIVE + 0.7, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.8, 0.2)} />
        <Notice x={kHead[0]} y={kHead[1]} r={8} show={during(t, NOTICE, COME, 0.15)} />
        <Voice t={t} x={gHead[0] + 7} y={gHead[1] + 3} />
        <Hearts t={t} x={kHead[0] - 2} y={kHead[1] - 9} show={during(t, JOY, INK + 0.6, 0.25)} />
        <Bird x={mix(t, 1.2, 3.4, 112, 60, easeOut)} y={10 + Math.sin(t * 3) * 1.2} t={t} flying facing="left" size={0.8} />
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
    { at: 0, label: 'いねかり の たば', sound: 'pop' },
    { at: WALK, label: 'おじいさんが おもい たばを かかえて あるく' },
    { at: NOTICE, label: '女の子が 気づく', sound: 'pop' },
    { at: COME, label: 'かけよって、うでを のばす' },
    { at: ASK, label: '「たのんだよ」「うん!」', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '委 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
