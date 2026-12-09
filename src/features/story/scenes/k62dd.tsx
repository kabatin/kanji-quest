/*
 * 拝(おがむ): 神社で、りょうての ひらを ぴたっと あわせて おがむ。
 *
 * ほね(画と絵の対応)
 *   1・3画目  … 子の りょうて(むねの まえで あわさる うで)
 *   2画目(丨) … その子の からだ
 *   4画目(一) … 社の やね
 *   5画目(一) … 社の まえの よこ木(のきの した)
 *   6画目(一) … さいせんばこ の ふち
 *   7画目(一) … 社の だい(石の だんの ふち)
 *   8画目(丨) … 社の まんなかに さがる すず の つな
 *
 * ながれ
 *   社が たつ → こまった かお の 子が あるいてくる
 *   → つなを ひいて すずを ならす → りょうてを むねの まえで あわせる
 *   → ふかく おじぎ → ほっと にっこり → ほね が ひかって、絵が うすくなり、字「拝」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Sigh, shade, walk, type PersonPose } from '../sceneFigures'

const CHAR = '拝'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** つなを ひく */
const PULL = 2.7
/** りょうてを あわせる */
const CLAP = 4.1
/** おじぎ */
const BOW = 4.9
const RISE = 6.1
const INK = 6.9
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const GIRL_X = 57
const GIRL_HEIGHT = 44
/** すず の つな の x と、つなが さがる もとの y */
const ROPE_X = 70
const ROPE_TOP = 26
/** つなを にぎる 手の 高さ */
const GRIP: readonly [number, number] = [ROPE_X - 1.5, 67]
/** あわせた 手の 場所(むね の まえ) */
const PRAYER: readonly [number, number] = [65, 70]

/** つなの ゆれ(度)。ひく とき おおきく、そのあと だんだん しずまる */
function ropeSwing(t: number): number {
  const pulled = span(t, PULL, PULL + 0.35, easeOut) * (1 - span(t, PULL + 0.5, PULL + 0.8))
  const echo = during(t, PULL + 0.8, CLAP + 0.6, 0.1) * (1 - span(t, PULL + 0.8, CLAP + 0.6))
  return pulled * -10 + wave(t, 0.5) * 5 * echo
}

