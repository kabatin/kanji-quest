/*
 * 備(そなえる): おねえさんが、もしもの ときに そなえて、リュックに みずと ライトを つめる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … さいごに、にこっと 出かける おねえさんが 左へ のばした うで
 *   2画目(丨)   … おねえさんの どう と あし(さいごに 立つ ばしょ)
 *   3画目(一)   … たな の 上の いた
 *   4・5画目    … たな の 2本の はしら
 *   6画目(一)   … 物を のせる 下の いた(みず と ライト が ならぶ)
 *   7画目(ノ)   … リュック の 左がわ の ひも(ここでは えがかず、ひかる ほね だけ)
 *   8画目(丨)   … リュック の 左がわ の ふち
 *   9画目       … リュック の ふちどり(上・右・下)
 *   10・11画目  … リュック の ポケット の ファスナー 2本
 *   12画目(丨)  … リュック の まんなかの ファスナー
 *
 * ながれ
 *   へや に たな と 大きな リュック が できる → おねえさんが しんぱいそうに あるいてくる
 *   →「はっ」と 気づいて、たなから みず の ボトル を とって リュック へ → つづいて ライトを とって リュック へ
 *   → ふた を しめて 「よし!」 → くるっと 左を むいて あるき、出かける かまえで こちらを むく
 *   → ほね が ひかって、絵が うすくなり、字「備」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。たな・リュック・みず・ライト は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, shade, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '備'

/** くぎり の時間(秒) */
const ENTER = 0.8
const ENTER_END = 2.0
const NOTICE = 2.0
/** みず の ボトル: とる → はこぶ → 手を はなす → リュックの 中へ */
const BOTTLE_REACH = 2.5
const BOTTLE_GRAB = 2.9
const BOTTLE_DROP = 3.6
const BOTTLE_REST = 4.1
/** ライト */
const LIGHT_REACH = 4.1
const LIGHT_GRAB = 4.5
const LIGHT_DROP = 5.2
const LIGHT_REST = 5.6
/** ふた を しめる */
const CLOSE = 5.6
const TURN1 = 6.2
const LEAVE = 6.5
const LEAVE_END = 7.3
const TURN2 = 7.4
const INK = 8.0
const DONE = 10.6
const DURATION = 11.4

/** 小さな 時間 */
const FALL = 0.3

const FLOOR = 90
const GROUND = 96
/** おねえさん: しごと を する 場所(こし の x)と、さいごに 立つ 場所(2画目 の 上) */
const WORK_X = 44
const HOME_X = 28.3
const GIRL_HEIGHT = 54
/** 手を おろした ときの 手先 */
const REST_HAND: Pt = [WORK_X + 5, 72]
/** 1画目の 書きおわり(さいごに のばした 手先) */
const HAND_GOAL: Pt = [12.5, 56]

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** きまった時間に きまった 値を 通り、あいだ を なめらかに つなぐ */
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

/* ───── たな(3〜6画目の ばしょ。6画目の いた に 物を のせる) ───── */
const WOOD = '#a5764b'
const BOTTLE_SPOT: Pt = [48, 31.5]
const LIGHT_SPOT: Pt = [64, 32]
/** リュック の 上(口)の 手前 で 手を はなす ところ */
const BOTTLE_ABOVE: Pt = [60, 43]
const LIGHT_ABOVE: Pt = [65, 43]

function Rack({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.65, backOut)
  return (
    <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[68, 38]}>
      {[4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={2.8} />
      ))}
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.2} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={3.4} />
      {/* いた の したの かげ */}
      <path d="M40 39.6 H94" stroke="#000000" strokeOpacity="0.1" strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

/** みず の ボトル(x, y は まんなか) */
function Bottle({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <rect x={x - 2.6} y={y - 3.6} width="5.2" height="9.4" rx="1.5" fill={PALETTE.water} />
      <rect x={x - 1.6} y={y - 5.8} width="3.2" height="2.6" rx="0.6" fill="#3a6fb0" />
      <rect x={x - 1.9} y={y - 1.4} width="3.8" height="2.6" rx="0.6" fill="#ffffff" opacity="0.7" />
      <path d={`M${x - 1.5} ${y - 2.6} V${y + 3.6}`} stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round" opacity="0.6" />
    </g>
  )
}

/** ライト(x, y は まんなか。あたま が 上) */
function Flashlight({ x, y, on }: { readonly x: number; readonly y: number; readonly on: number }) {
  return (
    <g>
      <rect x={x - 1.8} y={y - 2} width="3.6" height="8.4" rx="1" fill="#e5463b" />
      <path d={`M${x - 3} ${y - 5.6} H${x + 3} L${x + 1.8} ${y - 2} H${x - 1.8} Z`} fill="#5b6577" />
      <ellipse cx={x} cy={y - 5.8} rx="3" ry="0.9" fill={on > 0 ? '#fff3a8' : '#cfd6e2'} />
      <rect x={x - 0.6} y={y - 0.6} width="1.2" height="1.8" rx="0.5" fill="#f2f2f2" />
    </g>
  )
}

