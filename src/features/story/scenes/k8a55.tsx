/*
 * 評(ひょうか): えの コンテスト。せんせいが どの えも こうへいに 見て、ことばで ほめる。
 *
 * ほね(画と絵の対応)
 *   言 … ことば
 *     1画目(てん)   … ほめことば の 上に ぴかっと ひかる 星
 *     2・3・4画目   … ほめことば の ふきだし の 3本の 行(せんせいが 話すと 左から 書かれる)
 *     5・6・7画目   … イーゼル に のせた、女の子の えの わく(口)
 *   平 … たいらに ならんだ えと せんせい
 *     8画目(一)     … かべに かざった 大きな ぬの の 上の ぼう
 *     9・10画目     … ぬの の すみ から さがる 赤い ひも(はなかざり)
 *     11画目(一)    … かべに わたした ひも。3まいの えが 同じ たかさ に ぶらさがる(たいら)
 *     12画目(丨)    … せんせい の どう と あし
 *
 * ながれ
 *   きょうしつ の かべに ぬの と ひもが かかり、えが ならぶ → 女の子は えを イーゼル に のせて どきどき
 *   → せんせいが あるいてきて、えを 1まいずつ、同じ だけ 見る(右の 3まい と イーゼル の え)
 *   → 見おわって にっこり。「すてきね」と ことばで ほめる(ふきだし に 3行)
 *   → 女の子は 大よろこびで とびはねる → ほね が ひかって、絵が うすくなり、字「評」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Room, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '評'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.3
/** せんせい が えを 1まいずつ 見る(同じ 長さ ずつ) */
const LOOK_LEN = 0.5
const LOOK_A = 2.4
const LOOK_EASEL = 2.95
const TURN_RIGHT = 3.45
const LOOK_B = 3.85
const LOOK_C = 4.35
const TURN_LEFT = 4.85
const PRAISE = 5.3
const CHEER = 6.1
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const FLOOR = 86
/** せんせい の こし の x(どう と あし が 12画目) */
const TEACHER_X = 72
const TEACHER_H = 58
/** 女の子 の 場所(イーゼル の すぐ 右) */
const GIRL_X = 50
const GIRL_H = 44

const WOOD = '#a5764b'
const ROPE = '#c79a62'
const CLOTH = '#fff0b8'
const RIBBON = '#e5463b'
const PAPER = '#fffdf4'
const WORD = '#f07f9e'

/** 見る じゅんばん と 時間(どの えも 同じ 長さ) */
const LOOKS_AT = [LOOK_A, LOOK_EASEL, LOOK_B, LOOK_C] as const

/** ちいさな 星(見ている しるし) */
function Star({ x, y, show, size = 3 }: { readonly x: number; readonly y: number; readonly show: number; readonly size?: number }) {
  if (show <= 0) return null
  const s = size * (0.6 + 0.4 * show)
  return <path d="M0 -1 L0.28 -0.3 L1 0 L0.28 0.3 L0 1 L-0.28 0.3 L-1 0 L-0.28 -0.3 Z" fill={PALETTE.notice} opacity={show} transform={`translate(${x} ${y}) scale(${s})`} />
}

/** 小さな えの なか。kind で 絵が かわる(どれも 同じ 大きさ) */
function Art({ kind, x, y, w, h }: { readonly kind: 'sun' | 'flower' | 'house'; readonly x: number; readonly y: number; readonly w: number; readonly h: number }) {
  const cx = x + w / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={kind === 'house' ? '#cfe9fb' : '#bfe6ff'} />
      <path d={`M${x} ${y + h} L${x} ${y + h * 0.68} Q${cx} ${y + h * 0.5} ${x + w} ${y + h * 0.68} L${x + w} ${y + h} Z`} fill={PALETTE.leafLight} />
      {kind === 'sun' && <circle cx={x + w * 0.68} cy={y + h * 0.28} r={w * 0.17} fill={PALETTE.sun} />}
      {kind === 'flower' && (
        <>
          <path d={`M${cx} ${y + h * 0.9} V${y + h * 0.5}`} stroke={PALETTE.leafDark} strokeWidth={w * 0.07} />
          <circle cx={cx} cy={y + h * 0.4} r={w * 0.17} fill={PALETTE.heart} />
          <circle cx={cx} cy={y + h * 0.4} r={w * 0.07} fill={PALETTE.sun} />
        </>
      )}
      {kind === 'house' && (
        <>
          <rect x={cx - w * 0.2} y={y + h * 0.5} width={w * 0.4} height={h * 0.3} fill={PALETTE.wall} />
          <path d={`M${cx - w * 0.26} ${y + h * 0.5} L${cx} ${y + h * 0.28} L${cx + w * 0.26} ${y + h * 0.5} Z`} fill={PALETTE.roof} />
        </>
      )}
    </g>
  )
}

