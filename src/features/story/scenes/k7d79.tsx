/*
 * 絹(きぬ): かいこが はいた 糸で おった、つやつやの 布。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸)… 女の子の からだ(4画目)と、手に した 糸が ぬのに かわって たれる ところ(1・2画目あたり)
 *   7・8・9画目(口)… かいこの へやの まど(わく と 十字の さん)
 *   10〜13画目(月)… かいこを かう たな(りょう がわの はしら と 2だんの いた)
 *
 * ながれ
 *   かいこの たなが できる → 女の子が あるいてきて、くわの 葉を もぐもぐ たべる かいこを のぞく
 *   → かいこが くびを もちあげて、ほそい 糸を はく → 女の子は びっくり、手で 糸を うけとって にっこり
 *   → 糸が ぬのに おられて、つやつやの ぬのが たれさがる → 女の子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「絹」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Room, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '絹'

/** くぎり の時間(秒) */
const WALK = 0.7
const STOP = 2.3
/** かいこが くびを もちあげて 糸を はく */
const SPIT = 2.9
/** 糸を うけとる */
const CATCH = 4.3
/** 糸が ぬのに おられる */
const WEAVE = 4.9
const SHOW = 6.7
const INK = 7.5
const DONE = 10.7
const DURATION = 11.4

const GROUND = 96
const FLOOR = 90
/** 女の子(こし)の x。からだ が 4画目に のる */
const GIRL_X = 33.5
const GIRL_HEIGHT = 44
const WOOD = '#a77b53'
const WOOD_DARK = '#7d5435'
const SILK = '#fffaf0'
const SILK_SHADE = '#e9dcc3'
const CLOTH = '#f6bfe0'
const CLOTH_SHADE = '#e79fcc'

/** 上の だん の 板(12画目)の 上に のっている かいこ の 位置 */
const WORM_X = 64
const WORM_Y = 57.6
/** かいこの くち(糸の でどころ) */
const MOUTH: readonly [number, number] = [WORM_X - 3.6, WORM_Y - 4.6]

function Shop({ t }: SceneProps) {
  const posts = span(t, 0, 0.55, backOut)
  const boards = span(t, 0.25, 0.8, backOut)
  return (
    <>
      {/* まど(口): 外が あかるい へや */}
      <Layer opacity={span(t, 0.1, 0.5)}>
        <rect x="56" y="14" width="34" height="19.5" rx="1.4" fill="#cfe9fb" />
        <ellipse cx="68" cy="22" rx="5" ry="1.6" fill="#ffffff" opacity="0.85" />
        <Bone char={CHAR} n={7} color={WOOD} width={2.6} />
        <Bone char={CHAR} n={8} color={WOOD} width={2.6} />
        <Bone char={CHAR} n={9} color={WOOD} width={2} />
      </Layer>
      {/* たな(月): りょうがわの はしら と 2だんの 板 */}
      <Layer scaleY={posts} origin={[74, 95]}>
        <Bone char={CHAR} n={10} color={WOOD_DARK} width={3} />
        <Bone char={CHAR} n={11} color={WOOD_DARK} width={3} />
      </Layer>
      <Layer scaleX={boards} origin={[74, 60]}>
        <Bone char={CHAR} n={12} color={WOOD} width={2.8} />
        <Bone char={CHAR} n={13} color={WOOD} width={2.8} />
      </Layer>
    </>
  )
}

/** くわの 葉(かいこの ごはん)。たべると すこし 小さく なる */
function Leaf({ x, y, size, bitten = 0 }: { readonly x: number; readonly y: number; readonly size: number; readonly bitten?: number }) {
  const s = size * (1 - bitten * 0.35)
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-s} 0 Q${-s * 0.4} ${-s * 0.7} ${s} ${-s * 0.1} Q${s * 0.2} ${s * 0.2} ${-s} 0 Z`} fill={PALETTE.leaf} />
      <path d={`M${-s * 0.9} 0 Q0 ${-s * 0.2} ${s * 0.9} ${-s * 0.1}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** かいこ。からだ は 6つの ふし。rear(0〜1)で あたまが もちあがる。左むき */