/** ライト が ぱっ と ついて、まぶしい ひかり が 上へ 出る */
function LightBeam({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d={`M${x - 2.6} ${y - 6.4} L${x - 8} ${y - 18} L${x + 8} ${y - 18} L${x + 2.6} ${y - 6.4} Z`} fill="#fff3a8" opacity="0.55" />
      <circle cx={x} cy={y - 6} r="4.6" fill="#fff3a8" opacity="0.5" />
    </g>
  )
}

/* ───── リュック(8〜12画目の ばしょ) ───── */
const PACK = '#4f9be0'
const PACK_DARK = shade(PACK, 0.18)
const PACK_LIGHT = '#cfe6ff'
const PACK_L = 50.5
const PACK_R = 89.5
const PACK_TOP = 49
const PACK_LIP = 53
const PACK_X = (PACK_L + PACK_R) / 2

/** リュック の ふくらみ(物が 入るたびに ぽん と ふくらむ) */
function packSquish(t: number): number {
  return Math.sin(span(t, BOTTLE_DROP + FALL, BOTTLE_DROP + FALL + 0.3) * Math.PI) * 0.03 + Math.sin(span(t, LIGHT_DROP + FALL, LIGHT_DROP + FALL + 0.3) * Math.PI) * 0.03
}

/** うしろがわ(口の 中 まで) */
function PackBack({ open }: { readonly open: number }) {
  return (
    <g>
      {/* ふた は はじめ うしろへ はね上がって いる(しめる とき おりてくる) */}
      <path d={`M${PACK_L + 5} ${PACK_TOP + 1} L${PACK_L + 8} ${PACK_TOP - 10} H${PACK_R - 8} L${PACK_R - 5} ${PACK_TOP + 1} Z`} fill="#3b86cc" opacity={open} />
      {/* よこの ポケット(みず入れ) */}
      <path d={`M${PACK_L + 1} 72 Q${PACK_L - 5} 74 ${PACK_L - 4.4} 84 Q${PACK_L - 4} ${GROUND - 1} ${PACK_L + 3} ${GROUND - 1} Z`} fill={PACK_DARK} />
      <path d={`M${PACK_R - 1} 72 Q${PACK_R + 5} 74 ${PACK_R + 4.4} 84 Q${PACK_R + 4} ${GROUND - 1} ${PACK_R - 3} ${GROUND - 1} Z`} fill={PACK_DARK} />
      <rect x={PACK_L} y={PACK_TOP} width={PACK_R - PACK_L} height={GROUND - PACK_TOP - 0.5} rx="7" fill={PACK_DARK} />
      <ellipse cx={PACK_X} cy={PACK_TOP + 3.4} rx="18.4" ry="3.4" fill="#24476f" />
    </g>
  )
}

/** まえがわ(ポケット と ファスナー)。口の ふち より 下 を おおう */
function PackFront() {
  return (
    <g>
      <path d={`M${PACK_L} ${PACK_LIP} H${PACK_R} V${GROUND - 7.5} Q${PACK_R} ${GROUND - 0.5} ${PACK_R - 7} ${GROUND - 0.5} H${PACK_L + 7} Q${PACK_L} ${GROUND - 0.5} ${PACK_L} ${GROUND - 7.5} Z`} fill={PACK} />
      {/* したの ポケット(ふくらみ) */}
      <path d={`M${PACK_L + 2} 76 H${PACK_R - 2} V${GROUND - 7} Q${PACK_R - 2} ${GROUND - 2.5} ${PACK_R - 7} ${GROUND - 2.5} H${PACK_L + 9} Q${PACK_L + 2} ${GROUND - 2.5} ${PACK_L + 2} ${GROUND - 7} Z`} fill={shade(PACK, 0.08)} />
      {/* 9画目: ふちどり。10・11画目: ポケット の ファスナー。12画目: まんなか の ファスナー。8画目: 左の ふち */}
      <Bone char={CHAR} n={9} color={PACK_DARK} width={1.1} />
      <Bone char={CHAR} n={8} color={PACK_DARK} width={2.4} />
      <Bone char={CHAR} n={10} color={PACK_DARK} width={1.5} />
      <Bone char={CHAR} n={11} color={PACK_DARK} width={1.5} />
      <Bone char={CHAR} n={12} color={PACK_DARK} width={1.5} />
      {[[86.5, 62.2], [86.5, 75.6]].map(([bx, by]) => <rect key={by} x={bx - 2.4} y={by - 1.8} width="4.8" height="3.6" rx="0.9" fill="#f2c94c" />)}
      <rect x="67.6" y="91.4" width="2.8" height="2.4" rx="0.8" fill="#f2c94c" />
    </g>
  )
}

