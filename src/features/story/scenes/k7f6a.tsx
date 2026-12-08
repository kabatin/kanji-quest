/*
 * 罪(つみ): いたずらねこが おさかなを こっそり つまみぐい。あみに かかって「ごめんなさい」。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(罒)  … 軒(のき)から つるした 魚とりの あみ(たて 3本・よこ 2本)。ねこが かかる
 *   6画目(亅)     … 左の はしら(魚を ほす たな の 柱)
 *   7・8・9画目    … 左の たなの 3だん(魚が のっている)
 *   10画目(丨)    … 右の はしら
 *   11・12・13画目 … 右の たなの 3だん。いちばん 下の だんで ねこが 魚を つまみぐい
 *
 * ながれ
 *   魚を ほした たなと、のきから つるした あみ → ねこが こっそり あるいてくる
 *   → 右の たなに とびのって 魚を ぱくり(にっこり) → 上に ぶらさがった 大きな 魚に 気づく
 *   → とびついて かみつくと、あみに ぐるぐる(じたばた) → しょんぼり、なみだ。「ごめんなさい」
 *   → ほね が ひかって、絵が うすくなり、字「罪」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '罪'

/** くぎり の時間(秒) */
const SNEAK = 1.0
const LOOK = 3.0
const JUMP = 3.4
const EAT = 3.95
const NOTICE = 4.8
const TURN = 5.0
const LEAP = 5.2
const CAUGHT = 5.9
const SORRY = 6.9
const INK = 8.2
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** 足の ながさ・かたの 位置(ねこの 体の 中) */
const LEG = 5.5
const SHOULDER_Y = 2
const PAW = 0.8
/** ねこ の 大きさ(主役 が 小さく ならない ように) */
const CAT_SCALE = 1.3

/** 色 */
const ROPE = '#c9a46a'
const WOOD = PALETTE.bark
const CAT = '#f2a65a'
const CAT_DARK = '#d98438'
const CAT_BELLY = '#fff1da'
const FISH = '#8fbfe3'
const FISH_DARK = '#5f9bc8'
const FISH_BELLY = '#e4f3ff'

type Pt = readonly [number, number]
type Legs = readonly [number, number, number, number]
type Face = 'normal' | 'joy' | 'worry' | 'sad' | 'surprised'

interface CatPose {
  readonly x: number
  readonly y: number
  readonly rot: number
  readonly dir: number
  /** 足の ふり(ま下から の 角度。+ が まえ): てまえ の まえ足・むこう の まえ足・てまえ の うしろ足・むこう の うしろ足 */
  readonly legs: Legs
  readonly head: number
  readonly ears: number
  readonly face: Face
  readonly tail: number
}

/** たなに のる ねこ の こし の 高さ(たなの 上の 面 から 足 の ながさ ぶん 上) */
const SHELF_X = 72
const SHELF_Y = 78.1 - 1.2 - (LEG + SHOULDER_Y + PAW) * CAT_SCALE
/** 地面に 立つ ときの 体の 高さ */
const BODY_GROUND = GROUND - (Math.cos((28 * Math.PI) / 180) * LEG + SHOULDER_Y + PAW) * CAT_SCALE

const STAND_LEGS: Legs = [0, 0, 0, 0]

function rad(deg: number): number {
  return (deg * Math.PI) / 180
}

/** ねこ の 口 の 画面の 場所(かみついた 魚 の 位置 を 決める) */
function mouthPoint(c: CatPose): Pt {
  // あたま の つけね(くび)から 口 まで を、あたま の かたむき → 体 の かたむき → 左右 の むき の じゅん に 回す
  const h = rad(c.head)
  const mx = 4.5 + 6.6 * Math.cos(h) + 0.8 * Math.sin(h)
  const my = -1.5 + 6.6 * Math.sin(h) - 0.8 * Math.cos(h)
  const r = rad(c.rot)
  const wx = mx * Math.cos(r) - my * Math.sin(r)
  const wy = mx * Math.sin(r) + my * Math.cos(r)
  return [c.x + c.dir * wx * CAT_SCALE, c.y + wy * CAT_SCALE]
}

