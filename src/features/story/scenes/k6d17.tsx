/*
 * 洗(あらう): どろんこの あしで 川に はいり、つめたい 水で じゃぶじゃぶ あらう。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 川の 水。あしから はねあがる 3つぶの みずしぶき(左がわの 水)
 *   4〜9画目(先)    … 川に のばした 子の あし(足の 先)と、からだ。
 *                      (字と ぴったり 重ならなくても、だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   川が 流れている → どろんこの 子が、足あとを のこして あるいてくる(こまった かお)
 *   → 川べに すわって、そっと 足を 水に つける「ひゃっ、つめたい!」
 *   → じゃぶじゃぶ 足を ゆらすと、どろが とけて 水が にごり、足が きれいに なる(にっこり)
 *   → 水が すんで、ほね が ひかって、絵が うすくなり、字「洗」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Footprint, LOOKS, mixPose, Notice, PALETTE, Person, personRig, Pond, posture, walk, walkPrints, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '洗'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.7
/** すわる */
const SIT = 3.0
const SAT = 3.9
/** 足を 水に つける(ひゃっ) */
const DIP = 3.9
/** じゃぶじゃぶ あらう */
const SCRUB = 4.7
const CLEAN = 6.4
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
/** 子の こし の x(足は 川の ほうへ のびる) */
const SIT_X = 68
const HEIGHT = 44
const MUD = '#8a5a35'
const MUD_DARK = '#6d4527'
/** にごった 水 */
const MUDDY_WATER = '#b69a74'

const WALKING = { from: 124, to: SIT_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.34, armSwing: 14 } as const

/** あしの うごき: 水に つけるまでは のばした まま、あらうとき 足を ゆらす */
function sittingPose(t: number): PersonPose {
  const scrub = span(t, SCRUB - 0.2, SCRUB + 0.2) * (1 - span(t, CLEAN, CLEAN + 0.5))
  const kick = wave(t, 0.5) * 9 * scrub
  const sit = posture('sitFloor', 'left')
  const legs = {
    leftLeg: { swing: 88 + kick, bend: 4 },
    rightLeg: { swing: 90 - kick, bend: 6 },
  }
  // 手は うしろの 地面に ついて からだを ささえ、あらうときは まえへ のばして ふとももの 上
  const lean = span(t, DIP, DIP + 0.4)
  return {
    ...sit,
    ...legs,
    leftArm: { swing: -18 + 6 * lean, bend: 6 },
    rightArm: { swing: -14 + 56 * scrub, bend: 8 + 30 * scrub },
    torso: -6 + 10 * scrub,
    head: 6 * scrub,
  }
}

function faceAt(t: number): Expression {
  if (t < ARRIVE) return 'worried'
  if (t < DIP) return 'sad'
  if (t < SCRUB - 0.3) return 'surprised'
  if (t < CLEAN) return 'strain'
  return 'joy'
}

function Kid({ t }: SceneProps) {
  const w = walk(t, WALKING)
  const sitK = span(t, SIT, SAT, easeInOut)
  const walking = t < ARRIVE
  const pose: PersonPose = walking ? { ...w.pose, head: 6 } : mixPose(posture('stand', 'left'), sittingPose(t), sitK)
  const person = { x: walking ? w.x : SIT_X, y: GROUND, facing: 'left', build: 'child', height: HEIGHT, pose } as const
  const rig = personRig(person)
  const feet = [rig.world.legs.left.end, rig.world.legs.right.end]
  // どろは、あらうほど おちる
  const mud = (1 - span(t, SCRUB, CLEAN, easeOut)) * span(t, 0.2, 0.6)
  const head = rig.world.head
  return (
    <>
      <Person {...person} look={LOOKS.boy} face={faceAt(t)} />
      {/* あしの どろ(はだし の あしくび から さきを おおう) */}
      {mud > 0 &&
        feet.map(([fx, fy], i) => (
          <g key={i} opacity={mud}>
            <ellipse cx={fx - 0.6} cy={fy - 0.8} rx="3.4" ry="2.1" fill={i === 0 ? MUD : MUD_DARK} />
            <circle cx={fx + 0.8} cy={fy - 2.4} r="0.9" fill={MUD} />
          </g>
        ))}
      <Notice x={head[0] - 2} y={head[1] - 9} r={4} show={during(t, DIP + 0.1, DIP + 0.9, 0.15)} />
    </>
  )
}

/** あらった どろが とけて 水に ひろがり、やがて すんでいく */
function MudCloud({ t }: SceneProps) {
  const grow = span(t, SCRUB, SCRUB + 0.7, easeOut)
  const fade = 1 - span(t, CLEAN, CLEAN + 1.0)
  const o = grow * fade * 0.55
  if (o <= 0) return null
  return (
    <g opacity={o}>
      <ellipse cx="46" cy="95" rx={9 * grow} ry={2.4 * grow} fill={MUDDY_WATER} />
      <ellipse cx="38" cy="93.4" rx={7 * grow} ry={1.8 * grow} fill={MUDDY_WATER} />
    </g>
  )
}

/** 足から はねあがる 3つぶの しぶき(1・2・3画目の あたり に とぶ) */
function Splash({ t }: SceneProps) {
  const active = span(t, SCRUB - 0.1, SCRUB + 0.1) * (1 - span(t, CLEAN, CLEAN + 0.4))
  if (active <= 0) return null
  const drops = [
    { x0: 48, dx: -9, peak: 22, period: 0.9, phase: 0 },
    { x0: 46, dx: -18, peak: 30, period: 0.9, phase: 0.33 },
    { x0: 44, dx: -26, peak: 20, period: 0.9, phase: 0.66 },
  ]
  return (
    <g opacity={active}>
      {drops.map((d, i) => {
        const p = (((t / d.period + d.phase) % 1) + 1) % 1
        const x = d.x0 + d.dx * p
        const y = 93 - d.peak * 4 * p * (1 - p)
        return (
          <path key={i} d="M0 -2.2 Q1.6 0 0 1.4 Q-1.6 0 0 -2.2 Z" fill={PALETTE.waterLight} stroke={PALETTE.water} strokeWidth="0.5" opacity={Math.min(1, (1 - p) * 2)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} />
        )
      })}
    </g>
  )
}

/** あるいてきた あとの どろの 足あと */
function MudPrints({ t }: SceneProps) {
  const prints = walkPrints(WALKING)
  return (
    <>
      {prints.map((p) => (
        <Footprint key={p.at} x={p.x} y={GROUND + 1.6} facing={p.facing} size={4} color={MUD} grow={span(t, p.at, p.at + 0.25)} />
      ))}
    </>
  )
}

/** 川の ほとりの 小石(ちいさな にぎやかし) */
function Pebbles() {
  return (
    <g fill="#c9c2b6">
      <ellipse cx="72" cy="98.6" rx="1.8" ry="1" />
      <ellipse cx="75.4" cy="98.9" rx="1.1" ry="0.7" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const water = span(t, 0, 0.7, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[70, 96, 104]} />
        <Pond t={t} x={30} y={93} rx={32} ry={8} fill={water} />
        <MudCloud t={t} />
        <Pebbles />
        <MudPrints t={t} />
        <Kid t={t} />
        <Splash t={t} />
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
    { at: 0, label: '川が ながれている', sound: 'pop' },
    { at: WALK, label: 'どろんこの 子が あるいてくる' },
    { at: SIT, label: '川べに すわる', sound: 'pop' },
    { at: DIP, label: '足を 水に つける。ひゃっ、つめたい!' },
    { at: SCRUB, label: 'じゃぶじゃぶ あらう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '洗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
