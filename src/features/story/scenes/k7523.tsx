/*
 * 産(うむ): こやの なかで、にわとりが たまごを うむ。やがて たまごが われて、ひよこが うまれる。
 *
 * ほね(画と絵の対応)
 *   1画目  … こやの やねの てっぺんに ある 小さな えんとつ(くうきぬき)
 *   2画目  … やねの いちばん たかい すじ(むね)
 *   3・4画目 … やねの いたの つぎめ(ハの字に ひろがる)
 *   5画目  … やねの ひさし(のき)
 *   6画目  … こやを ささえる つっかえぼう(左がわ)
 *   7画目  … 生の はじまり。にわとりの おなか から おしりの ほう(たまごを うむ ところ)
 *   8画目  … とまり木(よこの ぼう)
 *   9画目  … こやの まんなかの はしら
 *   10画目 … たまごを うむ ための ぼうの たな(すの だい)
 *   11画目 … こやの ゆか
 *
 * ながれ
 *   こやが たつ → にわとりが あるいて きて、たなに とびのる → すに すわって ぐっと ふんばる
 *   → ころんと たまごを うむ(よろこぶ) → あたためる → たまごが ゆれて ひびが入り、ぱかっと われる
 *   → ひよこが うまれて ぴょんぴょん はねる → ほね が ひかって、絵が うすくなり、字「産」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '産'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 1.8
const HOP_TO = 2.4
const STRAIN_FROM = 2.8
const STRAIN_TO = 3.8
const LAY_AT = STRAIN_TO + 0.2
const STAND_TO = 4.3
const TURN_TO = 4.6
const SIT_AGAIN = 5.2
const WOBBLE = 5.7
const CRACK = 6.2
const POP = 6.8
const HOP_CHICK_FROM = 7.3
const HOP_CHICK_TO = 8.2
const INK = 8.4
const DONE = 11
const DURATION = 11.6

/** ゆかの たかさ(ちめん)と、たなの うえの たかさ */
const FLOOR = 95
const SHELF = 77.8
/** たまごの x(すの まんなか) */
const NEST_X = 42
/** にわとりが たちあがった ときに いる x(たまごの よこ) */
const SIDE_X = 55

const COLORS = {
  feather: '#fff8ea',
  featherShade: '#f0e2c4',
  tail: '#d9b98a',
  comb: '#e8534a',
  leg: '#f2b632',
  egg: '#fffaf0',
  eggShade: '#efe0c4',
  straw: '#e8c36a',
  strawDark: '#cfa24c',
  chick: '#ffe27a',
  chickShade: '#f7c94a',
  inside: '#7a5236',
  insideLine: '#6b462e',
} as const

type HenFace = 'normal' | 'strain' | 'joy' | 'surprised'

interface HenState {
  readonly x: number
  readonly y: number
  /** 1 = 右むき、-1 = 左むき(まんなかで ほそく なって ひっくり返る) */
  readonly flip: number
  /** 0 = 立つ、1 = すに すわる */
  readonly sit: number
  /** あしを うごかす 位相(あるく とき だけ) */
  readonly step: number
  readonly quiver: number
  readonly face: HenFace
}

