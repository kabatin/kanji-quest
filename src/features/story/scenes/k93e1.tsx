/*
 * 鏡(かがみ): きんぞくを みがいて ぴかぴかに。かおが うつる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1〜4画目(金の うえ)  … 丸い かがみの 上の ほう(ひかる ふち と かがやき)
 *   5画目(丨)           … かがみを ささえる たて(ささえの ぼう)
 *   6〜8画目             … ぼう の もとの 足(ふんばり)
 *   9〜13画目(立)        … あたまの 上の ほう(子どもの かお の 上、かがみに うつる かみ と おでこ)
 *   14〜17画目(日)       … 子どもの かお(かがみに うつった かお)
 *   18・19画目(儿)       … 子どもの からだ と あし(立っている すがた)
 *   (4年生の 字は 画が 多いので、だいたい 同じ 場所・同じ むき なら よい)
 *
 * ながれ
 *   へや の すみ に、くもって 黒ずんだ きんぞく の かがみ が ある → 子どもが あるいてきて、
 *   のぞきこむが 何も うつらず こまる → ぬのを もって ごしごし みがく(あせ)
 *   → かがみ が ぴかぴか に なり、子どもの かお が うつって びっくり → 大よろこび
 *   → ほね が ひかり、絵が うすくなって 字「鏡」が のこる
 *
 * 人は Person(あるきは walk)。かがみ・ぬの・かおの うつりこみ は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Room, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '鏡'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 2.5
/** かがみ を のぞいて こまる → ぬのを かまえる */
const RUB = 3.5
const RUB_END = 5.7
const AMAZE = 5.8
const JOY = 6.4
const INK = 7.7
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_X = 55
const KID_HEIGHT = 44

/* ───── かがみ(まるい きんぞくの かがみ が、ぼう に のって たっている) ───── */
const MIRROR_X = 30.8
const MIRROR_Y = 56
const MIRROR_R = 13
const POLE_BOTTOM = 88
const CLIP_ID = 'k93e1-disc'

const BRONZE_DULL = '#6f7a62'
const BRONZE_SHINE = '#e9f6fb'
const RIM = '#b88a3a'
const RIM_DARK = '#8f6a28'
const CLOTH = '#f6f1df'
const CLOTH_SHADE = '#d8d0b4'

/** みがく ごとに 消える くもり(中心からの ずれ x, y, 大きさ, 消える 順) */
const SMUDGES: readonly (readonly [number, number, number, number])[] = [
  [-5, -4, 4.6, 0.3],
  [4, -6, 3.6, 0.5],
  [5, 3, 5, 0.7],
  [-4, 5, 4, 0.9],
  [0, 0, 5.4, 1],
]

