/*
 * 注(そそぐ): 子どもが、コップに みずを こぼさないように そっと そそぐ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 水。つぎ口から おちる 水の すじ と、コップに たまる 水(だいたい 水の ある 左がわ)
 *   4画目(丶)       … 水さしの つぎ口(はじまり の ひとしずく)
 *   5画目(一)       … 水さしの うえ(かたむけた 水さし)
 *   6画目(丨)       … つぎ口から コップへ おちる 水の すじ
 *   7画目(一)       … 水さしの そこ
 *   8画目(一)       … コップを のせた 低い つくえ
 *
 * ながれ
 *   子どもが 水さしを だいじに もって、あるいてくる → つくえの コップの まえで 止まって、ドキドキ
 *   → 水さしを ゆっくり かたむけて、水を そっと そそぐ(こぼさないように ぐっと 力を 入れる)
 *   → 水が いっぱいに なる ちょうど で 水さしを おこす → こぼさなかった! ほっとして にっこり
 *   → ほね が ひかって、絵が うすくなり、字「注」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, PALETTE, Person, Room, Sigh, Sweat, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '注'

/** くぎり の時間(秒) */
const WALK = 0.5
const STOP = 2.0
/** 水さしを かたむけはじめる */
const TILT = 2.9
/** 水が おちはじめる・おちおわる */
const POUR = 3.55
const POUR_END = 5.5
/** 水さしを おこす */
const UPRIGHT = 5.85
const INK = 6.9
const DONE = 9.8
const DURATION = 10.4

const GROUND = 96
const CHILD_X = 40
const CHILD_HEIGHT = 44
/** 水さしの まんなか(子の こし から 16 まえ。むね の たかさ) */
const PITCHER_DX = 18
const PITCHER_Y = 69
/** つくえの うえ(8画目) */
const TABLE_TOP = 88
const MAX_TILT = 40

/** 水さしの 中の 点を かたむき に 合わせて 画面の 点に する */
function rotate(tilt: number, [px, py]: readonly [number, number]): [number, number] {
  const a = (tilt * Math.PI) / 180
  return [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]
}

/** 水さしの かたむき(度)。ゆっくり かたむけ、水が へるにつれ すこし ふかく、さいごに おこす */
function tiltAt(t: number): number {
  const down = mix(t, TILT, POUR + 0.3, 0, 36, easeInOut)
  const deeper = mix(t, POUR + 0.3, POUR_END, 0, MAX_TILT - 36)
  const back = span(t, POUR_END + 0.35, UPRIGHT, easeInOut)
  return (down + deeper) * (1 - back)
}

/** 水さしの つぎ口の さき(水さしの 中の 座標) */
const SPOUT_LOCAL: readonly [number, number] = [9.4, -7.4]

function spoutAt(cx: number, tilt: number): [number, number] {
  const [dx, dy] = rotate(tilt, SPOUT_LOCAL)
  return [cx + dx, PITCHER_Y + dy]
}

/** 水さし。まんなか が 0,0 の 絵を かたむけて おく(つぎ口は 右、とって は 左) */
function Pitcher({ cx, tilt }: { readonly cx: number; readonly tilt: number }) {
  return (
    <Layer x={cx} y={PITCHER_Y} rotate={tilt}>
      {/* とって */}
      <path d="M-6.4 -4.2 Q-12.4 -4.4 -12.2 0.6 Q-12 5.4 -6.6 4.6" fill="none" stroke="#d9884a" strokeWidth="2" strokeLinecap="round" />
      {/* どう */}
      <path d="M-6 -6.6 L6 -6.6 L7.4 5.6 Q7.6 8 5 8 L-5 8 Q-7.6 8 -7.4 5.6 Z" fill="#f4e3c0" />
      <path d="M-6.9 1 L6.9 1 L7.4 5.6 Q7.6 8 5 8 L-5 8 Q-7.6 8 -7.4 5.6 Z" fill="#e8a65c" />
      {/* つぎ口 */}
      <path d="M4.6 -6.6 L9.6 -8.2 Q10.2 -7.6 9.2 -6.8 L6.4 -2.6 Z" fill="#f4e3c0" />
      {/* くち の ふち */}
      <ellipse cx="0" cy="-6.6" rx="6" ry="1.3" fill="#d9c394" />
    </Layer>
  )
}

