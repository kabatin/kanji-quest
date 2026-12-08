/*
 * 演(えんじる): がくげいかいの ぶたいで、あせを かきながら いっしょうけんめい えんじる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵 の 上の2つ) … ぶたいで むちゅうに なって、あたまから とびちる あせの しずく 2つ
 *   3画目(氵 の 3つ目)     … ぶたいの 左がわの かいだん(子どもは ここから あがる)
 *   4画目           … てんじょうの スポットライトを ささえる 小さな ほうし(ライトの 足)
 *   5画目           … ぶたいの ひさし(ひさしの かざり)の 左はしに たれた ふさ
 *   6画目           … ひさしの 上の ふち(きんいろの ふちかざり)と、右はしの かざり
 *   7画目           … 子どもが かたの たかさで 左右に ひろげた うで
 *   8・9画目         … ぶたいの おくに たてた 大きな 絵の板(かきわり)の 木のわく(左・上・右)
 *   10画目          … ぶたいの まんなかに 立つ 子どもの どう と あし
 *   11画目          … かきわり の 絵の 地平線(丘の ふち)
 *   12画目          … かきわり の 下の ふち(ぶたいの ゆかに 立つ ところ)
 *   13・14画目       … ぶたいの 正面の 板に わたした 木の すじかい(ハの字)
 *
 * ながれ
 *   がくげいかいの ぶたいが できる → きんちょうした 女の子が 左の かいだんを あがる
 *   → ぶたいの そでで ひたいの あせを ぬぐう(どきどき)→ ベルが なって まくが あく
 *   → ぶたいの まんなかへ あるいて、スポットライトの 中で ぐっと うでを ひろげて えんじる(あせが とびちる)
 *   → 見ていた みんなが はくしゅ → ほね が ひかって、絵が うすくなり、字「演」が のこる
 *
 * 人は ぜんぶ Person。かいだんは あるきの y を かいだんの 高さに そわせて のぼる。
 * かんきゃく は うしろすがた(あたまの 上だけ が 見える)。ぶたい・まく・かきわり・ライト は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '演'

/** くぎり の時間(秒) */
const CLIMB_FROM = 1.0
const CLIMB_TO = 2.5
/** ひたいの あせを ぬぐう */
const WIPE_FROM = 3.0
const WIPE_TO = 3.55
/** まくが あく */
const CURTAIN_FROM = 3.3
const CURTAIN_TO = 4.1
const CROSS_FROM = 3.9
const CROSS_TO = 5.0
const GATHER = 5.25
const SPREAD_FROM = 5.45
const SPREAD_TO = 5.95
/** はくしゅ */
const CLAP = 6.1
const FLING_FROM = 5.75
const FLING_TO = 6.5
const INK = 6.9
const DONE = 11.0
const DURATION = 11.8

/* ───── 場所 ───── */
const FLOOR = 96
/** ぶたいの ゆか(子どもの 足もと) */
const STAGE_Y = 72
const CENTER_X = 64
const LEFT_X = 30
const KID_HEIGHT = 44
const GOLD = '#f2c14e'
const WOOD = '#a5764b'
const WOOD_DARK = '#8c5b3c'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった かたち を通り、あいだを なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── かいだん(3画目の 線に ふみ面の かどが のる) ───── */
const NOSING: readonly Pt[] = [[9, FLOOR], [12.5, 88.8], [16.5, 83], [20.5, 77.3], [24.5, STAGE_Y]]

/** かいだんの 上で、足もとが どの 高さか */
function floorAt(x: number): number {
  if (x <= NOSING[0][0]) return FLOOR
  for (let i = 1; i < NOSING.length; i += 1) {
    const [x1, y1] = NOSING[i]
    if (x <= x1) {
      const [x0, y0] = NOSING[i - 1]
      return lerp(y0, y1, (x - x0) / (x1 - x0))
    }
  }
  return STAGE_Y
}

/* ───── 背景: へや・ゆか・ぶたい ───── */

/** 旗(はた)の かざり。2点の あいだに ゆるく たるませて ならべる */
function Bunting({ from, to, sag, flags }: { readonly from: Pt; readonly to: Pt; readonly sag: number; readonly flags: readonly string[] }) {
  const at = (k: number): Pt => [lerp(from[0], to[0], k), lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * sag]
  return (
    <>
      <path d={`M${from[0]} ${from[1]} Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + sag * 2} ${to[0]} ${to[1]}`} fill="none" stroke="#c9b48a" strokeWidth="0.6" />
      {flags.map((color, i) => {
        const [x, y] = at((i + 0.7) / (flags.length + 0.4))
        return <path key={`${x}-${y}`} d={`M${x - 2.2} ${y} L${x + 2.2} ${y} L${x} ${y + 5} Z`} fill={color} />
      })}
    </>
  )
}