/** ひもに さがる え(上の 2本の ひも で つるす) */
function HangingArt({ t, x, w, h, kind, at, glance }: { readonly t: number; readonly x: number; readonly w: number; readonly h: number; readonly kind: 'sun' | 'flower' | 'house'; readonly at: number; readonly glance: number }) {
  const pop = Math.max(0, span(t, at, at + 0.4, backOut))
  if (pop <= 0) return null
  // 見られている あいだ、ちょっと はずむ(どの えも 同じ)
  const bounce = Math.sin(glance * Math.PI) * 0.05
  const top = 60
  return (
    <Layer scale={pop * (1 + bounce)} origin={[x + w / 2, top]}>
      <path d={`M${x + w * 0.2} 58.8 L${x + w * 0.2} ${top + 1} M${x + w * 0.8} 58.2 L${x + w * 0.8} ${top + 1}`} stroke={ROPE} strokeWidth="0.7" />
      <rect x={x - 1} y={top} width={w + 2} height={h + 2} rx="0.8" fill={PAPER} />
      <Art kind={kind} x={x} y={top + 1} w={w} h={h} />
      <circle cx={x + w * 0.2} cy={58.8} r="0.9" fill={RIBBON} />
      <circle cx={x + w * 0.8} cy={58.2} r="0.9" fill={RIBBON} />
    </Layer>
  )
}

/** かべ: ぬの・ぼう・ひも(8・9・10・11画目) */
function WallDecor({ t }: SceneProps) {
  const cloth = span(t, 0.0, 0.6, backOut)
  const tassel = span(t, 0.4, 0.8, backOut)
  const rope = span(t, 0.3, 0.8, easeOut)
  return (
    <>
      <Layer scaleY={cloth} origin={[72, 18]}>
        <path d="M53 18 L91 18 L91 32.5 Q72 29 53 32.5 Z" fill={CLOTH} />
        <path d="M58 24 L59 22 L60 24 L62 24.6 L60.4 25.8 L61 28 L59 26.8 L57 28 L57.6 25.8 L56 24.6 Z M84 24 L85 22 L86 24 L88 24.6 L86.4 25.8 L87 28 L85 26.8 L83 28 L83.6 25.8 L82 24.6 Z" fill="#ffd24a" opacity="0.85" />
        <Bone char={CHAR} n={8} color={WOOD} width={3.2} />
      </Layer>
      <Layer scale={tassel} origin={[55, 35]}>
        <Bone char={CHAR} n={9} color={RIBBON} width={2.4} />
        <circle cx="52.8" cy="34" r="2.8" fill={RIBBON} />
        <circle cx="52.8" cy="34" r="1.1" fill="#ffd24a" />
      </Layer>
      <Layer scale={tassel} origin={[90, 30]}>
        <Bone char={CHAR} n={10} color={RIBBON} width={2.4} />
        <circle cx="91" cy="29.8" r="2.8" fill={RIBBON} />
        <circle cx="91" cy="29.8" r="1.1" fill="#ffd24a" />
      </Layer>
      <Layer scaleX={rope} origin={[47, 58]}>
        <Bone char={CHAR} n={11} color={ROPE} width={1.5} />
      </Layer>
    </>
  )
}

