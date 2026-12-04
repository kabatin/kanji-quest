/*
 * 世(よ): はっぱの ない 木の えだに、あたらしい はっぱが つぎつぎ 出る。(おやから こへ つづく よの なか)
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた 太い えだ
 *   2・3画目(丨) … えだから のびる 2本の あたらしい 小えだ(はっぱが つぎつぎ 出る)
 *   4画目(一)  … 2本の 小えだの 根もとを つなぐ 小さな えだ
 *   5画目      … 木の みき と、地面を はう ふとい 根
 *
 * ながれ
 *   はっぱの ない 木が そだつ → 男の子が あるいてきて 見上げる(さびしそう、ためいき)
 *   → えだに 小さな 芽が ぽつん → 「はっ」として ゆびさす
 *   → 2本の 小えだが のびて、はっぱが つぎつぎ ひらく → 子どもは 大よろこびで とびはねる
 *   → ほね が ひかって、絵が うすくなり、字「世」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '世'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 1.9
/** 見上げて ためいき */
const SIGH = 2.2
/** 芽が 出て、子どもが 気づく */
const BUD = 3.0
const SPOT = 3.5
/** 小えだが のびて、はっぱが つぎつぎ ひらく */
const SHOOT_A = 3.7
const SHOOT_B = 4.2
const SHOOT_LEN = 1.6
const CHEER = 5.4
const INK = 6.6
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_X = 14
const KID_HEIGHT = 40
/** 小えだ が えだ から 出る 高さ(1画目の 線の すぐ上) */
const BRANCH_Y = 46

/** 小えだ(2・3画目)の 上の はし から えだ(1画目)までの みちのり の わりあい */
const SHOOTS = [
  { n: 2, start: SHOOT_A, topY: 17.5, baseX: 55.1, slope: 0.041, side: 1, leafYs: [41, 35, 29, 23, 18.5] },
  { n: 3, start: SHOOT_B, topY: 15.5, baseX: 78, slope: -0.02, side: -1, leafYs: [42, 36, 30, 24, 18] },
] as const

/** 小えだ の 高さ y での x(2・3画目の 線の すぐ上) */
function shootX(shoot: (typeof SHOOTS)[number], y: number): number {
  return shoot.baseX + (y - 32) * shoot.slope
}

