/*
 * 済(すむ): みずで おさらを あらって、きれいに そろえて ならべる。これで おてつだいが すむ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(氵) … 水道の じゃぐちから おちる 水。3画目は 水そうに はねる 水
 *   4画目           … 天じょうから さがる ランプ
 *   5画目           … まどの カーテンレール
 *   6・7画目        … カーテンの かたちを ささえる すじ(字の たすきの 2本。絵では まどの 上の ひかり)
 *   8画目           … 食器だなの 左の あし(ななめに ひらく)
 *   9・10画目       … 食器だなの 上と 下の たな。おさらが 1まいずつ ならぶ
 *   11画目          … 食器だなの 右の あし
 *
 * ながれ
 *   おへやが できる → 女の子が 山もりの よごれた おさらを 見て「うわあ」(こまった顔)
 *   → じゃぐちから 水が でて、ごしごし あらうと よごれが おちて きれいに なる
 *   → きれいな おさらを かかえて、くるっと むきを かえ、食器だなへ あるく
 *   → 1まいずつ たなに のせる(はじめは 少し ななめ、ちょんと おして まっすぐ そろえる)
 *   → 3まい ならんだら ばんざい。ランプが ぱっと ともり、ほね が ひかって 字「済」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。おさらを かかえる ところは holdPose。
 * おさら・水そう・食器だな・じゃぐち は ここで 描く(食器だなの あし と たなは、字の 画と 同じ形なので Bone)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { mixLimb, Person, personRig, posture, Room, Sigh, turnAround, walk, holdPose, LOOKS, type PersonProps } from '../sceneFigures'

const CHAR = '済'

/** くぎり の時間(秒) */
const WORRY_END = 1.3
const WASH_END = 2.7
/** かかえて ふりむく */
const TURN = 3.2
const STEP_IN = 3.55
/** おさらを たなへ のせる 時刻(1まいめ・2まいめ・3まいめ)と、1まいに かける 時間 */
const PLACE = [4.15, 5.2, 6.25] as const
const PLACE_LEN = 0.55
const JOY = 6.85
const INK = 7.5
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const KID = { build: 'child', height: 44 } as const
/** こども の すわる いち ではなく、水そうの まえで 立つ x */
const WASH_X = 34
/** おさらの 大きさ と、たな の 上で の 高さ(下の たなの 上の面 y=78) */
const PLATE_R = 4.2
const SHELF_Y = 78
const PLATE_Y = SHELF_Y - 1.6 - PLATE_R
/** こどもが 立つ x と、そこから みた おさら の x(うで の とどく 13 さき) */
const STAND_AT = [43, 51, 59] as const
const REACH_X = 13

const WATER = '#7cc4f2'
const WOOD = '#c9985f'
const WOOD_DARK = '#a5764b'
const STEEL = '#c9d3dc'
const DIRT = '#a9783f'

const HANG = { swing: 3, bend: 8 } as const

/** おさらを まとめて うつ(3まい ふんわり ずらして かさねる)。くばんごう 0..2。 */
const SLOT: readonly (readonly [number, number])[] = [
  [-3.5, 1],
  [0, 0],
  [3.5, -1],
]

