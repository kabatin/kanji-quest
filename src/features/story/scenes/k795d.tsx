/*
 * 祝(いわう): 神さまの まえで ひざを ついて いのると、ねがいが かなって、大よろこびで いわう。
 *
 * ほね(画と絵の対応)
 *   礻(かみさま)
 *   1画目 … ほこらの やね(むね)
 *   2画目 … ほこらを のせた たな の いた と、そこから たれる 赤い ぬの
 *   3画目 … ほこらを ささえる はしら
 *   4画目 … はしらを ささえる ななめの つっぱり
 *   兄(あに)
 *   5・6・7画目 … 口(くち)。いのる 子の あたまの あたり。さいごに 大きく あけた くち
 *   8・9画目     … ひざを ついた 子の あし(ひざまずく あし)
 *   (子は ほんとうの 大きさで かく。字の 画とは だいたい 同じ 場所・むき)
 *
 * ながれ
 *   ほこらが できる → 心配そうな 子が あるいてくる → ほこらの まえに ひざを ついて 手を あわせる
 *   → 目を とじて いのる → ほこらが ぽっと ひかり、ねがいが かなう
 *   → 子は 口を あけて 大よろこび(りょうてを あげる)、花びらが まう
 *   → ほね が ひかって、絵が うすくなり、字「祝」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, walk, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '祝'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const STOP = 2.6
/** ひざを ついて、手を あわせる */
const KNEEL = 2.9
const PRAY = 3.4
/** ほこらが ひかる(ねがいが かなう) */
const ANSWER = 4.5
/** 大よろこび */
const CHEER = 4.9
const INK = 6.5
const DONE = 9.3
const DURATION = 10

const GROUND = 96
/** 子の こし の x(ひざまずいた ところ) */
const KNEEL_X = 68
const CHILD_H = 44

const WOOD = PALETTE.bark
const WOOD_DARK = '#a5764b'
const CLOTH = '#e5463b'
const GLOW = '#fff1b8'
const PETAL = '#f7b6c8'

/** ほこら(礻)。はしら・たな・やね が そだつ */
function Shrine({ t }: SceneProps) {
  const post = span(t, 0, 0.5, backOut)
  const shelf = span(t, 0.25, 0.7, backOut)
  const roof = span(t, 0.45, 0.9, backOut)
  const lit = during(t, ANSWER, DONE, 0.35)
  const pulse = 1 + wave(t, 0.7) * 0.06
  return (
    <>
      <ellipse cx="30" cy="97.4" rx={13 * post} ry="2.6" fill="#000000" opacity="0.1" />
      {/* 3画目: はしら と 4画目: つっぱり */}
      <Layer scaleY={post} origin={[30, 96]}>
        <path d="M22 96.5 L38 96.5 L36 93.5 L24 93.5 Z" fill="#9a9a9a" />
        <Bone char={CHAR} n={3} color={WOOD} width={5.4} />
        <Bone char={CHAR} n={4} color={WOOD_DARK} width={3.2} />
      </Layer>
      {/* 2画目: たな の いた(よこ)。左へ たれる 赤い ぬの */}
      <Layer scale={shelf} origin={[30, 40]}>
        <Bone char={CHAR} n={2} color={CLOTH} width={2.6} />
        <path d="M12.6 38.4 L37.6 36.4 L38.4 40.6 L12.6 41.6 Z" fill={WOOD_DARK} />
      </Layer>
      {/* ほこら の はこ と 1画目: やね */}
      <Layer scale={roof} origin={[26, 37]}>
        <rect x="17" y="26" width="17" height="11.5" rx="1" fill={WOOD} />
        <rect x="21" y="29" width="9" height="8.5" rx="1" fill={byLit(lit)} />
        <path d="M14.5 27.2 L26 17 L37.5 27.2 Z" fill="#7b4a2e" />
        <Bone char={CHAR} n={1} color="#d9503f" width={3.2} />
      </Layer>
      {/* ひかり */}
      {lit > 0 && (
        <g opacity={lit}>
          <circle cx="25.5" cy="33" r={11 * pulse} fill={GLOW} opacity="0.45" />
          <circle cx="25.5" cy="33" r={6.5 * pulse} fill="#fffbe0" opacity="0.7" />
        </g>
      )}
    </>
  )
}

