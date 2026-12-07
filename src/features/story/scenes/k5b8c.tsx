/*
 * 完(かんせい): だいくさんが、さいごに やねを のせて、家が できあがる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … やねの まんなかの 柱(やねの てっぺん から おりる)
 *   2画目(ノ)  … やねの ひだりの はし(ひさし の たれ)
 *   3画目(一)  … やねの よこに ながい けた(のき)。ここまでが 宀(やね)
 *   4・5画目   … かべの 上と 下を わたる よこ ばり
 *   6画目(ノ)  … ひだりがわを ささえる ななめの つっかえ ぼう
 *   7画目      … たて ばしら と どだい(土台)。ここまでが 元
 *
 * ながれ
 *   かべの 骨ぐみが 立つ(やねは まだ 地面に ある)
 *   → だいくさんが あるいてきて、「やねが ない…」と 見上げる
 *   → ロープを みっつ(にぎって ひく・にぎりなおす)で 引いて、やねを 上へ 持ち上げる
 *   → やねが ぴたっと のり、だいくさんは 大よろこび。まどに あかり
 *   → ほね が ひかって、絵が うすくなり、字「完」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, Notice, Person, shade, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '完'

/** くぎり の時間(秒) */
const WALK_START = 0.7
const WALK_END = 2.0
const GRIP = 2.55
/** 1回に ひく 時間 と、ひとまわり(ひく + にぎりなおす) */
const PULL = 0.75
const CYCLE = 1.15
const PULL_START = 2.9
const PULLS = 3
const SEATED = PULL_START + (PULLS - 1) * CYCLE + PULL + 0.1
const CHEER = SEATED + 0.4
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 99
const PERSON_X = 96
/** ロープの たて の すじ の x と、滑車(かっしゃ)の 場所 */
const ROPE_X = 104.5
const PULLEY: readonly [number, number] = [ROPE_X, 14.5]
/** やねの みぎの はし(ロープを つなぐ ところ)。やね が のった ときの 場所 */
const EAVE: readonly [number, number] = [87, 30]
/** はじめ、やねは 地面に おいてある(のった 場所 から どれだけ 下か) */
const ROOF_DROP = 62
const TIMBER = '#b98255'
const WALL = '#f3dfb8'
const ROOF_RED = '#d9694f'

/** ロープの 長さ(やねの 高さ から きまる) */
function ropeLength(drop: number): number {
  return Math.hypot(EAVE[0] - PULLEY[0], EAVE[1] + drop - PULLEY[1])
}
const TOTAL_PULL = ropeLength(ROOF_DROP) - ropeLength(0)
const ONE_PULL = TOTAL_PULL / PULLS
/** にぎる 手の いちばん 高い ところ */
const HAND_TOP = 50

/** ロープを どれだけ ひいたか(s)と、手の たかさ(hy)。ひく とき 手は 下へ、にぎりなおす とき 手は 上へ */
function pullAt(t: number): { readonly s: number; readonly hy: number } {
  let s = 0
  let hy = HAND_TOP
  for (let i = 0; i < PULLS; i += 1) {
    const a = PULL_START + i * CYCLE
    const p = span(t, a, a + PULL, easeInOut)
    s += ONE_PULL * p
    if (t >= a) hy = t < a + PULL ? HAND_TOP + ONE_PULL * p : HAND_TOP + ONE_PULL * (1 - span(t, a + PULL, a + CYCLE - 0.05, easeInOut))
  }
  return { s, hy }
}

/** ひいた 長さ から、やねの 下がりぐあい(drop)を もとめる */
function roofDrop(s: number): number {
  const rest = ropeLength(ROOF_DROP) - s
  const dx = EAVE[0] - PULLEY[0]
  return Math.max(0, Math.sqrt(Math.max(0, rest * rest - dx * dx)) - (EAVE[1] - PULLEY[1]))
}

/** かべ と 骨ぐみ(1画目から7画目 の うち 4〜7画目) */
function Frame({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  const lit = span(t, SEATED + 0.2, SEATED + 0.7)
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[54, 98]}>
      <ellipse cx="55" cy="98.4" rx="42" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="20" y="33" width="72" height="64" rx="1.5" fill={WALL} />
      <rect x="20" y="33" width="72" height="3" fill={shade(WALL, 0.12)} />
      {/* まど: やねが のると あかりが つく */}
      <rect x="62" y="44" width="15" height="11" rx="1.5" fill={lit > 0 ? '#ffe28a' : '#bfe3f2'} />
      <path d="M69.5 44 v11 M62 49.5 h15" stroke={TIMBER} strokeWidth="1.1" />
      <Bone char={CHAR} n={4} color={TIMBER} width={3.4} />
      <Bone char={CHAR} n={5} color={TIMBER} width={3.6} />
      <Bone char={CHAR} n={6} color={shade(TIMBER, 0.12)} width={3} />
      <Bone char={CHAR} n={7} color={TIMBER} width={4} />
    </Layer>
  )
}