/** 足 1本(ふとい 線 と 肉きゅう) */
function Leg({ sx, sy, angle, color }: { readonly sx: number; readonly sy: number; readonly angle: number; readonly color: string }) {
  const a = rad(angle)
  const ex = sx + Math.sin(a) * LEG
  const ey = sy + Math.cos(a) * LEG
  return (
    <>
      <path d={`M${sx} ${sy} L${ex.toFixed(2)} ${ey.toFixed(2)}`} stroke={color} strokeWidth="2.3" strokeLinecap="round" fill="none" />
      <circle cx={ex.toFixed(2)} cy={ey.toFixed(2)} r="1.3" fill={color} />
    </>
  )
}

/** 目と口(あたま の 中) */
function CatFace({ face }: { readonly face: Face }) {
  const eye = PALETTE.eye
  return (
    <>
      {face === 'normal' && <circle cx="4.7" cy="-2.7" r="0.7" fill={eye} />}
      {face === 'surprised' && (
        <>
          <circle cx="4.7" cy="-2.7" r="1.05" fill="#ffffff" stroke={eye} strokeWidth="0.35" />
          <circle cx="4.9" cy="-2.7" r="0.5" fill={eye} />
        </>
      )}
      {face === 'joy' && <path d="M3.8 -2.5 Q4.7 -3.7 5.6 -2.5" stroke={eye} strokeWidth="0.55" fill="none" strokeLinecap="round" />}
      {face === 'worry' && (
        <>
          <circle cx="4.7" cy="-2.6" r="0.75" fill={eye} />
          <path d="M3.6 -4.3 L5.6 -3.7" stroke={eye} strokeWidth="0.45" strokeLinecap="round" />
        </>
      )}
      {face === 'sad' && (
        <>
          <path d="M3.8 -2.7 Q4.7 -1.8 5.6 -2.7" stroke={eye} strokeWidth="0.55" fill="none" strokeLinecap="round" />
          <path d="M3.5 -4.2 L5.7 -3.6" stroke={eye} strokeWidth="0.45" strokeLinecap="round" />
        </>
      )}
      <circle cx="7" cy="-1.5" r="0.55" fill="#e8737f" />
      {face === 'joy' ? (
        <path d="M5.6 -0.6 Q6.6 0.7 7.6 -0.4" stroke={eye} strokeWidth="0.4" fill="#e8737f" strokeLinecap="round" />
      ) : face === 'sad' || face === 'worry' ? (
        <path d="M5.8 0.1 Q6.5 -0.6 7.3 0.1" stroke={eye} strokeWidth="0.4" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M5.9 -0.3 Q6.6 0.3 7.3 -0.3" stroke={eye} strokeWidth="0.4" fill="none" strokeLinecap="round" />
      )}
      <circle cx="3.6" cy="-0.9" r="0.9" fill={PALETTE.cheek} opacity="0.55" />
      <path d="M6.6 -1.6 L10 -2.4 M6.6 -1.2 L10 -1" stroke="#7d5435" strokeWidth="0.25" strokeLinecap="round" />
    </>
  )
}

/**
 * ねこ(よこむき)。こし の まんなか が 原点、右むき で 描いて dir で 左右 を かえる。
 * rot が + なら はなさき が 下(どちら の むき でも)。
 */
