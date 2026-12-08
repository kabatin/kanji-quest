/*
 * 個(こ): かためた あめだまを、ひとりに いっこずつ くばる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … あめやさんの 白い ぼうし(かた むき の とんがり)から 左下へ のびる 線
 *   2画目(丨)   … あめやさん(おとな)の どう と あし
 *   3画目       … あめの はこ(たな)の 左がわ
 *   4画目       … はこの 上 と 右がわ
 *   5・6画目    … はこの 中の しきり(よこ と たて)
 *   7・8・9画目 … 小さな しきり の くぎり(あめを 1こずつ 入れる ます)
 *   10画目      … はこの 底
 *
 * ながれ
 *   はこが でき、中の あめが とろとろ → かちかち に かたまる(つやが 出る)
 *   → 女の子が あるいてきて「ほしいな」と こまった顔
 *   → あめやさんが はこから あめを 1こ とって、女の子の 手に のせる
 *   → 女の子は 口に 入れて だい よろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「個」が のこる
 *
 * 人は Person。あるきは walk。手に のせる あめ は、手の 場所(personRig)に あわせて 場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixColor, mixLimb, Person, personRig, walk, type PersonProps, type Point } from '../sceneFigures'

const CHAR = '個'

const WOOD = '#b98558'
const WOOD_DARK = '#8f6240'
const BOX_INSIDE = '#f6e7cf'
const SOFT = '#ff9a7a'
const CHEF = '#ffffff'

/** くぎり の時間(秒) */
const HARDEN_FROM = 0.5
const HARDEN_TO = 1.7
const ARRIVE_FROM = 1.0
const ARRIVE_TO = 2.7
/** あめやさんが はこに 手を のばす → つかむ → 女の子へ わたす → もどす */
const REACH = 2.9
const GRAB = 3.4
const GIVE = 4.0
const BACK = 4.6
/** 女の子が 口へ はこぶ */
const EAT = 4.8
const INK = 6.1
const DONE = 9.0
const DURATION = 9.6

const GROUND = 96
const CHILD_GROUND = 98
const ADULT_X = 25.5
const ADULT_H = 58
const CHILD_STOP = 38
const CHILD_H = 44

/** はこ の中の あめ(はこの しきり の ます)。いちばん 左の A を とる */
const CANDY_TAKEN: Point = [47.5, 52]
const CANDIES: readonly { readonly at: Point; readonly color: string }[] = [
  { at: [53, 35], color: '#f4a6c8' },
  { at: [78, 33], color: '#8fd1f0' },
  { at: [86.5, 50], color: '#ffd24a' },
  { at: [86.5, 72], color: '#f4a6c8' },
  { at: [48, 76], color: '#a9e07d' },
  { at: [66, 79], color: '#8fd1f0' },
  { at: [66, 65], color: '#ffb36b' },
]
const TAKEN_COLOR = '#f4a6c8'
const CANDY_R = 3.3

/** 女の子の 手 が あめを 受けとる ところ・口の 前 */
const CHILD_HAND: Point = [36.5, 74]
const CHILD_MOUTH: Point = [35.2, 59]
/** あめやさんの 手 が わたす ところ */
const GIVE_HAND: Point = [38.5, 72]

const HANG = { swing: 3, bend: 10 }

/** あめの たまひとつ。ほんとうは まるい。つやの 白い てんを ひとつ */
function Candy({ x, y, color, soft = 0, scale = 1 }: { readonly x: number; readonly y: number; readonly color: string; readonly soft?: number; readonly scale?: number }) {
  const r = Math.max(0, CANDY_R * scale)
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.95} rx={r * 0.9} ry={r * 0.28} fill="#000000" opacity={0.12} />
      <circle cx={x} cy={y} r={r} fill={mixColor(color, SOFT, soft)} />
      <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.3} fill="#ffffff" opacity={(1 - soft) * 0.85} />
    </g>
  )
}

/** あめの はこ(たなの うえ)。字の 3〜10画を そのまま 木の しきり に する */
function CandyBox({ t }: SceneProps) {
  const grow = span(t, 0, 0.55, backOut)
  const harden = span(t, HARDEN_FROM, HARDEN_TO, easeInOut)
  const wobble = 1 + (1 - harden) * wave(t, 0.5) * 0.08
  const taken = span(t, GRAB, GRAB + 0.05)
  return (
    <>
      <Layer scaleX={0.7 + 0.3 * grow} scaleY={grow} origin={[67, 96]}>
        {/* たな の あし と 台 */}
        <rect x="41" y="89.5" width="52" height="3.4" rx="1.4" fill={WOOD_DARK} />
        <rect x="44" y="92.5" width="3.6" height="4.6" fill={WOOD_DARK} />
        <rect x="86.5" y="92.5" width="3.6" height="4.6" fill={WOOD_DARK} />
        <rect x="42.5" y="26.5" width="49.5" height="63" rx="2" fill={BOX_INSIDE} />
        <Bone char={CHAR} n={3} color={WOOD} width={3.8} />
        <Bone char={CHAR} n={4} color={WOOD} width={3.8} />
        <Bone char={CHAR} n={10} color={WOOD} width={3.8} />
        {[5, 6, 7, 8, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={1.7} />
        ))}
      </Layer>
      {grow > 0.9 &&
        CANDIES.map((c, i) => (
          <Candy key={i} x={c.at[0]} y={c.at[1]} color={c.color} soft={1 - harden} scale={wobble * span(t, 0.3 + i * 0.05, 0.6 + i * 0.05, backOut)} />
        ))}
      {grow > 0.9 && taken < 1 && <Candy x={CANDY_TAKEN[0]} y={CANDY_TAKEN[1]} color={TAKEN_COLOR} soft={1 - harden} scale={wobble * span(t, 0.3, 0.6, backOut)} />}
    </>
  )
}

