/*
 * 修(しゅうり・おさめる): どろだらけの じてんしゃ を、あらって みがいて ぴかぴかに 直す。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)・2画目(丨)・3画目(丨) … 子ども(亻)の せなか・どう・あし と、すぐ よこの じてんしゃ
 *   4〜7画目(攵)                    … ブラシで ごしごし みがく うで と、じてんしゃ の フレーム
 *   8・9・10画目(彡)                … みがいた あとに ぴかぴか ひかる、3本の かがやき
 *   (絵は 字の形に ぴったり 重ねない。「だいたい 同じ あたり」で、ほね の ひかり が 字を 見せる)
 *
 * ながれ
 *   どろだらけの じてんしゃ が あらわれる → 子どもが あるいてきて、こまった顔
 *   → 「そうだ!」と バケツ の 水 と ブラシ で ごしごし(どろ が 少しずつ きえて、あわ が とぶ)
 *   → すっかり ぴかぴか。子どもは 大よろこび → ほね が ひかって、絵が うすくなり、字「修」が のこる
 *
 * 人は Person(あるきは walk)。じてんしゃ・どろ・あわ は ここで 描く(1回きり の 物)。
 * ブラシは tools の 'brush' を、手の 先に そろえて もたせる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bucket, LOOKS, mixLimb, Notice, Person, personRig, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '修'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.3
const IDEA = 2.7
const SCRUB_FROM = 3.1
const CLEAN_AT = 6.0
const INK = 6.9
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const KID_X = 44
const KID_HEIGHT = 44
/** バケツ(まんなか) と、水の 上の 面 */
const BUCKET: Pt = [56, 93]
const DIP_HAND: Pt = [52.5, 84]
/** じてんしゃ: うしろの ハブ(車軸)の 場所。ここを 0,0 として 描く */
const BIKE: Pt = [70, 87]
const WHEEL_R = 8.5
/** ごしごし する あたり(じてんしゃ の ざひょう) */
const SCRUB_AT: Pt = [6, -9]

type Pt = readonly [number, number]

/** あたりの ある どろ(じてんしゃ の ざひょう x, y, 大きさ)。左から じゅんに きえる */
const MUD: readonly (readonly [number, number, number])[] = [
  [-7, -3, 2.2], [-3, 7, 3.2], [2, -6, 2.4], [8, -9, 2], [10, 4, 2.6], [15, -13, 2],
  [20, -4, 2.6], [24, -15, 1.8], [27, 6, 3], [31, -7, 2.4],
]

/** どろ が きえた 度合い(0 = どろだらけ、1 = きれい)。ごしごし の あいだ に すすむ */
const cleanness = (t: number): number => span(t, SCRUB_FROM + 0.3, CLEAN_AT - 0.4, easeInOut)

/** じてんしゃ。フレームの 上に どろ を かぶせ、きれいに なると 赤い フレームが 見える */
function Bicycle({ t, clean }: { readonly t: number; readonly clean: number }) {
  const pop = span(t, 0.1, 0.7, backOut)
  const r = WHEEL_R
  const tube = { fill: 'none', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  const frame = 'M0 0 L10 0.5 L3.5 -15 L0 0 M3.5 -15 L22.5 -15.5 M10 0.5 L23.5 -12 M22.5 -15.5 L23.5 -12 L26 0'
  const wheel = (cx: number) => (
    <g>
      <circle cx={cx} cy={0} r={r} fill="none" stroke="#3b3b46" strokeWidth="2" />
      <circle cx={cx} cy={0} r={r - 1.6} fill="none" stroke="#d8dde3" strokeWidth="0.6" />
      <path d={`M${cx - r + 1.6} 0 H${cx + r - 1.6} M${cx} ${-r + 1.6} V${r - 1.6}`} stroke="#d8dde3" strokeWidth="0.4" />
      <circle cx={cx} cy={0} r="1.1" fill="#9aa3ad" />
    </g>
  )
  const dirt = 1 - clean
  return (
    <Layer scale={pop} origin={[BIKE[0] + 13, GROUND]}>
      <g transform={`translate(${BIKE[0]} ${BIKE[1]})`}>
        {wheel(0)}
        {wheel(26)}
        <path d={frame} stroke="#e5463b" {...tube} />
        <path d={frame} stroke="#7d5230" {...tube} opacity={dirt * 0.85} />
        {/* サドル と ハンドル */}
        <path d="M3.5 -15 L3 -17.5" stroke="#3b3b46" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse cx="2.4" cy="-18.2" rx="4.4" ry="1.3" fill="#3b3b46" />
        <path d="M22.5 -15.5 L21.8 -19.4 M20.6 -19.6 H25.6" stroke="#3b3b46" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <circle cx="10" cy="0.5" r="1.6" fill="#9aa3ad" />
        {MUD.map(([x, y, s], i) => {
          const gone = span(clean, (i / MUD.length) * 0.8, (i / MUD.length) * 0.8 + 0.25)
          if (gone >= 1) return null
          const size = s * (1 - gone)
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={size} fill="#8a5a3a" />
              <circle cx={x - size * 0.25} cy={y - size * 0.25} r={size * 0.45} fill="#a87a55" />
            </g>
          )
        })}
      </g>
    </Layer>
  )
}

/** ごしごし の 手 の ゆれ(じてんしゃ の ざひょう → 画面) */
function scrubPoint(t: number): Pt {
  const k = Math.sin((t - SCRUB_FROM) * 11)
  const travel = cleanness(t)
  return [BIKE[0] + SCRUB_AT[0] + travel * 10 + k * 3.2, BIKE[1] + SCRUB_AT[1] + Math.abs(k) * 0.8 + travel * 1.5]
}