function Hall() {
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#efe3cc" />
      <rect x="0" y="86" width="109" height="10" fill="#e4d4b6" />
      <rect x="0" y={FLOOR} width="109" height="13" fill="#cfa46d" />
      <Bunting from={[0, 3]} to={[35, 5]} sag={4} flags={['#e5463b', '#ffd24a', '#4f9be0', '#55b86e', '#e5463b']} />
      <Bunting from={[94, 5]} to={[109, 3]} sag={2.5} flags={['#ffd24a', '#4f9be0']} />
    </>
  )
}

/** ぶたいの ゆか と 正面の 板(すじかい 13・14画目)、左の かいだん(3画目) */
function Platform() {
  return (
    <>
      <rect x="24.5" y="69.5" width="90" height="4" fill="#e0ae72" />
      <rect x="24.5" y="73.5" width="90" height="22.5" fill="#b57a45" />
      <rect x="24.5" y="73.5" width="90" height="2.6" fill={WOOD_DARK} />
      <Bone char={CHAR} n={13} color={WOOD_DARK} width={2.2} />
      <Bone char={CHAR} n={14} color={WOOD_DARK} width={2.2} />
      {/* かいだん: 3画目の 線に ふみ面の 先が のる */}
      <path d={`M${NOSING[0][0] + 1} ${FLOOR} L${NOSING[0][0] + 1} ${NOSING[1][1]} L${NOSING[1][0]} ${NOSING[1][1]} L${NOSING[1][0]} ${NOSING[2][1]} L${NOSING[2][0]} ${NOSING[2][1]} L${NOSING[2][0]} ${NOSING[3][1]} L${NOSING[3][0]} ${NOSING[3][1]} L${NOSING[3][0]} ${NOSING[4][1]} L${NOSING[4][0]} ${NOSING[4][1]} L${NOSING[4][0]} ${FLOOR} Z`} fill="#c28a52" />
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={1.4} />
    </>
  )
}

/** ひさし(ふさ・ふちかざり は 5・6・7画目)。まくが 下に かかる */
function Valance() {
  const scallops = Array.from({ length: 6 }, () => 'a4.67 4.7 0 0 1 -9.33 0').join(' ')
  return (
    <>
      <path d={`M38 22.5 H94 V32 ${scallops} Z`} fill="#b83a3a" />
      <Bone char={CHAR} n={6} color={GOLD} width={1.6} />
      <Bone char={CHAR} n={7} color={GOLD} width={1.1} />
      <Bone char={CHAR} n={5} color={GOLD} width={1.1} />
      <circle cx="37.9" cy="39.6" r="1.5" fill={GOLD} />
    </>
  )
}

/** スポットライト: 4画目の 足の 上に のる */
function Lamp({ on }: { readonly on: number }) {
  return (
    <>
      <Bone char={CHAR} n={4} color="#555a66" width={2} />
      <g transform="translate(63.5 8.4) rotate(6)">
        <rect x="-5" y="-4" width="10" height="7" rx="1.6" fill="#3e4452" />
        <ellipse cx="0" cy="3" rx="4" ry="1.3" fill={on > 0 ? '#fff3b0' : '#8a8f9a'} />
      </g>
    </>
  )
}

/** かきわり(大きな 絵の板): 木の わくが 8・9画目、丘の ふちが 11画目、下の ふちが 12画目 */
function Board() {
  return (
    <>
      <rect x="46" y="48" width="38" height="22" fill="#bfe3f5" />
      <rect x="46" y="58" width="38" height="12" fill="#9bd9a4" />
      <circle cx="75" cy="54" r="2.8" fill={PALETTE.sun} />
      <ellipse cx="54" cy="52.4" rx="4.6" ry="1.9" fill="#ffffff" />
      <Bone char={CHAR} n={11} color="#5fae6e" width={1.3} />
      <Bone char={CHAR} n={8} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={9} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={12} color={WOOD_DARK} width={1.8} />
    </>
  )
}

/** まく: 左右から ひらく。ひらくと 金の ひもで まとめる */
function Curtains({ open }: { readonly open: number }) {
  const width = lerp(29, 7.5, open)
  return (
    <>
      <rect x="36" y="24" width={width} height="46.5" fill="#c2403d" />
      <rect x={94 - width} y="24" width={width} height="46.5" fill="#c2403d" />
      <rect x={36 + width - 1.4} y="24" width="1.4" height="46.5" fill="#a02f30" />
      <rect x={94 - width} y="24" width="1.4" height="46.5" fill="#a02f30" />
      <rect x="36" y="55" width={width} height="1.8" fill={GOLD} opacity={open} />
      <rect x={94 - width} y="55" width={width} height="1.8" fill={GOLD} opacity={open} />
    </>
  )
}