/** ほこらの とびら の いろ(ひかると あかるく) */
function byLit(lit: number): string {
  return lit > 0.3 ? '#ffe9a0' : '#5a3b2a'
}

/** 子の ようす。あるく → ひざを つく → 手を あわせる → 大よろこび */
function childAt(t: number): PersonProps & { readonly face: Face } {
  const w = walk(t, { from: 125, to: KNEEL_X, start: WALK_FROM, end: STOP, build: 'child', height: CHILD_H, armSwing: 12 })
  const kneelPose = posture('kneel', 'left')
  const stand = posture('stand', 'left')
  const down = span(t, STOP, KNEEL, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.45, backOut)
  const base: PersonPose = t < STOP ? w.pose : mixPose(stand, kneelPose, down)
  // 手を あわせる とき の 手先 は、ひざまずく 子の あたま の まえ・むね の あたり
  const rig = personRig({ x: KNEEL_X, y: GROUND, build: 'child', height: CHILD_H, facing: 'left', pose: kneelPose })
  const head = rig.world.head
  const hands: readonly [number, number] = [head[0] - 3.2, head[1] + 7.5]
  const together = span(t, KNEEL, PRAY, easeOut)
  const prayArm = mixLimb({ swing: 3, bend: 8 }, { to: hands }, together)
  const upArm = { swing: 118, bend: 22 }
  const arm = t < CHEER ? prayArm : mixLimb({ to: hands }, upArm, cheer)
  const pose: PersonPose = t < KNEEL - 0.2 ? base : { ...base, leftArm: arm, rightArm: arm, torso: t < CHEER ? 8 * together : 8 * (1 - cheer) - 4 * cheer, head: t < CHEER ? 6 * together : -10 * cheer }
  const face: Face = t < STOP ? 'worried' : t < PRAY ? 'normal' : t < ANSWER ? 'closed' : t < CHEER ? 'surprised' : 'joy'
  return t < STOP ? { ...w, y: GROUND, pose, face } : { x: KNEEL_X, y: GROUND, build: 'child', height: CHILD_H, facing: 'left', pose, face }
}

type Face = 'worried' | 'normal' | 'closed' | 'surprised' | 'joy'

/** ひらひら まう 花びら(かなった おいわい) */
function Petals({ t }: SceneProps) {
  const from = ANSWER + 0.2
  if (t < from) return null
  const pieces = [0, 1, 2, 3, 4, 5, 6]
  return (
    <>
      {pieces.map((i) => {
        const p = ((t - from - i * 0.28) % 2.4) / 2.4
        if (p < 0) return null
        const x = 26 + i * 7 + Math.sin(p * 7 + i) * 5
        const y = 24 + p * 68
        return <ellipse key={i} cx="0" cy="0" rx="1.9" ry="1.1" fill={PETAL} opacity={Math.sin(p * Math.PI)} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 6 + i) * 60})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const child = childAt(t)
  const rig = personRig({ ...child, facing: child.facing })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shrine t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
          <Person {...child} look={LOOKS.girl} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, WALK_FROM + 0.2, STOP, 0.2)} />
          <Hearts t={t} x={head[0] - 4} y={head[1] - 10} show={during(t, CHEER + 0.4, DONE - 1, 0.3)} />
        </Layer>
        <Petals t={t} />
        <Bird x={mix(t, 0, 3, 130, 95)} y={14} t={t} flying facing="left" />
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
    { at: 0, label: 'かみさまの ほこらが できる', sound: 'pop' },
    { at: WALK_FROM, label: '心配そうな 子が あるいてくる' },
    { at: KNEEL, label: 'ひざを ついて、手を あわせる', sound: 'pop' },
    { at: ANSWER, label: 'ほこらが ひかり、ねがいが かなう', sound: 'ok' },
    { at: CHEER, label: '口を あけて、大よろこびで いわう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '祝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