function MirrorStand({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const shine = span(t, RUB + 0.2, RUB_END, easeInOut)
  const face = mixColor(BRONZE_DULL, BRONZE_SHINE, shine)
  return (
    <Layer scale={grow} origin={[MIRROR_X, GROUND]}>
      <ellipse cx={MIRROR_X} cy="94" rx="14" ry="2.6" fill="#000000" opacity="0.1" />
      {/* ささえの ぼう と ふんばる 足 */}
      <rect x={MIRROR_X - 11} y="90.4" width="22" height="4.2" rx="2.1" fill={RIM_DARK} />
      <rect x={MIRROR_X - 7} y="88" width="14" height="3.4" rx="1.7" fill={RIM} />
      <rect x={MIRROR_X - 1.6} y={MIRROR_Y + MIRROR_R - 2} width="3.2" height={POLE_BOTTOM - MIRROR_Y - MIRROR_R} rx="1.4" fill={RIM} />
      {/* まるい かがみ(ふち の 中) */}
      <circle cx={MIRROR_X} cy={MIRROR_Y} r={MIRROR_R + 2} fill={RIM} />
      <circle cx={MIRROR_X} cy={MIRROR_Y} r={MIRROR_R} fill={face} />
      <clipPath id={CLIP_ID}>
        <circle cx={MIRROR_X} cy={MIRROR_Y} r={MIRROR_R} />
      </clipPath>
      <g clipPath={`url(#${CLIP_ID})`}>
        {SMUDGES.map(([dx, dy, r, gone]) => (
          <circle key={`${dx}${dy}`} cx={MIRROR_X + dx} cy={MIRROR_Y + dy} r={r} fill="#4c5445" opacity={0.55 * Math.max(0, 1 - span(t, RUB + 0.1, RUB_END - 0.2 + gone * 0.2) * 1.2 - (1 - gone) * 0.15 * span(t, RUB, RUB_END))} />
        ))}
        <Reflection t={t} />
        {/* ひかり の すじ(みがき おわると ななめ に さっと はしる) */}
        <path d={`M${MIRROR_X - 12} ${MIRROR_Y + 10} L${MIRROR_X - 4} ${MIRROR_Y - 14} L${MIRROR_X - 1} ${MIRROR_Y - 14} L${MIRROR_X - 9} ${MIRROR_Y + 10} Z`} fill="#ffffff" opacity={0.5 * shine} />
      </g>
      <circle cx={MIRROR_X} cy={MIRROR_Y} r={MIRROR_R} fill="none" stroke={RIM_DARK} strokeWidth="0.7" />
    </Layer>
  )
}

/** かがみ に うつった 子どもの かお(みがけた ぶんだけ うかびあがる。正面むき) */
function Reflection({ t }: SceneProps) {
  const show = span(t, RUB_END - 0.6, RUB_END + 0.3)
  if (show <= 0) return null
  const happy = span(t, AMAZE, JOY)
  const cx = MIRROR_X + 0.5
  const cy = MIRROR_Y + 1
  const skin = mixColor('#dbe9ee', PALETTE.skin, show)
  return (
    <g opacity={show}>
      <circle cx={cx} cy={cy + 1} r="6.6" fill={skin} />
      <path d={`M${cx - 6.9} ${cy - 0.5} Q${cx - 6.6} ${cy - 8.2} ${cx} ${cy - 7.8} Q${cx + 6.6} ${cy - 8.2} ${cx + 6.9} ${cy - 0.5} Q${cx + 3} ${cy - 4.6} ${cx - 1} ${cy - 3.6} Q${cx - 4.2} ${cy - 3.4} ${cx - 6.9} ${cy - 0.5} Z`} fill={PALETTE.hair} />
      <circle cx={cx - 2.5} cy={cy + 0.6} r="0.85" fill={PALETTE.eye} />
      <circle cx={cx + 2.5} cy={cy + 0.6} r="0.85" fill={PALETTE.eye} />
      <circle cx={cx - 4} cy={cy + 3} r="1.2" fill="#f4a09a" opacity="0.6" />
      <circle cx={cx + 4} cy={cy + 3} r="1.2" fill="#f4a09a" opacity="0.6" />
      {/* くち: びっくり(小さな まる)から にっこりへ */}
      {happy < 0.5 ? (
        <ellipse cx={cx} cy={cy + 3.6} rx="1" ry="1.2" fill="#a8473f" />
      ) : (
        <path d={`M${cx - 2.4} ${cy + 3} Q${cx} ${cy + 5.6} ${cx + 2.4} ${cy + 3} Z`} fill="#a8473f" />
      )}
    </g>
  )
}

/** ぬの(手の 中 に ある まるめた ぬの) */
function Cloth({ at, rub }: { readonly at: readonly [number, number]; readonly rub: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${-20 + rub * 10})`}>
      <ellipse cx="-0.4" cy="0.5" rx="3.6" ry="2.6" fill={CLOTH_SHADE} />
      <ellipse cx="0" cy="-0.2" rx="3.4" ry="2.4" fill={CLOTH} />
      <path d="M-2.2 -0.6 Q0 1 2 -0.8" fill="none" stroke={CLOTH_SHADE} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** かがみの 上で ぴかっと ひかる 小さな 星(みがく たびに) */
function Glint({ x, y, show, size }: { readonly x: number; readonly y: number; readonly show: number; readonly size: number }) {
  if (show <= 0) return null
  const r = size * show
  return <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill="#ffffff" opacity={show} />
}

/** 子どもの 場所と かっこう(あるく → のぞく → みがく → びっくり → 大よろこび) */
function kidAt(t: number): { readonly props: PersonProps; readonly handTarget: readonly [number, number]; readonly rub: number } {
  const w = walk(t, { from: 124, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT })
  const arrived = t >= STOP
  const rub = span(t, RUB - 0.4, RUB) * (1 - span(t, RUB_END, RUB_END + 0.4))
  const phase = (t - RUB) * 13
  const target: readonly [number, number] = [MIRROR_X + 9 + 2.4 * Math.cos(phase), MIRROR_Y + 1 + 5.2 * Math.sin(phase)]
  const joy = span(t, JOY, JOY + 0.4)
  const hang = { swing: 6, bend: 14 }
  const rubbing = mixLimb(hang, { to: target }, rub)
  const cheer = mixLimb(rubbing, { swing: 150, bend: 18 }, joy)
  const cheerLeft = mixLimb(hang, { swing: 140, bend: 20 }, joy)
  const bounce = joy > 0 && t < DONE - 1.2 ? Math.abs(wave(t - JOY, 0.7)) * 2.2 : 0
  const tired = t >= RUB + 0.4 && t < RUB_END
  const face: PersonProps['face'] = !arrived ? 'normal' : t < RUB - 0.4 ? 'worried' : t < RUB_END ? (tired ? 'strain' : 'worried') : t < JOY ? 'surprised' : 'joy'
  const pose = arrived
    ? { rightArm: cheer, leftArm: cheerLeft, torso: 5 * rub - 3 * joy, head: 6 * rub - 2 * joy }
    : { ...w.pose, torso: 3, head: 4 }
  const props: PersonProps = {
    ...w,
    y: GROUND,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.boy,
    face,
    lift: bounce,
    pose,
  }
  return { props, handTarget: target, rub }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 19)
  const { props: kid, rub } = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const rubbing = during(t, RUB, RUB_END, 0.2)
  const pulse = (period: number, phase: number) => Math.max(0, Math.sin(((t - RUB) / period + phase) * Math.PI * 2))
  const flash = span(t, RUB_END - 0.2, RUB_END + 0.1) * (1 - span(t, RUB_END + 0.1, RUB_END + 0.7))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room />
        <MirrorStand t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} />
          {t >= WALK && <Cloth at={hand} rub={rub} />}
          <Sweat t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, RUB + 0.9, RUB_END - 0.2, 0.2)} dir={1} />
          <Hearts t={t} x={head[0] - 2} y={head[1] - 12} show={during(t, JOY + 0.3, DONE - 0.8, 0.3)} />
        </Layer>
        {/* みがく たび に ちらっと ひかる */}
        <g opacity={rubbing}>
          <Glint x={MIRROR_X - 6} y={MIRROR_Y - 6} show={pulse(0.6, 0) * span(t, RUB + 0.8, RUB + 1.2)} size={3} />
          <Glint x={MIRROR_X + 6} y={MIRROR_Y - 3} show={pulse(0.6, 0.4) * span(t, RUB + 1.2, RUB + 1.6)} size={2.4} />
          <Glint x={MIRROR_X - 2} y={MIRROR_Y + 6} show={pulse(0.6, 0.7) * span(t, RUB + 1.6, RUB + 2)} size={2.6} />
        </g>
        <Glint x={MIRROR_X + 5} y={MIRROR_Y - 8} show={flash} size={mix(t, RUB_END, RUB_END + 0.4, 2, 6)} />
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
    { at: 0, label: 'くもった きんぞくの かがみ', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: STOP, label: 'のぞいても 何も うつらない' },
    { at: RUB, label: 'ぬのでごしごし みがく', sound: 'pop' },
    { at: AMAZE, label: 'ぴかぴか! かおが うつった', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鏡 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
