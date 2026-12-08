/*
 * 仏(ほとけ): えんそくで 大きな 大仏さまを 見上げて、そっと 手を あわせる。
 *
 * ほね(画と絵の対応)
 *   亻(ひと)
 *     1画目(ノ)  … 見上げて ゆびさす うで の むき(おどろいて 大仏さまを さす)
 *     2画目(丨)  … 生徒の どう と あし
 *   厶(む)  … 大仏さま
 *     3画目      … 大仏さまの ひだりがわ の すそ(あたま から ひざ まで)と、すわった ひざの よこ線
 *     4画目      … 大仏さまの みぎがわ の すそ
 *
 * ながれ
 *   大仏さまが 見えてくる → リュックの 生徒が あるいてくる(えんそくで うきうき)
 *   → 大仏さまに 気づいて びっくり、見上げて ゆびさす
 *   → うで を おろして、そっと 手を あわせる(あたまを 少し さげる)→ 大仏さまが ふわっと ひかる
 *   → ほね が ひかって、絵が うすくなり、字「仏」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, Person, personRig, walk, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '仏'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 2.8
const LOOK = 3.0
const POINT_UP = 3.5
const LOWER = 5.0
const PRAY = 5.6
const INK = 7.2
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 生徒(こし)の x。どう と あし が 2画目に のる */
const STAND_X = 29.8
const HEIGHT = 51

/** 大仏さまの 色(ブロンズ いろ) */
const BUDDHA = { body: '#c9b27a', shade: '#a8915a', stone: '#b9ada0', stoneDark: '#9b8f84', hair: '#5d6b7a' } as const
/** 大仏さまの まんなか の x */
const BUDDHA_X = 71

/** 手を あわせる 場所(むね の まえ) */
const PRAYER: readonly [number, number] = [37.5, 66]
/** 見上げて さす 先 */
const POINT_AT: readonly [number, number] = [48, 36]
const HANG: Limb = { swing: 3, bend: 8 }

/** 大仏さま。すわって、ひざの 上で 手を くむ。あたま・かた・ひざ の ふち が 3・4画目に そう */
function Buddha({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0.1, 1.3, backOut))
  // 手を あわせたとき、ふわっと あたたかく ひかる
  const aura = during(t, PRAY + 0.3, INK + 0.4, 0.8)
  const glowPulse = 1 + wave(t, 1.6) * 0.04
  return (
    <Layer scale={grow} origin={[BUDDHA_X, GROUND]}>
      {/* うしろの ひかり(こうはい) */}
      <circle cx={BUDDHA_X} cy="33" r={17 * glowPulse} fill="#ffe9a0" opacity={0.18 + aura * 0.5} />
      {/* だいざ(石の だん と はすの花の だい) */}
      <path d="M42 97.5 L42 92 Q42 90.5 44 90.5 L98 90.5 Q100 90.5 100 92 L100 97.5 Z" fill={BUDDHA.stoneDark} />
      <path d="M45 91 L45 84 Q45 82.6 47 82.6 L95 82.6 Q97 82.6 97 84 L97 91 Z" fill={BUDDHA.stone} />
      {/* 体(ひざ から かた へ) */}
      <path d="M46.5 83 Q46 80 49 74 Q58 54 62 42 Q62.5 38 66 38 L76 38 Q79.5 38 80 42 Q85 56 94 72 Q97 79 97 83 Z" fill={BUDDHA.body} />
      {/* ひだりがわ は ひかげ */}
      <path d="M46.5 83 Q46 80 49 74 Q56 58 61 44 L68 44 Q64 60 64 83 Z" fill={BUDDHA.shade} opacity="0.55" />
      {/* むね の えり と ころも の ひだ */}
      <path d="M66 41 Q71 53 77 41" fill="none" stroke={BUDDHA.shade} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M52 77 Q70 85 92 75" fill="none" stroke={BUDDHA.shade} strokeWidth="1.1" strokeLinecap="round" />
      {/* ひざ の 上で くんだ 手 */}
      <ellipse cx="72" cy="70" rx="7" ry="3.4" fill="#d8c38c" />
      <ellipse cx="70.5" cy="70.5" rx="3.6" ry="2.1" fill={BUDDHA.body} />
      {/* あたま: 耳たぶ → 顔 → ぱんち(かみ)→ にく けい */}
      <ellipse cx="60.8" cy="32" rx="1.9" ry="4.4" fill={BUDDHA.body} />
      <ellipse cx="81" cy="32" rx="1.9" ry="4.4" fill={BUDDHA.body} />
      <circle cx={BUDDHA_X} cy="30" r="9.6" fill={BUDDHA.body} />
      <path d="M61.6 29 Q61.5 20 71 20 Q80.5 20 80.4 29 Q71 25 61.6 29 Z" fill={BUDDHA.hair} />
      <circle cx={BUDDHA_X} cy="18.6" r="3.2" fill={BUDDHA.hair} />
      <circle cx="71" cy="25.6" r="0.9" fill="#f6e7b3" />
      <path d="M66.2 31 q1.8 1.1 3.4 0 M72.6 31 q1.8 1.1 3.4 0" fill="none" stroke="#6b5a3a" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M69.4 35.6 q1.6 1 3.2 0" fill="none" stroke="#8a5a3f" strokeWidth="0.8" strokeLinecap="round" />
    </Layer>
  )
}