/** にわとりの 場所と かっこう */
function henAt(t: number): HenState {
  const hopP = span(t, WALK_TO, HOP_TO, easeOut)
  const standP = span(t, STRAIN_TO, STAND_TO, easeInOut)
  const sitP = span(t, TURN_TO + 0.2, SIT_AGAIN, easeInOut)
  const wakeP = span(t, CRACK, CRACK + 0.4, easeInOut)

  const x0 = mix(t, WALK_FROM, WALK_TO, 8, 33)
  const xHop = mix(t, WALK_TO, HOP_TO, 33, NEST_X + 4, easeOut)
  let x = t < WALK_TO ? x0 : xHop
  // たなに のる: とんで いる あいだ だけ 弧を えがく
  const hopY = FLOOR + (SHELF - FLOOR) * hopP - Math.sin(hopP * Math.PI) * 8 * (hopP > 0 && hopP < 1 ? 1 : 0)
  const y = t < WALK_TO ? FLOOR : hopY
  // めを かいた あと、たまごの よこ へ 立ち上がって、また すに もどる
  x += (SIDE_X - (NEST_X + 4)) * standP
  x -= (SIDE_X - (NEST_X + 4)) * sitP
  x += (SIDE_X - (NEST_X + 4)) * wakeP

  const sit = Math.max(0, span(t, HOP_TO, HOP_TO + 0.3) - standP - wakeP + sitP)
  const strain = t >= STRAIN_FROM && t < STRAIN_TO
  const quiver = strain ? Math.sin(t * 46) : 0
  const walking = t >= WALK_FROM && t < WALK_TO
  const turnToEgg = span(t, STAND_TO, TURN_TO)
  const turnBack = span(t, HOP_CHICK_FROM + 0.2, HOP_CHICK_FROM + 0.5)
  const flip = t < STAND_TO ? 1 : t < TURN_TO ? Math.cos(Math.PI * turnToEgg) : t < HOP_CHICK_FROM + 0.2 ? -1 : -Math.cos(Math.PI * turnBack)
  const face: HenFace = strain ? 'strain' : t < STRAIN_FROM ? 'normal' : t < CRACK ? 'joy' : t < POP + 0.5 ? 'surprised' : 'joy'
  return { x, y, flip, sit: Math.min(1, sit), step: walking ? (t - WALK_FROM) * 17 : 0, quiver, face }
}

function HenEye({ face, hx, hy }: { readonly face: HenFace; readonly hx: number; readonly hy: number }) {
  const ex = hx + 1.5
  const ey = hy - 0.6
  if (face === 'strain') return <path d={`M${ex - 0.9} ${ey - 0.9} L${ex + 0.7} ${ey} L${ex - 0.9} ${ey + 0.9}`} fill="none" stroke={PALETTE.eye} strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" />
  if (face === 'joy') return <path d={`M${ex - 1} ${ey + 0.5} Q${ex} ${ey - 1.1} ${ex + 1} ${ey + 0.5}`} fill="none" stroke={PALETTE.eye} strokeWidth="0.6" strokeLinecap="round" />
  if (face === 'surprised') return <circle cx={ex} cy={ey} r="1" fill={PALETTE.eye} />
  return <circle cx={ex} cy={ey} r="0.7" fill={PALETTE.eye} />
}

/** にわとり(右むきで 描いて、flip で 向きを かえる)。足もとが (x, y) */
function Hen({ hen }: { readonly hen: HenState }) {
  const { sit, step, quiver } = hen
  const bodyY = -9 + 4 * sit
  const bodyRx = 8.5 + 0.8 * sit
  const bodyRy = 6.5 - 0.6 * sit
  const hx = 6.8 - sit * 0.8
  const hy = -16.5 + 4.2 * sit
  const swing = Math.sin(step) * 3.2
  return (
    <g transform={`translate(${(hen.x + quiver * 0.3).toFixed(2)} ${hen.y.toFixed(2)}) scale(${hen.flip.toFixed(3)} 1)`}>
      {/* あし(すわる と かくれる) */}
      <g opacity={1 - sit} stroke={COLORS.leg} strokeWidth="1.1" strokeLinecap="round" fill="none">
        <path d={`M-1.2 -5 L${(-1.2 - swing).toFixed(2)} -0.3 l1.6 0`} />
        <path d={`M2 -5 L${(2 + swing).toFixed(2)} -0.3 l1.6 0`} />
      </g>
      {/* おお きな おび のような 尾の はね */}
      <path d={`M${-bodyRx + 1} ${bodyY - 1} Q-15 ${bodyY - 9} -11.5 ${bodyY - 11.5} Q-10.5 ${bodyY - 6} -6 ${bodyY - 4.6} Z`} fill={COLORS.tail} />
      <ellipse cx="0" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={COLORS.feather} />
      <ellipse cx="0" cy={bodyY + bodyRy * 0.55} rx={bodyRx * 0.85} ry={bodyRy * 0.42} fill={COLORS.featherShade} opacity="0.7" />
      {/* くび と あたま */}
      <ellipse cx={hx - 1.6} cy={(bodyY + hy) / 2 + 1} rx="3.2" ry={3.6 - sit * 0.4} fill={COLORS.feather} />
      <circle cx={hx} cy={hy} r="3.4" fill={COLORS.feather} />
      <circle cx={hx - 0.7} cy={hy - 3.5} r="1.2" fill={COLORS.comb} />
      <circle cx={hx + 0.7} cy={hy - 3.9} r="1.3" fill={COLORS.comb} />
      <circle cx={hx + 1.8} cy={hy - 3.2} r="1" fill={COLORS.comb} />
      <path d={`M${hx + 2.8} ${hy - 0.9} L${hx + 6} ${hy + 0.3} L${hx + 2.8} ${hy + 1.4} Z`} fill={PALETTE.beak} />
      <ellipse cx={hx + 2.6} cy={hy + 2.5} rx="0.9" ry="1.3" fill={COLORS.comb} />
      <HenEye face={hen.face} hx={hx} hy={hy} />
      {/* はね */}
      <path d={`M-6.6 ${bodyY - 1.6} Q-1 ${bodyY - 4.6} 5.2 ${bodyY - 1} Q1.5 ${bodyY + 4.2} -6.6 ${bodyY - 1.6} Z`} fill={COLORS.featherShade} />
    </g>
  )
}