/** 1まい の はっぱ。ぽん と ひらき、あとは そっと ゆれる */
function Leaf({ x, y, angle, size, open, sway }: { readonly x: number; readonly y: number; readonly angle: number; readonly size: number; readonly open: number; readonly sway: number }) {
  const s = Math.max(0, backOut(open)) * size
  if (s <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle + sway}) scale(${s})`}>
      <path d="M0 0 Q3 -4.4 9 -0.4 Q3 4 0 0 Z" fill={PALETTE.leaf} />
      <path d="M0.4 0 Q4 -1.6 8.2 -0.4 Q4 0.6 0.4 0 Z" fill={PALETTE.leafLight} />
    </g>
  )
}

/** 1・5画目 の 木。はっぱは まだ ない */
function BareTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.7, backOut)
  const bough = span(t, 0.35, 0.95, backOut)
  return (
    <>
      <ellipse cx="62" cy="88.5" rx={34 * trunk} ry="2.4" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={6.4} from={0} to={Math.max(0.001, trunk)} />
      {/* 根もとの 土の もりあがり */}
      <Layer opacity={trunk} scaleY={trunk} origin={[62, 89]}>
        <path d="M32 89 Q36 86 44 87 L84 87 Q90 87 94 89 Z" fill={PALETTE.barkDark} opacity="0.35" />
      </Layer>
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={5.6} from={0} to={Math.max(0.001, bough)} />
      <path d="M30.5 60 q1.4 4 0 9 M33 36 q-1 3 0.2 7" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" opacity={trunk} />
    </>
  )
}

/** 芽: えだ の 上で ぽつん と ふくらむ(まだ 2まい の ふたば) */
function Bud({ t }: SceneProps) {
  const show = span(t, BUD, BUD + 0.4, backOut)
  const hide = 1 - span(t, SHOOT_A, SHOOT_A + 0.5)
  const s = Math.max(0, show) * hide
  if (s <= 0) return null
  return (
    <g transform={`translate(55 ${BRANCH_Y - 2.5}) scale(${s})`}>
      <path d="M0 0 Q-5 -1 -5.6 -5 Q-1 -4.4 0 0 Z" fill={PALETTE.leafLight} />
      <path d="M0 0 Q5 -1 5.6 -5 Q1 -4.4 0 0 Z" fill={PALETTE.leaf} />
    </g>
  )
}

/** 2・3画目: 小えだ が のび、はっぱが 高さに 合わせて つぎつぎ ひらく */
function Shoots({ t }: SceneProps) {
  const sway = wave(t, 2.6) * 3
  return (
    <>
      {SHOOTS.map((shoot) => {
        const grow = span(t, shoot.start, shoot.start + SHOOT_LEN, easeOut)
        if (grow <= 0) return null
        // えだ(46)から 上の はしへ のびる。したの はんぶん(えだ より 下)は 根もと
        const rise = (BRANCH_Y - shoot.topY) / (71 - shoot.topY)
        const from = rise * (1 - grow)
        const to = rise + (1 - rise) * Math.min(1, grow * 1.3)
        return (
          <g key={shoot.n}>
            <Bone char={CHAR} n={shoot.n} color={PALETTE.leafDark} width={2.4} from={from} to={to} />
            {shoot.leafYs.map((y, i) => {
              // 小えだ の 先が その 高さに とどいてから ひらく
              const reach = shoot.start + ((BRANCH_Y - y) / (BRANCH_Y - shoot.topY)) * SHOOT_LEN * 0.8 + 0.1
              const open = span(t, reach, reach + 0.4)
              const dir = i % 2 === 0 ? shoot.side : -shoot.side
              const angle = dir > 0 ? -38 : -142
              return <Leaf key={y} x={shootX(shoot, y)} y={y} angle={angle} size={1 + (i % 2) * 0.12} open={open} sway={sway * dir} />
            })}
            {/* いちばん 上の 先に 小さな 葉 */}
            <Leaf x={shootX(shoot, shoot.topY)} y={shoot.topY} angle={-90} size={0.9} open={span(t, shoot.start + SHOOT_LEN, shoot.start + SHOOT_LEN + 0.4)} sway={sway} />
          </g>
        )
      })}
      {/* 4画目: 2本の 根もとを つなぐ 小さな えだ。小えだ が のびた あとに 出る */}
      <Bone char={CHAR} n={4} color={PALETTE.leafDark} width={2} from={0} to={span(t, SHOOT_B + 0.8, SHOOT_B + 1.5)} />
    </>
  )
}

/** 小鳥: 葉が ふえたころ、右の えだの 先に とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.3, CHEER + 1.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 24} y={6 + arrive * 31.4 - Math.sin(arrive * Math.PI) * 9 - (landed ? Math.abs(wave(t, 0.7)) * 0.9 : 0)} t={t} flying={!landed} />
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -12, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const arrived = t >= WALK_TO
  // はっぱの ない えだを 見上げる。気づいたら ゆびさし、よろこんだら りょううでを あげる
  const look = span(t, WALK_TO, WALK_TO + 0.4)
  const point = span(t, SPOT, SPOT + 0.4, easeOut)
  const cheer = span(t, CHEER, CHEER + 0.45, easeOut)
  const hop = Math.max(0, Math.sin(span(t, CHEER + 0.3, CHEER + 1.5) * Math.PI * 3)) * 3 * (1 - span(t, CHEER + 1.3, CHEER + 1.5))
  const hang = { swing: 4, bend: 8 }
  // 顔を かくさない よう、かたの 高さより すこし 上まで(よこむき)
  const upL = { swing: 125, bend: 10 }
  const upR = { swing: 155, bend: 10 }
  const standing: PersonPose = {
    leftArm: mixLimb(mixLimb(hang, { to: [40, 33] }, point), upL, cheer),
    rightArm: mixLimb(hang, upR, cheer),
    head: -12 * look,
  }
  const face = t < SPOT ? (t < SIGH + 0.2 ? 'normal' : 'sad') : t < CHEER ? 'surprised' : 'joy'
  return { ...w, y: GROUND, lift: hop, pose: arrived ? standing : w.pose, face, gazeY: -look * (cheer > 0.5 ? 0.6 : 1) } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const headX = kid.x
  const headY = GROUND - KID_HEIGHT
  const wind = during(t, 0.4, WALK_TO, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <BareTree t={t} />
        <Bud t={t} />
        <Shoots t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.2)}>
          <Person {...kid} look={LOOKS.boy} />
          <Sigh x={headX + 6} y={headY - 2} p={span(t, SIGH, SIGH + 0.9, easeOut)} show={during(t, SIGH, SIGH + 0.9, 0.2)} />
          <Notice x={headX + 3} y={headY - 8} r={5} show={during(t, BUD + 0.3, SPOT + 0.6, 0.15)} dir={1} />
          <Hearts t={t} x={headX + 8} y={headY - 8} show={during(t, CHEER + 0.3, INK - 0.2, 0.3)} />
        </Layer>
        {/* はっぱの ない えだに、さむい かぜ(ぽつんと 1まい おちる はっぱ) */}
        <Layer opacity={wind * 0.6}>
          <path d="M0 -2.4 Q2 0 0 2.4 Q-2 0 0 -2.4 Z" fill="#c9a36a" transform={`translate(${40 + span(t, 0.4, WALK_TO) * 30} ${58 + span(t, 0.4, WALK_TO) * 28}) rotate(${wave(t, 0.8) * 40})`} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'はっぱの ない 木が そだつ', sound: 'pop' },
    { at: WALK_FROM, label: '男の子が あるいてくる' },
    { at: SIGH, label: 'はっぱが なくて さびしい…' },
    { at: BUD, label: 'えだに 芽が ぽつん', sound: 'pop' },
    { at: SHOOT_A, label: 'あたらしい はっぱが つぎつぎ 出る', sound: 'pop' },
    { at: CHEER, label: 'やったあ! 子どもが とびはねる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '世 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