function Cat({ x, y, rot, dir, legs, head, ears, face, tail }: CatPose) {
  const earBend = 1 - 0.7 * ears
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(dir * CAT_SCALE).toFixed(3)} ${CAT_SCALE}) rotate(${rot.toFixed(2)})`}>
      {/* しっぽ(ねもと から 上へ くるっと) */}
      <path d={`M-5.5 -0.5 Q-11 ${(0 + tail * 3).toFixed(2)} ${(-10.5 + tail * 2).toFixed(2)} ${(-8.5 - tail * 2).toFixed(2)}`} stroke={CAT} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx={(-10.5 + tail * 2).toFixed(2)} cy={(-8.5 - tail * 2).toFixed(2)} r="1.4" fill={CAT_DARK} />
      {/* むこうがわ の 足 */}
      <Leg sx={4} sy={SHOULDER_Y} angle={legs[1]} color={CAT_DARK} />
      <Leg sx={-4} sy={SHOULDER_Y} angle={legs[3]} color={CAT_DARK} />
      {/* 体 */}
      <ellipse cx="0" cy="0" rx="6.6" ry="3.7" fill={CAT} />
      <ellipse cx="0" cy="1.4" rx="5" ry="1.8" fill={CAT_BELLY} />
      <path d="M-2.5 -3.4 L-1.8 -1 M0 -3.7 L0.5 -1.3 M2.4 -3.3 L2.4 -1.2" stroke={CAT_DARK} strokeWidth="0.9" strokeLinecap="round" />
      {/* てまえ の 足 */}
      <Leg sx={4} sy={SHOULDER_Y} angle={legs[0]} color={CAT} />
      <Leg sx={-4} sy={SHOULDER_Y} angle={legs[2]} color={CAT} />
      {/* あたま(くび を じく に) */}
      <g transform={`translate(4.5 -1.5) rotate(${head.toFixed(2)})`}>
        <g transform={`translate(0 ${(-4.9).toFixed(2)}) scale(1 ${earBend.toFixed(3)}) translate(0 4.9)`}>
          <path d="M0.2 -4.2 L0.9 -8.8 L3.3 -5.2 Z" fill={CAT} />
          <path d="M3.4 -5.2 L5.8 -8.4 L6.5 -3.9 Z" fill={CAT} />
          <path d="M1.2 -5.2 L1.4 -7.4 L2.6 -5.6 Z" fill="#ffb5b5" />
        </g>
        <circle cx="3.2" cy="-1.9" r="3.7" fill={CAT} />
        <CatFace face={face} />
      </g>
    </g>
  )
}

/** さかな(右むき が 頭。angle は 画面の 角度) */
function Fish({ x, y, angle = 0, size = 1, bone = false }: { readonly x: number; readonly y: number; readonly angle?: number; readonly size?: number; readonly bone?: boolean }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle}) scale(${size.toFixed(3)})`}>
      {bone ? (
        <g stroke="#f4efe6" strokeWidth="0.8" strokeLinecap="round" fill="none">
          <path d="M-5 0 L4.5 0" />
          <path d="M-3 -2 L-3 2 M-0.5 -2.2 L-0.5 2.2 M2 -2 L2 2" />
          <path d="M-5 0 L-8 -2.2 M-5 0 L-8 2.2" />
          <circle cx="5.5" cy="0" r="1.5" fill="#f4efe6" />
        </g>
      ) : (
        <>
          <path d="M-4.5 0 L-8.6 -3.2 L-8.6 3.2 Z" fill={FISH_DARK} />
          <ellipse cx="0" cy="0" rx="5.6" ry="2.7" fill={FISH} />
          <ellipse cx="0" cy="0.9" rx="4.4" ry="1.3" fill={FISH_BELLY} />
          <path d="M-1 -2.4 L1.2 -4.2 L2.6 -2.3 Z" fill={FISH_DARK} />
          <circle cx="3.4" cy="-0.6" r="0.6" fill={PALETTE.eye} />
        </>
      )}
    </g>
  )
}

/** ねこ の 動き(時間 から 形 を 決める) */
function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k
}

