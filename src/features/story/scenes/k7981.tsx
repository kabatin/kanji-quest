/*
 * 禁(きん): じんじゃの 林に ロープが はられて、「はいっては だめ」。
 *
 * ほね(画と絵の対応)
 *   1〜8画目(林)  … 2本の 木。1・5画目 = 左右の木の 大きな えだ、2・6画目 = みき、
 *                     3・4画目 / 7・8画目 = それぞれの 木の 左右に たれた えだ
 *   9画目(一)    … 「はいるな」の ふだ(こぶりな いた)
 *   10画目(一)   … 木と 木の あいだに はられた ロープ
 *   11画目(亅)   … ふだを 立てている 太い ぼう(ロープの 下の ぶぶん)
 *   12・13画目   … ロープから ひらひら たれた 紙の かざり(しで)
 *
 * ながれ
 *   林の 木が そだつ → じんじゃの 人が ロープを もって あるいてきて、2本の 木の あいだに ピンと はる
 *   → 男の子が わくわく はしってきて、ロープの まえで「えっ!」と とまる
 *   → じんじゃの 人が 手を 出して「ここから さきは だめ」 → 男の子は しゅん として、ぺこり と おじぎ
 *   → にっこり なかなおり → ほね が ひかって、絵が うすくなり、字「禁」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, CLOTHES, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, run, Sweat, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '禁'

/** くぎり の時間(秒) */
const COME_PRIEST = 0.8
const TIE = 2.3
const COME_BOY = 2.7
const STOP = 3.9
const BOW = 5.2
const UP = 6.1
const INK = 6.7
const DONE = 10.0
const DURATION = 10.7

const GROUND = 96
/** ロープの たかさ。10画目の 線 */
const ROPE_Y = 67
/** ロープの 左の ぼう と 右の ぼう の x */
const LEFT_STAKE = 19
const RIGHT_STAKE = 91
/** 2本の 木の みき の x(2画目・6画目) */
const TRUNK_L = 35.9
const TRUNK_R = 70.1
/** ふだを 立てている ぼう の x(11画目) */
const POST_X = 54.6

const HANG: LimbAngles = { swing: 4, bend: 8 }
const PALM: LimbAngles = { swing: 100, bend: 14 }

/** 地面に 立つ 木。みき(2・6画目)から 下は 地面まで のびている */
function GroveTree({ t, x, trunkN, boughs, fall }: { readonly t: number; readonly x: number; readonly trunkN: number; readonly boughs: readonly number[]; readonly fall: number }) {
  const grow = span(t, 0, 0.6, backOut)
  const arms = span(t, 0.3, 0.8, backOut)
  const sway = wave(t, 3.4, x) * 1.2
  return (
    <>
      <ellipse cx={x} cy="97.4" rx={13 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * grow} scaleY={grow} origin={[x, GROUND]}>
        {/* 地面まで とどく みき(上の ぶぶんは 画の線) */}
        <path d={`M${x - 8} 97 Q${x - 2.4} 91 ${x - 4.4} 82 L${x - 4.4} 48 L${x + 4.4} 48 L${x + 4.4} 82 Q${x + 2.4} 91 ${x + 8} 97 Z`} fill={PALETTE.bark} />
        <Bone char={CHAR} n={trunkN} color={PALETTE.bark} width={9.5} />
        <path d={`M${x - 1.6} 52 q1.5 4 0 9 M${x + 1.6} 74 q-1.2 4 0.2 8`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={arms} origin={[x, 30]}>
        {boughs.map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === boughs[0] ? 5.6 : 4.8} />
        ))}
      </Layer>
      <Canopy x={x + fall} y={17} r={19} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** ロープを ささえる 細い ぼう */
