/*
 * 痛(いたい): かぜで ねこんだ 子の あたまが ずきずき いたい。おかあさんが ひたいに 手を あてて、ひやした タオルを のせる。
 *
 * ほね(画と絵の対応。字は 疒(びょうき)と 甬(つう)。だいたい 同じ 場所・同じ むき)
 *   1画目      … 天じょうから さがる でんきの コード
 *   2画目      … でんき の したの たな(ぼう)
 *   3画目      … ベッドの あたまがわの 長い いたと、足もと
 *   4・5画目   … 「ずきずき」の いたみの しるし(あたまの ひだりうえ)
 *   6・7画目   … おかあさんの あたま(ひたいを さわる てまえの 手)
 *   8画目      … 子どもの せなか(まっすぐ すわった どう)
 *   9〜11画目  … かけぶとん(4かくい の おうち と、ひだ の すじ)
 *   12画目     … おかあさんの どう と あし
 *
 * ながれ
 *   ベッドの へや。かぜで ねこんだ 子が すわって、あたまを おさえて「ずきずき」と かおを しかめる
 *   → おかあさんが しんぱいして あるいてくる(「はっ」)→ ひたいに 手を あてる(あつい!)
 *   → ひやした タオルを ひたいに のせる → いたみが すこし やわらいで、子が ほっと めを とじる
 *   → ほね が ひかって、絵が うすくなり、字「痛」が のこる
 *
 * 人は Person。おかあさんの あるきは walk、子の すわりは posture('sitFloor')。
 * ベッド・ふとん・タオル・でんき・いたみの しるし は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Room, Sigh, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '痛'

/** くぎり の時間(秒) */
const MOM_FROM = 1.5
const MOM_AT = 3.0
const TOUCH = 3.2
const TOWEL = 4.6
const EASE = 5.4
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const FLOOR = 82
/** ベッドの ふとんの 上の 面(子の おしり が のる たかさ) */
const MATTRESS = 88
/** 子の こし の x(どう が 8画目の 上) */
const KID_X = 45
const KID_HEIGHT = 44
const MOM_X = 63
const MOM_Y = 97
const MOM_HEIGHT = 58

const WOOD = '#a5764b'
const WOOD_DARK = '#8c5b3c'
const QUILT = '#9ec9f0'
const QUILT_DARK = '#7fb2e3'
const PILLOW = '#fff6e6'
const TOWEL_COLOR = '#8fd3ee'
const PAIN = '#e5463b'

const HANG = { swing: 3, bend: 8 }

/** 子の すわった すがた。あたまを おさえて ずきずき → タオルで ほっと */
function kidProps(t: number): PersonProps {
  const base = { x: KID_X, y: MATTRESS, build: 'child', height: KID_HEIGHT, facing: 'right', look: LOOKS.girl } as const
  const sit = posture('sitFloor', 'right')
  const head = personRig({ ...base, pose: sit }).world.head
  // てまえの 手で あたまの よこ を おさえる。タオルが のると はなして ひざへ
  const hold = 1 - span(t, EASE, EASE + 0.6, easeInOut)
  const press = mix(t, 0.3, 0.9, 0, 1, easeOut) * hold
  const pain = wave(t, 0.5) * 0.5 + 0.5
  const arm = mixLimb(sit.leftArm ?? HANG, { to: [head[0] - 1, head[1] + 2] }, press)
  const face = t < 1.2 ? 'sad' : t < EASE ? 'strain' : t < INK - 0.6 ? 'sleepy' : 'closed'
  const nod = t >= EASE ? -2 : 3 * pain * press
  return { ...base, pose: { ...sit, leftArm: arm, torso: -4 + (t >= EASE ? 0 : pain * press * 3), head: nod }, face }
}

/** おかあさん: あるいてきて、ひたいに 手を あて、タオルを のせて、手を おろす */
function momProps(t: number, forehead: readonly [number, number]): PersonProps {
  const w = walk(t, { from: 132, to: MOM_X, start: MOM_FROM, end: MOM_AT, build: 'adult', height: MOM_HEIGHT, armSwing: 14 })
  const base = { ...w, y: MOM_Y, look: { ...LOOKS.girl, hairStyle: 'bun', top: '#e8647a', bottomKind: 'skirt' }, face: 'sad' } as const
  if (w.moving) return { ...base, pose: w.pose }
  const reach = span(t, MOM_AT + 0.1, TOUCH + 0.5, easeInOut)
  const back = span(t, EASE + 0.5, EASE + 1.2, easeInOut)
  const arm = mixLimb(mixLimb(HANG, { to: forehead }, reach), HANG, back)
  const face = t < EASE ? 'sad' : 'smile'
  return { ...base, pose: { rightArm: arm, torso: 3 * reach * (1 - back), head: 4 * reach * (1 - back) }, face }
}