/** ぶたいの せっち ぜんぶ(下から のぼって、ひさし と まく が 上から おりてくる) */
function Stage({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, backOut)
  const drop = mix(t, 0.3, 0.85, -26, 0, backOut)
  const lampOn = span(t, CROSS_FROM + 0.4, CROSS_FROM + 0.8)
  const beam = lampOn * 0.2
  return (
    <>
      <Layer scaleY={rise} origin={[60, FLOOR]}>
        <Platform />
      </Layer>
      <Layer y={drop} opacity={span(t, 0.3, 0.45)}>
        <rect x="36" y="24" width="58" height="46.5" fill="#7b7092" />
        <Board />
        <Curtains open={span(t, CURTAIN_FROM, CURTAIN_TO, easeInOut)} />
        <Valance />
        <Lamp on={lampOn} />
      </Layer>
      <path d="M59.6 11.5 L67.4 11.5 L87 72 L41 72 Z" fill="#fff6c4" opacity={beam} />
      <ellipse cx="64" cy="72.6" rx="21" ry="2.4" fill="#fff6c4" opacity={lampOn * 0.4} />
    </>
  )
}

/* ───── 子ども(主役) ───── */

const HANG: Limb = { swing: 3, bend: 8 }
const SPREAD: Limb = { swing: 90, bend: 2 }
const GATHER_ARMS: Limb = { swing: 22, bend: 55 }

/** かんむり(おしばいの やく) */
const CROWN = <path d="M-0.58 -0.8 L-0.64 -1.4 L-0.32 -1.08 L0 -1.5 L0.32 -1.08 L0.64 -1.4 L0.58 -0.8 Z" fill={GOLD} stroke="#d99a2b" strokeWidth="0.05" strokeLinejoin="round" />

/** あるき(かいだん → ぶたいの まんなか) と かっこう */
function kidAt(t: number): PersonProps {
  const climb = walk(t, { from: -8, to: LEFT_X, start: CLIMB_FROM, end: CLIMB_TO, build: 'child', height: KID_HEIGHT })
  const cross = walk(t, { from: LEFT_X, to: CENTER_X, start: CROSS_FROM, end: CROSS_TO, build: 'child', height: KID_HEIGHT })
  const onLeft = t < CROSS_FROM - 0.15
  const w = onLeft ? climb : cross
  const y = onLeft ? floorAt(w.x) : STAGE_Y
  const turn = turnAround(t, CROSS_TO, 'right', 'front')

  // ひだりの そで で ひたいの あせを ぬぐう(正面でなく 横むき: 右がわが むこう、左が てまえ)
  const chest: Limb = { to: [LEFT_X + 4, 49] }
  const wipeAt = WIPE_FROM + 0.25
  const wipe: Limb = { to: [LEFT_X + 3.5 + wave(t, 0.3) * 1.4, 33.5] }
  const standLeft = keyed<Limb>(t, [[CLIMB_TO, HANG], [CLIMB_TO + 0.35, chest], [CURTAIN_FROM, chest], [CURTAIN_FROM + 0.35, HANG]], mixLimb)
  const standRight = keyed<Limb>(t, [[WIPE_FROM - 0.25, HANG], [wipeAt, wipe], [WIPE_TO, wipe], [WIPE_TO + 0.3, HANG]], mixLimb)

  const frontArms = keyed<Limb>(t, [[CROSS_TO, HANG], [GATHER, GATHER_ARMS], [SPREAD_FROM - 0.1, GATHER_ARMS], [SPREAD_TO, SPREAD]], mixLimb)
  const spread = span(t, SPREAD_FROM, SPREAD_TO, easeOut)
  const jump = span(t, SPREAD_FROM + 0.1, SPREAD_FROM + 0.55)

  const pose =
    t < CLIMB_TO
      ? { ...climb.pose, torso: 5, head: 6 }
      : t < CROSS_FROM - 0.15
        ? { leftArm: standLeft, rightArm: standRight, torso: 3, head: 6 }
        : t < CROSS_TO
          ? { ...cross.pose, torso: 4, head: 4 }
          : { leftArm: frontArms, rightArm: frontArms, torso: 0, head: -10 * spread }

  const face = t < 4.7 ? 'worried' : t < GATHER + 0.2 ? 'strain' : t < CLAP ? 'normal' : 'joy'
  return {
    ...w,
    ...(t < CROSS_TO ? {} : turn),
    y,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.girl,
    face,
    pose,
    lift: Math.sin(jump * Math.PI) * 2.2,
    hairSway: wave(t, 0.4) * ((onLeft ? climb : cross).moving ? 6 : 0) + Math.sin(jump * Math.PI) * wave(t, 0.36) * 12,
    headwear: CROWN,
  }
}