function Stake({ x, grow }: { readonly x: number; readonly grow: number }) {
  return (
    <Layer scaleY={grow} origin={[x, GROUND]}>
      <rect x={x - 1.7} y={ROPE_Y - 6} width="3.4" height={GROUND - ROPE_Y + 6} rx="1" fill={PALETTE.wood} />
      <rect x={x - 1.7} y={ROPE_Y - 6} width="1.3" height={GROUND - ROPE_Y + 6} rx="0.6" fill={PALETTE.barkDark} opacity="0.35" />
    </Layer>
  )
}

/** 「はいるな」の ふだ。いた の まんなかに 赤い ばつ(字は つかわない) */
function Notice_Board({ grow }: { readonly grow: number }) {
  return (
    <Layer scale={grow} origin={[POST_X, GROUND]}>
      <rect x={POST_X - 2.2} y="58" width="4.4" height={GROUND - 58} rx="1.2" fill={PALETTE.wood} />
      <rect x={POST_X - 2.2} y="58" width="1.6" height={GROUND - 58} rx="0.7" fill={PALETTE.barkDark} opacity="0.35" />
      <rect x="42" y="47.5" width="25.2" height="12" rx="2.4" fill="#fff1d6" stroke={PALETTE.wood} strokeWidth="1.2" />
      <path d="M50 50.4 L59 57 M59 50.4 L50 57" stroke="#e8534a" strokeWidth="2.2" strokeLinecap="round" />
    </Layer>
  )
}

/** ロープの かたほうの はし(左の ぼう)から、手(はし)まで。すこし たれる */
function Rope({ end, pull }: { readonly end: readonly [number, number]; readonly pull: number }) {
  const sag = 4.5 * (1 - pull)
  const mx = (LEFT_STAKE + end[0]) / 2
  const my = (ROPE_Y + end[1]) / 2 + sag
  const d = `M${LEFT_STAKE} ${ROPE_Y} Q${mx} ${my} ${end[0]} ${end[1]}`
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#d9bd7c" strokeWidth="2.6" />
      <path d={d} stroke="#a98648" strokeWidth="2.6" strokeDasharray="1.1 1.6" />
    </g>
  )
}

/** しで(紙の かざり)。ロープから ぶらさがり、ななめに ひらひら */
function Shide({ x, side, t }: { readonly x: number; readonly side: -1 | 1; readonly t: number }) {
  const swing = side * (28 + wave(t, 1.6, x) * 5)
  return (
    <Layer x={x} y={ROPE_Y + 1.2} rotate={-swing}>
      <path d="M-2.2 0 H2.2 V6 L0.2 8 L2.2 10 V15 L0.2 17 L2.2 19 V24 H-2.2 V19 L-0.2 17 L-2.2 15 V10 L-0.2 8 L-2.2 6 Z" fill="#ffffff" stroke="#c9c2b4" strokeWidth="0.5" strokeLinejoin="round" />
    </Layer>
  )
}

/** じんじゃの 人。ロープの はしを もって あるいてきて、ぼうに むすぶ。そのあと 「だめ」と 手を 出す */
function priestAt(t: number) {
  const w = walk(t, { from: 128, to: 99, start: COME_PRIEST, end: TIE - 0.2, build: 'adult', height: 58, armSwing: 8 })
  const gripping = { to: [w.x - 9, ROPE_Y] as const }
  const afterTie = mixLimb(gripping, HANG, span(t, TIE, TIE + 0.5, easeInOut))
  const palm = mixLimb(afterTie, mixLimb(PALM, { swing: 100, bend: 14 + wave(t, 0.5) * 6 }, 0.5), span(t, STOP + 0.1, STOP + 0.5, easeOut))
  const arm = mixLimb(palm, HANG, span(t, BOW + 0.6, BOW + 1.1, easeInOut))
  const face: Expression = t < STOP ? 'normal' : t < BOW + 0.6 ? 'normal' : 'smile'
  const pose = { ...w.pose, rightArm: t < TIE ? gripping : arm, head: t >= STOP && t < BOW ? -3 : 0 }
  return { ...w, y: GROUND, pose, face }
}

