/*
 * 臨(りん): おまつりの りんじの おみせ。ならんだ しなものを、うえから のぞきこむ。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(臥) … 左はしの ちょうちん の ぼう と、そこへ やってきて 前かがみに のぞきこむ 子ども
 *                    (だいたい 同じ 場所・同じ 向き。子どもは 左から 右の おみせを 見おろす)
 *   8・9画目     … おみせの やね(日よけ)の 上の はた と、その よこの ちょうちん の ひも
 *   10〜12画目   … 上の だなに のった はこ(おもちゃ)
 *   13〜18画目   … 下に ならんだ 2つの はこ(りんご と みかん)
 *
 * ながれ
 *   ゆうぐれ。おまつりの りんじの おみせが できて、ちょうちん に あかり が つく
 *   → 子どもが あるいてきて、おみせの まえで 立ちどまる
 *   → 前かがみに なって、下の はこ・上の はこ を 見まわして のぞきこむ(はっ)
 *   → 「ほしい!」 と にっこり。ぴょんと はねる
 *   → ほね が ひかって、絵が うすくなり、字「臨」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Notice, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '臨'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.7
const PEEK = 3.0
const STAND = 5.3
const INK = 6.1
const DONE = 9.3
const DURATION = 10

const GROUND = 96
/** 子ども(こし)の x と せ の高さ */
const KID_X = 26
const KID_HEIGHT = 48

const WOOD = '#b98353'
const WOOD_DARK = '#8f6038'
const RED = '#e5543f'
const CREAM = '#fff4dc'
const ORANGE = '#ff9a2e'
const LAMP = '#ffd86b'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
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

/** かごに もりつけた まるい もの(りんご・みかん) */
function Fruit({ cx, cy, r, color, dark }: { readonly cx: number; readonly cy: number; readonly r: number; readonly color: string; readonly dark: string }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={color} />
      <path d={`M${cx - r * 0.55} ${cy + r * 0.45} Q${cx} ${cy + r * 1.1} ${cx + r * 0.6} ${cy + r * 0.4}`} fill="none" stroke={dark} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.22} fill="#ffffff" opacity="0.5" />
    </>
  )
}

