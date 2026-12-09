/*
 * 幕(まく): がくげいかいの おわり、夕日が しずむ ころ、子が つなを ひいて ぬのの まくを おろす。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … ホールの てんじょうの はり(まくの うえの たかい 木)
 *   2・3画目     … はり から さがる かざりの ふさ
 *   4〜7画目     … 夕日の みえる まど(わく と こうし)。まどの 中で お日さまが しずむ
 *   8画目(一)    … ぶたいの まくを つるす 横ぼう
 *   9・10画目    … まどの 下の かっしゃ から 左右へ のびる つな(左は 子が ひく)
 *   11・13画目   … おりた まくの ひだ(たて の すじ)
 *   12画目       … まくの かざり の おび
 *
 * ながれ
 *   夕日の まど の ホールに、子が ひとり あるいてくる → お日さまが ひくく なって、はっと 気づく
 *   → つなを つかんで ぐっと ひく → ぬのの まくが すうっと おりる
 *   → おわった! と にっこり(ハートが ふわり) → ほね が ひかって、絵が うすくなり、字「幕」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, LOOKS, mixColor, mixLimb, Notice, Person, personRig, Sigh, turnAround, walk, type LimbAngles, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '幕'

/** くぎり の時間(秒) */
const WALK_END = 1.7
const FACE_FRONT = 1.8
/** お日さまが ひくく なって、はっと 気づく */
const NOTICE = 3.0
/** つなを つかむ */
const GRAB = 3.2
/** つなを ひく(まくが おりる) */
const PULL_START = 3.7
const PULL_END = 5.4
const INK = 6.8
const DONE = 9.9
const DURATION = 10.5

const GROUND = 96
const CHILD_X = 22
const CHILD_HEIGHT = 44

/** 左の かっしゃ(9画目の はじまり)と 右の かっしゃ(10画目の はじまり) */
const PULLEY_L: readonly [number, number] = [47.1, 49.6]
const PULLEY_R: readonly [number, number] = [61.3, 52.4]
/** 右の つなの とめ金(10画目の おわり) */
const CLEAT: readonly [number, number] = [93.5, 79]

/** まど(4〜7画目)の 中 */
const WIN = { x: 33.6, y: 28, w: 40, h: 19 }
/** 横ぼう(8画目)の たかさ と ゆか */
const BAR_Y = 57.5
const FLOOR_Y = 93

const WOOD = '#8c5b3c'
const WOOD_DARK = '#6e4528'
const CURTAIN = '#d8504d'
const CURTAIN_DARK = '#b03a3c'
const GOLD = '#f2c14e'
const ROPE = '#e8c98a'

/** 夕日が しずむ 度合い(0 = まだ たかい、1 = しずみきる) */
function sunset(t: number) {
  return span(t, 0.4, 5.6, easeInOut)
}

/** ホールの かべ・ゆか・まど。夕日が しずむと、へや が だんだん だいだい色に そまる */
function Hall({ t }: SceneProps) {
  const s = sunset(t)
  const sky = mixColor('#9fd6f7', '#f59a5b', Math.min(1, s * 1.6))
  const sunY = mix(t, 0.4, 5.6, WIN.y + 8, WIN.y + WIN.h + 7, easeInOut)
  const glow = 0.25 + 0.55 * s
  return (
    <>
      <rect x="0" y="0" width="109" height={FLOOR_Y} fill={mixColor('#f6ecd6', '#f4d2a8', s)} />
      <rect x="0" y={FLOOR_Y} width="109" height={109 - FLOOR_Y} fill={mixColor('#c99a6a', '#b07a52', s)} />
      <rect x="0" y={FLOOR_Y} width="109" height="1.4" fill={WOOD_DARK} opacity="0.35" />
      {/* まどの 外: そら と 夕日(まどの わく の 中だけ) */}
      <clipPath id="k5e55-window">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
      </clipPath>
      <g clipPath="url(#k5e55-window)">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={sky} />
        <circle cx="53.5" cy={sunY} r={11 * glow + 3} fill="#ffe08a" opacity={0.45} />
        <circle cx="53.5" cy={sunY} r="6.4" fill={mixColor('#ffd24a', '#ff8a3d', s)} />
        {/* とおくの おか */}
        <path d={`M${WIN.x} ${WIN.y + WIN.h} L${WIN.x} ${WIN.y + 15} Q50 ${WIN.y + 12} 60 ${WIN.y + 15} T${WIN.x + WIN.w} ${WIN.y + 14} L${WIN.x + WIN.w} ${WIN.y + WIN.h} Z`} fill={mixColor('#8bd69a', '#7a9a5a', s)} />
      </g>
      {/* まど の わく(4〜7画目) と こうし */}
      {[4, 5, 6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={n === 5 || n === 4 ? 2.2 : 1.5} />
      ))}
      {/* ゆうやけ の ひかり が ゆかに ぼんやり のびる */}
      <ellipse cx="53.5" cy="98" rx="30" ry="3" fill="#ffb066" opacity={0.28 * s} />
    </>
  )
}