/** たまご(ぜんたい)。ゆれる と き は 足もとを じくに */
function Egg({ x, y, scale = 1, tilt = 0 }: { readonly x: number; readonly y: number; readonly scale?: number; readonly tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt.toFixed(2)}) scale(${Math.max(0, scale).toFixed(3)})`}>
      <ellipse cx="0" cy="-3.9" rx="3.1" ry="3.9" fill={COLORS.egg} />
      <path d="M-2.4 -2.2 Q0 0.4 2.4 -2.2 Q1.8 0.2 0 0.2 Q-1.8 0.2 -2.4 -2.2 Z" fill={COLORS.eggShade} />
      <circle cx="-1.1" cy="-5.6" r="0.5" fill={COLORS.eggShade} />
      <circle cx="1.1" cy="-3" r="0.45" fill={COLORS.eggShade} />
    </g>
  )
}

/** われた たまご: ひびが 入る → ぱかっと われて、上の からが とぶ */
function CrackedEgg({ t }: SceneProps) {
  if (t < LAY_AT) return null
  const grow = span(t, LAY_AT, LAY_AT + 0.4, backOut)
  if (t < POP) {
    const shake = span(t, WOBBLE, WOBBLE + 0.3) * (1 - span(t, POP - 0.1, POP))
    const tilt = Math.sin(t * 30) * 9 * shake
    const crack = span(t, CRACK, CRACK + 0.3)
    return (
      <>
        <Egg x={NEST_X} y={SHELF} scale={grow} tilt={tilt} />
        {crack > 0 && (
          <g transform={`translate(${NEST_X} ${SHELF}) rotate(${tilt.toFixed(2)})`} opacity={crack}>
            <path d="M-3 -4.4 L-1.5 -5.6 L0 -4 L1.5 -5.4 L3 -4.2" fill="none" stroke="#b49a74" strokeWidth="0.55" strokeLinejoin="round" />
          </g>
        )}
      </>
    )
  }
  // われた あと: 下の からは のこり、上の からが ぽんと とんで きえる
  const fly = span(t, POP, POP + 0.6, easeOut)
  const fade = 1 - span(t, POP + 0.35, POP + 0.7)
  return (
    <>
      <g transform={`translate(${NEST_X} ${SHELF})`}>
        <path d={`M-3.1 -3.8 L-1.6 -5.2 L0 -3.8 L1.6 -5.2 L3.1 -3.8 C3.1 -1.2 1.8 0.1 0 0.1 C-1.8 0.1 -3.1 -1.2 -3.1 -3.8 Z`} fill={COLORS.egg} stroke={COLORS.eggShade} strokeWidth="0.4" />
      </g>
      <g transform={`translate(${(NEST_X - fly * 7).toFixed(2)} ${(SHELF - fly * 13 + fly * fly * 6).toFixed(2)}) rotate(${(-fly * 160).toFixed(1)})`} opacity={fade}>
        <path d="M-3.1 -3.8 L-1.6 -5.2 L0 -3.8 L1.6 -5.2 L3.1 -3.8 C3.1 -6.4 1.8 -7.7 0 -7.7 C-1.8 -7.7 -3.1 -6.4 -3.1 -3.8 Z" fill={COLORS.egg} stroke={COLORS.eggShade} strokeWidth="0.4" />
      </g>
    </>
  )
}

/** ひよこ(右むき)。足もとが (x, y)。はねる とき は y を 上げる */
function Chick({ x, y, scale, wing }: { readonly x: number; readonly y: number; readonly scale: number; readonly wing: number }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`}>
      <path d="M-0.8 -1.6 L-0.8 -0.2 l-1 0 M1.2 -1.6 L1.2 -0.2 l1 0" fill="none" stroke={PALETTE.bird} strokeWidth="0.6" strokeLinecap="round" />
      <circle cx="0" cy="-4.4" r="3.8" fill={COLORS.chick} />
      <ellipse cx="-0.6" cy="-2.6" rx="2.7" ry="1.4" fill={COLORS.chickShade} opacity="0.6" />
      <path d="M-1.2 -3.4 Q-3.8 -3.8 -3.6 -5.4 Q-3.2 -4.6 -1.8 -4.7 Z" fill={COLORS.chickShade} transform={`rotate(${(-wing * 35).toFixed(1)} -1.4 -4)`} />
      <path d="M3.3 -4.8 L5.3 -4.1 L3.3 -3.5 Z" fill={PALETTE.bird} />
      <circle cx="1.6" cy="-5.2" r="0.5" fill={PALETTE.eye} />
      <circle cx="0.7" cy="-3.6" r="0.55" fill={PALETTE.cheek} opacity="0.7" />
      <path d="M0.2 -8.2 q-0.7 -1.3 -1.6 -0.8 M0.3 -8.2 q0.3 -1.4 1.3 -1" fill="none" stroke={COLORS.chickShade} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** ひよこの 場所: たまごから でて、右へ ぴょんぴょん */
