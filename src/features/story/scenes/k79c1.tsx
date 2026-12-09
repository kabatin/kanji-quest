/*
 * 私(わたし): じぶんで そだてた いねを ぎゅっと だきしめる。「これは わたしの」。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの ほ(みのって おもく たれた 先)
 *   2画目(一)  … いねの 上の はっぱ
 *   3画目(丨)  … いねの くき
 *   4・5画目   … 左右に のびた はっぱ(禾 = いね)
 *   6・7画目   … いねを だきしめる 子(厶 = 「わたしの」と かかえこむ かたち)。
 *                  子の からだ と うで が だいたい この あたりに くる
 *
 * ながれ
 *   いねが そだつ → 子が あるいてくる → ほが きんいろに みのって びっくり
 *   → いねの そばへ よって、りょうてで ぎゅっと だきしめる → 「わたしの!」と ハート
 *   → ほね が ひかって、絵が うすくなり、字「私」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixColor, mixLimb, Notice, Person, walk, type Expression, type LimbAngles, type LimbMix } from '../sceneFigures'

const CHAR = '私'

/** くぎり の時間(秒) */
const COME = 1.0
const ARRIVE = 3.0
/** ほが みのって びっくり */
const RIPE = 3.1
const HUG = 4.6
const SQUEEZE = 5.6
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
/** 子の こし の x。かお が いねの くきの すぐよこに くる */
const KID_X = 51
/** いねの くきの x(3画目) */
const STEM_X = 37.5
/** だきしめる 手の たかさ(上の手・下の手) */
const HAND_HIGH = 64
const HAND_LOW = 72

const GREEN = '#55b86e'
const GREEN_DARK = '#3f9c59'
const GOLD = '#e8b73a'
const GOLD_DARK = '#c98f1f'

/** いね: くき → はっぱ → ほ の じゅんに そだち、ほは だんだん きんいろに みのる */
function Rice({ t }: SceneProps) {
  const stem = span(t, 0, 0.7, backOut)
  const leaves = span(t, 0.35, 1.0, backOut)
  const ear = span(t, 0.7, 1.1, backOut)
  const ripe = span(t, RIPE, RIPE + 1.2, easeInOut)
  const sway = wave(t, 3.2) * 1.1
  const earColor = mixColor(GREEN, GOLD, ripe)
  const earDark = mixColor(GREEN_DARK, GOLD_DARK, ripe)
  return (
    <>
      <ellipse cx={STEM_X} cy="97.4" rx={14 * stem} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * stem} scaleY={stem} origin={[STEM_X, GROUND]}>
        <Bone char={CHAR} n={3} color={GREEN_DARK} width={3.2} />
      </Layer>
      <Layer scale={leaves} origin={[STEM_X, 60]}>
        {[2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={GREEN} width={n === 2 ? 3.4 : 3} />
        ))}
      </Layer>
      {/* ほ: おもみで うなだれる(はじめ は みどり、みのると きんいろ) */}
      <Layer scale={ear} origin={[STEM_X, 28]} rotate={sway}>
        <Bone char={CHAR} n={1} color={earDark} width={5.6} />
        <Bone char={CHAR} n={1} color={earColor} width={3.6} />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={42.4 - i * 6.2} cy={17.4 + i * 3.7} rx="1.5" ry="2.4" fill={earColor} transform={`rotate(${50 + i * 4} ${42.4 - i * 6.2} ${17.4 + i * 3.7})`} />
        ))}
      </Layer>
    </>
  )
}

/** 子の うで: おろす → くきに まわして ぎゅっと(ぎゅっ で すこし きつく) */
function embrace(t: number): { readonly left: LimbMix; readonly right: LimbMix } {
  const hang: LimbAngles = { swing: 4, bend: 8 }
  const k = span(t, HUG, SQUEEZE - 0.4, easeInOut)
  const press = Math.sin(span(t, SQUEEZE - 0.4, SQUEEZE + 0.5) * Math.PI) * 0.8
  const nudge = press * 1.2
  return {
    left: mixLimb(hang, { to: [STEM_X + 2 - nudge, HAND_LOW] }, k),
    right: mixLimb(hang, { to: [STEM_X + 2 - nudge, HAND_HIGH] }, k),
  }
}

function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 135, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: 44 })
  const arms = embrace(t)
  const hugging = t >= HUG
  const lean = hugging ? -mixLean(t) : 0
  const face: Expression = t < RIPE ? 'normal' : t < RIPE + 0.9 ? 'surprised' : t < SQUEEZE - 0.4 ? 'smile' : t < SQUEEZE + 0.6 ? 'strain' : 'joy'
  const pose = hugging ? { ...w.pose, leftArm: arms.left, rightArm: arms.right, torso: -lean * 0.3 } : w.pose
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.girl} face={face} pose={pose} lean={lean} />
      <Notice x={KID_X - 4} y={48} r={4} show={during(t, RIPE + 0.1, RIPE + 0.9, 0.15)} dir={-1} />
      <Hearts t={t} x={KID_X - 8} y={46} show={during(t, SQUEEZE + 0.5, INK + 0.6, 0.3)} />
    </>
  )
}

/** いねの ほうへ ちょっと かたむく(足もとが じく) */
function mixLean(t: number): number {
  return 5 * span(t, HUG, SQUEEZE - 0.4, easeOut)
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const birdFly = span(t, 2.0, 5.0)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rice t={t} />
        <Kid t={t} />
        <Bird x={118 - birdFly * 40} y={14 + Math.sin(birdFly * 5) * 3} t={t} flying facing="left" />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: COME, label: '子が あるいてくる' },
    { at: RIPE, label: 'ほが みのって びっくり', sound: 'pop' },
    { at: HUG, label: 'いねを ぎゅっと だきしめる' },
    { at: SQUEEZE + 0.5, label: '「これは わたしの」', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '私 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
