/*
 * 骨(ほね): ぎゅうにゅうを ごくごく のんで、からだの ほねが じょうぶに なる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(冎) … あたまの 上の ふきだしの 中に うかぶ「ほね」(まわりの わく が 1〜6画目の あたり)
 *   7〜10画目(月) … 子どもの からだ(どう・うで・あし)。月 は 体の 肉(にくづき) を あらわす
 *
 * ながれ
 *   へやに 子どもが あるいてくる → あたまの 上に 細い ほね が うかぶ。ちょっと しんぱい
 *   → テーブルの ぎゅうにゅう を とって、ごくごく のむ(コップの 中が へる)
 *   → ほね が ぐんぐん 太く しろく なる → うれしくて ちからこぶ
 *   → ほね が ひかって、絵が うすくなり、字「骨」が のこる
 *
 * 人は Person。入ってくる あるきは walkDepth。ぎゅうにゅうは 手に もたせる(held)。
 * コップ・ぎゅうにゅうパック・ふきだし・ほね は この場面で 描く。
 */
import { backOut, during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Person, personRig, Room, walkDepth, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '骨'

/** くぎり の時間(秒) */
const ENTER = 0.4
const ARRIVE = 1.5
const WORRY = 1.6
const REACH = 2.5
const GRAB = 3.0
const DRINK = 3.5
const DRUNK = 4.9
const PUT = 5.6
const FLEX = 6.0
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44

/** テーブル(上の 面 の 高さ)と コップ の おき場所 */
const TABLE_TOP = 80
const GLASS_W = 7.4
const GLASS_H = 10
const GLASS_REST: readonly [number, number] = [68, TABLE_TOP - GLASS_H / 2]
/** 手 から 見た コップ の まんなか(手は コップ の 右下 を にぎる) */
const GRIP: readonly [number, number] = [-2.2, -1.6]

/** ふきだし(ほね の いれもの) */
const BUBBLE: readonly [number, number] = [54, 24]

const MILK = '#fffdf6'
const GLASS_TINT = '#cfe9f7'
const BONE = '#fbf7ea'
const BONE_SHADE = '#e0d6b9'
const BONE_THIN = '#d9cfb4'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 子どもの 立ち位置(おく から てまえ へ 入ってきて、その あと は 同じ ばしょ) */
const STAND = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'front' } as const
const STAND_RIG = personRig(STAND)
const HEAD_R = STAND_RIG.body.headR * STAND_RIG.scale
/** くち の あたり(コップ の ふち を よせる ところ) */
const MOUTH: Pt = [STAND_RIG.world.head[0], STAND_RIG.world.head[1] + HEAD_R * 0.5]

/** 手 の とどかせる 点(コップ の まんなか から GRIP だけ ずらす) */
const handFor = (glass: Pt): Pt => [glass[0] - GRIP[0], glass[1] - GRIP[1]]
const AT_TABLE: Limb = { to: handFor(GLASS_REST), depth: 4 }
/** のむ とき コップ は 横に たおれて、ふち が くち の すぐ 右 に くる */
const GLASS_AT_MOUTH: Pt = [MOUTH[0] + 5, MOUTH[1] + 1]
const AT_MOUTH: Limb = { to: handFor(GLASS_AT_MOUTH), depth: 6 }
const HANG: Limb = { swing: 4, bend: 8 }
/** ちからこぶ: うで を よこへ あげて、ひじ から 上へ まげる */
const FLEXED: Limb = { swing: 78, bend: 105 }

/** きまった 時間 に きまった うでの かっこう を 通り、あいだ を つなぐ */
function leftArmAt(t: number): Limb {
  const keys: readonly (readonly [number, Limb])[] = [
    [REACH, HANG],
    [GRAB, AT_TABLE],
    [DRINK, AT_MOUTH],
    [DRUNK, AT_MOUTH],
    [PUT, AT_TABLE],
    [PUT + 0.4, HANG],
    [FLEX, HANG],
    [FLEX + 0.5, FLEXED],
  ]
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t1, b] = keys[i]
    const [t0, a] = keys[i - 1]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

type Kid = PersonProps & { readonly face: 'normal' | 'worried' | 'closed' | 'smile' | 'joy' }