function chickAt(t: number): { readonly x: number; readonly y: number; readonly scale: number; readonly wing: number } {
  const born = span(t, POP, POP + 0.4, backOut)
  const move = span(t, HOP_CHICK_FROM, HOP_CHICK_TO, easeInOut)
  const bounce = move > 0 && move < 1 ? Math.abs(Math.sin(move * Math.PI * 3)) * 4.2 : 0
  // うまれた しゅんかん の ぴょこんと した はね
  const pop = Math.sin(span(t, POP, POP + 0.4) * Math.PI) * 2
  const wing = t >= HOP_CHICK_TO ? wave(t, 0.5) : bounce > 0 ? 1 : 0
  return { x: NEST_X + (70 - NEST_X) * move, y: SHELF - bounce - pop, scale: Math.max(0, born), wing }
}

/** こや(うしろ がわ): うちがわの かべ・ゆか・とまり木・はしら・たな・すの わら */
function CoopInside() {
  return (
    <>
      <rect x="27" y="44" width="64" height="52" fill={COLORS.inside} />
      {[37, 47, 57, 67, 77, 87].map((x) => (
        <line key={x} x1={x} y1="46" x2={x} y2="94" stroke={COLORS.insideLine} strokeWidth="0.7" />
      ))}
      <rect x="27" y="93" width="67" height="3.6" rx="1" fill={PALETTE.barkDark} />
      {/* 8画目: とまり木 */}
      <Bone char={CHAR} n={8} color={PALETTE.wood} width={2.2} />
      {/* 9画目: まんなかの はしら */}
      <Bone char={CHAR} n={9} color={PALETTE.barkDark} width={3.6} />
      {/* 10画目: たな。すの わらを のせる */}
      <Bone char={CHAR} n={10} color={PALETTE.wood} width={3.2} />
      <ellipse cx={NEST_X} cy={SHELF + 0.4} rx="7.2" ry="2.1" fill={COLORS.straw} />
      <path d={`M${NEST_X - 6} ${SHELF} l2 -1.2 M${NEST_X + 5.6} ${SHELF} l-2.2 -1.1 M${NEST_X - 1.5} ${SHELF + 1.4} l1 -1.6`} stroke={COLORS.strawDark} strokeWidth="0.6" strokeLinecap="round" fill="none" />
    </>
  )
}