/** 生徒の 場所と かっこう。あるく → 見上げて ゆびさす → 手を あわせる */
function studentAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'closed' | 'normal' } {
  const walking = walk(t, { from: STAND_X - 45, to: STAND_X, start: WALK_START, end: WALK_END, build: 'teen', height: HEIGHT, armSwing: 26 })
  const look = span(t, LOOK, LOOK + 0.45, easeInOut)
  const point = span(t, POINT_UP, POINT_UP + 0.5, easeOut)
  const lower = span(t, LOWER, LOWER + 0.5, easeInOut)
  const pray = span(t, PRAY - 0.4, PRAY + 0.4, easeInOut)
  const bow = span(t, PRAY, PRAY + 0.6, easeInOut)
  // ゆびさす うで(てまえ=ひだり)→ おろして → むね の まえ へ
  const rise = mixLimb(HANG, { to: POINT_AT }, point)
  const leftArm: Limb = mixLimb(mixLimb(rise, HANG, lower), { to: PRAYER }, pray)
  // むこう の うで(みぎ)は 手を あわせる ときだけ あげる
  const rightArm: Limb = mixLimb(HANG, { to: PRAYER }, pray)
  const standing: PersonPose = {
    leftArm,
    rightArm,
    // 見上げる(あたま が うしろ へ)→ あわせる とき は 少し うつむく
    head: -14 * look * (1 - bow) + 7 * bow,
    torso: -3 * look * (1 - bow) + 6 * bow,
  }
  const arrived = t >= WALK_END
  const face = t < LOOK ? 'smile' : t < LOWER ? 'surprised' : t < PRAY ? 'normal' : 'closed'
  return { ...walking, y: GROUND, pose: arrived ? standing : walking.pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const student = studentAt(t)
  const head = personRig({ ...student, build: 'teen', height: HEIGHT }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 見上げる あいだ 目線 も 上へ。手を あわせる と きは とじる
  const gazeY = -1 * span(t, LOOK, LOOK + 0.3) * (1 - span(t, LOWER, LOWER + 0.4))
  // 小鳥が 大仏さまの 上を とおる
  const fly = span(t, 4.2, 7.0)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Buddha t={t} />
        <Person
          {...student}
          build="teen"
          height={HEIGHT}
          facing="right"
          look={{ ...LOOKS.student, hat: 'school' }}
          pack="rucksack"
          gazeY={gazeY}
        />
        <Notice x={head[0] - 3} y={head[1] - 8} r={4} show={during(t, LOOK, LOOK + 0.9, 0.15)} dir={-1} />
        {fly > 0 && fly < 1 && <Bird x={118 - fly * 130} y={14 + Math.sin(fly * 6) * 3} t={t} flying facing="left" size={0.8} />}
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
    { at: 0, label: '大仏さまが 見えてくる', sound: 'pop' },
    { at: WALK_START, label: 'えんそくで 生徒が あるいてくる' },
    { at: LOOK, label: 'おおきな 大仏さまを 見上げる', sound: 'pop' },
    { at: PRAY, label: 'そっと 手を あわせる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '仏 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