function Silkworm({ x, y, rear, chew, spitting }: { readonly x: number; readonly y: number; readonly rear: number; readonly chew: number; readonly spitting: boolean }) {
  // あたま(0番目)から おしり へ。あたまに ちかい ほど たかく もちあがる
  const lifts = [6.5, 3.6, 1.4, 0.3, 0, 0]
  const parts = lifts.map((lift, i) => ({ cx: x + i * 2.9, cy: y - 2.4 - lift * rear + (i === 0 ? chew : 0), r: i === 0 ? 2.7 : 2.5 - i * 0.05 }))
  const head = parts[0]
  return (
    <g>
      {[...parts].reverse().map((p, k) => (
        <circle key={k} cx={p.cx} cy={p.cy} r={p.r} fill={p === head ? '#fffdf6' : SILK} />
      ))}
      {parts.slice(1).map((p, i) => (
        <path key={i} d={`M${p.cx - 1.7} ${p.cy + p.r * 0.45} Q${p.cx} ${p.cy + p.r * 0.95} ${p.cx + 1.7} ${p.cy + p.r * 0.45}`} fill="none" stroke={SILK_SHADE} strokeWidth="0.5" strokeLinecap="round" />
      ))}
      <circle cx={head.cx - 0.7} cy={head.cy - 0.4} r="0.5" fill={PALETTE.eye} />
      <circle cx={head.cx - 1.8} cy={head.cy + 0.7} r="0.45" fill="#d6a37a" />
      {spitting && <circle cx={head.cx - 2.3} cy={head.cy + 1.1} r="0.7" fill="#b9483f" />}
    </g>
  )
}

/** 女の子。あるいてきて、かいこを のぞき、糸を うけとり、ぬのを もちあげて よろこぶ */
function girlAt(t: number) {
  const walking = walk(t, { from: -14, to: GIRL_X, start: WALK, end: STOP, build: 'child', height: GIRL_HEIGHT })
  const reach = span(t, SPIT + 0.7, CATCH, easeInOut)
  const raise = span(t, WEAVE - 0.2, WEAVE + 0.7, easeOut)
  const hang = { swing: 3, bend: 8 }
  // 糸の 先(手)→ ぬのを もつ たかさ へ
  const toThread = mixLimb(hang, { to: [48.5, 57] }, reach)
  const arm = mixLimb(toThread, { to: [46, 61] }, raise)
  const joy = during(t, SHOW - 0.2, INK + 0.4, 0.15)
  const hop = Math.abs(wave(t - SHOW, 0.5)) * 2 * during(t, SHOW, INK, 0.12)
  const pose: PersonPose = t < STOP ? walking.pose : { leftArm: arm, rightArm: { swing: 6, bend: 10 }, torso: 4 * reach, head: 3 - 4 * reach }
  const face: Expression = t < STOP ? 'normal' : t < SPIT + 0.6 ? 'normal' : t < CATCH ? 'surprised' : t < SHOW + 0.2 ? 'smile' : 'joy'
  const place: Placement = { ...walking, y: GROUND, lift: hop * joy, pose }
  return { place, face }
}

/** かいこの はく 糸。くち から ふわっと のびて、女の子の 手に とどく */
function Thread({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const grow = span(t, SPIT + 0.35, SPIT + 1.6, easeOut)
  const fade = 1 - span(t, WEAVE + 0.2, WEAVE + 1)
  if (grow <= 0 || fade <= 0) return null
  const sag = 9 - 3 * span(t, CATCH, WEAVE)
  const cx = (MOUTH[0] + hand[0]) / 2
  const cy = Math.max(MOUTH[1], hand[1]) + sag
  const d = `M${MOUTH[0]} ${MOUTH[1]} Q${cx} ${cy} ${hand[0]} ${hand[1]}`
  const glint = (t * 0.9) % 1
  return (
    <g opacity={fade}>
      <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - grow} />
      <path d={d} fill="none" stroke="#fffbe8" strokeWidth="0.7" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - grow} />
      {grow >= 1 && <path d={d} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" pathLength={1} strokeDasharray="0.08 1" strokeDashoffset={-glint} />}
    </g>
  )
}