/** こや(てまえ がわ): やね・えんとつ・つっかえぼう・右の はしら・ゆか */
function CoopFront({ grow }: { readonly grow: number }) {
  return (
    <Layer scale={grow} origin={[55, 96]}>
      {/* 11画目: ゆか */}
      <Bone char={CHAR} n={11} color={PALETTE.soilDark} width={3.2} />
      <rect x="87.6" y="45" width="3.6" height="50" rx="1" fill={PALETTE.wood} />
      {/* 1画目: えんとつ */}
      <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={3.6} />
      <rect x="51.2" y="8.4" width="7.2" height="2.2" rx="1" fill={PALETTE.wood} />
      {/* やね: 2画目(むね)と 5画目(のき)の あいだ */}
      <path d="M31 22 L82 22 Q86 22 87 25 L93 43 Q94 46.4 91 46.4 L25 46.4 Q22 46.4 23 43 L28 25 Q29 22 31 22 Z" fill={PALETTE.roof} />
      <path d="M24 41 L92 41 L93 43 Q94 46.4 91 46.4 L25 46.4 Q22 46.4 23 43 Z" fill="#b94f38" />
      <Bone char={CHAR} n={2} color="#b94f38" width={3.2} />
      <Bone char={CHAR} n={3} color="#b94f38" width={1.2} />
      <Bone char={CHAR} n={4} color="#b94f38" width={1.2} />
      <Bone char={CHAR} n={5} color="#b94f38" width={3.2} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const coop = span(t, 0, 0.8, easeOut)
  const hen = henAt(t)
  const chick = chickAt(t)
  const dir = hen.flip >= 0 ? 1 : -1
  const headX = hen.x + dir * 6.5
  const headY = hen.y - 16 + 4 * hen.sit
  const landed = span(t, HOP_TO - 0.02, HOP_TO + 0.35)
  const happy = during(t, STAND_TO - 0.2, SIT_AGAIN + 0.6, 0.25) + during(t, HOP_CHICK_TO - 0.1, INK + 0.2, 0.3)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={coop}>
          {/* 6画目: つっかえぼう */}
          <Bone char={CHAR} n={6} color={PALETTE.wood} width={2.6} />
          <CoopInside />
        </Layer>
        <CrackedEgg t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
          {/* 7画目の いち: にわとりの おなか から おしりの あたり */}
          <Hen hen={hen} />
        </Layer>
        <Chick {...chick} />
        <CoopFront grow={coop} />
        {/* とびのった ときの つちけむり */}
        <Dust x={NEST_X + 4} y={SHELF + 0.8} p={landed < 1 ? landed : 0} reach={7} />
        <Sweat t={t} x={headX - dir * 1} y={headY - 5} show={during(t, STRAIN_FROM + 0.1, STRAIN_TO, 0.2)} dir={dir} />
        {/* たまごが でて きた 「ぽん」 */}
        <Notice x={NEST_X} y={SHELF - 4} r={3.4} show={during(t, LAY_AT, LAY_AT + 0.6, 0.2)} dir={-1} />
        <Hearts t={t} x={hen.x - 2} y={headY - 9} show={Math.min(1, happy)} />
        <Notice x={headX} y={headY} r={3.4} show={during(t, CRACK + 0.1, CRACK + 0.7, 0.15)} dir={dir} />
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
    { at: 0, label: 'こやが たつ', sound: 'pop' },
    { at: WALK_FROM, label: 'にわとりが こやへ はいる' },
    { at: HOP_TO, label: 'たなに とびのって、すに すわる', sound: 'pop' },
    { at: STRAIN_FROM, label: 'ぐっと ふんばって……' },
    { at: LAY_AT, label: 'ころんと たまごを うむ', sound: 'pop' },
    { at: CRACK, label: 'たまごに ひびが 入る' },
    { at: POP, label: 'ひよこが うまれる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '産 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