function kidAt(t: number): Kid {
  const walking = walkDepth(t, { from: [KID_X, 86], to: [KID_X, GROUND], start: ENTER, end: ARRIVE, height: 34, toHeight: KID_HEIGHT })
  const flex = span(t, FLEX, FLEX + 0.5, easeInOut)
  const bounce = flex > 0 && t < FLEX + 1.6 ? Math.abs(Math.sin((t - FLEX) * 7)) * 1.6 * span(t, FLEX + 0.5, FLEX + 0.6) : 0
  const drinking = span(t, GRAB + 0.2, DRINK) * (1 - span(t, DRUNK, DRUNK + 0.4))
  const pose = {
    leftArm: leftArmAt(t),
    rightArm: mixLimb(HANG, FLEXED, flex),
    head: drinking * -6,
  }
  const face: Kid['face'] = t < WORRY ? 'normal' : t < REACH ? 'worried' : t < DRINK ? 'normal' : t < DRUNK ? 'closed' : t < FLEX ? 'smile' : 'joy'
  const base = t < ARRIVE ? walking : { ...walking, y: GROUND }
  return { ...base, pose: t < ARRIVE ? walking.pose : pose, lift: bounce, look: LOOKS.boy, face, gazeY: t >= WORRY && t < REACH ? -1 : 0 }
}

/** 多角形を「m・p >= c」の がわ だけ に きりとる(ぎゅうにゅう の 水面 で きる) */
function cutBelow(poly: readonly Pt[], m: Pt, c: number): readonly Pt[] {
  const value = (p: Pt): number => m[0] * p[0] + m[1] * p[1] - c
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length]
    const vp = value(p)
    const vq = value(q)
    const crossing: readonly Pt[] = vp * vq < 0 ? [[p[0] + ((q[0] - p[0]) * vp) / (vp - vq), p[1] + ((q[1] - p[1]) * vp) / (vp - vq)]] : []
    return vp >= 0 ? [p, ...crossing] : crossing
  })
}

const toPath = (poly: readonly Pt[]): string => poly.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ') + ' Z'