function catAt(t: number): CatPose {
  const base = { dir: 1, rot: 0, head: 0, ears: 0, tail: 0, legs: STAND_LEGS, face: 'normal' as Face }
  const jumpFrom: Pt = [56, BODY_GROUND]
  const shelf: Pt = [SHELF_X, SHELF_Y]
  if (t < LOOK) {
    // こっそり あるく: ひくい しせい で、足を そっと うごかす
    const phase = (t - SNEAK) * Math.PI * 5
    const s = Math.sin(phase) * 28
    const walking = t > SNEAK
    return { ...base, x: mix(t, SNEAK, LOOK, 4, jumpFrom[0], easeInOut), y: BODY_GROUND + 1 - (walking ? Math.abs(Math.cos(phase)) * 0.5 : 0), legs: walking ? [s, -s, -s, s] : STAND_LEGS, head: 10, ears: 0.5, rot: 0, tail: Math.sin(phase * 0.5) * 0.5, face: 'normal' }
  }
  if (t < JUMP) {
    // とぶ まえ: ぐっと しゃがんで、たなの 魚を ねらう(あたまを 上げる)
    const k = span(t, LOOK, JUMP, easeInOut)
    return { ...base, x: jumpFrom[0], y: BODY_GROUND + 1.8 * k, rot: -6 * k, head: mix(t, LOOK, JUMP, 10, -22), ears: 0, legs: [-10 * k, 10 * k, 14 * k, -14 * k], tail: wave(t, 0.5) * 0.8, face: 'normal' }
  }
  if (t < EAT) {
    // たなへ ぴょん: ほうぶつせん。空中 では 足を まえ・うしろ へ のばす
    const p = span(t, JUMP, EAT, easeOut)
    const u = span(t, JUMP, EAT)
    const x = mix(t, JUMP, EAT, jumpFrom[0], shelf[0])
    const y = mix(t, JUMP, EAT, jumpFrom[1], shelf[1], easeInOut) - Math.sin(u * Math.PI) * 9
    const stretch = Math.sin(Math.min(1, u * 1.2) * Math.PI)
    return { ...base, x, y, rot: mix(t, JUMP, EAT, -32, 8, easeInOut), head: -10, legs: [20 + 85 * stretch, 85 * stretch, -100 * stretch, -80 * stretch], face: 'normal', tail: 1 - p, ears: 0 }
  }
  if (t < NOTICE) {
    // 魚を ぱくり: あたまを 下げて もぐもぐ。にっこり
    const k = span(t, EAT, EAT + 0.2, easeOut)
    const chew = Math.sin((t - EAT) * 15) * 5
    return { ...base, x: shelf[0], y: shelf[1], head: 55 * k + chew * k, ears: 0.2, face: 'joy', tail: wave(t, 0.6), legs: [0, 0, 0, 0] }
  }
  if (t < TURN) {
    // はっ: 上の 魚に 気づいて、あたまを 上げる
    const k = span(t, NOTICE, NOTICE + 0.25, easeOut)
    return { ...base, x: shelf[0], y: shelf[1], head: mix(t, NOTICE, NOTICE + 0.25, 55, -28, easeOut), ears: 0, face: 'surprised', tail: 1.4 * k, legs: [0, 0, 0, 0] }
  }
  if (t < LEAP) {
    // くるっと 左を むいて、しゃがむ
    const k = span(t, TURN, LEAP, easeInOut)
    const dir = mix(t, TURN, TURN + 0.25, 1, -1, easeInOut)
    return { ...base, x: shelf[0], y: shelf[1] + 1.6 * k, dir, head: -22, rot: -4 * k, ears: 0, face: 'normal', tail: 1, legs: [-10 * k, 10 * k, 14 * k, -14 * k] }
  }
  // 魚の 口に とびつく ところ(あみに つく しゅんかん の かたち)
  const land = catCaught(0)
  if (t < CAUGHT) {
    const u = span(t, LEAP, CAUGHT)
    const x = mix(t, LEAP, CAUGHT, shelf[0], land.x, easeOut)
    const y = mix(t, LEAP, CAUGHT, shelf[1], land.y, easeOut) - Math.sin(u * Math.PI) * 5
    const stretch = Math.sin(Math.min(1, u * 1.1) * Math.PI)
    return { ...base, x, y, dir: -1, rot: mix(t, LEAP, CAUGHT, -40, land.rot, easeIn), head: 0, legs: [95 * stretch, 70 * stretch, -100 * stretch, -80 * stretch], face: 'normal', ears: 0, tail: 1 }
  }
  return catCaught(t)
}