/** はり(1画目) と ふさ(2・3画目) */
function Beam({ t }: SceneProps) {
  const sway = wave(t, 2.6) * 0.8
  return (
    <>
      <Bone char={CHAR} n={1} color={WOOD_DARK} width={3.2} />
      {[2, 3].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={GOLD} width={1.4} />
          <circle cx={n === 2 ? 42 + sway * 0.3 : 62.7 + sway * 0.3} cy={n === 2 ? 24.4 : 22.6} r="1.9" fill={GOLD} />
        </g>
      ))}
    </>
  )
}

/** 横ぼう(8画目)と、そこから おりる ぬのの まく(11〜13画目が ひだ と おび) */
function Curtain({ t }: SceneProps) {
  const drop = span(t, PULL_START, PULL_END, easeIn)
  // ぬのは 横ぼうから、たてに のびて おりる(はじめ は うえに あつまって いる)
  const top = BAR_Y + 3
  const length = FLOOR_Y + 3.5 - top
  const bundle = 1 - span(t, PULL_START, PULL_START + 0.5)
  const hem = top + length
  return (
    <>
      <Bone char={CHAR} n={8} color={WOOD_DARK} width={2.8} />
      {drop > 0 && (
        <Layer scaleY={Math.max(0.001, drop)} origin={[54.6, top]}>
          <path d={`M35.6 ${top} L73.6 ${top} L73.6 ${hem - 1.5} Q69 ${hem + 1.6} 64.5 ${hem - 1.5} Q59.6 ${hem + 1.6} 55 ${hem - 1.5} Q50 ${hem + 1.6} 45 ${hem - 1.5} Q40.4 ${hem + 1.6} 35.6 ${hem - 1.5} Z`} fill={CURTAIN} />
          <Bone char={CHAR} n={11} color={CURTAIN_DARK} width={2.6} />
          <Bone char={CHAR} n={13} color={CURTAIN_DARK} width={2.6} />
          <Bone char={CHAR} n={12} color={GOLD} width={1.6} />
        </Layer>
      )}
      {/* まくが まだ おりていない あいだ は、横ぼうに ひだを よせて たばねて ある */}
      <g opacity={bundle}>
        <rect x="35.4" y={BAR_Y - 0.5} width="38.4" height="5.6" rx="2" fill={CURTAIN} />
        {[41, 47.5, 54.5, 61.5, 68].map((x) => (
          <path key={x} d={`M${x} ${BAR_Y + 0.4} v3.8`} stroke={CURTAIN_DARK} strokeWidth="1.2" strokeLinecap="round" />
        ))}
      </g>
    </>
  )
}

/** 子が ひく つな(9画目) と、右の つな(10画目)。かっしゃ は まどの 下 */
function Ropes({ end }: { readonly end: readonly [number, number] }) {
  const [ex, ey] = end
  return (
    <>
      <path d={`M${PULLEY_L[0]} ${PULLEY_L[1]} Q${(PULLEY_L[0] + ex) / 2 + 1} ${(PULLEY_L[1] + ey) / 2 + 1.5} ${ex} ${ey + 4}`} fill="none" stroke={ROPE} strokeWidth="1.2" strokeLinecap="round" />
      <path d={`M${PULLEY_R[0]} ${PULLEY_R[1]} Q82 62 ${CLEAT[0]} ${CLEAT[1]}`} fill="none" stroke={ROPE} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx={PULLEY_L[0]} cy={PULLEY_L[1]} r="2.2" fill={WOOD_DARK} />
      <circle cx={PULLEY_L[0]} cy={PULLEY_L[1]} r="0.9" fill={GOLD} />
      <circle cx={PULLEY_R[0]} cy={PULLEY_R[1]} r="2.2" fill={WOOD_DARK} />
      <circle cx={PULLEY_R[0]} cy={PULLEY_R[1]} r="0.9" fill={GOLD} />
      <rect x={CLEAT[0] - 1.6} y={CLEAT[1] - 1.6} width="3.6" height="3.2" rx="1" fill={WOOD_DARK} />
      <circle cx={ex} cy={ey + 4.4} r="1.5" fill={ROPE} />
    </>
  )
}