/** とびちる あせ 2つ(1・2画目の 場所に とまる)。あたまを ふった いきおいで 左へ とぶ */
function FlungSweat({ t, head }: { readonly t: number; readonly head: Pt }) {
  const drops: readonly { readonly delay: number; readonly start: Pt; readonly end: Pt; readonly arc: number }[] = [
    { delay: 0, start: [head[0] - 5, head[1] - 4], end: [24.3, 20.5], arc: 6 },
    { delay: 0.1, start: [head[0] - 6, head[1] + 1], end: [19.9, 43.8], arc: -4 },
  ]
  return (
    <>
      {drops.map(({ delay, start, end, arc }) => {
        const p = span(t, FLING_FROM + delay, FLING_TO + delay, easeOut)
        if (p <= 0) return null
        const x = lerp(start[0], end[0], p)
        const y = lerp(start[1], end[1], p) - Math.sin(p * Math.PI) * arc
        // まるい ほうを むかう むきに、しっぽは うしろ(右下)へ ながす。ついたら 画の 向きに そろう
        const size = 0.6 + 0.4 * p
        return <path key={delay} d="M0 -5.6 Q3.2 0.8 0 4.6 Q-3.2 0.8 0 -5.6 Z" fill={PALETTE.water} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(126) scale(${size.toFixed(2)})`} />
      })}
    </>
  )
}

/* ───── かんきゃく(うしろすがた。あたまの 上だけ 見える) ───── */
const AUDIENCE: readonly { readonly x: number; readonly look: PersonProps['look']; readonly build: 'child' | 'adult'; readonly phase: number }[] = [
  { x: 10, look: LOOKS.boy, build: 'child', phase: 0 },
  { x: 40, look: LOOKS.woman, build: 'adult', phase: 0.3 },
  { x: 70, look: LOOKS.little, build: 'child', phase: 0.15 },
  { x: 98, look: LOOKS.man, build: 'adult', phase: 0.45 },
]
const AUDIENCE_HEAD_TOP = 101

function Audience({ t }: SceneProps) {
  const clap = span(t, CLAP, CLAP + 0.2)
  return (
    <Layer opacity={span(t, 0.55, 0.9)}>
      {AUDIENCE.map(({ x, look, build, phase }) => {
        const height = build === 'adult' ? 58 : 44
        const bounce = clap * Math.abs(Math.sin((t - CLAP) * 6 + phase * 6)) * 1.6
        return <Person key={x} x={x} y={AUDIENCE_HEAD_TOP + height} build={build} height={height} facing="back" look={look} lift={bounce} shadow={false} />
      })}
    </Layer>
  )
}

/** はくしゅの 「ぱちぱち」: かんきゃくの あたまの 上に 小さな 線 */
function ClapMarks({ t }: SceneProps) {
  const hit = during(t, CLAP, INK, 0.2)
  if (hit <= 0) return null
  const beat = Math.abs(Math.sin((t - CLAP) * 7))
  return (
    <g opacity={hit * (0.4 + 0.6 * beat)} stroke="#f2a93b" strokeWidth="0.8" strokeLinecap="round">
      {AUDIENCE.map(({ x }) => (
        <g key={x}>
          <path d={`M${x - 5} 100 L${x - 7} 98.4`} />
          <path d={`M${x + 5} 100 L${x + 7} 98.4`} />
        </g>
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Hall />
        <Stage t={t} />
        <Audience t={t} />
        <ClapMarks t={t} />
        <Person {...kid} />
        <Sweat t={t} x={head[0] - 5} y={head[1] - 3} show={during(t, 1.9, CROSS_FROM + 0.8, 0.3) + during(t, CROSS_TO + 0.05, FLING_FROM + 0.2, 0.2)} />
        <FlungSweat t={t} head={head} />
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
    { at: 0, label: 'がくげいかいの ぶたい が できる', sound: 'pop' },
    { at: CLIMB_FROM, label: '女の子が かいだんを あがる。どきどき' },
    { at: WIPE_FROM, label: 'あせを ぬぐって、いきを ととのえる' },
    { at: CURTAIN_FROM, label: 'まくが あく', sound: 'pop' },
    { at: CROSS_FROM, label: 'ぶたいの まんなかへ すすむ' },
    { at: SPREAD_FROM, label: 'ぐっと うでを ひろげて えんじる。あせが とびちる', sound: 'pop' },
    { at: CLAP, label: 'みんなが はくしゅ!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '演 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