/** ふた: 口の 上から おりて きて、バックル を とめる */
function PackLid({ close }: { readonly close: number }) {
  if (close <= 0) return null
  return (
    <g>
      <Layer scaleY={close} origin={[PACK_X, PACK_TOP - 1]}>
        <path d={`M${PACK_L - 1.5} ${PACK_TOP - 1.4} H${PACK_R + 1.5} V${PACK_LIP + 2} Q${PACK_X} ${PACK_LIP + 9} ${PACK_L - 1.5} ${PACK_LIP + 2} Z`} fill="#3b86cc" />
        <path d={`M${PACK_L + 2} ${PACK_TOP + 1.2} H${PACK_R - 2}`} stroke={PACK_LIGHT} strokeWidth="0.7" strokeLinecap="round" opacity="0.6" />
      </Layer>
      <g opacity={span(close, 0.8, 1)}>
        <rect x={PACK_X - 2.4} y={PACK_LIP + 3.2} width="4.8" height="3.8" rx="1" fill="#f2c94c" />
        <rect x={PACK_X - 1.1} y={PACK_LIP + 4.4} width="2.2" height="1.4" rx="0.5" fill="#b8902a" />
      </g>
    </g>
  )
}

/* ───── おねえさん ───── */

/** 手を とどかせる ばしょ(じかんで うごく) */
function handTarget(t: number): Pt {
  if (t < BOTTLE_GRAB) return lerpPt(REST_HAND, BOTTLE_SPOT, span(t, BOTTLE_REACH, BOTTLE_GRAB, easeInOut))
  if (t < BOTTLE_DROP) return lerpPt(BOTTLE_SPOT, BOTTLE_ABOVE, span(t, BOTTLE_GRAB + 0.1, BOTTLE_DROP - 0.1, easeInOut))
  if (t < BOTTLE_REST) return lerpPt(BOTTLE_ABOVE, REST_HAND, span(t, BOTTLE_DROP + 0.1, BOTTLE_REST, easeInOut))
  if (t < LIGHT_GRAB) return lerpPt(REST_HAND, LIGHT_SPOT, span(t, LIGHT_REACH, LIGHT_GRAB, easeInOut))
  if (t < LIGHT_DROP) return lerpPt(LIGHT_SPOT, LIGHT_ABOVE, span(t, LIGHT_GRAB + 0.1, LIGHT_DROP - 0.1, easeInOut))
  return lerpPt(LIGHT_ABOVE, REST_HAND, span(t, LIGHT_DROP + 0.1, LIGHT_REST, easeInOut))
}

/** おねえさん の 場所と かっこう */
function girlAt(t: number): PersonProps {
  const common = { build: 'teen', height: GIRL_HEIGHT, y: GROUND, look: LOOKS.studentGirl } as const
  const entering = walk(t, { from: -14, to: WORK_X, start: ENTER, end: ENTER_END, build: 'teen', height: GIRL_HEIGHT, armSwing: 14 })
  const leaving = walk(t, { from: WORK_X, to: HOME_X, start: LEAVE, end: LEAVE_END, build: 'teen', height: GIRL_HEIGHT, armSwing: 22 })
  // しごと の あいだ の 体の かたむき(手を のばす とき まえへ)
  const lean = keyed<number>(t, [[BOTTLE_REACH, 0], [BOTTLE_GRAB, 9], [BOTTLE_DROP, 7], [BOTTLE_REST, 0], [LIGHT_REACH, 0], [LIGHT_GRAB, 9], [LIGHT_DROP, 7], [LIGHT_REST, 0]], lerp)
  const nod = during(t, CLOSE + 0.1, CLOSE + 0.5, 0.1) * 5
  const worried = t < NOTICE
  const face = t >= TURN2 ? 'joy' : t >= CLOSE ? 'smile' : worried ? 'worried' : 'normal'

  if (t < ENTER_END) {
    return { ...common, ...entering, face, pose: { ...entering.pose, torso: 5, head: 8 } }
  }
  if (t < TURN1) {
    const hand = handTarget(t)
    const arm: Limb = { to: hand }
    const pose = { leftArm: arm, rightArm: { swing: 6, bend: 10 }, torso: lean + nod, head: 3 + lean * 0.4 }
    return { ...common, x: WORK_X, facing: 'right', face, pose, gaze: 0, gazeY: 0 }
  }
  if (t < TURN2) {
    return { ...common, ...leaving, ...turnAround(t, TURN1, 'right', 'left'), face, pose: leaving.pose }
  }
  // さいご: 出かける かまえ。左へ うで を のばして「いってきます」
  const point: Limb = mixLimb({ swing: 4, bend: 10 }, { to: HAND_GOAL }, span(t, TURN2 + 0.2, INK - 0.1, easeInOut))
  return { ...common, x: HOME_X, ...turnAround(t, TURN2, 'left', 'front'), face, pose: { rightArm: point, leftArm: { swing: 4, bend: 10 }, torso: 0, head: 0 } }
}