/** やね(1・2・3画目)。drop だけ 下に さがっている */
function Roof({ drop, squash }: { readonly drop: number; readonly squash: number }) {
  return (
    <Layer y={drop} scaleY={1 - squash} origin={[54, 31]}>
      <path d="M19 31 L54 8.5 L89 31 Z" fill={ROOF_RED} />
      <path d="M54 8.5 L89 31 L54 31 Z" fill={shade(ROOF_RED, 0.14)} />
      <Bone char={CHAR} n={3} color={shade(TIMBER, 0.2)} width={3.4} />
      <Bone char={CHAR} n={1} color={TIMBER} width={2.6} />
      <Bone char={CHAR} n={2} color={shade(ROOF_RED, 0.2)} width={3} />
    </Layer>
  )
}

/** たかい はしら と 滑車(かっしゃ)と ロープ */
function Hoist({ t, drop }: { readonly t: number; readonly drop: number }) {
  const show = span(t, 0.5, 1.0)
  if (show <= 0) return null
  const ax = EAVE[0]
  const ay = EAVE[1] + drop
  return (
    <g opacity={show}>
      <rect x="106.4" y="12" width="2.4" height="86" rx="1" fill={shade(TIMBER, 0.1)} />
      <path d="M107.6 12.4 H103" stroke={shade(TIMBER, 0.1)} strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M${ax} ${ay} L${PULLEY[0]} ${PULLEY[1]} L${ROPE_X} ${GROUND - 1}`} fill="none" stroke="#e7c98c" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={PULLEY[0]} cy={PULLEY[1]} r="2" fill="#8a929c" />
      <circle cx={PULLEY[0]} cy={PULLEY[1]} r="0.7" fill="#d9dee3" />
    </g>
  )
}

function personAt(t: number, hy: number) {
  const walking = walk(t, { from: -22, to: PERSON_X, start: WALK_START, end: WALK_END, build: 'adult', height: 58, armSwing: 20 })
  const grip = span(t, GRIP, GRIP + 0.35, easeOut)
  const cheer = span(t, CHEER, CHEER + 0.4, backOut)
  const hang: PersonPose = { leftArm: walking.pose.leftArm ?? { swing: 3, bend: 8 }, rightArm: walking.pose.rightArm ?? { swing: 3, bend: 8 } }
  const upR = { swing: 150, bend: 14 }
  const upL = { swing: 156, bend: 12 }
  const gripped: PersonPose = {
    rightArm: mixLimb(hang.rightArm ?? upR, { to: [ROPE_X, hy] }, grip),
    leftArm: mixLimb(hang.leftArm ?? upL, { to: [ROPE_X, hy + 7] }, grip),
  }
  const pose: PersonPose =
    t < GRIP
      ? { ...walking.pose, head: t > WALK_END ? -7 : 4 }
      : {
          rightArm: mixLimb(gripped.rightArm ?? upR, upR, cheer),
          leftArm: mixLimb(gripped.leftArm ?? upL, upL, cheer),
          torso: -3 * (1 - cheer) * grip,
          head: -6 * (1 - cheer),
        }
  const face = t < WALK_END ? 'normal' : t < GRIP + 0.3 ? 'worried' : t < CHEER ? 'strain' : 'joy'
  const lean = -(2 + 4 * ((hy - HAND_TOP) / ONE_PULL)) * grip * (1 - cheer)
  return { ...walking, y: GROUND, pose, face, lean, lift: cheer > 0 ? Math.abs(wave(t - CHEER, 0.7)) * 3 * (1 - span(t, CHEER + 1.2, CHEER + 1.6)) : 0 } as const
}

/** ひとやすみ の 小鳥(にぎやかし)。空を よこぎる */
function Passing({ t }: SceneProps) {
  const p = span(t, 0.8, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 100} y={16 + Math.sin(p * 5) * 3} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const { s, hy } = pullAt(t)
  const drop = roofDrop(s)
  const seat = span(t, SEATED - 0.15, SEATED + 0.2)
  const squash = Math.sin(seat * Math.PI) * 0.05
  const person = personAt(t, hy)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Frame t={t} />
        <Layer opacity={span(t, 0.4, 0.8)}>
          <Roof drop={drop} squash={squash} />
        </Layer>
        <Hoist t={t} drop={drop} />
        <Passing t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.1)}>
          <Person {...person} look={{ ...LOOKS.man, top: CLOTHES.blue.top }} />
          <Notice x={PERSON_X - 3} y={34} r={3.2} show={during(t, WALK_END + 0.2, GRIP + 0.2, 0.15)} dir={-1} />
          <Sweat t={t} x={PERSON_X - 6} y={44} show={during(t, PULL_START + 0.4, SEATED, 0.25)} />
        </Layer>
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
    { at: 0, label: 'かべの 骨ぐみが 立つ', sound: 'pop' },
    { at: WALK_START, label: 'だいくさんが きて、やねが ないのに 気づく' },
    { at: PULL_START, label: 'ロープで やねを ひきあげる', sound: 'pop' },
    { at: SEATED, label: 'やねが のって、大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '完 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

