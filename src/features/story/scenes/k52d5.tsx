/*
 * 動(うごく): おもい 石を、力を こめて おして うごかす。
 *
 * ほね(画と絵の対応)
 *   1〜9画(重)  … どっしり おもい 大きな 石(左がわ いっぱい)
 *   10・11画(力) … 石を おす 人。11画目の ななめの 線 が、まえに かたむいた 人の からだ
 *                    10画目の まがった 線 が、石に のばした うで
 *
 * ながれ
 *   はたけに 大きな 石が ある → 子が あるいてきて「どかそう」と おす → びくとも しない(あせ)
 *   → ひとやすみ して、ぐっと 力を こめて おす → ずずっ と 石が うごく
 *   → 石が どいた あとに、はたけの なえが のびて、子は よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「動」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Field, LOOKS, mixLimb, Person, Sigh, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '動'

/** くぎり の時間(秒) */
const COME = 0.5
const ARRIVE = 2.0
/** ためしに おす(うごかない) */
const TRY = 2.4
const REST = 3.9
/** ぐっと 力を こめて おす */
const PUSH = 4.7
const MOVED = 6.1
const INK = 6.9
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
const HEIGHT = 56
/** 石の まんなか と 大きさ */
const STONE_X = 36
const STONE_Y = 80
const STONE_RX = 21
const STONE_RY = 15
/** 石が ずれる きょり */
const SLIDE = 9
/** 人が たちどまる 足もと(こし の x)。石の みぎ から うで が とどく */
const STAND_X = 64

/** 石の ずれ。ためしでは ぷるっと ゆれるだけ、本番で ずずっ と うごく */
function slideOf(t: number): number {
  return SLIDE * span(t, PUSH + 0.3, MOVED, easeInOut)
}

