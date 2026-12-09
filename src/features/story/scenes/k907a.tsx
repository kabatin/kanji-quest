/*
 * 遺(のこす): むかしの 道を たどる と、だれかが のこした たからが あった。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … ほこら の はた(ぬの)。1画目 = 左の ふち、2画目 = うえ と みぎ、3画目 = した
 *   4画目       … はた を かける ぼう
 *   5画目       … ほこら の やね(よこに ながい 板)
 *   6・7画目    … たから だな の 左の はしら と、うえ・みぎ の はしら(貴)
 *   8・9・10画目 … たから だな の 3だんの 板(うえから 順に たからが のる)
 *   11・12画目  … たから だな の 2本の あし
 *   13画目      … 小鳥が 道あんない する ように とんでくる すじ(絵は 小鳥)
 *   14画目      … 道を たどって きた 子ども(しゃがむ・のばす 体の すじ)
 *   15画目      … むかしの 道(辶 の ながい はらい)
 *
 * ながれ
 *   むかしの 道を、まよいながら 子どもが あるいてくる → 小鳥が ほこら の やねに とまって ちゅん
 *   → たな が きらっと ひかり、子どもが はっと 気づく → たからが ならんで いた! 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「遺」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Notice, Question, walk, type PersonPose } from '../sceneFigures'

const CHAR = '遺'

/** くぎり の時間(秒) */
const WALK = 0.5
const ARRIVE = 2.8
const LIGHT = 3.3
const CHEER = 4.2
const INK = 6.4
const DONE = 10
const DURATION = 10.8

const GROUND = 83
/** 子ども(こし)の x。体が 14画目の あたりに のる */
const KID_X = 25
const KID_HEIGHT = 44

const WOOD = PALETTE.bark
const WOOD_DARK = PALETTE.barkDark
const WALL = '#6a4c38'
const GOLD = '#f5c542'
const GOLD_DARK = '#d79a22'
const ROAD = '#dcc08e'
const ROAD_EDGE = '#c9a874'

/** たな の 板(8・9・10画目)の 左はし と 右はし の 点 */
const SHELVES = {
  8: { from: [50.2, 55.9], to: [78.4, 53.1] },
  9: { from: [50.2, 63.4], to: [78.4, 60.6] },
  10: { from: [50.3, 71.9], to: [78.1, 69.3] },
} as const

/** 板の うえの y(x の ところ)。板は すこし ななめ なので、物の 底を そろえる */
function shelfTop(n: 8 | 9 | 10, x: number): number {
  const { from, to } = SHELVES[n]
  return from[1] + ((to[1] - from[1]) * (x - from[0])) / (to[0] - from[0]) - 1.2
}

/** むかしの 道。左の 外から 字の 15画目 へ つづく */
function OldRoad({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={grow}>
      <path d="M-6 83 L15.75 83" fill="none" stroke={ROAD_EDGE} strokeWidth="8.4" strokeLinecap="round" />
      <path d="M-6 83 L15.75 83" fill="none" stroke={ROAD} strokeWidth="6.4" strokeLinecap="round" />
      <Bone char={CHAR} n={15} color={ROAD_EDGE} width={8.4} />
      <Bone char={CHAR} n={15} color={ROAD} width={6.4} />
      {/* ふるい 道の いし */}
      <ellipse cx="36" cy="85.6" rx="1.6" ry="1" fill={ROAD_EDGE} />
      <ellipse cx="66" cy="93.4" rx="1.8" ry="1.1" fill={ROAD_EDGE} />
    </Layer>
  )
}