/** 木の はこ。まえの 面 と、ふち */
function Crate({ x0, y0, x1, y1 }: { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }) {
  const w = x1 - x0
  const h = y1 - y0
  return (
    <>
      <rect x={x0} y={y0} width={w} height={h} rx="1.6" fill={WOOD} />
      <rect x={x0} y={y0} width={w} height={2.4} rx="1.2" fill={WOOD_DARK} />
      <path d={`M${x0 + 1.5} ${y0 + h * 0.55} H${x1 - 1.5}`} stroke={WOOD_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

/** 下の はこ(りんご・みかん)。あたまだけ のぞく */
function LowerGoods({ t }: SceneProps) {
  const pop = span(t, 0.55, 0.95, backOut)
  return (
    <Layer scale={pop} origin={[72, GROUND]}>
      {/* 左: りんご の はこ(うしろ に 少し もりあがる) */}
      <Fruit cx={51} cy={73} r={3.2} color="#e8453c" dark="#a8281f" />
      <Fruit cx={57.5} cy={72.4} r={3.4} color="#f0574b" dark="#a8281f" />
      <Fruit cx={63} cy={73.2} r={3} color="#e8453c" dark="#a8281f" />
      <Crate x0={46} y0={75} x1={66} y1={94} />
      <Fruit cx={53} cy={81} r={3.1} color="#e8453c" dark="#a8281f" />
      <Fruit cx={60} cy={81.4} r={3.1} color="#f0574b" dark="#a8281f" />
      {/* 右: みかん の はこ */}
      <Fruit cx={79} cy={71} r={3.3} color={ORANGE} dark="#c9701a" />
      <Fruit cx={86} cy={70.4} r={3.4} color="#ffab45" dark="#c9701a" />
      <Fruit cx={92.5} cy={71.2} r={3.1} color={ORANGE} dark="#c9701a" />
      <Crate x0={74} y0={72.5} x1={97} y1={93} />
      <Fruit cx={82} cy={79} r={3.1} color={ORANGE} dark="#c9701a" />
      <Fruit cx={90} cy={79.4} r={3.1} color="#ffab45" dark="#c9701a" />
    </Layer>
  )
}

/** 上の だなの はこ(まるい おもちゃ・ふうせん)。ほしい 気もちの もと */
function UpperGoods({ t }: SceneProps) {
  const pop = span(t, 0.7, 1.1, backOut)
  const bob = wave(t, 2.4) * 0.5
  return (
    <Layer scale={pop} origin={[68, 64]}>
      <Crate x0={52} y0={46} x1={85} y1={62} />
      {/* はこの 中から のぞく まりと こま */}
      <g transform={`translate(0 ${bob})`}>
        <circle cx="60" cy="43.4" r="4.2" fill="#4f9be0" />
        <path d="M56.6 42 Q60 40 63.4 42" fill="none" stroke="#ffffff" strokeWidth="0.9" opacity="0.7" />
        <circle cx="69.5" cy="42.4" r="4.6" fill="#f2c04a" />
        <path d="M66 41 Q69.5 39 73 41" fill="none" stroke="#ffffff" strokeWidth="0.9" opacity="0.7" />
        <circle cx="79" cy="43.4" r="4.2" fill="#e8647a" />
        <path d="M75.6 42 Q79 40 82.4 42" fill="none" stroke="#ffffff" strokeWidth="0.9" opacity="0.7" />
      </g>
    </Layer>
  )
}

/** おみせの 骨ぐみ: だな・はしら・日よけ(しま もよう)。りんじ なので 木の ぼうで 手早く 組む */
function Stall({ t }: SceneProps) {
  const posts = span(t, 0.15, 0.6, backOut)
  const awning = span(t, 0.4, 0.85, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[72, GROUND]}>
        <rect x="44" y="30" width="2.6" height="66" rx="1" fill={WOOD_DARK} />
        <rect x="98" y="30" width="2.6" height="66" rx="1" fill={WOOD_DARK} />
        <rect x="68.8" y="63" width="2.6" height="33" fill={WOOD_DARK} />
        {/* 上の だな の いた */}
        <rect x="46" y="62" width="53" height="3" rx="1.2" fill={WOOD} />
      </Layer>
      <UpperGoods t={t} />
      <LowerGoods t={t} />
      <Layer scaleY={awning} origin={[72, 22]}>
        <path d="M42 33 L48 20.5 H97 L103 33 Z" fill={CREAM} />
        {[0, 2, 4, 6].map((i) => (
          <path key={i} d={`M${48 + i * 6.125} 20.5 H${48 + (i + 1) * 6.125} L${42 + (i + 1) * 7.625} 33 H${42 + i * 7.625} Z`} fill={RED} />
        ))}
      </Layer>
    </>
  )
}

/** ちょうちん(おみせの 日よけから ひもで ぶらさがる。あかりが つく) */
function Lantern({ t }: SceneProps) {
  const swing = wave(t, 2.6) * 2.2
  const lit = span(t, 0.9, 1.5)
  const drop = span(t, 0.6, 1.0, backOut)
  return (
    <Layer rotate={swing} origin={[50, 33]} scale={drop}>
      <path d="M50 33 V38" stroke="#6b4a2b" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="50" cy="42" r={8 * lit + 0.001} fill={LAMP} opacity={0.35 * lit} />
      <ellipse cx="50" cy="42" rx="3.6" ry="4.2" fill={lit > 0.5 ? '#ff6a4a' : RED} />
      <ellipse cx="50" cy="42" rx="3.6" ry="4.2" fill={LAMP} opacity={0.6 * lit} />
      <rect x="47.8" y="37.4" width="4.4" height="1.4" rx="0.6" fill="#3d2a1a" />
      <rect x="47.8" y="45.6" width="4.4" height="1.4" rx="0.6" fill="#3d2a1a" />
      <path d="M46.6 42 H53.4" stroke="#b8341f" strokeWidth="0.5" opacity="0.6" />
    </Layer>
  )
}

/** 左はしの ぼう: ちょうちん を かざった、まつりの のぼり ばた(ぼうは まっすぐ 立つ) */
function Banner({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.6, backOut)
  const flutter = wave(t, 1.6) * 1.3
  return (
    <Layer scaleY={rise} origin={[13.5, GROUND]}>
      <rect x="12.2" y="22" width="2.6" height="74" rx="1.1" fill={WOOD_DARK} />
      <circle cx="13.5" cy="21.5" r="2.2" fill="#e8c24a" />
      <path d={`M14.8 24 H32 Q${33 + flutter} 33 32 42 H14.8 Z`} fill={RED} />
      <path d={`M14.8 24 H32 Q${33 + flutter} 33 32 42 H14.8 Z`} fill="none" stroke="#fff4dc" strokeWidth="0.9" opacity="0.8" strokeDasharray="1.8 2.2" />
    </Layer>
  )
}

/** 子ども の 場所と かっこう。あるいてきて 止まり、前かがみに なって のぞきこむ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 40, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  // 前かがみ: 下の はこ → 上の はこ → また 下の はこ と 見まわす
  const torso = keyed<number>(t, [[PEEK, 0], [PEEK + 0.6, 30], [PEEK + 1.2, 44], [PEEK + 1.7, 26], [PEEK + 2.2, 42], [STAND - 0.1, 42], [STAND + 0.3, 0]], lerp)
  const head = keyed<number>(t, [[PEEK, 0], [PEEK + 0.6, 10], [PEEK + 1.2, 18], [PEEK + 1.7, -4], [PEEK + 2.2, 16], [STAND + 0.3, -4]], lerp)
  const hang: Limb = { swing: 18, bend: 14 }
  const knee: Limb = { swing: 40, bend: 16 }
  const grab = keyed<number>(t, [[PEEK + 0.4, 0], [PEEK + 1.0, 1], [STAND - 0.1, 1], [STAND + 0.3, 0]], lerp)
  const hop = span(t, STAND + 0.2, STAND + 0.7)
  const cheer: Limb = { swing: 150, bend: 20 }
  const arm = mixLimb(hang, knee, grab)
  const rightArm = mixLimb(arm, cheer, hop)
  const leftArm = mixLimb(arm, { swing: 130, bend: 25 }, hop)
  const face = t >= STAND ? 'joy' : t >= PEEK + 0.9 ? 'surprised' : t >= PEEK ? 'normal' : 'smile'
  const walkingNow = t < STOP
  const gazeY = t >= PEEK + 0.5 && t < STAND ? 1 : 0
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY,
    lift: Math.sin(hop * Math.PI) * 3.5 * (t > STAND + 0.2 ? 1 : 0),
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + Math.sin(hop * Math.PI) * wave(t, 0.36) * 12,
    opacity: span(t, ARRIVE - 0.4, ARRIVE - 0.2),
    pose: walkingNow ? walking.pose : { leftArm, rightArm, torso, head },
  }
}

/** まつりの ざわめき: 小鳥が 日よけの 上に とまる(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.4, 2.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 28} y={4 + arrive * 14 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.max(0, wave(t, 1.1)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 18)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={1} sun={[88, 74]} clouds={[[24, 12, 0.6]]} />
        <Banner t={t} />
        <Stall t={t} />
        <Lantern t={t} />
        <Songbird t={t} />
        <Person {...kid} />
        <Notice x={head[0] + 1} y={head[1] - 10} r={4.5} show={during(t, PEEK + 0.9, PEEK + 1.5, 0.15)} />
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
    { at: 0, label: 'ゆうぐれ。りんじの おみせが できる', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてくる' },
    { at: PEEK, label: '前かがみに なって のぞきこむ', sound: 'pop' },
    { at: STAND, label: '「ほしい!」 と にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '臨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
