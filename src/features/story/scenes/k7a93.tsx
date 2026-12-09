/*
 * 窓(まど): かべに あけた あなから、そとを のぞく。こころが わくわく。
 *
 * ほね(画と絵の対応)
 *   穴(1〜5画目)  … かべの あな(まど)。1画目 = かべの てっぺんの ちいさな ひかり、
 *                    2画目 = あなの ひだりの ふち、3画目 = あなの うえの ふち(ひさし の ように ひらいた ふた)、
 *                    4画目 = ひだりの かべの かげ、5画目 = あなの みぎがわ
 *   忩(6〜11画目)  … 6・7画目 = そとへ のびる ひかり(あおい そらから さす)、
 *                    8〜11画目 = 子どもの こころ(おおきな ハートが わくわく ふくらむ)
 *
 * ながれ
 *   うすぐらい へや → 子どもが しょんぼり あるいてきて はこに のぼる
 *   → ぼうで かべの いたを つついて ぱっと ひらく → まぶしい あおぞら、とりが とぶ
 *   → こころが わくわく(むねから ハートが ふくらむ) → ほね が ひかって、絵が うすくなり、字「窓」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Crate, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '窓'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 1.8
const HOP = 2.0
const PUSH = 2.7
const POP = 3.7
const SURPRISE_END = 4.5
const JOY = 5.4
const INK = 8.0
const DONE = 11.4
const DURATION = 12

const GROUND = 96
/** はこ(まんなか の x と y) と、その うえの面(子どもの 足もと) */
const CRATE_X = 27
const CRATE_Y = 90.4
const STAND_Y = 83.2
const HEIGHT = 44
/** かべの あな(まど) */
const HOLE = { x: 38, y: 24, w: 46, h: 22 } as const
const HOLE_CLIP = 'mado-hole-clip'
/** ふた の いた の うえ の ふち(ここ を じく に ひらく) */
const SHUTTER_TOP = HOLE.y

const BOARD = '#b98a5b'
const BOARD_DARK = '#8d6540'
const SKY = '#8fd0f5'
const SKY_LOW = '#cfeefc'

/** かべ の あな の ふち(あつみ)と、そとの そら */
function Outside({ t, open }: { readonly t: number; readonly open: number }) {
  if (open <= 0) return null
  const birdP = span(t, POP + 0.5, JOY + 1.4)
  return (
    <>
      <clipPath id={HOLE_CLIP}>
        <rect x={HOLE.x} y={HOLE.y} width={HOLE.w} height={HOLE.h} rx="1" />
      </clipPath>
      <g clipPath={`url(#${HOLE_CLIP})`}>
        <rect x={HOLE.x} y={HOLE.y} width={HOLE.w} height={HOLE.h} fill={SKY} />
        <rect x={HOLE.x} y={HOLE.y + 12} width={HOLE.w} height="10" fill={SKY_LOW} />
        <path d={`M${HOLE.x} ${HOLE.y + 22} Q${HOLE.x + 14} ${HOLE.y + 13} ${HOLE.x + 30} ${HOLE.y + 22} Z`} fill="#a8dca0" />
        <path d={`M${HOLE.x + 20} ${HOLE.y + 22} Q${HOLE.x + 36} ${HOLE.y + 12} ${HOLE.x + HOLE.w} ${HOLE.y + 22} Z`} fill="#8ccf8e" />
        <Clouds t={t} at={[[HOLE.x + 4, HOLE.y + 6, 0.9], [HOLE.x + 26, HOLE.y + 10, 0.7]]} speed={1.2} />
        {birdP > 0 && birdP < 1 && <Bird x={HOLE.x + HOLE.w + 6 - birdP * (HOLE.w + 14)} y={HOLE.y + 9 - Math.sin(birdP * Math.PI) * 3} t={t} flying size={1.1} />}
      </g>
    </>
  )
}

/** かべの あなの ふち(あつみ の かげ)。そとが 見える ところ だけ 暗く ふちどる */
function HoleRim() {
  const { x, y, w, h } = HOLE
  return (
    <>
      <rect x={x - 2.4} y={y - 2.4} width={w + 4.8} height={h + 4.8} rx="2" fill="#a89a82" />
      <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} rx="1.4" fill="#7a6e5c" />
    </>
  )
}