/** 男の子。はしってきて とまり、しゅん として おじぎ、にっこり */
function boyAt(t: number) {
  const r = run(t, { from: -14, to: 32, start: COME_BOY, end: STOP - 0.1, build: 'child', height: 44 })
  const bow = span(t, BOW, BOW + 0.55, easeInOut) * (1 - span(t, UP, UP + 0.5, easeInOut))
  const pose = mixPose(r.moving ? r.pose : posture('stand', 'right'), posture('bow', 'right'), bow)
  const face: Expression = t < COME_BOY ? 'normal' : t < STOP ? 'joy' : t < STOP + 0.6 ? 'surprised' : t < UP ? 'sad' : 'smile'
  // とまった しゅんかん、すこし のけぞる
  const jolt = Math.sin(span(t, STOP - 0.1, STOP + 0.4) * Math.PI) * -5
  return { ...r, y: GROUND, pose: { ...pose, torso: (pose.torso ?? 0) + jolt }, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const priest = priestAt(t)
  const boy = boyAt(t)
  const boyHead = personRig(boy).world.head
  const rig = personRig(priest)
  // ロープの はし: むすぶまでは 手の さき、そのあとは 右の ぼう
  const hand = rig.world.arms.right.end
  const tied = span(t, TIE - 0.2, TIE + 0.2)
  const end: readonly [number, number] = t < TIE - 0.2 ? [hand[0], hand[1]] : [mix(t, TIE - 0.2, TIE + 0.2, hand[0], RIGHT_STAKE), mix(t, TIE - 0.2, TIE + 0.2, hand[1], ROPE_Y)]
  const ropeShow = span(t, COME_PRIEST + 0.55, COME_PRIEST + 0.8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 10]} clouds={[[62, 5, 0.7]]} tufts={[4, 22, 50, 66, 104]} />
        <GroveTree t={t} x={TRUNK_L} trunkN={2} boughs={[1, 3, 4]} fall={-1} />
        <GroveTree t={t} x={TRUNK_R} trunkN={6} boughs={[5, 7, 8]} fall={1} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Bird x={52} y={28} t={t} facing="right" size={0.9} />
        </Layer>
        <Stake x={LEFT_STAKE} grow={span(t, 0.4, 0.8, backOut)} />
        <Stake x={RIGHT_STAKE} grow={span(t, 0.4, 0.8, backOut)} />
        <Notice_Board grow={span(t, 0.5, 1.0, backOut)} />
        <Layer opacity={ropeShow}>
          <Rope end={end} pull={tied} />
        </Layer>
        <Layer opacity={tied}>
          <Shide x={33.3} side={1} t={t} />
          <Shide x={72.5} side={-1} t={t} />
        </Layer>
        <Layer opacity={span(t, COME_PRIEST - 0.1, COME_PRIEST + 0.15)}>
          <Person {...priest} look={{ ...LOOKS.man, top: CLOTHES.white.top, bottom: '#3b4a73' }} />
        </Layer>
        <Layer opacity={span(t, COME_BOY - 0.1, COME_BOY + 0.15)}>
          <Person {...boy} look={LOOKS.boy} />
          <Notice x={boyHead[0]} y={boyHead[1]} r={5.2} show={during(t, STOP, STOP + 0.8, 0.15)} dir={1} />
          <Sweat t={t} x={boyHead[0] - 3} y={boyHead[1] - 5} show={during(t, STOP + 0.5, BOW, 0.2)} dir={-1} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '林の 木が そだつ', sound: 'pop' },
    { at: COME_PRIEST, label: 'じんじゃの 人が ロープを もってくる' },
    { at: TIE, label: '木の あいだに ロープを はる', sound: 'pop' },
    { at: COME_BOY, label: '男の子が はしってくる' },
    { at: STOP, label: 'えっ! ここから さきは だめ', sound: 'pop' },
    { at: BOW, label: 'ぺこり と おじぎ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '禁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