/** コップ。さかいの 水の たかさ(0〜1)を うけて、水を いれる */
const CUP_HALF_BOTTOM = 3.8
const CUP_HALF_TOP = 5.6
const CUP_TOP = 76.5

function cupHalfAt(y: number): number {
  const k = (y - CUP_TOP) / (TABLE_TOP - CUP_TOP)
  return CUP_HALF_TOP + (CUP_HALF_BOTTOM - CUP_HALF_TOP) * k
}

function Cup({ t, cx, fill }: { readonly t: number; readonly cx: number; readonly fill: number }) {
  const surface = TABLE_TOP - 0.8 - fill * 9.2
  const half = cupHalfAt(surface)
  const ripple = fill > 0 ? 0.35 + wave(t, 0.3) * 0.15 : 0
  const pour = during(t, POUR + 0.1, POUR_END + 0.3, 0.2)
  return (
    <g>
      {fill > 0 && (
        <>
          <path d={`M${cx - half} ${surface} L${cx + half} ${surface} L${cx + CUP_HALF_BOTTOM - 0.3} ${TABLE_TOP - 0.6} L${cx - CUP_HALF_BOTTOM + 0.3} ${TABLE_TOP - 0.6} Z`} fill={PALETTE.water} />
          <ellipse cx={cx} cy={surface} rx={half} ry={0.9 + ripple} fill={PALETTE.waterLight} opacity="0.85" />
          <ellipse cx={cx} cy={surface} rx={1.8 + ripple * 2} ry="0.6" fill="#ffffff" opacity={0.8 * pour} />
        </>
      )}
      {/* ガラスの コップ(水の うえに かさねる) */}
      <path d={`M${cx - CUP_HALF_TOP} ${CUP_TOP} L${cx + CUP_HALF_TOP} ${CUP_TOP} L${cx + CUP_HALF_BOTTOM} ${TABLE_TOP} L${cx - CUP_HALF_BOTTOM} ${TABLE_TOP} Z`} fill="#dff2ff" opacity="0.4" />
      <path d={`M${cx - CUP_HALF_TOP + 1.2} ${CUP_TOP + 1.5} L${cx - CUP_HALF_BOTTOM + 1} ${TABLE_TOP - 2}`} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      <ellipse cx={cx} cy={CUP_TOP} rx={CUP_HALF_TOP} ry="1.1" fill="none" stroke="#b9dcf2" strokeWidth="0.7" />
    </g>
  )
}

/** 低い つくえ(8画目の あたり)。うえの 面 と、みじかい あし */
function Table() {
  return (
    <>
      <rect x="41" y={TABLE_TOP} width="3.6" height="8.6" rx="1" fill={PALETTE.barkDark} />
      <rect x="93" y={TABLE_TOP} width="3.6" height="8.6" rx="1" fill={PALETTE.barkDark} />
      <rect x="35" y={TABLE_TOP - 0.2} width="68" height="4.2" rx="1.6" fill={PALETTE.bark} />
      <rect x="35" y={TABLE_TOP - 0.2} width="68" height="1.4" rx="0.7" fill="#a67350" />
    </>
  )
}

