/*
 * 腹(はら): おべんとうを たくさん たべて、おなか(はら)が ぽっこり ふくらむ。
 *
 * ほね(画と絵の対応)
 *   月(1〜4画目)  … 男の子の からだ(おなか)。1画目は せなか がわ、2画目の わく は おなか、
 *                    3・4画目の 2本線 は おなか が ふくらんで 見える ところ
 *   复(5〜13画目) … ごちそう。いっぱい つまれた おにぎり と おべんとう、それを たべる 子
 *                    (5・6画目 は お皿の上、7〜10画目 は ふたを あけた おべんとう、
 *                     11〜13画目 は 皿に のった ごはん が ひろがる 足もと)
 *   ※ 絵は 現実の 形を 守って いて、画と まったく同じ場所には 重ならない(だいたい同じ 場所・向き)
 *
 * ながれ
 *   ごちそうの のった つくえ が できる → おなかを すかせた 男の子が、ぐう〜 と おなかを おさえて あるいてくる
 *   → おにぎり を つぎつぎ ぱくっ。たべるたびに おなかが すこしずつ ふくらむ
 *   → ぜんぶ たべて、ぽっこり ふくらんだ おなかを ぽんぽん と たたいて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「腹」が のこる
 *
 * 人は Person。あるきは walk。おなかの ふくらみ は、体の 関節(personRig)から 場所を 出して、
 * 服と 同じ 色で held に のせる(うで の うしろ、体 の まえ)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '腹'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const STOP = 2.4
/** おにぎり を たべはじめる / 1口 の ながさ / 口の かず */
const EAT = 3.2
const BITE = 0.55
const BITES = 6
const EAT_END = EAT + BITE * (BITES - 1) + 0.52
/** ぽんぽん と おなかを たたく */
const PAT = EAT_END + 0.3
const INK = 7.9
const DONE = 10.7
const DURATION = 11.5

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 46
const SHIRT = '#f2b13c'
const KID_LOOK = { ...LOOKS.boy, top: SHIRT }

/* ───── つくえ と ごちそう(つくえの 上の 面 は y = 72) ───── */
const TABLE_TOP = 72
const TABLE_LEFT = 49
const TABLE_RIGHT = 100
const PLATE_X = 58.5
const NORI = '#2f4a3a'
const LACQUER = '#d9473a'
const LACQUER_DARK = '#b3362c'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** おにぎり の 置き場所(おなじ じゅんばん で 上から たべる)。[x, 下の y] */
const ONIGIRI = 1.25
const PILE: readonly Pt[] = [
  [PLATE_X, 60],
  [PLATE_X + 3.2, 65.8],
  [PLATE_X - 3.2, 65.8],
  [PLATE_X + 6.4, TABLE_TOP],
  [PLATE_X, TABLE_TOP],
  [PLATE_X - 6.4, TABLE_TOP],
]

/** k口め の はじまり(秒) */
const biteStart = (k: number): number => EAT + k * BITE
/** 手が おにぎり に とどく ところ / 口に はこぶ ところ / 口に あてて もぐもぐ */
const GRAB = 0.18
const MOUTH = 0.38
const HOLD = 0.52

/** きまった時間に きまった かっこう を通り、あいだを なめらかに つなぐ */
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

/** おにぎり1こ(x は まんなか、y は 下) */
function Onigiri({ x, y, size = 1 }: { readonly x: number; readonly y: number; readonly size?: number }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M0 -5.8 Q0.9 -5.8 3.4 -1.3 Q3.9 0 2.5 0 L-2.5 0 Q-3.9 0 -3.4 -1.3 Q-0.9 -5.8 0 -5.8 Z" fill="#f1e6cf" />
      <path d="M-0.6 -4.6 Q-2 -3 -2.6 -1.2" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M-2.4 -1.4 L2.4 -1.4 L2.5 0 L-2.5 0 Z" fill={NORI} />
    </g>
  )
}