/** あなを ふさいでいる いた。うえの ふち を じくに ぱたん と うえへ ひらく */
function Shutter({ close }: { readonly close: number }) {
  const { x, y, w, h } = HOLE
  // ひらくと うえの ひさし になる(よこから 見ると いたが うすく 見える)
  const k = Math.max(0.1, close)
  return (
    <Layer scaleY={k} origin={[x + w / 2, SHUTTER_TOP]}>
      <rect x={x - 0.6} y={y - 0.6} width={w + 1.2} height={h + 1.2} rx="1.2" fill={BOARD} />
      <path d={`M${x + 12} ${y} v${h} M${x + 24} ${y} v${h} M${x + 36} ${y} v${h}`} stroke={BOARD_DARK} strokeWidth="0.7" />
      <rect x={x + 1.5} y={y + 4} width={w - 3} height="2.2" rx="0.8" fill={BOARD_DARK} />
      <rect x={x + 1.5} y={y + h - 6.2} width={w - 3} height="2.2" rx="0.8" fill={BOARD_DARK} />
      <circle cx={x + w - 5} cy={y + h / 2} r="1" fill="#5a3f2a" />
    </Layer>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: 15, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT, armSwing: 12 })
  const hop = span(t, HOP, HOP + 0.5, easeInOut)
  const push = span(t, PUSH, POP - 0.3, easeInOut)
  const release = span(t, POP, POP + 0.5)
  const joy = span(t, JOY, JOY + 0.4) * (1 - span(t, INK - 0.8, INK - 0.2))
  const bounce = Math.abs(wave(t, 0.9)) * joy * 2.2
  const hang = { swing: 3, bend: 10 }
  // 左手 が ぼう を もつ(右むき では てまえ)。おす ときは 手が すこし うえへ
  const hand: readonly [number, number] = [37 + push * 2, 56 - push * 6]
  const stickHand = mixLimb(hang, { to: hand }, span(t, HOP + 0.4, PUSH, easeOut) * (1 - release))
  const cheer = mixLimb(stickHand, { swing: 75 + wave(t, 0.9) * 8, bend: 25 }, joy)
  const pose: PersonPose =
    t < HOP
      ? { ...w.pose, head: 6 }
      : { leftArm: cheer, rightArm: mixLimb(hang, { swing: 70 + wave(t, 0.9) * 6, bend: 25 }, joy), head: mix(t, POP, POP + 0.4, -2, -9) + (t >= POP ? 0 : push * -4), torso: 0 }
  const face = t < POP ? (t < HOP ? 'sad' : 'worried') : t < SURPRISE_END ? 'surprised' : t < JOY ? 'smile' : 'joy'
  const x = t < HOP ? w.x : mix(t, HOP, HOP + 0.5, w.x, CRATE_X, easeInOut)
  const y = STAND_Y + (1 - hop) * (GROUND - STAND_Y)
  const lift = Math.sin(hop * Math.PI) * 5 + bounce
  const stickTip: readonly [number, number] = [hand[0] + 10, hand[1] - 9 - push * 3]
  return { place: { ...w, x, y, lift, pose }, face, tipActive: t >= HOP + 0.5 && t < POP + 0.4, stickTip } as const
}

/** むね から ふくらむ ハート(こころ が わくわく) */
function BigHeart({ t, chest }: { readonly t: number; readonly chest: readonly [number, number] }) {
  const grow = span(t, JOY - 0.6, JOY + 0.7, backOut)
  if (grow <= 0) return null
  const beat = 1 + Math.max(0, wave(t, 0.7)) * 0.1
  const s = Math.max(0, grow) * beat
  const bubbles = [0.2, 0.42, 0.65].map((f, i) => ({ x: chest[0] + 6 + (62 - chest[0]) * f, y: chest[1] + 4 + (82 - chest[1]) * f, r: 1.7 + i * 1.3, f }))
  return (
    <g>
      {bubbles.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={Math.max(0, b.r * span(t, JOY - 0.8 + i * 0.2, JOY - 0.4 + i * 0.2))} fill="#ffd6df" />
      ))}
      <Layer x={62} y={82} scale={s * 2.2} origin={[0, 0]}>
        <path d="M0 7 C-11 -1 -7 -10 0 -4.4 C7 -10 11 -1 0 7 Z" fill={PALETTE.heart} />
        <path d="M-5.2 -3.2 q1.2 -2.2 3 -1.4" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      </Layer>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig({ ...kid.place, build: 'child', height: HEIGHT, facing: 'right' })
  const head = rig.world.head
  const crate = span(t, 0, 0.5, backOut)
  // ふた が ひらく: じくの ふち で ぱたん(おしはじめ は すこし ずつ)
  const open = span(t, POP, POP + 0.35, backOut)
  const close = 1 - Math.min(1, 0.18 * span(t, PUSH, POP - 0.3) + 0.9 * Math.max(0, open))
  const dark = 0.2 * (1 - span(t, POP, POP + 0.6))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={76} window={null} />
        <rect x="-2" y="-2" width="113" height="113" fill="#2b2a44" opacity={dark} />
        <HoleRim />
        <Outside t={t} open={span(t, PUSH, POP)} />
        <Shutter close={close} />
        <Layer scale={Math.max(0, crate)} origin={[CRATE_X, GROUND]}>
          <Crate x={CRATE_X} y={CRATE_Y} width={16} />
        </Layer>
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.1)}>
          <Person {...kid.place} build="child" height={HEIGHT} look={LOOKS.girl} face={kid.face} tools={kid.tipActive ? { left: { kind: 'stick', tip: kid.stickTip } } : undefined} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, WALK_START + 0.3, HOP, 0.2)} dir={-1} />
          <Notice x={head[0] + 4} y={head[1] - 10} r={4} show={during(t, POP + 0.1, SURPRISE_END, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 6} y={head[1] - 8} show={during(t, JOY + 0.6, INK - 0.4, 0.3)} />
        </Layer>
        <BigHeart t={t} chest={[head[0], head[1] + 12]} />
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
    { at: 0, label: 'うすぐらい へや', sound: 'pop' },
    { at: WALK_START, label: 'しょんぼりした 子が はこに のぼる' },
    { at: PUSH, label: 'ぼうで かべの いたを おす' },
    { at: POP, label: 'ぱっと ひらいて あおぞらが 見える', sound: 'pop' },
    { at: JOY, label: 'こころが わくわく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '窓 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