/** おさら 1まい。dirt は よごれ(0〜1)、shine は きらり(0〜1) */
function Plate({ x, y, tilt = 0, dirt = 0, shine = 0 }: { readonly x: number; readonly y: number; readonly tilt?: number; readonly dirt?: number; readonly shine?: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`}>
      <circle r={PLATE_R} fill="#fbfaf5" stroke="#d9d4c6" strokeWidth="0.5" />
      <circle r={PLATE_R * 0.66} fill="none" stroke="#9fcbee" strokeWidth="0.8" />
      {dirt > 0.02 ? (
        <g fill={DIRT} opacity={dirt}>
          <ellipse cx="1.1" cy="-0.9" rx="1.7" ry="1.1" />
          <ellipse cx="-1.4" cy="1.3" rx="1.1" ry="0.8" />
          <ellipse cx="2" cy="1.6" rx="0.7" ry="0.6" />
        </g>
      ) : null}
      {shine > 0.02 ? <path d="M2.2 -4.6 L2.9 -2.6 L4.9 -1.9 L2.9 -1.2 L2.2 0.8 L1.5 -1.2 L-0.5 -1.9 L1.5 -2.6 Z" fill="#fff6b8" opacity={shine} transform={`scale(${(0.6 + shine * 0.6).toFixed(2)})`} /> : null}
    </g>
  )
}

/** おさらの たば。n まい(うしろ から じゅんに へる) */
function Stack({ x, y, n, dirt = 0 }: { readonly x: number; readonly y: number; readonly n: number; readonly dirt?: number }) {
  return (
    <>
      {SLOT.slice(0, Math.max(0, n)).map(([dx, dy], i) => (
        <Plate key={i} x={x + dx} y={y + dy} dirt={dirt} />
      ))}
    </>
  )
}

/** かべ と まど と カーテンレール と ランプ。ランプは おわりに ぱっと ともる */
function Wall({ t }: SceneProps) {
  const lit = span(t, JOY, JOY + 0.25, easeOut)
  return (
    <>
      {/* ランプ(4画目の いち。ひもが 天じょうから さがる) */}
      <path d="M63.5 -2 V11.6" stroke="#6b5a4a" strokeWidth="0.8" />
      <circle cx="63.5" cy="17" r={10 + lit * 3} fill="#fff1b8" opacity={lit * 0.5} />
      <path d="M59 19.5 Q59.4 12.2 63.5 11.6 Q67.6 12.2 68 19.5 Z" fill="#e9b04c" />
      <ellipse cx="63.5" cy="19.6" rx="4.4" ry="1.1" fill={lit > 0.1 ? '#fff4c0' : '#f3dca0'} />
      {/* まど */}
      <rect x="49.5" y="28" width="34" height="28" rx="1.5" fill="#cfeaf7" stroke="#e9eef2" strokeWidth="1.6" />
      <circle cx="73" cy="38" r="4.4" fill="#ffe9a0" />
      <ellipse cx="59" cy="48.5" rx="6" ry="2" fill="#ffffff" opacity="0.8" />
      {/* カーテン(レールから たれる) */}
      <path d="M40.5 24 Q46 38 44 60 L50 60 Q51 40 52 24 Z" fill="#f4b8c4" />
      <path d="M82 24 Q83 40 84 60 L90 60 Q88 38 92 24 Z" fill="#f4b8c4" />
      <Bone char={CHAR} n={5} color={WOOD_DARK} width={2.2} />
    </>
  )
}

/** 食器だな。あし と たな は 字の 画と おなじ 形 */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0.15, 0.75, backOut)
  return (
    <Layer scaleY={grow} origin={[61, 99]}>
      <Bone char={CHAR} n={8} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={11} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={9} color={WOOD} width={2.6} />
      <Bone char={CHAR} n={10} color={WOOD} width={2.6} />
      {/* 上の たなの コップ(ならんだ おさらと ぶつからない すみ) */}
      <rect x="73.6" y="60.2" width="4.6" height="4.6" rx="1" fill="#f4e3a8" />
      <rect x="53" y="61" width="4" height="3.8" rx="1" fill="#a9d6f2" />
    </Layer>
  )
}

/** 水そう の おく がわ と 水。plates は この 上に のる */
function SinkBack() {
  return (
    <>
      <rect x="2" y="83" width="28" height="15" rx="1" fill="#b98b5e" />
      <path d="M16 85 V97" stroke="#9a6f47" strokeWidth="0.7" />
      <rect x="4.5" y="68" width="24" height="13" rx="2.4" fill="#dbe3ea" stroke={STEEL} strokeWidth="0.8" />
    </>
  )
}

/** 水そう の てまえ の 水 と ふち、あわ、水の はね */
function SinkFront({ t, flow }: { readonly t: number; readonly flow: number }) {
  const bubbles = during(t, 1.3, 3.0, 0.3)
  return (
    <>
      <path d="M5 77 H28 V80 Q28 81 27 81 H6 Q5 81 5 80 Z" fill={WATER} opacity="0.88" />
      <rect x="0" y="80.4" width="31" height="3.4" rx="1" fill="#e6eaee" />
      {bubbles > 0.02 ? (
        <g opacity={bubbles} fill="#ffffff" stroke="#b9d9ef" strokeWidth="0.4">
          {[0, 1, 2, 3, 4].map((i) => {
            const p = (t * 0.7 + i * 0.21) % 1
            return <circle key={i} cx={9 + i * 4.3 + Math.sin(p * 9 + i) * 1.1} cy={77 - p * 9} r={0.8 + (i % 3) * 0.55} />
          })}
        </g>
      ) : null}
      {flow > 0.05 ? (
        <g opacity={flow} stroke="#cdeafb" strokeWidth="0.7" fill="none" strokeLinecap="round">
          <ellipse cx="18.4" cy="77.4" rx={2 + wave(t, 0.35) * 0.5 + 2} ry="0.8" />
          <path d="M14 75.6 q-1 -1.6 -2 -1.6 M23 75.6 q1 -1.6 2 -1.6" />
        </g>
      ) : null}
    </>
  )
}

/** じゃぐち。水は 1・2・3画目の あたりを おちて、水そうへ */
function Tap({ t, flow }: { readonly t: number; readonly flow: number }) {
  return (
    <>
      <rect x="-2" y="8.4" width="20.4" height="3.6" rx="1.4" fill="#9aa5b1" />
      <rect x="15.4" y="8.4" width="3.8" height="7.6" rx="1.4" fill="#9aa5b1" />
      <rect x="6" y="5.4" width="6" height="3.4" rx="1.2" fill="#e5463b" />
      {flow > 0.02 ? (
        <>
          <rect x={18.3 - 0.9 * flow} y="16" width={1.8 * flow} height="61" rx="0.8" fill={WATER} opacity="0.85" />
          <line x1="18.3" y1="16" x2="18.3" y2="77" stroke="#e3f4fd" strokeWidth={0.7 * flow} strokeDasharray="4 4" strokeDashoffset={-t * 26} />
        </>
      ) : null}
    </>
  )
}

/** こどもの ばしょ と かっこう */
function kidAt(t: number): { readonly props: PersonProps; readonly nStack: number; readonly stackAt: readonly [number, number] } {
  const plan =
    t < 4.4
      ? walk(t, { from: WASH_X, to: STAND_AT[0], start: STEP_IN, end: 4.15, ...KID, armSwing: 8 })
      : t < 5.45
        ? walk(t, { from: STAND_AT[0], to: STAND_AT[1], start: 4.7, end: 5.2, ...KID, armSwing: 8 })
        : walk(t, { from: STAND_AT[1], to: STAND_AT[2], start: 5.75, end: 6.25, ...KID, armSwing: 8 })
  const turn = turnAround(t, TURN, 'left', 'right')
  const body = t < STEP_IN ? { ...plan, ...turn } : plan
  const hold = holdPose({ ...body, y: GROUND }, 'chest', 12)
  const holdL = hold.pose.leftArm ?? HANG
  const holdR = hold.pose.rightArm ?? HANG

  // あらう: 水そうの なかへ りょうてを のばして ごしごし(さいしょは だらんと たらす)
  const scrub = wave(t, 0.55) * 2
  const reachIn = span(t, WORRY_END - 0.2, WORRY_END + 0.2)
  const washL = mixLimb(HANG, { to: [22 - scrub * 0.8, 77] }, reachIn)
  const washR = mixLimb(HANG, { to: [24.4 + scrub, 76] }, reachIn)
  // おさらを もちあげて かかえる
  const lifted = span(t, WASH_END, TURN, easeInOut)
  let left = mixLimb(washL, holdL, lifted)
  const right = mixLimb(washR, holdR, lifted)

  // たなへ のせる: ひだりの うで(てまえ)で おさらを とどけて、もどす
  PLACE.forEach((start, k) => {
    const p = span(t, start, start + PLACE_LEN)
    if (p <= 0 || p >= 1) return
    const aim: readonly [number, number] = [STAND_AT[k] + REACH_X - 1.2, PLATE_Y + 2]
    left = p < 0.5 ? mixLimb(holdL, { to: aim }, span(p, 0, 0.5, easeInOut)) : mixLimb({ to: aim }, holdL, span(p, 0.5, 1, easeInOut))
  })

  // ばんざい
  const joy = span(t, JOY, JOY + 0.35, easeInOut)
  const banzai = posture('banzai', 'right')
  if (joy > 0) left = mixLimb(left, banzai.leftArm ?? HANG, joy)
  const rightFinal = joy > 0 ? mixLimb(right, banzai.rightArm ?? HANG, joy) : right
  const hop = t > JOY + 0.1 && t < JOY + 0.7 ? 2.4 * Math.abs(Math.sin(((t - JOY - 0.1) * Math.PI) / 0.3)) : 0

  const washing = t < WASH_END
  const face: PersonProps['face'] = t < WORRY_END ? 'worried' : t < 2.3 ? 'strain' : t < JOY ? 'smile' : 'joy'
  const pose = {
    ...body.pose,
    leftArm: left,
    rightArm: rightFinal,
    torso: washing ? 8 * reachIn : 0,
    head: washing ? 6 + (t < WORRY_END ? 6 : 0) : 0,
  }
  const props: PersonProps = { ...body, y: GROUND, pose, face, lift: hop, gazeY: t < TURN ? 1 : 0.2 }
  const nStack = 3 - PLACE.filter((s) => t >= s).length
  const stackAt: readonly [number, number] = [mix(lifted, 0, 1, 16, hold.at[0]), mix(lifted, 0, 1, 75, hold.at[1])]
  return { props, nStack, stackAt }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { props, nStack, stackAt } = kidAt(t)
  const flow = span(t, 0.5, 0.8) * (1 - span(t, WASH_END - 0.1, WASH_END + 0.15))
  const inTub = t < WASH_END
  const dirt = 1 - span(t, 1.4, 2.5)
  const rigLeft = personRig(props).world.arms.left.end
  const show = span(t, 0, 0.5)

  // おさら: おいた あと(ななめ → まっすぐ)と、てに もって はこんでいる あいだ
  const plates = PLACE.map((start, k) => {
    const p = span(t, start, start + PLACE_LEN)
    const x = STAND_AT[k] + REACH_X
    if (p <= 0) return null
    if (p < 0.5) return <Plate key={k} x={rigLeft[0] + 1.2} y={rigLeft[1] - 2} tilt={-10} />
    const settle = span(p, 0.5, 0.78, easeOut)
    const tilt = (1 - settle) * 14 * (1 - span(p, 0.78, 1))
    const shine = during(t, JOY + 0.1, JOY + 1.2, 0.2)
    return <Plate key={k} x={x} y={PLATE_Y} tilt={tilt} shine={shine} />
  })

  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={show}>
          <Room floor={80} window={null} />
          <Wall t={t} />
        </Layer>
        <Rack t={t} />
        <Layer opacity={show}>
          <SinkBack />
          {inTub ? <Stack x={16} y={75} n={3} dirt={dirt} /> : null}
          <SinkFront t={t} flow={flow} />
          <Tap t={t} flow={flow} />
        </Layer>
        {plates}
        <Layer opacity={span(t, 0.2, 0.6)}>
          <Person
            {...props}
            look={LOOKS.girl}
            held={t >= WASH_END && nStack > 0 ? <Stack x={stackAt[0]} y={stackAt[1]} n={nStack} /> : undefined}
          />
        </Layer>
        <Sigh x={props.x - 3} y={GROUND - 48} p={span(t, 0.3, 1.2, easeOut)} show={during(t, 0.3, 1.2, 0.2)} dir={-1} />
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
    { at: 0, label: 'おへやが できる', sound: 'pop' },
    { at: 0.5, label: 'よごれた おさらを 見て こまる。水が でる' },
    { at: 1.4, label: 'ごしごし あらうと きれいに なる' },
    { at: STEP_IN, label: 'おさらを かかえて 食器だなへ' },
    { at: PLACE[0], label: '1まいずつ そろえて ならべる', sound: 'pop' },
    { at: JOY, label: 'ならんだ! ばんざい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '済 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