/** ごちそう の のった つくえ。下から ぽん と できる */
function Table({ t }: SceneProps) {
  const pop = span(t, 0.05, 0.55, backOut)
  const plateIn = span(t, 0.45, 0.85, backOut)
  return (
    <Layer scale={pop} origin={[(TABLE_LEFT + TABLE_RIGHT) / 2, GROUND]}>
      <ellipse cx="73" cy="97.4" rx="30" ry="2.4" fill="#000000" opacity="0.1" />
      {/* あし */}
      <rect x={TABLE_LEFT + 2.5} y={TABLE_TOP + 2} width="3" height={GROUND - TABLE_TOP - 1.4} rx="0.8" fill={PALETTE.barkDark} />
      <rect x={TABLE_RIGHT - 5.5} y={TABLE_TOP + 2} width="3" height={GROUND - TABLE_TOP - 1.4} rx="0.8" fill={PALETTE.barkDark} />
      {/* 天板 と テーブルクロス */}
      <rect x={TABLE_LEFT} y={TABLE_TOP} width={TABLE_RIGHT - TABLE_LEFT} height="3" rx="1" fill={PALETTE.bark} />
      <rect x={TABLE_LEFT + 0.6} y={TABLE_TOP} width={TABLE_RIGHT - TABLE_LEFT - 1.2} height="1.2" rx="0.6" fill="#a8744c" />
      <Layer scale={plateIn} origin={[PLATE_X, TABLE_TOP]}>
        <ellipse cx={PLATE_X} cy={TABLE_TOP - 0.6} rx="11" ry="1.5" fill="#f4f1ea" />
        <ellipse cx={PLATE_X} cy={TABLE_TOP - 0.2} rx="11" ry="1.1" fill="#d9d2c4" opacity="0.6" />
      </Layer>
      {/* 上の おにぎり から たべる。下の ほうを さきに 描いて、上の ものが てまえに のる */}
      {PILE.map(([x, y], i) => {
        if (t >= biteStart(i) + GRAB) return null
        return <Onigiri key={`${x}-${y}`} x={x} y={y - 0.6} size={ONIGIRI * span(t, 0.9 - i * 0.05, 1.25 - i * 0.05, backOut)} />
      }).reverse()}
      {/* ふた を あけた おべんとう(3だん)。おくで ふたが ずれている */}
      <Layer scale={span(t, 0.5, 0.9, backOut)} origin={[85, TABLE_TOP]}>
        <rect x="76" y="64" width="18" height="8" rx="1.4" fill={LACQUER} />
        <rect x="76" y="66.4" width="18" height="1.2" fill={LACQUER_DARK} />
        <rect x="76" y="69.2" width="18" height="1.2" fill={LACQUER_DARK} />
        <rect x="77.4" y="57.6" width="15.4" height="6" rx="1.4" fill={LACQUER_DARK} transform="rotate(-8 85 61)" />
        <circle cx="80" cy="63.4" r="1.4" fill="#fffdf6" />
        <circle cx="84.4" cy="63.2" r="1.4" fill="#e8963a" />
        <circle cx="88.6" cy="63.4" r="1.4" fill={PALETTE.leaf} />
      </Layer>
    </Layer>
  )
}

