/*
 * 局(きょく): やねの 下の まどぐちで、てがみを だす。ゆうびんきょくの「きょく」。
 *
 * ほね(画と絵の対応)
 *   1画目(おれ) … 屋根の 上の ふち(右はしは かどで 下へ おりる)
 *   2画目(一)   … 屋根の 下の ふち(ひさし)
 *   3画目(ノ)   … 建物の 左がわの かべの かど(ななめに 見える 横がわ)
 *   4画目(勹)   … 建物の 手前の かべの かざり わく(上と 右がわ、足もとで くるっと まがる)
 *   5・6・7画目 … まどぐち(口の かたち。てがみを 入れる あな)
 *
 * ながれ
 *   ゆうびんきょくが たつ → 子が てがみを だいじに もって あるいてくる(どきどき)
 *   → まどぐちの まえで 立ち止まり、そっと てがみを さしこむ
 *   → すっと すいこまれる → ほっとして 大よろこび(ハートが ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「局」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '局'

/** くぎり の時間(秒) */
const COME = 1.0
const ARRIVE = 2.7
/** てがみを さしこむ */
const REACH = 3.1
const PUSH = 3.7
const POSTED = 4.4
const CHEER = 4.7
const INK = 6.0
const DONE = 8.9
const DURATION = 9.5

const GROUND = 96
/** 子の こし の x(まどぐち の 右がわ に 立つ) */
const KID_X = 74
const KID_HEIGHT = 40
/** てがみを さしこむ 手の 高さ と、まどぐち の 右の ふち */
const HAND_Y = 69
const SLOT_RIGHT = 66.5
const HAND_FAR = 68.5
const HAND_IN = 62
const LETTER_W = 7.5

const WALL = '#fde7c8'
const WALL_SIDE = '#e9c996'
const ROOF = '#d9534f'
const ROOF_DARK = '#a8403d'
const HOLE = '#3b2a22'

/** ゆうびんきょく。かべ が のびて、屋根が ぽん と のる */
function PostOffice({ t }: SceneProps) {
  const wall = span(t, 0, 0.55, backOut)
  const roof = span(t, 0.35, 0.95, backOut)
  const mark = span(t, 0.9, 1.2)
  return (
    <>
      <ellipse cx="55" cy="95.4" rx={42 * wall} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0, wall)} origin={[55, 94]}>
        {/* 左の 横がわ(3画目 の ふち)→ 手前の かべ → まどぐち → 手前の かざり わく */}
        <path d="M32.4 18.7 L15.5 87.3 L33 94 L33 30 Z" fill={WALL_SIDE} />
        <rect x="33" y="30" width="57" height="64" rx="1.5" fill={WALL} />
        <rect x="34.5" y="86" width="55" height="8" fill="#e6d3b3" />
        <Bone char={CHAR} n={3} color="#c79a62" width={2} />
        <Bone char={CHAR} n={4} color="#d8b27a" width={2.4} />
        {/* まどぐち */}
        <rect x="39.5" y="62" width="27.5" height="16.5" rx="2" fill={HOLE} />
        <rect x="42" y="64" width="22.5" height="3" rx="1" fill="#5b4132" />
        <Bone char={CHAR} n={5} color="#8a5a3a" width={1.8} />
        <Bone char={CHAR} n={6} color="#8a5a3a" width={1.8} />
        <Bone char={CHAR} n={7} color="#8a5a3a" width={1.8} />
        {/* ドア の かわりの ひくい だんと、花ばち */}
        <rect x="70" y="84" width="14" height="2.4" rx="1.2" fill="#c9b894" />
      </Layer>
      <Layer y={-(1 - Math.min(1, roof)) * 34} opacity={Math.min(1, roof * 3)}>
        <rect x="29" y="12.6" width="54" height="21" rx="2.4" fill={ROOF} />
        <rect x="29" y="28.6" width="54" height="5" rx="2" fill={ROOF_DARK} />
        <Bone char={CHAR} n={1} color={ROOF_DARK} width={2.8} />
        <Bone char={CHAR} n={2} color={ROOF_DARK} width={2.4} />
        {/* 〒 の しるし */}
        <g opacity={mark}>
          <circle cx="55" cy="22.4" r="6.2" fill="#ffffff" />
          <path d="M51.6 20.2 H58.4 M52.2 22.6 H57.8 M55 22.6 V27.2" fill="none" stroke={ROOF} strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </Layer>
    </>
  )
}

