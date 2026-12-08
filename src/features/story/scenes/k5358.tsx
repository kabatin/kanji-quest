/*
 * 単(かんたん の たん): こどもが むしとりあみを ふって、ちょうちょを 1ぴき つかまえた。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … つかまえた うれしさの「やったー」の すじ(あみの 上に 3本ひろがる)
 *   4・5画目    … あみの ふくろ(5画目 は ふちから ふくろの 右がわ まで)
 *   6・7画目    … ふくろの あみ目
 *   8画目(一)  … ちょうちょが とまっていた 小さな さく(よこの 木)
 *   9画目(丨)  … あみの え(ぼう)。ふくろの まんなか から じめん まで
 *   (こどもの 体は 9画目の よこに 立つ。ほねの 線 とは 重ねない)
 *
 * ながれ
 *   小さな さく と 花 → ちょうちょが ひらひら とんでくる → こどもが あみを もって そっと あるいてくる
 *   → 1回目: ふった けど にげられて「あれっ」 → ちょうちょは さくに とまって ひとやすみ
 *   → 2回目: そーっと ふりかぶって、えいっ と すくう → あみの 中に ちょうちょ!
 *   → あみを まっすぐ 立てて ぴょんぴょん。「やったー」の すじ → ほね が ひかって、字「単」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, LOOKS, Notice, PALETTE, Person, personRig, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '単'

/** くぎり の時間(秒) */
const WALK = 0.6
/** あるきおわり。ちょうちょに 気づく */
const NOTICE = 3.0
/** 1回目の あみ(ふりかぶる → ふる) */
const SWING1 = 3.3
const MISS = 3.95
/** ちょうちょが さくに とまる */
const PERCH = 5.1
/** 2回目の あみ(ふりかぶる → すくう) */
const SWING2 = 5.0
const CATCH = 5.6
/** あみを まっすぐ 立てる */
const RAISE = 6.0
const UP = 6.9
const INK = 7.7
const DONE = 10.6
const DURATION = 11.2

const GROUND = 97
/** こども(こし)の x。あみの え の すぐ みぎ に 立つ */
const KID_X = 66
const KID_HEIGHT = 44

/** あみの え を にぎる ところ(え は x=54.6 の たて線)。上の手 と 下の手 */
const GRIP: readonly [number, number] = [54.6, 70]
const HAND_UP: readonly [number, number] = [54.6, 66.5]
const HAND_DOWN: readonly [number, number] = [54.6, 73.5]
/** あみの ふくろの まんなか(ちょうちょが はいる ところ) */
const BAG_CENTER: readonly [number, number] = [55, 46]
/** さくの いちばん ひだり の ちょうちょが とまる ところ */
const PERCH_AT: readonly [number, number] = [31, 71.4]

/** あみの かたむき(度)。0 = まっすぐ 立つ、マイナス = ふくろが 左(まえ)へ たおれる */
function netAngle(t: number): number {
  if (t < NOTICE) return -30 + wave(t, 0.7) * 2
  if (t < SWING1) return mix(t, NOTICE, SWING1, -30, -15, easeOut)
  if (t < SWING1 + 0.3) return mix(t, SWING1, SWING1 + 0.3, -15, 15, easeInOut)
  if (t < MISS) return mix(t, SWING1 + 0.3, MISS, 15, -38, easeInOut)
  if (t < 4.6) return mix(t, MISS, 4.6, -38, -22, easeOut)
  if (t < SWING2) return -22
  if (t < SWING2 + 0.25) return mix(t, SWING2, SWING2 + 0.25, -22, 18, easeInOut)
  if (t < CATCH) return mix(t, SWING2 + 0.25, CATCH, 18, -95, easeIn)
  if (t < RAISE) return mix(t, CATCH, RAISE, -95, -92)
  if (t < UP) return mix(t, RAISE, UP, -92, 0, easeInOut)
  return wave(t - UP, 1.1) * 1.4 * Math.min(1, t - UP)
}