/** 体の かたむき と あたまの うごき(うで は のこす) */
function basePlacement(t: number, belly: number): PersonProps {
  const walking = walk(t, { from: -9, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const eating = t >= EAT && t < EAT_END
  const chew = eating ? Math.abs(wave(t - EAT, BITE)) * 3 : 0
  // おなか が ふくらむと、すこし のけぞる
  const torso = walking.moving ? 6 : -belly * 7
  const head = walking.moving ? 8 : 3 + chew - belly * 2
  return {
    ...walking,
    y: GROUND,
    look: KID_LOOK,
    pose: { ...walking.pose, torso, head },
  }
}

/** ふくらんだ おなか の 場所と 大きさ(体の まんなか より 少し 下) */
function bellyShape(base: PersonProps, belly: number): { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number } {
  const rig = personRig({ ...base, x: base.x ?? 0 } as Parameters<typeof personRig>[0])
  const { pelvis, neck } = rig.world
  const k = 0.36
  const g = KID_HEIGHT / 100
  const rx = (2 + 10 * belly) * g
  const ry = (5 + 5 * belly) * g
  return { cx: lerp(pelvis[0], neck[0], k) + 2.2 + rx * 0.2, cy: lerp(pelvis[1], neck[1], k), rx, ry }
}

/** 男の子 の 全体(ふくらんだ おなか を 入れた かっこう) */
function kidProps(t: number): { readonly props: PersonProps; readonly belly: number; readonly shape: ReturnType<typeof bellyShape>; readonly mouth: Pt } {
  // 1口 たべるたび に 6ぶんの 1 ずつ ふくらむ
  let belly = 0
  for (let k = 0; k < BITES; k += 1) belly += span(t, biteStart(k) + MOUTH, biteStart(k) + HOLD + 0.2, easeOut) / BITES
  const base = basePlacement(t, belly)
  const baseRig = personRig(base as Parameters<typeof personRig>[0])
  const headR = baseRig.body.headR * baseRig.scale
  const mouth: Pt = [baseRig.world.head[0] + headR * 0.8, baseRig.world.head[1] + headR * 0.45]
  const shape = bellyShape(base, belly)
  const bellyPt: Pt = [shape.cx + shape.rx * 0.55, shape.cy - 0.5]
  const handOnBelly = (): Limb => ({ to: bellyPt })
  const hang: Limb = { swing: 3, bend: 8 }
  const moving = t < STOP
  const keys: (readonly [number, Limb])[] = [
    [STOP, hang],
    [STOP + 0.25, handOnBelly()],
    [EAT - 0.15, handOnBelly()],
  ]
  for (let k = 0; k < BITES; k += 1) {
    const s = biteStart(k)
    const [px, py] = PILE[k]
    keys.push([s + GRAB, { to: [px - 3, py - 3] }], [s + MOUTH, { to: mouth }], [s + HOLD, { to: mouth }])
  }
  // ぽんぽん と たたく
  keys.push([PAT, handOnBelly()])
  for (let i = 1; i <= 6; i += 1) {
    const off = i % 2 === 0 ? 0 : -1.4
    keys.push([PAT + i * 0.22, { to: [bellyPt[0] + off, bellyPt[1] + off] }])
  }
  const leftArm = moving ? undefined : keyed<Limb>(t, keys, mixLimb)
  // はじめ と おわり の 顔
  const biting = BITES > 0 && t >= EAT && t < EAT_END && ((t - EAT) % BITE) / BITE > MOUTH && ((t - EAT) % BITE) / BITE < HOLD
  const face = t < STOP ? 'sad' : t < STOP + 0.9 ? 'worried' : t < EAT - 0.1 ? 'surprised' : t < EAT_END ? (biting ? 'joy' : 'smile') : 'joy'
  const props: PersonProps = {
    ...base,
    face,
    pose: { ...base.pose, ...(leftArm ? { leftArm } : {}), ...(t >= STOP ? { rightArm: { swing: 3, bend: 8 } } : {}) },
  }
  return { props, belly, shape, mouth }
}

/** おなかの ふくらみ(服と おなじ 色 の だえん)。うで の うしろ、体 の まえに 出る */
function Belly({ shape, belly }: { readonly shape: ReturnType<typeof bellyShape>; readonly belly: number }) {
  if (belly <= 0.01) return null
  return (
    <>
      <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={SHIRT} />
      <path d={`M${shape.cx - shape.rx * 0.2} ${shape.cy + shape.ry * 0.9} Q${shape.cx + shape.rx} ${shape.cy + shape.ry * 0.8} ${shape.cx + shape.rx * 0.95} ${shape.cy}`} fill="none" stroke="#d99a2a" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

/** ぐう〜 と なる おなか(おなかの まえに 小さな 波線) */
function Rumble({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, STOP + 0.15, EAT - 0.1, 0.2)
  if (show <= 0) return null
  const sway = wave(t, 0.3) * 0.8
  return (
    <g opacity={show} fill="none" stroke="#7a6a5a" strokeWidth="0.7" strokeLinecap="round">
      {[-3.4, 0, 3.4].map((dy, i) => (
        <path key={dy} d={`M${x + 1.2} ${y + dy} q${1.4 + sway} ${-1.2} ${2.8 + i * 0.4} 0 t${2.6} 0`} />
      ))}
    </g>
  )
}

/** むこう から とんでくる 小鳥(ごちそうを ねらっている) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 4.8)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { props, belly, shape, mouth } = kidProps(t)
  const rig = personRig(props as Parameters<typeof personRig>[0])
  const hand = rig.world.arms.left.end
  // 手に もった おにぎり(おなじ 口で つかんでから、口に はこぶ まで)
  const carrying = Array.from({ length: BITES }, (_, k) => {
    const s = biteStart(k)
    const inHand = span(t, s + GRAB, s + GRAB + 0.04) * (1 - span(t, s + MOUTH, s + MOUTH + 0.14))
    return inHand > 0 ? <Onigiri key={k} x={hand[0] + 0.4} y={hand[1] + 2.2} size={ONIGIRI * 0.9 * inHand} /> : null
  })
  const sighShow = during(t, EAT_END + 0.1, PAT + 0.9, 0.25)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Table t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...props} held={<Belly shape={shape} belly={belly} />} />
          <Rumble t={t} x={shape.cx + shape.rx} y={shape.cy} />
          <Sweat t={t} x={rig.world.head[0] - 7} y={rig.world.head[1] - 5} show={during(t, WALK_FROM + 0.2, STOP, 0.2)} />
          <Sigh dir={1} x={mouth[0] + 1} y={mouth[1] + 1} p={span(t, EAT_END + 0.1, PAT + 0.7, easeOut)} show={sighShow} />
          {carrying}
        </Layer>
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
    { at: 0, label: 'ごちそうの つくえ が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'おなかを すかせた 男の子が やってくる' },
    { at: STOP, label: 'ぐう〜。おなか が なる', sound: 'pop' },
    { at: EAT, label: 'おにぎりを つぎつぎ ぱくっ' },
    { at: PAT, label: 'おなかが ぽっこり。ぽんぽん と たたく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '腹 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