const HANG: Limb = { swing: 3, bend: 8 }
const CHEER: Limb = { swing: 112, bend: 0 }
/** ごしごし の 時間わり: [つける, ごしごし] を 2かい くりかえす */
const DIP1 = SCRUB_FROM
const RUB1 = SCRUB_FROM + 0.55
const DIP2 = SCRUB_FROM + 2.0
const RUB2 = SCRUB_FROM + 2.55
const RUB_END = CLEAN_AT - 0.35

function kidAt(t: number): PersonProps & { readonly scrubbing: boolean } {
  const walking = walk(t, { from: -22, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const dip: Limb = { to: DIP_HAND }
  const live: Limb = { to: scrubPoint(t) }
  const scrubbing = t >= RUB1 && t < RUB_END
  // ブラシを バケツに つける → ごしごし → また つける → ごしごし → おろす
  const arm: Limb =
    t < IDEA ? HANG
    : t < DIP1 ? mixLimb(HANG, dip, span(t, IDEA, DIP1, easeInOut))
    : t < RUB1 ? mixLimb(dip, live, span(t, DIP1 + 0.1, RUB1, easeInOut))
    : t < DIP2 - 0.4 ? live
    : t < DIP2 ? mixLimb(live, dip, span(t, DIP2 - 0.4, DIP2, easeInOut))
    : t < RUB2 ? mixLimb(dip, live, span(t, DIP2 + 0.1, RUB2, easeInOut))
    : t < RUB_END ? live
    : t < CLEAN_AT ? mixLimb(live, HANG, span(t, RUB_END, CLEAN_AT, easeInOut))
    : mixLimb(HANG, CHEER, span(t, CLEAN_AT, CLEAN_AT + 0.5, easeInOut))
  const arms = arm
  const bend = mix(t, DIP1 - 0.2, DIP1 + 0.2, 0, 14) * (1 - span(t, RUB_END, CLEAN_AT)) + (t >= RUB1 && t < DIP2 - 0.45 ? 4 : 0) + (t >= DIP2 && t < RUB2 ? 6 : 0)
  const done = t >= CLEAN_AT
  const face = done ? 'joy' : t >= IDEA ? 'strain' : t >= STOP ? 'worried' : 'sad'
  const hop = done ? Math.max(0, Math.sin(span(t, CLEAN_AT + 0.15, CLEAN_AT + 0.65) * Math.PI)) * 3 : 0
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: hop,
    gaze: 0,
    gazeY: t >= STOP && !done ? 0.6 : 0,
    pose: t < STOP ? walking.pose : { leftArm: arms, rightArm: { swing: -12, bend: 20 }, torso: bend, head: t >= SCRUB_FROM && !done ? 8 : 0 },
    scrubbing,
  }
}

/** あわ と みず の しぶき(ごしごし の とき 手の まわりに とぶ) */
function Suds({ t }: SceneProps) {
  const on = during(t, RUB1, RUB_END, 0.2)
  if (on <= 0) return null
  const [hx, hy] = scrubPoint(t)
  return (
    <g opacity={on}>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((t * 1.3 + i * 0.21) % 1)
        const r = 0.9 + (i % 3) * 0.5
        return <circle key={i} cx={hx + (i - 2) * 3 + Math.sin(p * 6 + i) * 1.4} cy={hy - 2 - p * 11} r={r * (1 - p * 0.4)} fill="#ffffff" stroke="#bfe3f7" strokeWidth="0.35" opacity={1 - p} />
      })}
    </g>
  )
}

/** みがいた あとの ぴかっ(星の かたちの つや) */
function Glint({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * show
  return <path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill="#ffffff" stroke="#ffe27a" strokeWidth="0.4" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const clean = cleanness(t)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const holdBrush = t >= SCRUB_FROM - 0.2 && t < CLEAN_AT
  // ブラシ の さき は 手 の ななめ 下
  const tip: Pt = [hand[0] + 3.4, hand[1] + 2.6]
  const bucketPop = span(t, 0.2, 0.8, backOut)
  const shine = (a: number) => Math.sin(span(t, CLEAN_AT + a, CLEAN_AT + a + 0.6) * Math.PI)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={bucketPop} origin={[BUCKET[0], GROUND]}>
          <Bucket x={BUCKET[0]} y={BUCKET[1]} width={10} water />
        </Layer>
        <Bicycle t={t} clean={clean} />
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.15)}>
          <Person {...kid} tools={holdBrush ? { left: { kind: 'brush', tip, ink: '#8a5a3a' } } : undefined} />
          <Notice x={head[0] + 6} y={head[1] - 9} r={3.2} show={during(t, STOP + 0.15, IDEA + 0.3, 0.15)} />
          <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, STOP - 0.2, STOP + 0.5, easeOut)} show={during(t, STOP - 0.2, STOP + 0.5, 0.2)} />
        </Layer>
        <Suds t={t} />
        <Glint x={BIKE[0] + 27} y={BIKE[1] - 20} size={4} show={shine(0.1)} />
        <Glint x={BIKE[0] + 4} y={BIKE[1] - 4} size={3.2} show={shine(0.35)} />
        <Glint x={BIKE[0] + 27} y={BIKE[1] + 4} size={3} show={shine(0.6)} />
        <Glint x={BIKE[0] - 4} y={BIKE[1] - 3} size={2.6} show={shine(0.8)} />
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
    { at: 0, label: 'どろだらけの じてんしゃ', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてきて、こまった顔' },
    { at: IDEA, label: '「そうだ!」 水と ブラシ で あらう', sound: 'pop' },
    { at: SCRUB_FROM + 0.5, label: 'ごしごし みがく。どろ が きえていく' },
    { at: CLEAN_AT, label: 'ぴかぴか! 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '修 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