/** 点 p を、にぎる ところ GRIP を じく に angle 度 まわして、あみ ぜんたいの ずれ (dx, dy) だけ うごかす */
function netPoint(p: readonly [number, number], angle: number, dx: number, dy: number): readonly [number, number] {
  const a = (angle * Math.PI) / 180
  const vx = p[0] - GRIP[0]
  const vy = p[1] - GRIP[1]
  return [GRIP[0] + dx + vx * Math.cos(a) - vy * Math.sin(a), GRIP[1] + dy + vx * Math.sin(a) + vy * Math.cos(a)]
}

/** まだ 自由に とんでいる ちょうちょの 場所。とんできて → あみの そばを ひらひら → にげて → さくへ */
function flutterAt(t: number): readonly [number, number] {
  const hover = (u: number): readonly [number, number] => [55 + 9 * Math.sin((u - 1.6) * 1.9), 41 + 5 * Math.sin((u - 1.6) * 2.7)]
  if (t < 1.6) {
    const p = span(t, 0, 1.6, easeOut)
    return [118 + (55 - 118) * p, 8 + (41 - 8) * p + Math.sin(t * 6) * 3 * (1 - p)]
  }
  if (t < 3.85) return hover(t)
  const from = hover(3.85)
  if (t < 4.5) {
    const p = span(t, 3.85, 4.5, easeOut)
    return [from[0] + (82 - from[0]) * p, from[1] + (20 - from[1]) * p]
  }
  if (t < PERCH) {
    const p = span(t, 4.5, PERCH, easeInOut)
    return [82 + (PERCH_AT[0] - 82) * p + Math.sin(p * 9) * 3 * (1 - p), 20 + (PERCH_AT[1] - 20) * p + Math.sin(p * 7) * 3 * (1 - p)]
  }
  return PERCH_AT
}

/** 小さな さく(よこの 木 1本 と ほそい くい)。左から のびて できる */
function Fence({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.9, easeOut)
  return (
    <Layer scaleX={Math.max(0.001, grow)} origin={[12, 75]}>
      {[15, 40, 90].map((x) => (
        <rect key={x} x={x - 1.7} y="69.5" width="3.4" height="23.5" rx="1.2" fill={PALETTE.bark} />
      ))}
      <rect x="12.2" y="73.6" width="85.6" height="3.4" rx="1.4" fill="#b98355" />
      <rect x="12.2" y="73.6" width="85.6" height="1.1" rx="0.6" fill="#d3a272" />
    </Layer>
  )
}

/** あみの ふくろ と ふち。こどもの おくに 描く(顔が かくれない ように)。ローカル座標は 字(単)と おなじ。ちょうちょ が 入ったら ふくろの 中に 描く */
function NetBag({ t }: { readonly t: number }) {
  const inside = span(t, CATCH, CATCH + 0.3)
  const bx = BAG_CENTER[0] + Math.sin(t * 9) * 2.2 * inside
  const by = BAG_CENTER[1] + Math.cos(t * 7) * 2 * inside
  return (
    <>
      {/* ふくろ(うっすら 白い あみ) と ふち の 中(おくの かげ) */}
      <path d="M35 34 Q33 50 43 57.5 Q55 62.5 67 57.5 Q77 50 75 34 Z" fill="#dcefc9" opacity="0.92" />
      <path d="M35 34 Q33 50 43 57.5 Q55 62.5 67 57.5 Q77 50 75 34" fill="none" stroke="#a9c995" strokeWidth="0.8" />
      <ellipse cx="55" cy="34" rx="20" ry="3.2" fill="#a9c995" opacity="0.9" />
      {inside > 0 && <Butterfly x={bx} y={by} t={t} size={0.8 * inside} />}
      {/* あみ目 */}
      <path d="M35.4 42 Q55 45.4 74.6 42 M36.8 49 Q55 52.6 73.2 49 M41 55.2 Q55 59 69 55.2" fill="none" stroke="#7fa06c" strokeWidth="0.7" strokeLinecap="round" />
      {/* ふち(わっか) と え */}
      <ellipse cx="55" cy="34" rx="20" ry="3.2" fill="none" stroke="#9b6a43" strokeWidth="1.6" />
    </>
  )
}