/** 社(やしろ)。やね・よこ木・さいせんばこ・石のだん が 4〜7画目 */
function Shrine({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const wood = PALETTE.bark
  return (
    <Layer scaleY={grow} origin={[70, 96]} opacity={span(t, 0, 0.2)}>
      {/* 石の だん(7画目 = ふち) */}
      <rect x="42" y="64" width="56" height="32" rx="1.5" fill="#b9b4aa" />
      <rect x="42" y="64" width="56" height="3.6" rx="1.5" fill="#d8d3c8" />
      <path d="M42 80 H98 M42 88 H98" stroke="#a29d92" strokeWidth="0.8" />
      {/* さいせんばこ(6画目 = うえの ふち) */}
      <rect x="52" y="48" width="38" height="16" fill={shade(wood, 0.82)} />
      <rect x="52" y="47" width="38" height="3.4" rx="1.2" fill={wood} />
      <path d="M57 51 V64 M63 51 V64 M77 51 V64 M83 51 V64" stroke={shade(wood, 0.62)} strokeWidth="0.9" />
      {/* 社の かべ と とびら */}
      <rect x="50" y="22" width="42" height="26" fill="#f1e2c0" />
      <rect x="55" y="35" width="13" height="13" fill={shade(wood, 0.7)} />
      <rect x="72" y="35" width="13" height="13" fill={shade(wood, 0.7)} />
      <rect x="50" y="32" width="42" height="2.6" rx="1" fill={wood} />
      {/* やね(4画目) */}
      <path d="M43 22 L48 11 H92 L97 22 Z" fill="#6f7f8f" />
      <path d="M45 18.5 H95" stroke="#8a9aaa" strokeWidth="1.2" />
      <rect x="41" y="20.4" width="58" height="2.4" rx="1.2" fill={shade('#6f7f8f', 0.8)} />
    </Layer>
  )
}

/** すず と つな(8画目)。つなは すずの したから まっすぐ さがる */
function BellRope({ t }: SceneProps) {
  const appear = span(t, 0.4, 1.0)
  const swing = ropeSwing(t)
  const ring = during(t, PULL + 0.2, PULL + 1.3, 0.2)
  return (
    <Layer opacity={appear}>
      <Layer rotate={swing * 0.5} origin={[ROPE_X, ROPE_TOP]}>
        <circle cx={ROPE_X} cy={ROPE_TOP + 1.2} r="3" fill="#e8b93c" />
        <circle cx={ROPE_X - 0.9} cy={ROPE_TOP + 0.4} r="1" fill="#f7da7a" />
        <rect x={ROPE_X - 3} y={ROPE_TOP + 2.2} width="6" height="1.1" rx="0.5" fill={shade('#e8b93c', 0.75)} />
      </Layer>
      <Layer rotate={swing} origin={[ROPE_X, ROPE_TOP + 4]}>
        <path d={`M${ROPE_X} ${ROPE_TOP + 4} V88`} stroke="#d0453d" strokeWidth="2.2" strokeLinecap="round" />
        <path d={`M${ROPE_X} ${ROPE_TOP + 4} V88`} stroke="#f2f0ec" strokeWidth="0.9" strokeDasharray="1.6 2" />
        <path d={`M${ROPE_X - 1.6} 88 L${ROPE_X + 1.6} 88 L${ROPE_X + 2.4} 93 H${ROPE_X - 2.4} Z`} fill="#d0453d" />
      </Layer>
      {/* すずの おと(よこに ひろがる なみ) */}
      <g opacity={ring} fill="none" stroke="#f0b429" strokeWidth="0.9" strokeLinecap="round">
        <path d="M63 19 Q60.5 24 63 29" />
        <path d="M59 16 Q55 24 59 32" />
        <path d="M77 19 Q79.5 24 77 29" />
        <path d="M81 16 Q85 24 81 32" />
      </g>
    </Layer>
  )
}

/** 子の 場所と かっこう。つな → 合掌 → おじぎ → ほっと */
function girlAt(t: number) {
  const walking = walk(t, { from: -8, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: GIRL_HEIGHT, armSwing: 14 })
  const reach = span(t, ARRIVE, PULL, easeInOut)
  const release = span(t, PULL + 0.9, CLAP, easeInOut)
  const pray = span(t, CLAP - 0.3, CLAP, easeInOut)
  const bow = span(t, BOW, BOW + 0.7, easeInOut) * (1 - span(t, RISE, RISE + 0.6, easeInOut))
  const hand = mixLimb({ to: GRIP }, { to: PRAYER }, release)
  // ひく とき すこし ひじを ひく
  const pull = Math.sin(span(t, PULL, PULL + 0.7) * Math.PI) * 3
  const gripHand: readonly [number, number] = [GRIP[0] - pull, GRIP[1] + pull * 0.5]
  const rightArm = t < PULL + 0.9 ? mixLimb({ swing: 14, bend: 10 }, { to: gripHand }, reach) : hand
  const leftArm = t < PULL + 0.9 ? mixLimb({ swing: 10, bend: 10 }, { to: [GRIP[0] - 3, GRIP[1] + 6] }, reach) : mixLimb({ to: [GRIP[0] - 3, GRIP[1] + 6] }, { to: [PRAYER[0] - 0.6, PRAYER[1] + 0.8] }, pray)
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, torso: 4, head: 6 } : { rightArm, leftArm, torso: bow * 16, head: bow * 8 }
  const face = t < PULL ? 'worried' : t < BOW ? 'normal' : t < RISE ? 'closed' : 'smile'
  return { ...walking, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const flap = Math.min(1, span(t, 5.2, 5.9))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shrine t={t} />
        <BellRope t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...girl} look={{ ...LOOKS.girl }} />
          <Sigh x={51} y={56} p={span(t, RISE + 0.1, RISE + 0.7, easeOut)} show={during(t, RISE + 0.1, RISE + 0.9, 0.2)} />
        </Layer>
        <Layer opacity={span(t, 4.4, 5.0)}>
          <Bird x={94 - flap * 6} y={9} t={t} flying={false} facing="left" size={0.9} />
        </Layer>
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
    { at: 0, label: '社が たつ', sound: 'pop' },
    { at: WALK, label: '子が おまいりに くる' },
    { at: PULL, label: 'つなを ひいて すずを ならす', sound: 'pop' },
    { at: CLAP, label: 'りょうてを むねの まえで ぴたっと あわせる', sound: 'pop' },
    { at: BOW, label: 'ふかく おがむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '拝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