/** コップ(まんなか が 0,0)。tilt は かたむき(度)、level は ぎゅうにゅう の 高さ */
function Glass({ x, y, tilt, level }: { readonly x: number; readonly y: number; readonly tilt: number; readonly level: number }) {
  const hw = GLASS_W / 2
  const hh = GLASS_H / 2
  const outline: readonly Pt[] = [[-hw, -hh], [hw, -hh], [hw - 0.8, hh], [-hw + 0.8, hh]]
  // 水面 は せかいで 水平。コップ の 中では、下むき(m)が かたむき 分だけ まわる
  const a = (tilt * Math.PI) / 180
  const m: Pt = [-Math.sin(a), Math.cos(a)]
  const milk = cutBelow(outline, m, hh - level)
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d={toPath(outline)} fill={GLASS_TINT} opacity="0.75" />
      {milk.length > 2 && <path d={toPath(milk)} fill={MILK} />}
      <path d={`M${-hw + 0.9} ${-hh + 1} L${-hw + 1.5} ${hh - 1.4}`} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** ぎゅうにゅうパック(テーブルの 右) */
function Carton({ x }: { readonly x: number }) {
  const bottom = TABLE_TOP
  return (
    <g>
      <rect x={x - 4} y={bottom - 11} width="8" height="11" rx="0.8" fill="#ffffff" />
      <rect x={x - 4} y={bottom - 11} width="8" height="3.2" fill="#7cc4f2" />
      <path d={`M${x - 4} ${bottom - 11} L${x - 2.4} ${bottom - 14} L${x + 2.4} ${bottom - 14} L${x + 4} ${bottom - 11} Z`} fill="#e6eef5" />
      <rect x={x - 2.4} y={bottom - 6.6} width="4.8" height="3.6" rx="1.4" fill="#7cc4f2" opacity="0.85" />
    </g>
  )
}

function Table() {
  return (
    <g>
      <rect x="60" y={TABLE_TOP + 7.5} width="3" height={GROUND - TABLE_TOP - 7.5 + 1} fill="#a5764b" />
      <rect x="88" y={TABLE_TOP + 7.5} width="3" height={GROUND - TABLE_TOP - 7.5 + 1} fill="#a5764b" />
      <rect x="58" y={TABLE_TOP} width="35" height="7.5" rx="1.4" fill="#c8935e" />
      <rect x="58" y={TABLE_TOP} width="35" height="2.4" rx="1.2" fill="#dba974" />
    </g>
  )
}

/** ほね。太さ s = 0(ほそい)〜 1(じょうぶ)。中心 が 0,0 で、よこに ながい */
function BoneShape({ s }: { readonly s: number }) {
  const k = Math.max(0, s)
  const half = lerp(11, 13.5, k)
  const shaft = lerp(1.1, 3.3, k)
  const knob = lerp(1.9, 4.1, k)
  const gap = lerp(1.4, 2.3, k)
  const color = k > 0.5 ? BONE : BONE_THIN
  const shade = k > 0.5 ? BONE_SHADE : '#bfb394'
  const ends = [-1, 1]
  return (
    <g>
      <rect x={-half} y={-shaft} width={half * 2} height={shaft * 2} rx={shaft * 0.6} fill={color} />
      {ends.map((side) => (
        <g key={side}>
          <circle cx={side * half} cy={-gap} r={knob} fill={shade} />
          <circle cx={side * half} cy={gap} r={knob} fill={shade} />
          <circle cx={side * (half + 0.2)} cy={-gap - 0.3} r={knob * 0.82} fill={color} />
          <circle cx={side * (half + 0.2)} cy={gap + 0.3} r={knob * 0.82} fill={color} />
          <circle cx={side * (half - knob * 0.5)} cy="0" r={knob * 0.9} fill={color} />
        </g>
      ))}
    </g>
  )
}

/** あたまの 上の ふきだし。中の ほね が、のんだ あと ぐんぐん 太く なる */
function BoneBubble({ t }: SceneProps) {
  const show = span(t, WORRY, WORRY + 0.45, backOut)
  if (show <= 0) return null
  const strong = span(t, DRUNK - 0.2, DRUNK + 0.9, backOut)
  const pop = 1 + Math.sin(span(t, DRUNK + 0.6, DRUNK + 1.1) * Math.PI) * 0.1
  const [cx, cy] = BUBBLE
  const trailTop = STAND_RIG.world.head[1] - HEAD_R
  return (
    <g opacity={Math.min(1, show)}>
      <circle cx={cx - 2} cy={trailTop - 1.2} r={1.5 * Math.min(1, show)} fill="#ffffff" opacity="0.95" />
      <circle cx={cx - 5} cy={trailTop - 6} r={2.4 * Math.min(1, show)} fill="#ffffff" opacity="0.95" />
      <Layer scale={Math.max(0.01, Math.min(1.05, show))} origin={[cx, cy + 16]}>
        <g fill="#ffffff" opacity="0.95">
          <circle cx={cx} cy={cy} r="17" />
          <circle cx={cx - 14} cy={cy + 3} r="10" />
          <circle cx={cx + 14} cy={cy + 3} r="10" />
          <circle cx={cx - 7} cy={cy - 10} r="9" />
          <circle cx={cx + 8} cy={cy - 9} r="9" />
        </g>
        <g transform={`translate(${cx} ${cy + 1}) rotate(-16) scale(${pop})`}>
          <BoneShape s={strong} />
        </g>
      </Layer>
    </g>
  )
}

/** ほね が ふとった しゅんかん の ちいさな きらり */
function Twinkles({ t }: SceneProps) {
  const p = span(t, DRUNK + 0.3, DRUNK + 1.3)
  if (p <= 0 || p >= 1) return null
  const spots: readonly (readonly [number, number, number])[] = [
    [38, 14, 0],
    [72, 12, 0.2],
    [68, 36, 0.4],
    [36, 34, 0.1],
  ]
  return (
    <>
      {spots.map(([x, y, d]) => {
        const q = Math.max(0, Math.min(1, (p - d) / 0.6))
        const r = Math.sin(q * Math.PI) * 3.2
        return <path key={`${x}-${y}`} d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill="#ffd24a" />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const inHand = t >= GRAB && t < PUT + 0.1
  const glass: Pt = inHand ? [hand[0] + GRIP[0], hand[1] + GRIP[1]] : GLASS_REST
  const tilt = -78 * span(t, GRAB + 0.4, DRINK + 0.1, easeInOut) * (1 - span(t, DRUNK, DRUNK + 0.5, easeInOut))
  const level = GLASS_H * 0.8 * (1 - 0.82 * span(t, DRINK + 0.2, DRUNK, easeInOut))
  const heldGlass = inHand ? <Glass x={glass[0]} y={glass[1]} tilt={tilt} level={level} /> : null
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} window={[10, 18, 24, 24]} />
        <Table />
        <Carton x={82} />
        {!inHand && <Glass x={GLASS_REST[0]} y={GLASS_REST[1]} tilt={0} level={t < PUT ? GLASS_H * 0.8 : GLASS_H * 0.15} />}
        <Layer opacity={span(t, ENTER - 0.05, ENTER + 0.2)}>
          <Person {...kid} held={heldGlass} />
        </Layer>
        <BoneBubble t={t} />
        <Twinkles t={t} />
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
    { at: 0, label: 'へやに 子どもが やってくる', sound: 'pop' },
    { at: WORRY, label: '細い ほねが うかんで、ちょっと しんぱい' },
    { at: GRAB, label: 'ぎゅうにゅうを とる', sound: 'pop' },
    { at: DRINK, label: 'ごくごく のむ' },
    { at: DRUNK, label: 'ほねが ぐんぐん じょうぶに', sound: 'ok' },
    { at: FLEX, label: 'うれしくて ちからこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '骨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