/** イーゼル と 女の子の え(5・6・7画目が わく) */
function Easel({ t, glance }: { readonly t: number; readonly glance: number }) {
  const pop = Math.max(0, span(t, 0.2, 0.7, backOut))
  const bounce = Math.sin(glance * Math.PI) * 0.04
  return (
    <Layer scale={pop * (1 + bounce)} origin={[30, 96]}>
      {/* あし(3本) */}
      <path d="M21 89 L14 96 M39 86 L45 96 M30 88 L31 96" stroke={WOOD} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22 70 L39.5 68 L39 85.5 L22.5 88 Z" fill={PAPER} />
      <Art kind="sun" x={23} y={71} w={15.5} h={14} />
      <Bone char={CHAR} n={5} color={WOOD} width={2.6} />
      <Bone char={CHAR} n={6} color={WOOD} width={2.6} />
      <Bone char={CHAR} n={7} color={WOOD} width={2.6} />
    </Layer>
  )
}

/** ふきだし: 3行の ほめことば(2・3・4画目)と 星(1画目) */
function Praise({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const pop = Math.max(0, span(t, PRAISE, PRAISE + 0.4, backOut))
  if (pop <= 0) return null
  const lines = [2, 3, 4].map((n, i) => ({ n, p: span(t, PRAISE + 0.3 + i * 0.28, PRAISE + 0.65 + i * 0.28, easeOut) }))
  const twinkle = span(t, PRAISE + 0.2, PRAISE + 0.5, backOut)
  return (
    <>
      {/* ことば が せんせい の 口から ふきだし へ とんでいく しるし */}
      <g opacity={during(t, PRAISE - 0.05, PRAISE + 1.4, 0.2)} fill="none" stroke={WORD} strokeWidth="0.9" strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${mouth[0] - 3 - i * 3.2} ${mouth[1] - 2.4 - i * 0.2} q-1.6 2.4 0 4.8`} opacity={0.5 + 0.5 * Math.abs(wave(t - i * 0.15, 0.5))} />
        ))}
      </g>
      <Layer scale={pop} origin={[44, 44]}>
        <path d="M10 26 Q8 26 8 28.5 L8 56.5 Q8 59 10.5 59 L38 59 L47 53 L45.5 60 Q45.5 59 44.5 59 Q47.5 59 47.5 56.5 L47.5 28.5 Q47.5 26 45 26 Z" fill="#ffffff" stroke={WORD} strokeWidth="0.9" strokeLinejoin="round" />
        {lines.map(({ n, p }) => (
          <Layer key={n} scaleX={Math.max(0.001, p)} origin={[12, 45]}>
            <Bone char={CHAR} n={n} color={WORD} width={2.2} />
          </Layer>
        ))}
        <Layer scale={Math.max(0, twinkle)} origin={[29, 18]}>
          <Bone char={CHAR} n={1} color={PALETTE.notice} width={3} />
        </Layer>
      </Layer>
    </>
  )
}

/** 見る しゅんかん 0〜1(その え だけ) */
function glanceOf(t: number, at: number): number {
  return span(t, at, at + LOOK_LEN)
}

/** せんせい の 場所と かっこう */
function teacherAt(t: number) {
  const walking = walk(t, { from: 130, to: TEACHER_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: TEACHER_H, armSwing: 16 })
  if (t < WALK_TO) return { ...walking, face: 'normal' as const, pose: { ...walking.pose, torso: 2 } as PersonPose }
  // 右の えを 見る ために 右を むき、見おわって 左へ もどる
  const turn = t < TURN_LEFT - 0.05 ? (t < TURN_RIGHT - 0.05 ? {} : turnAround(t, TURN_RIGHT, 'left', 'right')) : turnAround(t, TURN_LEFT, 'right', 'left')
  const facing = t < TURN_RIGHT - 0.05 ? ('left' as const) : t < TURN_LEFT - 0.05 ? ('right' as const) : ('left' as const)
  // 見る とき、あたまを ちょっと さげる(どの えも おなじ)
  const nod = LOOKS_AT.reduce((sum, at) => sum + Math.sin(glanceOf(t, at) * Math.PI) * 7, 0)
  const speak = during(t, PRAISE, CHEER + 0.5, 0.2)
  const hang = { swing: 3, bend: 10 }
  const gesture = mixLimb(hang, { swing: 38 + wave(t, 0.6) * 6, bend: 70 }, speak)
  const pose: PersonPose = { rightArm: gesture, leftArm: hang, torso: 1, head: nod - speak * 2 }
  const face = t < PRAISE ? ('normal' as const) : t < PRAISE + 1.4 ? ('joy' as const) : ('smile' as const)
  return { ...walking, facing, ...turn, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const teacher = teacherAt(t)
  const rig = personRig({ ...teacher, y: GROUND, build: 'adult', height: TEACHER_H })
  const head = rig.world.head
  const mouth: readonly [number, number] = [head[0] - 4.2, head[1] + 2.6]

  // 女の子: どきどき → びっくり → 大よろこびで とびはねる
  const joy = span(t, CHEER, CHEER + 0.4, easeOut)
  const hop = Math.abs(Math.sin(span(t, CHEER, CHEER + 1.6) * Math.PI * 3)) * 6 * (1 - span(t, CHEER + 1.3, CHEER + 1.7))
  const hang = { swing: 4, bend: 10 }
  const up = { swing: 160, bend: 8 }
  const nervous = t < PRAISE ? wave(t, 0.5) * 1.2 : 0
  const girlPose: PersonPose = { leftArm: mixLimb(hang, up, joy), rightArm: mixLimb(hang, up, joy), torso: 3 + nervous, head: t < PRAISE ? 4 : -4 }
  const girlFace = t < PRAISE ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  const girlHead = personRig({ x: GIRL_X, y: GROUND, build: 'child', height: GIRL_H, facing: 'right', pose: girlPose }).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={FLOOR} window={null} />
        <WallDecor t={t} />
        <HangingArt t={t} x={56} w={9} h={11} kind="flower" at={0.7} glance={glanceOf(t, LOOK_A)} />
        <HangingArt t={t} x={80} w={9} h={11} kind="house" at={0.85} glance={glanceOf(t, LOOK_B)} />
        <HangingArt t={t} x={91} w={9} h={11} kind="sun" at={1.0} glance={glanceOf(t, LOOK_C)} />
        <Easel t={t} glance={glanceOf(t, LOOK_EASEL)} />
        {/* 見ている しるし(どの えも おなじ 長さ) */}
        <Star x={60.5} y={55.3} show={during(t, LOOK_A, LOOK_A + LOOK_LEN, 0.1)} />
        <Star x={30.5} y={64.5} show={during(t, LOOK_EASEL, LOOK_EASEL + LOOK_LEN, 0.1)} />
        <Star x={84.5} y={55.3} show={during(t, LOOK_B, LOOK_B + LOOK_LEN, 0.1)} />
        <Star x={95.5} y={55.3} show={during(t, LOOK_C, LOOK_C + LOOK_LEN, 0.1)} />
        {/* 女の子 */}
        <Layer opacity={span(t, 0.1, 0.4)}>
          <Person x={GIRL_X} y={GROUND} build="child" height={GIRL_H} facing="right" look={LOOKS.girl} face={girlFace} pose={girlPose} lift={hop} hairSway={t >= CHEER ? wave(t, 0.4) * 10 : 0} />
          <Sweat t={t} x={girlHead[0] - 1} y={girlHead[1] - 6} show={during(t, 1.2, PRAISE - 0.2, 0.3)} dir={1} />
          <Hearts t={t} x={girlHead[0] + 9} y={girlHead[1] - 4} show={during(t, CHEER + 0.2, INK - 0.1, 0.3)} />
        </Layer>
        {/* せんせい(1か所 だけ で 描く) */}
        <Person {...teacher} y={GROUND} build="adult" height={TEACHER_H} look={LOOKS.woman} />
        <Praise t={t} mouth={mouth} />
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
    { at: 0, label: 'かべに ぬのと えが ならぶ', sound: 'pop' },
    { at: WALK_FROM, label: 'せんせいが あるいてくる' },
    { at: LOOK_A, label: 'どの えも 同じ だけ 見る' },
    { at: PRAISE, label: 'ことばで ほめる', sound: 'pop' },
    { at: CHEER, label: '大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '評 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