/** たから だな の 上に のる たから(ひかる と あかるく なる) */
function Treasures({ lit }: { readonly lit: number }) {
  const dim = 0.55 + 0.45 * lit
  const jarY = shelfTop(8, 57)
  const crownY = shelfTop(8, 70)
  const scrollY = shelfTop(9, 58)
  const gemY = shelfTop(9, 70)
  const bagY = shelfTop(10, 57)
  const coinY = shelfTop(10, 70)
  return (
    <g opacity={dim}>
      {/* つぼ */}
      <path d={`M54.2 ${jarY} Q53.2 ${jarY - 3} 55.4 ${jarY - 4.4} L58.6 ${jarY - 4.4} Q60.8 ${jarY - 3} 59.8 ${jarY} Z`} fill="#c8643c" />
      <rect x="55" y={jarY - 5.4} width="3.9" height="1.4" rx="0.6" fill="#a24e2c" />
      {/* おうかん */}
      <path d={`M66.6 ${crownY} L66.2 ${crownY - 4.2} L68.4 ${crownY - 2.4} L70 ${crownY - 5} L71.6 ${crownY - 2.4} L73.8 ${crownY - 4.2} L73.4 ${crownY} Z`} fill={GOLD} />
      <rect x="66.6" y={crownY - 1.4} width="6.8" height="1.4" fill={GOLD_DARK} />
      {/* まきもの */}
      <rect x="54" y={scrollY - 3.8} width="8" height="3.8" rx="1.9" fill="#f6ecd2" />
      <rect x="53.4" y={scrollY - 4.2} width="1.8" height="4.6" rx="0.9" fill="#c8453c" />
      <rect x="60.8" y={scrollY - 4.2} width="1.8" height="4.6" rx="0.9" fill="#c8453c" />
      {/* ほうせき */}
      <path d={`M70 ${gemY} L66.6 ${gemY - 3} L68.2 ${gemY - 5.4} L71.8 ${gemY - 5.4} L73.4 ${gemY - 3} Z`} fill="#5ab0ea" />
      <path d={`M68.2 ${gemY - 5.4} L70 ${gemY - 3} L71.8 ${gemY - 5.4}`} fill="none" stroke="#bfe5fb" strokeWidth="0.6" strokeLinejoin="round" />
      {/* おかね ぶくろ */}
      <path d={`M53.8 ${bagY} Q52.6 ${bagY - 4} 55.6 ${bagY - 5.2} L58.4 ${bagY - 5.2} Q61.4 ${bagY - 4} 60.2 ${bagY} Z`} fill="#b98a55" />
      <rect x="55.2" y={bagY - 6} width="3.6" height="1.4" rx="0.7" fill={GOLD} />
      {/* こばん の つみ */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx="70" cy={coinY - 0.9 - i * 1.6} rx="3.4" ry="1.1" fill={i === 2 ? GOLD : GOLD_DARK} />
      ))}
    </g>
  )
}

/** 4つの とがった きらめき */
function Twinkle({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * show
  return <path d={`M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z`} fill="#fff6c8" opacity={show} />
}

/** ほこら と たから だな と はた */
function Shrine({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.9, backOut)
  const lit = span(t, LIGHT, LIGHT + 0.6, easeOut)
  const sway = wave(t, 2.6) * 2.2
  const sheen = during(t, LIGHT - 0.2, LIGHT + 0.5, 0.15)
  return (
    <Layer scaleY={0.6 + 0.4 * rise} scaleX={0.9 + 0.1 * rise} origin={[63, 88]} opacity={Math.min(1, rise * 2)}>
      <ellipse cx="64" cy="87" rx="28" ry="2.6" fill="#000000" opacity="0.1" />
      {/* うしろの かべ と、たなの なか(ひかる と きいろく なる) */}
      <rect x="40" y="40" width="48" height="45" rx="1.5" fill={WALL} />
      <rect x="47" y="45" width="35" height="29" rx="1" fill={mixColor('#3b2c24', '#ffe39a', lit)} />
      <ellipse cx="64" cy="58" rx={30 * lit} ry={20 * lit} fill="#fff1b8" opacity={0.35 * lit} />
      {/* あし と はしら と 板 */}
      <Bone char={CHAR} n={11} color={WOOD} width={3.2} />
      <Bone char={CHAR} n={12} color={WOOD} width={3.2} />
      <Bone char={CHAR} n={6} color={WOOD} width={3.2} />
      <Bone char={CHAR} n={7} color={WOOD} width={3.2} />
      {([8, 9, 10] as const).map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#a6784f" width={2.4} />
      ))}
      <Treasures lit={lit} />
      {/* やね(5画目): ふるい 板 と こけ */}
      <Bone char={CHAR} n={5} color={WOOD_DARK} width={4.6} />
      <path d="M38.6 41.6 L90.4 40.4" fill="none" stroke="#000000" strokeWidth="1.2" opacity="0.14" strokeLinecap="round" />
      <circle cx="46" cy="38.4" r="1.8" fill={PALETTE.leafDark} />
      <circle cx="49.2" cy="38.8" r="1.2" fill={PALETTE.leaf} />
      <circle cx="82" cy="36.6" r="1.6" fill={PALETTE.leafDark} />
      {/* はた の ぼう(4画目) と ぬの(1・2・3画目) */}
      <Bone char={CHAR} n={4} color={WOOD} width={2.2} />
      <circle cx="62" cy="10" r="1.6" fill={GOLD} />
      <Layer rotate={sway} origin={[62.8, 17]}>
        <rect x="48" y="17.2" width="32.6" height="12.6" rx="1.4" fill="#e0574f" />
        <rect x="48" y="26.8" width="32.6" height="3" fill="#c3433d" />
        <circle cx="63.6" cy="22.6" r="3.4" fill="#fbe9c8" />
      </Layer>
      {/* たなが きらっと ひかる */}
      <Twinkle x={56} y={50} size={4} show={sheen} />
      <Twinkle x={72} y={58} size={3.2} show={during(t, LIGHT, LIGHT + 0.7, 0.15)} />
      <Twinkle x={60} y={67} size={3.4} show={during(t, LIGHT + 0.25, LIGHT + 1.0, 0.15)} />
      {/* おちつく と ときどき ちかっと */}
      <Twinkle x={69} y={50} size={2.8} show={lit * Math.max(0, wave(t, 1.1)) * 0.9} />
    </Layer>
  )
}