/** てがみ(うら がわ に ハート。だいすきな 人 への てがみ) */
function Letter({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x - LETTER_W} ${y - 2.4})`}>
      <rect width={LETTER_W} height="4.8" rx="0.6" fill="#ffffff" stroke="#c9c2b6" strokeWidth="0.35" />
      <path d={`M0.3 0.4 L${LETTER_W / 2} 2.8 L${LETTER_W - 0.3} 0.4`} fill="none" stroke="#c9c2b6" strokeWidth="0.35" />
      <path d="M0 0.8 C-1.3 -0.1 -0.7 -1 0 -0.4 C0.7 -1 1.3 -0.1 0 0.8 Z" fill={PALETTE.heart} transform={`translate(${LETTER_W / 2} 3.6) scale(0.9)`} />
    </g>
  )
}

/** 子の 場所と かっこう と てがみ の 手 */
function kidAt(t: number) {
  const w = walk(t, { from: 134, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  // 手: だいじに むねの まえ → まどぐち へ のばす → さしこむ → ひく
  const carry: LimbAngles = { swing: 42, bend: 78 }
  const reach = span(t, REACH, PUSH - 0.1, easeInOut)
  const push = span(t, PUSH, POSTED - 0.1, easeInOut)
  const back = span(t, POSTED, POSTED + 0.5, easeInOut)
  const handX = mix(t, PUSH, POSTED - 0.1, HAND_FAR, HAND_IN, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.5, easeOut)
  const aimed = push > 0 ? ([handX, HAND_Y] as const) : ([HAND_FAR, HAND_Y] as const)
  const post = mixLimb(carry, { to: [aimed[0], aimed[1]] }, reach)
  const retreat = mixLimb(post, { swing: 18, bend: 20 }, back)
  const right = mixLimb(retreat, { swing: 150, bend: 14 }, cheer)
  const left = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150 + wave(t, 0.4) * 8, bend: 14 }, cheer)
  const walking = t < ARRIVE
  const face: Expression = t < REACH ? 'worried' : t < POSTED ? 'normal' : t < CHEER ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.6 * during(t, CHEER, INK - 0.3, 0.15)
  return {
    ...w,
    y: GROUND,
    build: 'child' as const,
    height: KID_HEIGHT,
    look: LOOKS.girl,
    face,
    lift: hop,
    pose: { ...w.pose, rightArm: right, leftArm: walking ? (w.pose.leftArm ?? left) : left, head: t < REACH ? 6 : 0 },
  }
}

/** ほっと ひといき の 「ふう」の あせ。あるいている とちゅう の どきどき */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const letterOn = t < POSTED + 0.2
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const birdP = span(t, 3.4, 5.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[6, 24, 100]} />
        <PostOffice t={t} />
        <Bird x={118 - birdP * 120} y={10 + Math.sin(birdP * 5) * 2.4} t={t} flying size={0.8} />
        <Person {...kid} />
        {letterOn && (
          <>
            <clipPath id="k5c40-slot-clip">
              <rect x={SLOT_RIGHT} y="0" width="60" height="109" />
            </clipPath>
            <g clipPath={t >= PUSH ? 'url(#k5c40-slot-clip)' : undefined}>
              <Letter x={hand[0] + 0.8} y={hand[1]} />
            </g>
          </>
        )}
        <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, COME + 0.3, ARRIVE + 0.4, 0.2)} />
        <Hearts t={t} x={53} y={56} show={during(t, POSTED, INK - 0.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'ゆうびんきょくが たつ', sound: 'pop' },
    { at: COME, label: '子が てがみを もって あるいてくる' },
    { at: REACH, label: 'まどぐちへ そっと てがみを だす', sound: 'pop' },
    { at: POSTED, label: 'てがみが とどけられて、ほっとする', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '局 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