/** かたまる しゅんかんの 「きらっ」(あめの 上に 小さく) */
function HardenSpark({ t }: SceneProps) {
  const p = span(t, HARDEN_TO - 0.3, HARDEN_TO + 0.5)
  if (p <= 0 || p >= 1) return null
  const s = Math.sin(p * Math.PI)
  return (
    <g opacity={s}>
      {[[53, 30], [78, 28], [86.5, 45]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 3.2} L${x + 0.9} ${y - 0.9} L${x + 3.2} ${y} L${x + 0.9} ${y + 0.9} L${x} ${y + 3.2} L${x - 0.9} ${y + 0.9} L${x - 3.2} ${y} L${x - 0.9} ${y - 0.9} Z`} fill="#ffffff" />
      ))}
    </g>
  )
}

/** あめやさん。字の 2画目 の上に 立つ。うで が はこへ のび、あめを わたす */
function adultProps(t: number): PersonProps {
  const reach = span(t, REACH, GRAB, easeInOut)
  const give = span(t, GRAB, GIVE, easeInOut)
  const back = span(t, GIVE + 0.1, BACK, easeInOut)
  const toBox = mixLimb(HANG, { to: CANDY_TAKEN }, reach)
  const toChild = mixLimb(toBox, { to: GIVE_HAND }, give)
  const arm = mixLimb(toChild, HANG, back)
  const nod = span(t, GIVE, GIVE + 0.3) * (1 - span(t, BACK, BACK + 0.4))
  return {
    x: ADULT_X,
    y: GROUND,
    build: 'adult',
    height: ADULT_H,
    facing: 'right',
    look: { ...LOOKS.man, hairStyle: 'short' },
    face: t < REACH ? 'smile' : 'joy',
    pose: { leftArm: arm, rightArm: { swing: -8, bend: 14 }, torso: reach * 3 * (1 - back), head: nod * 4 },
  }
}

/** 白い 料理ぼうし(あめやさんの しるし。あたまの 上 に とんがる) */
const CHEF_HAT = (
  <g transform="translate(0 0.3)" stroke="#d9dde3" strokeWidth="0.06">
    <circle cx="-0.28" cy="-1.55" r="0.7" fill={CHEF} />
    <circle cx="0.42" cy="-1.85" r="0.62" fill={CHEF} />
    <circle cx="-0.55" cy="-2.0" r="0.5" fill="#f1f1ec" />
    <path d="M-0.72 -0.78 Q-0.2 -1.0 0.72 -0.74 L0.7 -1.6 L-0.72 -1.6 Z" fill={CHEF} />
    <path d="M-0.72 -0.78 Q-0.2 -1.0 0.72 -0.74 L0.7 -0.5 Q0 -0.6 -0.7 -0.55 Z" fill="#ececE6" />
  </g>
)

/** 女の子。あるいてきて、あめを もらい、口に はこぶ */
function childProps(t: number): PersonProps {
  const w = walk(t, { from: 122, to: CHILD_STOP, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: CHILD_H, armSwing: 10 })
  const walking = t < ARRIVE_TO
  const hold = span(t, GRAB + 0.1, GIVE, easeInOut)
  const eat = span(t, EAT, EAT + 0.5, easeInOut)
  const rightArm = mixLimb(mixLimb(HANG, { to: CHILD_HAND }, hold), { to: CHILD_MOUTH }, eat)
  const face = t < GRAB ? 'worried' : t < EAT ? 'surprised' : 'joy'
  return {
    ...w,
    y: CHILD_GROUND,
    look: LOOKS.girl,
    face: walking ? 'worried' : face,
    pose: walking ? w.pose : { rightArm, leftArm: HANG, head: -4 * eat },
  }
}

/** 手に のっている あめ(あめやさん → 女の子 → 口) */
function HeldCandy({ t, adult, child }: { readonly t: number; readonly adult: PersonProps; readonly child: PersonProps }) {
  if (t < GRAB) return null
  const aHand = personRig(adult).world.arms.left.end
  const cHand = personRig(child).world.arms.right.end
  const passed = span(t, GIVE - 0.15, GIVE, easeOut)
  const x = mix(passed, 0, 1, aHand[0], cHand[0])
  const y = mix(passed, 0, 1, aHand[1], cHand[1]) - CANDY_R * 0.9
  const gone = span(t, EAT + 0.45, EAT + 0.6)
  if (gone >= 1) return null
  return <Candy x={x} y={y} color={TAKEN_COLOR} scale={1 - gone * 0.6} />
}

/** 小鳥。ひなたで ぴょん(にぎやかし) */
function Chirp({ t }: SceneProps) {
  const arrive = span(t, 1.2, 2.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 22} y={14 + arrive * 10 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.7)) * 0.9 : 0)} t={t} flying={!landed} size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const adult = adultProps(t)
  const child = childProps(t)
  const childHead = personRig(child).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <CandyBox t={t} />
        <HardenSpark t={t} />
        <Person {...adult} headwear={CHEF_HAT} />
        <Person {...child} />
        <HeldCandy t={t} adult={adult} child={child} />
        <Hearts t={t} x={childHead[0] + 2} y={childHead[1] - 9} show={during(t, EAT + 0.5, INK - 0.3, 0.25)} />
        <Chirp t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'あめの はこが できる', sound: 'pop' },
    { at: HARDEN_FROM, label: 'あめが かちかちに かたまる' },
    { at: ARRIVE_FROM, label: '女の子が あるいてくる' },
    { at: GRAB, label: 'あめを 1こ とって わたす', sound: 'pop' },
    { at: EAT, label: 'ひとり いっこ。よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '個 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