/** あみに かかった ねこ(t=0 は つく しゅんかん) */
function catCaught(t: number): CatPose {
  const ct = t === 0 ? CAUGHT : t
  const sorry = span(ct, SORRY - 0.3, SORRY + 0.6, easeInOut)
  const struggle = (1 - sorry) * span(ct, CAUGHT, CAUGHT + 0.2)
  const w = wave(ct - CAUGHT, 0.45)
  const w2 = wave(ct - CAUGHT, 0.6, 0.3)
  const bounce = ct < CAUGHT + 0.6 ? Math.sin(span(ct, CAUGHT, CAUGHT + 0.6) * Math.PI * 2) * 0.8 * (1 - span(ct, CAUGHT, CAUGHT + 0.6)) : 0
  return {
    x: 58,
    y: 28.5 + bounce + sorry * 2.5,
    rot: 40 + w * 7 * struggle + sorry * 12,
    dir: -1,
    // 手足を あみに からめて じたばた。しょんぼり の ときは だらんと
    legs: [(130 + w * 25 * struggle) * (1 - sorry) + 40 * sorry, 115 - w2 * 25 * struggle - sorry * 40, -135 + w2 * 25 * struggle + sorry * 50, -110 - w * 22 * struggle + sorry * 40],
    head: 6 * struggle * w2 + sorry * 20,
    ears: sorry,
    face: sorry > 0.4 ? 'sad' : 'worry',
    tail: w * struggle + sorry * -0.5,
  }
}

/** あみ の ゆれ(ねこ が つかまった とき しずみ、のきから ぶらぶら) */
function netSag(t: number): number {
  const k = span(t, CAUGHT - 0.1, CAUGHT + 0.25, easeOut)
  const damp = 1 - span(t, CAUGHT + 0.3, SORRY + 1.2)
  return k * (1 + wave(t - CAUGHT, 0.7) * 0.25 * damp)
}

/** たな: 柱 と 3だん の 板(魚 を ほす) */
function Rack({ t }: SceneProps) {
  const posts = span(t, 0, 0.6, backOut)
  const shelves = span(t, 0.35, 0.9, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[53, GROUND]}>
        <ellipse cx="44" cy="97.5" rx="7" ry="1.5" fill="#000000" opacity="0.08" />
        <Bone char={CHAR} n={6} color={WOOD} width={3.4} />
        <Bone char={CHAR} n={10} color={WOOD} width={3.4} />
        <ellipse cx="63.5" cy="98.5" rx="5" ry="1.4" fill="#000000" opacity="0.08" />
      </Layer>
      <Layer scaleX={shelves} origin={[43.5, 70]}>
        {[7, 8, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD} width={2.4} />
        ))}
      </Layer>
      <Layer scaleX={shelves} origin={[63.5, 70]}>
        {[11, 12, 13].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD} width={2.4} />
        ))}
      </Layer>
    </>
  )
}

/** ほした 魚: 左の 3だん、右の 2だん(いちばん 下 の 魚 は ねこ が たべる) */
function DryingFish({ t }: SceneProps) {
  const show = span(t, 0.7, 1.1, backOut)
  if (show <= 0) return null
  const eaten = span(t, EAT + 0.25, NOTICE - 0.15)
  return (
    <Layer scale={show} origin={[54, 60]}>
      <Fish x={31} y={47.2} size={1.0} />
      <Fish x={32} y={62} size={1.0} />
      <Fish x={29} y={75.3} size={1.0} />
      <Fish x={80} y={43.8} size={1.0} />
      <Fish x={81} y={58.6} size={1.0} />
      <Fish x={80.5} y={74.3} size={1 - eaten} />
      {eaten >= 1 && <Fish x={80.5} y={74.8} bone size={1} />}
    </Layer>
  )
}

/** あみ(軒 から つるす)。ねこが かかると しずむ */
function NetPicture({ t, layerFront }: { readonly t: number; readonly layerFront?: boolean }) {
  const drop = span(t, 0.2, 0.9, backOut)
  const sag = netSag(t)
  const swing = wave(t - CAUGHT, 0.5) * 1.2 * (1 - span(t, CAUGHT + 0.5, SORRY + 1))
  const open = layerFront ? 1 : 1
  if (open <= 0) return null
  return (
    <Layer scaleY={drop * (1 + 0.14 * sag)} origin={[54, 4]} rotate={t >= CAUGHT ? swing : 0}>
      {[1, 3, 4].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={ROPE} width={1.5} />
      ))}
      {[2, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={ROPE} width={1.8} />
      ))}
      {/* むすびめ */}
      {[
        [43.3, 17.1],
        [63.6, 14.9],
        [43.8, 31.9],
        [62.4, 30.3],
        [24.2, 33.8],
      ].map(([cx, cy]) => (
        <circle key={`${cx}`} cx={cx} cy={cy} r="1.5" fill="#b08a4f" />
      ))}
    </Layer>
  )
}