/** おもい 石。ぷるっ(うごかない)→ ずずっ(うごく) */
function Stone({ t }: SceneProps) {
  const drop = span(t, 0, 0.5, backOut)
  const shake = (during(t, TRY + 0.3, REST - 0.3, 0.2) + during(t, PUSH, PUSH + 0.5, 0.1)) * wave(t, 0.14) * 0.5
  const x = STONE_X - slideOf(t) + shake
  const y = STONE_Y
  return (
    <Layer scale={Math.max(0, drop)} origin={[STONE_X, GROUND]}>
      <ellipse cx={x + 2} cy="97.4" rx={STONE_RX + 3} ry="3" fill="#000000" opacity="0.12" />
      {/* 石の ほんたい。まるい かど、てっぺん が すこし とがった ごつごつ */}
      <path d={`M${x - STONE_RX} ${y + 14} Q${x - STONE_RX - 2} ${y - 4} ${x - 8} ${y - 12} Q${x} ${y - STONE_RY - 3} ${x + 9} ${y - 10} Q${x + STONE_RX + 2} ${y - 3} ${x + STONE_RX} ${y + 14} Q${x} ${y + 18} ${x - STONE_RX} ${y + 14} Z`} fill="#9aa3ad" />
      {/* かげ(した と みぎ) */}
      <path d={`M${x - STONE_RX + 2} ${y + 14} Q${x} ${y + 17.4} ${x + STONE_RX} ${y + 14} Q${x + STONE_RX + 2} ${y - 3} ${x + 9} ${y - 10} Q${x + 14} ${y} ${x + 10} ${y + 10} Q${x} ${y + 13} ${x - STONE_RX + 2} ${y + 14} Z`} fill="#7d8791" />
      {/* ひかり の ハイライト と ひび */}
      <path d={`M${x - 12} ${y - 4} Q${x - 8} ${y - 9} ${x - 2} ${y - 10}`} fill="none" stroke="#d3d9df" strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${x - 6} ${y + 4} l3 3 l-1 4 M${x + 4} ${y + 2} l2.4 2.6`} fill="none" stroke="#6b747d" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </Layer>
  )
}

/** はたけ の なえ。石が どいたら のびる */
function Sprouts({ t }: SceneProps) {
  const grow = span(t, MOVED - 0.3, MOVED + 0.9, backOut)
  return <Field x={86} y={96} width={40} depth={7} kind="crop" grow={Math.max(0, grow)} />
}

/** 人の かっこう。あるく → 石を ためしに おす → ひとやすみ → ぐっと おす → よろこぶ */
function kidAt(t: number) {
  const walking = walk(t, { from: 130, to: STAND_X, start: COME, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 20 })
  const slide = slideOf(t)
  const x = STAND_X - slide
  // おす つよさ: ためし(ちいさい)→ ひとやすみ(ぬく)→ ぐっと(おおきい)→ よろこぶ(もどる)
  const weak = span(t, TRY, TRY + 0.4) * (1 - span(t, REST - 0.5, REST))
  const strong = span(t, PUSH - 0.4, PUSH + 0.4) * (1 - span(t, MOVED + 0.2, MOVED + 0.7))
  const force = Math.max(weak * 0.55, strong)
  const handX = STONE_X - slide + STONE_RX - 3.5
  const reachArm = { to: [handX, 66] as const }
  const pushing: PersonPose = {
    rightArm: mixLimb({ swing: 6, bend: 8 }, reachArm, Math.min(1, force * 1.6)),
    leftArm: mixLimb({ swing: 6, bend: 8 }, { to: [handX + 0.5, 72] as const }, Math.min(1, force * 1.6)),
    leftLeg: { swing: 8 + 24 * force, bend: 22 * force },
    rightLeg: { swing: -6 - 30 * force, bend: 4 },
    torso: 0,
    head: 0,
  }
  const cheer = span(t, MOVED + 0.5, MOVED + 0.9)
  const hop = Math.abs(wave(t - MOVED, 0.55)) * 2.2 * during(t, MOVED + 0.5, INK - 0.1, 0.1)
  const arrived = t >= ARRIVE
  const face: Expression = t < ARRIVE ? 'normal' : t < TRY ? 'surprised' : t < REST ? 'strain' : t < PUSH - 0.5 ? 'worried' : t < MOVED + 0.3 ? 'strain' : 'joy'
  const { moving: _m, progress: _p, ...plan } = walking
  const base = arrived ? { ...plan, x, pose: pushing } : plan
  const cheerPose: PersonPose = {
    ...pushing,
    rightArm: mixLimb(pushing.rightArm ?? { swing: 6, bend: 8 }, { swing: 150, bend: 20 }, cheer),
    leftArm: mixLimb(pushing.leftArm ?? { swing: 6, bend: 8 }, { swing: 140, bend: 24 }, cheer),
  }
  return { ...base, y: GROUND, lean: -force * 22, lift: hop, face, pose: cheer > 0 ? cheerPose : base.pose }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const slide = slideOf(t)
  const headX = kid.x - 8
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sprouts t={t} />
        <Stone t={t} />
        <Person {...kid} facing="left" build="adult" height={HEIGHT} look={LOOKS.boy} gaze={0} />
        <Sweat t={t} x={headX} y={GROUND - HEIGHT - 2} show={during(t, TRY + 0.3, REST, 0.2) + during(t, PUSH, MOVED, 0.2)} />
        <Sigh x={headX + 4} y={GROUND - HEIGHT + 4} p={span(t, REST - 0.4, REST + 0.4, easeOut)} show={during(t, REST - 0.4, REST + 0.5, 0.2)} />
        {/* ずずっ と すべる 足もと の つちけむり */}
        <Dust x={STONE_X - slide + STONE_RX + 2} y={GROUND} p={span(t, PUSH + 0.3, MOVED + 0.4)} />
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
    { at: 0, label: 'はたけに 大きな 石', sound: 'pop' },
    { at: COME, label: '子が あるいてくる' },
    { at: TRY, label: 'おして みる。びくとも しない', sound: 'pop' },
    { at: PUSH, label: 'ぐっと 力を こめて おす' },
    { at: PUSH + 0.6, label: 'ずずっ と 石が うごく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '動 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