function Bed() {
  return (
    <g>
      {/* でんき: 1画目の コード、2画目の たな */}
      <rect x="26" y="22.6" width="65" height="3" rx="1.2" fill={WOOD} />
      <rect x="29" y="25.4" width="2.4" height="4" fill={WOOD_DARK} />
      <rect x="85.6" y="25.4" width="2.4" height="4" fill={WOOD_DARK} />
      <rect x="31" y="17" width="5" height="5.6" rx="0.8" fill="#e5a09a" />
      <rect x="37" y="15" width="4.4" height="7.6" rx="0.8" fill="#9ccf9a" />
      <path d="M78 22.6 q-1 -5 -3.4 -6.4 M78 22.6 q1 -4.4 3.6 -5.6" fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="78" cy="21.4" rx="3.6" ry="1.4" fill="#c97b4f" />
      <path d="M55.6 -2 V22" stroke="#4a4a4a" strokeWidth="0.6" />
      <path d="M50 30 Q51 22.4 55.6 22.4 Q60.2 22.4 61.2 30 Z" fill="#ffd24a" />
      <ellipse cx="55.6" cy="30.2" rx="5.6" ry="1" fill="#fff3b0" />
      {/* ベッド: 3画目の あたまがわの いた(長い)と ふとん の だい */}
      <rect x="27" y="29" width="5.4" height="65" rx="2.4" fill={WOOD} />
      <rect x="27" y="29" width="2" height="65" rx="1" fill={WOOD_DARK} opacity="0.4" />
      <rect x="27" y="90" width="66" height="4" rx="1.4" fill={WOOD} />
      <rect x="29" y="94" width="3.4" height="3" fill={WOOD_DARK} />
      <rect x="87.6" y="94" width="3.4" height="3" fill={WOOD_DARK} />
      <rect x="28" y="87.4" width="63" height="3.4" rx="1.6" fill="#fffaf0" />
      <rect x="33" y="66" width="9" height="21.6" rx="4" fill={PILLOW} />
      <path d="M35 71 q2 -2 4 0" fill="none" stroke="#e8dcc4" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** かけぶとん(ひざから 足もと を おおう)。ひだの すじ つき */
function Quilt() {
  return (
    <g>
      <path d="M47 88.6 Q47 80.4 56 80.2 L80 81.2 Q91 81.6 91 88.6 Z" fill={QUILT} />
      <path d="M47 88.6 Q47 84.6 49.6 82.6 Q52 85 52 88.6 Z" fill={QUILT_DARK} opacity="0.7" />
      <path d="M56 82 Q55 85.6 56.4 88.2 M68 82.4 Q67 85.8 68.2 88.2 M80 82.8 Q79 85.8 80.2 88.2" fill="none" stroke={QUILT_DARK} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** ずきずき: あたまの まわりに、ぎざぎざの いたみの しるしが とびだす */
function PainMarks({ t, head, r, level }: { readonly t: number; readonly head: readonly [number, number]; readonly r: number; readonly level: number }) {
  if (level <= 0.02) return null
  const bolts = [
    { a: -150, d: 1.55 },
    { a: -110, d: 1.7 },
    { a: -70, d: 1.55 },
    { a: -190, d: 1.5 },
  ]
  return (
    <g opacity={level} stroke={PAIN} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {bolts.map((b, i) => {
        const beat = Math.max(0, wave(t + i * 0.17, 0.5)) * 0.35
        const rad = (b.a * Math.PI) / 180
        const ux = Math.cos(rad)
        const uy = Math.sin(rad)
        const px = -uy
        const py = ux
        const d0 = r * (b.d + beat)
        const pt = (along: number, side: number): string => `${(head[0] + ux * (d0 + along) + px * side).toFixed(2)} ${(head[1] + uy * (d0 + along) + py * side).toFixed(2)}`
        return <path key={b.a} d={`M${pt(0, 0)} L${pt(2.2, 1.4)} L${pt(3.6, -1.2)} L${pt(5.8, 0.4)}`} />
      })}
    </g>
  )
}

/** ひやした タオル。ひたいに ぺたっと のる */
function Towel({ t, head, r }: { readonly t: number; readonly head: readonly [number, number]; readonly r: number }) {
  const drop = span(t, TOWEL, TOWEL + 0.4, backOut)
  if (drop <= 0) return null
  const x = head[0] + r * 0.25
  const y = head[1] - r * 0.55 - (1 - drop) * 8
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(-6)`} opacity={Math.min(1, drop * 3)}>
      <rect x={-r * 0.95} y={-1.9} width={r * 1.9} height="3.8" rx="1.2" fill={TOWEL_COLOR} />
      <path d={`M${-r * 0.7} -0.7 H${r * 0.7} M${-r * 0.7} 0.9 H${r * 0.7}`} stroke="#ffffff" strokeWidth="0.5" opacity="0.7" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidProps(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  const forehead: readonly [number, number] = [head[0] + r * 0.95, head[1] - r * 0.2]
  const mom = momProps(t, forehead)
  const pain = Math.min(span(t, 0.5, 1.2), 1) * (1 - 0.8 * span(t, TOWEL, EASE + 0.6))
  const feverOn = during(t, TOUCH, EASE, 0.3)
  const enter = span(t, 0, 0.7, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={enter}>
          <Room floor={FLOOR} window={null} />
          <Bed />
        </Layer>
        <Person {...kid} />
        <Quilt />
        <PainMarks t={t} head={head} r={r} level={pain} />
        <Towel t={t} head={head} r={r} />
        <Sweat t={t} x={head[0] - r - 1} y={head[1] - r} show={feverOn} />
        <Sigh x={head[0] + 2} y={head[1] - r - 2} p={span(t, EASE + 0.2, EASE + 1.2, easeOut)} show={during(t, EASE + 0.2, INK - 0.2, 0.25)} />
        <Person {...mom} />
        <Notice x={MOM_X - 2} y={MOM_Y - MOM_HEIGHT - 4} r={3.4} show={during(t, MOM_AT - 0.3, MOM_AT + 0.5, 0.15)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'かぜで ねこんだ 子が ずきずき', sound: 'pop' },
    { at: MOM_FROM, label: 'おかあさんが しんぱいして くる' },
    { at: TOUCH, label: 'ひたいに 手を あてる。あつい!', sound: 'pop' },
    { at: TOWEL, label: 'ひやした タオルを のせる' },
    { at: EASE, label: 'すこし ほっと する' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '痛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