/** 軒(のき)の はり と、あみを つる ひも */
function Eave({ t }: SceneProps) {
  const drop = span(t, 0, 0.6, easeOut)
  const sag = netSag(t)
  return (
    <>
      <rect x="0" y={-4 * (1 - drop)} width="109" height="4.4" fill={WOOD} />
      <rect x="0" y={-4 * (1 - drop) + 3.2} width="109" height="1.2" fill={PALETTE.barkDark} />
      <g stroke={ROPE} strokeWidth="1.1" strokeLinecap="round" opacity={drop}>
        <path d={`M30 4 L30.4 ${14.6 + sag * 0.2}`} />
        <path d={`M79 4 L${79.4} ${13.6 + sag * 0.2}`} />
      </g>
    </>
  )
}

/** ぶらさがった 大きな 魚(ひも で つるして ある)。ねこが かみついても そのまま ぶらさがる */
function HangingFish({ t }: SceneProps) {
  const mouth = mouthPoint(catCaught(0))
  const hang = span(t, 0.9, 1.4, backOut)
  const fallP = span(t, SORRY + 0.15, SORRY + 0.8, easeIn)
  if (hang <= 0) return null
  const sway = t < LEAP ? Math.sin((t - 1) * 2.4) * 2.5 : 0
  // 落ちて 地面に ころがる
  const groundY = GROUND - 1.5
  const y = lerp(mouth[1] + 4.5, groundY, fallP)
  const x = lerp(mouth[0], mouth[0] - 6, fallP)
  const angle = lerp(-90, 8, fallP)
  const string = fallP <= 0
  return (
    <>
      {string && <path d={`M${mouth[0]} ${31.2 + netSag(t) * 3} L${mouth[0] + sway * 0.3} ${mouth[1]}`} stroke={ROPE} strokeWidth="0.7" />}
      <Fish x={x + sway * 0.3} y={y} angle={angle + sway} size={1.3 * hang} />
    </>
  )
}

/** なみだ(ねこ の 目から ぽろぽろ) */
function Tears({ t }: { readonly t: number }) {
  const show = during(t, SORRY, INK + 0.2, 0.3)
  if (show <= 0) return null
  const c = catCaught(t)
  const m = mouthPoint(c)
  const h = [m[0] + c.dir * 1.5, m[1] - 2] as const
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.5].map((o) => {
        const p = ((t + o) % 1) / 1
        return <ellipse key={o} cx={h[0] - 1.5 + o * 1.5} cy={h[1] + 8 + p * 9} rx="0.8" ry="1.2" opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const cat = catAt(t)
  const sweat = during(t, CAUGHT + 0.2, SORRY + 0.4, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 14]} clouds={[]} />
        <Eave t={t} />
        <Rack t={t} />
        <DryingFish t={t} />
        <HangingFish t={t} />
        <Layer opacity={span(t, SNEAK - 0.5, SNEAK - 0.2)}>
          <Cat {...cat} />
        </Layer>
        <NetPicture t={t} />
        <Notice x={cat.x - 1} y={cat.y - 8} r={5} show={during(t, NOTICE + 0.05, TURN + 0.15, 0.1)} dir={1} />
        <Sweat t={t} x={cat.x + 4} y={cat.y - 10} show={sweat} dir={1} />
        <Tears t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'たなと あみが できる', sound: 'pop' },
    { at: SNEAK, label: 'ねこが こっそり あるいてくる' },
    { at: JUMP, label: 'たなに とびのって、魚を ぱくり', sound: 'pop' },
    { at: LEAP, label: '上の 魚に とびつく' },
    { at: CAUGHT, label: 'あみに かかった！', sound: 'pop' },
    { at: SORRY, label: 'ごめんなさい…' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '罪 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