/** 小鳥: 道あんない の ように とんできて、ほこらの やねに とまり ちゅん */
function Guide({ t }: SceneProps) {
  const fly = span(t, 0.9, 2.4)
  if (fly <= 0) return null
  const landed = fly >= 1
  const x = -6 + 46 * fly
  const y = 7.5 + 27 * fly * fly - Math.sin(fly * Math.PI * 3) * 1.4
  const hop = landed ? Math.abs(wave(t, 0.7)) * 0.8 * during(t, ARRIVE - 0.3, LIGHT + 0.6, 0.2) : 0
  const note = during(t, 2.6, LIGHT + 0.3, 0.2)
  return (
    <>
      <Bird x={x} y={y - 1.5 - hop} t={t} flying={!landed} facing="right" />
      <g opacity={note} fill="#f07f9e" stroke="none">
        <path d="M46 25 v-4.4 l2.6 -0.8 v4.2" fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx="45.2" cy="25" rx="1.1" ry="0.8" />
        <ellipse cx="47.8" cy="24.2" rx="1.1" ry="0.8" />
      </g>
    </>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number): { readonly props: ReturnType<typeof walk>; readonly pose: PersonPose; readonly face: 'worried' | 'surprised' | 'joy'; readonly lift: number } {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hang = { swing: 3, bend: 8 }
  const reach = span(t, CHEER, CHEER + 0.6, easeOut)
  const walking = t < ARRIVE
  // はっと して むね の まえ に てを よせる
  const startle = during(t, ARRIVE + 0.2, CHEER, 0.2)
  const front: PersonPose = {
    leftArm: mixLimb(mixLimb(hang, { swing: 28, bend: 60 }, startle), { to: [44, 52] }, reach),
    rightArm: mixLimb(hang, { to: [47, 57] }, reach),
    head: mix(t, ARRIVE + 0.1, ARRIVE + 0.5, 3, -9, easeOut),
    torso: -2 * reach,
  }
  const pose: PersonPose = walking ? { ...w.pose, head: 4, torso: 4 } : front
  const hops = t > CHEER + 0.7 ? Math.abs(Math.sin(((t - CHEER - 0.7) * Math.PI) / 0.55)) * 3.2 * during(t, CHEER + 0.7, INK - 0.1, 0.2) : 0
  const face = t < ARRIVE + 0.1 ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  return { props: w, pose, face, lift: hops }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const rig = personRig({ ...kid.props, y: GROUND, build: 'child', height: KID_HEIGHT, pose: kid.pose, facing: 'right' })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={96} />
        <OldRoad t={t} />
        <Shrine t={t} />
        <Guide t={t} />
        <Person {...kid.props} y={GROUND} pose={kid.pose} face={kid.face} look={LOOKS.girl} lift={kid.lift} />
        <Question x={head[0] + 4} y={head[1] - 11} show={during(t, WALK + 0.5, ARRIVE - 0.2, 0.3)} t={t} />
        <Notice x={head[0]} y={head[1] - 2} r={rig.body.headR * rig.scale} show={during(t, ARRIVE + 0.1, ARRIVE + 0.8, 0.15)} dir={1} />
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
    { at: 0, label: 'むかしの 道が あらわれる', sound: 'pop' },
    { at: WALK, label: '子どもが 道を たどる。小鳥が あんない' },
    { at: ARRIVE, label: 'ほこらが きらっ。はっと 気づく', sound: 'pop' },
    { at: CHEER, label: 'のこされた たからだ! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '遺 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