/** 水の すじ。つぎ口から コップの 水めん まで。あたまが おちて、おわりは しっぽ が おちる */
function Stream({ t, from, to }: { readonly t: number; readonly from: readonly [number, number]; readonly to: readonly [number, number] }) {
  const head = span(t, POUR, POUR + 0.2)
  const tail = span(t, POUR_END, POUR_END + 0.3)
  if (head <= 0 || tail >= 1) return null
  const point = (u: number): string => {
    // よこ は ゆっくり、たて は だんだん はやく(ものが おちる ときの 弧)
    const x = from[0] + (to[0] - from[0]) * (1 - (1 - u) * (1 - u))
    const y = from[1] + (to[1] - from[1]) * u * u * 0.6 + (to[1] - from[1]) * u * 0.4
    return `${x.toFixed(2)} ${y.toFixed(2)}`
  }
  const steps = 10
  const pts = Array.from({ length: steps + 1 }, (_, i) => point(tail + ((head - tail) * i) / steps))
  const wobble = 1.5 + wave(t, 0.25) * 0.2
  return <path d={`M${pts.join(' L')}`} fill="none" stroke={PALETTE.water} strokeWidth={wobble} strokeLinecap="round" strokeLinejoin="round" />
}

/** 子どもの かお。ドキドキ → ぐっと → ほっと にっこり */
function faceAt(t: number): Expression {
  if (t < TILT - 0.4) return 'worried'
  if (t < UPRIGHT) return 'strain'
  if (t < UPRIGHT + 0.5) return 'normal'
  return 'joy'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const w = walk(t, { from: -34, to: CHILD_X, start: WALK, end: STOP, build: 'child', height: CHILD_HEIGHT, armSwing: 8 })
  const tilt = tiltAt(t)
  // ぷるぷる ふるえる(こぼさない ように きんちょう)
  const shake = tilt > 4 && tilt < 38 ? wave(t, 0.22) * 0.5 : 0
  const cx = w.x + PITCHER_DX + shake
  const handle = rotate(tilt, [-9.4, 0])
  const under = rotate(tilt, [-1, 7])
  const person = {
    ...w,
    y: GROUND,
    build: 'child',
    height: CHILD_HEIGHT,
    look: LOOKS.girl,
    face: faceAt(t),
    gazeY: 1,
    held: <Pitcher cx={cx} tilt={tilt} />,
    pose: {
      ...w.pose,
      // てまえの 手 は とって、むこうの 手 は そこ を ささえる
      leftArm: { to: [cx + handle[0], PITCHER_Y + handle[1]] as [number, number] },
      rightArm: { to: [cx + under[0], PITCHER_Y + under[1]] as [number, number] },
      torso: 3 + (tilt > 0 ? 3 : 0),
      head: tilt > 0 && t < UPRIGHT ? 14 : 4,
    },
  } as const
  const head = personRig(person).world.head
  const spout = spoutAt(cx, tilt)
  const cupX = spoutAt(CHILD_X + PITCHER_DX, MAX_TILT)[0] + 2.6
  const fill = span(t, POUR + 0.2, POUR_END)
  const surface = TABLE_TOP - 0.8 - fill * 9.2
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const cupPop = span(t, 0.3, 1.0, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} />
        <Table />
        <Layer scale={cupPop} origin={[cupX, TABLE_TOP]}>
          <Cup t={t} cx={cupX} fill={fill} />
        </Layer>
        <Person {...person} />
        <Stream t={t} from={spout} to={[cupX, surface]} />
        <Sweat t={t} x={head[0] - 3} y={head[1] - 7} show={during(t, TILT - 0.3, POUR + 0.8, 0.25)} />
        <Sigh x={head[0] + 7} y={head[1] + 3} p={span(t, UPRIGHT + 0.2, UPRIGHT + 0.9, easeOut)} show={during(t, UPRIGHT + 0.2, UPRIGHT + 0.9, 0.2)} dir={1} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 10} show={during(t, UPRIGHT + 0.7, INK, 0.2)} />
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
    { at: 0, label: 'つくえに コップが ある', sound: 'pop' },
    { at: WALK, label: '子どもが 水さしを だいじに もって くる' },
    { at: TILT, label: 'そっと かたむける。ドキドキ', sound: 'pop' },
    { at: POUR, label: 'こぼさないように 水を そそぐ' },
    { at: UPRIGHT, label: 'こぼさなかった! ほっと にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '注 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