/** あみの え(ぼう)。てまえの 手 で にぎる ので、体の まえ に 描く */
function NetPole() {
  return <Bone char={CHAR} n={9} color={PALETTE.barkDark} width={2.3} />
}

/** 「やったー」の すじ。1〜3画目の 場所に、あみの 上へ ひろがる */
function Cheer({ t }: SceneProps) {
  const pop = span(t, UP, UP + 0.3, backOut)
  const show = during(t, UP, INK + 0.4, 0.15)
  if (pop <= 0 || show <= 0) return null
  return (
    <Layer scale={Math.max(0, pop)} origin={[54, 36]} opacity={show}>
      {[1, 2, 3].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#f2a33a" width={2.4} />
      ))}
    </Layer>
  )
}

function faceAt(t: number): Expression {
  if (t < NOTICE) return 'smile'
  if (t < SWING1) return 'surprised'
  if (t < MISS) return 'strain'
  if (t < 4.9) return 'worried'
  if (t < CATCH) return 'strain'
  return 'joy'
}

/** 主役の こども。あみを もって あるく → ふる → にげられる → もういちど → つかまえた */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 150, to: KID_X, start: WALK, end: NOTICE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.34 })
  const angle = netAngle(t)
  const hop = Math.abs(wave(t - UP, 0.55)) * 2.4 * during(t, UP, INK - 0.4, 0.15)
  const dx = w.x - KID_X
  const dy = -hop
  const head = t < NOTICE ? 6 : t < SWING1 ? -8 : t > 4.5 && t < CATCH ? 7 : 0
  const props = {
    ...w,
    y: GROUND,
    lift: hop,
    look: LOOKS.boy,
    face: faceAt(t),
    pose: {
      ...w.pose,
      rightArm: { to: netPoint(HAND_UP, angle, dx, dy) },
      leftArm: { to: netPoint(HAND_DOWN, angle, dx, dy) },
      torso: Math.max(-4, Math.min(8, -angle * 0.07)),
      head,
    },
    held: (
      <Layer x={dx} y={dy}>
        <Layer rotate={angle} origin={GRIP}>
          <NetPole />
        </Layer>
      </Layer>
    ),
  } as const
  const rig = personRig(props)
  const headAt = rig.world.head
  const headR = rig.body.headR * rig.scale
  return (
    <>
      <Layer x={dx} y={dy}>
        <Layer rotate={angle} origin={GRIP}>
          <NetBag t={t} />
        </Layer>
      </Layer>
      <Person {...props} />
      <Notice x={headAt[0]} y={headAt[1]} r={headR} show={during(t, NOTICE, SWING1 + 0.1, 0.12)} />
      <Sweat t={t} x={headAt[0] + 7} y={headAt[1] - 5} show={during(t, MISS + 0.1, 4.7, 0.2)} />
    </>
  )
}

/** まだ つかまる まえの ちょうちょ(あみに はいったら Net の 中で 描く) */
function FreeButterfly({ t }: SceneProps) {
  if (t >= CATCH) return null
  const [x, y] = flutterAt(t)
  return <Butterfly x={x} y={y} t={t} perched={t >= PERCH} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={8} y={95.5} grow={span(t, 0.2, 0.7)} sway={wave(t, 2.6) * 3} />
        <Flower x={24} y={97.5} color="#f2a33a" grow={span(t, 0.3, 0.8)} sway={wave(t, 3.1) * 3} />
        <Flower x={103} y={96} color="#ff8fb0" grow={span(t, 0.25, 0.75)} sway={wave(t, 2.8) * 3} />
        <Fence t={t} />
        <FreeButterfly t={t} />
        <Kid t={t} />
        <Cheer t={t} />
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
    { at: 0, label: 'さくと 花。ちょうちょが とんでくる', sound: 'pop' },
    { at: WALK, label: 'こどもが あみを もって あるいてくる' },
    { at: NOTICE, label: 'ちょうちょに 気づいた!' },
    { at: SWING1, label: 'えいっ …にげられた', sound: 'pop' },
    { at: SWING2, label: 'ちょうちょは さくで ひとやすみ。そーっと … えいっ!', sound: 'pop' },
    { at: CATCH, label: 'つかまえた!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '単 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