/** つなを にぎる うで。うえ(そとへ ひらいた)から、ひくと ま下まで おりる(k = 0〜1) */
const gripArm = (k: number): LimbAngles => ({ swing: 140 - 115 * k, bend: 10 })

/** 子の 場所と かっこう と かお */
function childAt(t: number): Placement & { readonly face: 'worried' | 'normal' | 'surprised' | 'strain' | 'joy' } {
  const walking = walk(t, { from: -9, to: CHILD_X, start: 0.4, end: WALK_END, build: 'child', height: CHILD_HEIGHT, armSwing: 20 })
  const pull = span(t, PULL_START, PULL_END, easeInOut)
  const hang = { swing: 6, bend: 8 }
  const reach = span(t, GRAB - 0.3, GRAB + 0.3, easeOut)
  const letGo = span(t, PULL_END + 0.2, PULL_END + 0.7, easeOut)
  const rightArm = t < PULL_START ? mixLimb(hang, gripArm(0), reach) : mixLimb(gripArm(pull), hang, letGo)
  const standing: PersonPose = { rightArm, leftArm: { swing: 8 + pull * 6, bend: 12 }, torso: 0, head: t < NOTICE ? 3 : -2 }
  const walkingNow = t < FACE_FRONT
  const pose = walkingNow ? { ...walking.pose, torso: 4, head: 6 } : standing
  const face = t < NOTICE - 0.4 ? 'worried' : t < GRAB ? 'surprised' : t < PULL_END ? 'strain' : t < PULL_END + 0.2 ? 'normal' : 'joy'
  return { ...walking, ...(walkingNow ? {} : turnAround(t, FACE_FRONT, 'right', 'front')), y: GROUND, pose, face }
}

/** つなの さき(手の いち)。ひく あいだ は 手に ついて おりる */
function ropeEnd(t: number): readonly [number, number] {
  const k = span(t, PULL_START, PULL_END, easeInOut)
  return personRig({ x: CHILD_X, y: GROUND, build: 'child', height: CHILD_HEIGHT, facing: 'front', pose: { rightArm: gripArm(k) } }).world.arms.right.end
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const child = childAt(t)
  const { face, ...person } = child
  const end = ropeEnd(t)
  const appear = span(t, 0.3, 0.7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Hall t={t} />
        <Beam t={t} />
        <Curtain t={t} />
        <Ropes end={end} />
        <Bird x={118 - span(t, 1.0, 4.0) * 130} y={9 + Math.sin(t * 2.2) * 1.5} t={t} flying facing="left" size={0.8} />
        <Layer opacity={appear}>
          <Person {...person} face={face} build="child" height={CHILD_HEIGHT} look={LOOKS.girl} gaze={t < FACE_FRONT + 0.8 ? 0.2 : 1} />
          <Sigh x={CHILD_X + 13} y={57} p={span(t, FACE_FRONT + 0.2, NOTICE - 0.2, easeOut)} show={during(t, FACE_FRONT + 0.2, NOTICE - 0.2, 0.2)} />
          <Notice x={CHILD_X + 7} y={53} r={3.4} show={during(t, NOTICE - 0.4, GRAB + 0.2, 0.15)} />
          <Hearts t={t} x={CHILD_X + 4} y={54} show={during(t, PULL_END + 0.3, INK + 0.3, 0.3)} />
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
    { at: 0, label: '夕日の まどの ホール', sound: 'pop' },
    { at: 0.4, label: '子が あるいてくる' },
    { at: NOTICE, label: 'お日さまが ひくく なって、はっと 気づく', sound: 'pop' },
    { at: PULL_START, label: 'つなを ひくと、ぬのの まくが おりる', sound: 'stroke' },
    { at: PULL_END + 0.2, label: 'おわった! と にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '幕 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