/** つやつやの ぬの。手から たれさがり、上から おられて いく。ななめの つやが 流れる */
function Cloth({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const woven = span(t, WEAVE + 0.1, SHOW - 0.2, easeInOut)
  if (woven <= 0) return null
  const w = 12
  const len = 27 * woven
  const sway = wave(t, 2.2) * 0.8 * woven
  const x0 = hand[0] - 2
  const y0 = hand[1] - 1
  const bottom = y0 + len
  const body = `M${x0} ${y0} L${x0 + w} ${y0} L${x0 + w + sway} ${bottom} Q${x0 + w * 0.5 + sway} ${bottom + 1.8} ${x0 + sway * 0.6} ${bottom} Z`
  const sheen = mix(t, SHOW - 0.6, SHOW + 1.6, 4, 26)
  // つやの おび: ぬのの はば の 中だけに おさめる(clipPath は 使わない)
  const inside = (v: number) => Math.min(x0 + w, Math.max(x0, v))
  const sheenPath = `M${inside(x0 + sheen)} ${y0} L${inside(x0 + sheen + 5)} ${y0} L${inside(x0 + sheen - 4)} ${bottom} L${inside(x0 + sheen - 9)} ${bottom} Z`
  const rows = Array.from({ length: 8 }, (_, i) => y0 + 3.6 * (i + 1))
  return (
    <g>
      <path d={body} fill={CLOTH} />
      <g>
        {rows.filter((y) => y < bottom).map((y) => (
          <path key={y} d={`M${x0} ${y} H${x0 + w}`} stroke={CLOTH_SHADE} strokeWidth="0.4" />
        ))}
        {[0.33, 0.66].map((k) => (
          <path key={k} d={`M${x0 + w * k} ${y0} V${bottom}`} stroke={CLOTH_SHADE} strokeWidth="0.3" />
        ))}
        <path d={sheenPath} fill="#ffffff" opacity="0.5" />
      </g>
      {/* おっている とちゅうの よこ糸 */}
      {woven < 1 && <path d={`M${x0 - 0.5} ${bottom} H${x0 + w + 0.5}`} stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { place, face } = girlAt(t)
  const rig = personRig({ ...place, build: 'child', height: GIRL_HEIGHT, facing: 'right' })
  const hand = rig.world.arms.left.end
  const spitting = t >= SPIT + 0.3 && t < WEAVE + 0.4
  const rear = span(t, SPIT, SPIT + 0.5, easeOut) * (1 - span(t, WEAVE + 0.4, WEAVE + 1.1))
  const chew = t < SPIT || t > WEAVE + 1.1 ? Math.max(0, wave(t, 0.5)) * 0.7 : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} wall="#e4efe6" />
        <Shop t={t} />
        <Layer opacity={span(t, 0.7, 1.1)}>
          {/* 上の だん: 主役の かいこ と 葉 */}
          <Leaf x={WORM_X + 12} y={WORM_Y} size={6.5} bitten={during(t, 0.9, SPIT, 0.1) > 0 ? span(t, 1, SPIT) : 1} />
          <Silkworm x={WORM_X} y={WORM_Y} rear={rear} chew={chew} spitting={spitting} />
          {/* 下の だん */}
          <Leaf x={78} y={71.4} size={6} />
          <Silkworm x={68} y={71.4} rear={0} chew={Math.max(0, wave(t + 0.6, 0.55)) * 0.7} spitting={false} />
        </Layer>
        <Thread t={t} hand={hand} />
        <Cloth t={t} hand={hand} />
        <Person {...place} face={face} look={LOOKS.girl} gaze={0.6} />
        <Hearts t={t} x={GIRL_X + 4} y={46} show={during(t, SHOW + 0.2, INK, 0.2)} />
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
    { at: 0, label: 'かいこの たなが できる', sound: 'pop' },
    { at: WALK, label: '女の子が かいこを のぞきに くる' },
    { at: SPIT, label: 'かいこが 糸を はく', sound: 'pop' },
    { at: CATCH, label: '糸を 手に とって にっこり' },
    { at: WEAVE, label: '糸を おって、つやつやの ぬのに' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '絹 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