/* ───── ものの うごき ───── */

/** 手に もたれて いる あいだ は 手の 場所、はなした あとは リュック へ おちる */
function carriedAt(t: number, grab: number, drop: number, hand: Pt, above: Pt): { readonly at: Pt; readonly visible: boolean } | null {
  if (t < grab) return null
  if (t < drop) return { at: hand, visible: true }
  const k = span(t, drop, drop + FALL)
  if (k >= 1) return { at: above, visible: false }
  return { at: [above[0], above[1] + k * k * 26], visible: true }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const hand = rig.world.arms.left.end

  const bottleTaken = t >= BOTTLE_GRAB
  const lightTaken = t >= LIGHT_GRAB
  const bottleMove = carriedAt(t, BOTTLE_GRAB, BOTTLE_DROP, hand, BOTTLE_ABOVE)
  const lightMove = carriedAt(t, LIGHT_GRAB, LIGHT_DROP, hand, LIGHT_ABOVE)
  const lightOn = span(t, LIGHT_GRAB, LIGHT_GRAB + 0.1)
  const beam = during(t, LIGHT_GRAB + 0.05, LIGHT_GRAB + 0.55, 0.12)
  const itemsPop = span(t, 0.45, 0.85, backOut)
  const packPop = span(t, 0.2, 0.7, backOut)
  const close = span(t, CLOSE, CLOSE + 0.45, easeOut)
  const squish = packSquish(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <Rack t={t} />
        {/* たな の 上の もの(とられる まで) */}
        <Layer scale={itemsPop} origin={[56, 38]}>
          {!bottleTaken && <Bottle x={BOTTLE_SPOT[0]} y={BOTTLE_SPOT[1]} />}
          {!lightTaken && <Flashlight x={LIGHT_SPOT[0]} y={LIGHT_SPOT[1]} on={0} />}
        </Layer>
        <Layer scaleX={packPop} scaleY={packPop * (1 + squish)} origin={[PACK_X, GROUND]}>
          <PackBack open={1 - span(t, CLOSE, CLOSE + 0.25)} />
          {/* リュック に 入っていく もの(まえがわ の うしろ) */}
          {bottleMove?.visible && <Bottle x={bottleMove.at[0]} y={bottleMove.at[1]} />}
          {lightMove?.visible && <Flashlight x={lightMove.at[0]} y={lightMove.at[1]} on={lightOn} />}
        </Layer>
        <Layer scaleX={packPop} scaleY={packPop * (1 + squish)} origin={[PACK_X, GROUND]}>
          <PackFront />
          <PackLid close={close} />
        </Layer>
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.15)}>
          <Person {...girl} />
        </Layer>
        {lightMove?.visible && t < LIGHT_DROP && <LightBeam x={lightMove.at[0]} y={lightMove.at[1]} show={beam} />}
        <Notice x={head[0] + 1} y={head[1] - 2} r={9} show={during(t, NOTICE, NOTICE + 0.55, 0.12)} dir={-1} />
        <Layer opacity={during(t, CLOSE + 0.2, CLOSE + 0.9, 0.2)}>
          {[[-12, -6], [12, -8], [0, -12]].map(([dx, dy], i) => (
            <path key={i} d={`M${PACK_X + dx} ${PACK_TOP + dy - 2} v4 M${PACK_X + dx - 2} ${PACK_TOP + dy} h4`} stroke="#f2c94c" strokeWidth="0.9" strokeLinecap="round" opacity={0.6 + wave(t, 0.4, i) * 0.4} />
          ))}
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
    { at: 0, label: 'へやに たなと 大きな リュック が できる', sound: 'pop' },
    { at: ENTER, label: 'おねえさんが しんぱいそうに やってくる' },
    { at: NOTICE, label: '「はっ」もしもの ときの ようい!', sound: 'pop' },
    { at: BOTTLE_GRAB, label: 'みず の ボトル を リュックへ' },
    { at: LIGHT_GRAB, label: 'ライト も リュックへ', sound: 'pop' },
    { at: CLOSE, label: 'ふた を しめて、よし!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '備 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
