/*
 * 案(あん): 木の つくえで ほっと ひといき。いい 案が うかぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … てんじょうから さがる でんきの コード(さきに でんきゅう)
 *   2・3画目     … やねの はり(2画目は かたがわの みじかい はり、3画目は よこに わたした 大きな はり)
 *   4・5・6画目  … 女。つくえに むかって かんがえる 子の 上半身(いまは ほね だけ。字に なるとき 重なる)
 *   7画目(一)   … 木の つくえの 天板
 *   8画目(丨)   … つくえの まんなかの あし
 *   9・10画目    … つくえの ひらいた 左右の あし
 *
 * ながれ
 *   木の つくえが できる → 女の子が こまった かお で かんがえこむ(ためいき)
 *   → あたたかい お茶を ひとくち のんで「ほっ」と ひといき
 *   → かおが ほぐれた とき、でんきゅうが ぱっと ともって いい 案が うかぶ
 *   → ほね が ひかって、絵が うすくなり、字「案」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, deskHeight, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Room, Sigh, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '案'

/** くぎり の時間(秒) */
const THINK = 0.9
const SIP = 3.6
const IDEA = 5.6
const INK = 6.8
const DONE = 9.9
const DURATION = 10.6

/** 女の子の あし が つく ゆかの たかさ */
const TABLE_TOP = 70.5
const HEIGHT = 44
const SEAT_X = 17
const WALL = 78
const BULB: readonly [number, number] = [56, 27]
const CUP_X = 40

/** 女の子の 場所(すわった かっこう)。つくえの 上の 面に 合わせて y を きめる */
const GIRL_Y = TABLE_TOP + deskHeight('child', HEIGHT)
const SEATED: Placement = { x: SEAT_X, y: GIRL_Y, facing: 'right', build: 'child', height: HEIGHT, pose: posture('sitChair', 'right') }

function girl(t: number): Placement & { readonly face: 'worried' | 'closed' | 'smile' | 'joy' | 'normal' } {
  const head = personRig(SEATED).world.head
  const chin: readonly [number, number] = [head[0] + 2.6, head[1] + 4.4]
  const restHand: readonly [number, number] = [32, TABLE_TOP - 1.5]
  const cupHand: readonly [number, number] = [CUP_X - 1, TABLE_TOP - 3]
  const mouth: readonly [number, number] = [head[0] + 4.5, head[1] + 3.5]
  // かんがえこむ(ほおづえ)→ お茶へ てを のばす → のむ → もどす
  const think = span(t, THINK - 0.2, THINK + 0.5, easeInOut)
  const reach = span(t, SIP - 0.9, SIP - 0.2, easeInOut)
  const drink = span(t, SIP - 0.2, SIP + 0.5, easeInOut) * (1 - span(t, SIP + 1.0, SIP + 1.6, easeInOut))
  const back = span(t, SIP + 1.0, SIP + 1.6, easeInOut)
  const onTable = { to: restHand }
  let arm = mixLimb(onTable, { to: chin }, think * (1 - reach))
  arm = mixLimb(arm, { to: cupHand }, reach * (1 - drink))
  arm = mixLimb(arm, { to: mouth }, drink)
  arm = mixLimb(arm, onTable, back)
  const sip = drink > 0.5
  const pose: PersonPose = {
    ...SEATED.pose,
    leftArm: arm,
    torso: 6 * (1 - think) + think * 12 - reach * 6 - back * 6 + span(t, IDEA, IDEA + 0.4) * -8,
    head: think * 10 * (1 - back) - drink * 10 + wave(t, 2.4) * 0.6,
  }
  const face = t < IDEA ? (sip ? 'closed' : t < SIP + 1.4 && t > SIP - 0.4 ? 'normal' : t > SIP + 1.4 ? 'smile' : 'worried') : 'joy'
  return { ...SEATED, pose, face }
}

/** てんじょう の はり と、さがる コード・でんきゅう */
function Ceiling({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  const lit = span(t, IDEA, IDEA + 0.25, backOut)
  const swing = wave(t, 2.8) * 0.8 * (1 - lit * 0.5)
  return (
    <>
      <rect x="0" y="0" width="109" height="9" fill={PALETTE.furnitureDark} opacity="0.35" />
      <Layer opacity={grow}>
        <Bone char={CHAR} n={2} color={PALETTE.furnitureDark} width={3.4} />
        <Bone char={CHAR} n={3} color={PALETTE.furnitureDark} width={4.4} />
      </Layer>
      <Layer rotate={swing} origin={[54.5, 0]} opacity={grow}>
        <line x1="54.5" y1="0" x2="56.1" y2={BULB[1] - 4.4} stroke="#4b4038" strokeWidth="1" strokeLinecap="round" />
        <Bone char={CHAR} n={1} color="#4b4038" width={1.1} />
        <rect x={BULB[0] - 1.8} y={BULB[1] - 5.2} width="3.6" height="2.8" rx="0.8" fill="#6d5c4d" />
        <circle cx={BULB[0]} cy={BULB[1]} r="4.3" fill={lit > 0 ? '#ffe888' : '#d9dde0'} />
        <circle cx={BULB[0] - 1.4} cy={BULB[1] - 1.4} r="1.3" fill="#ffffff" opacity="0.75" />
        <path d={`M${BULB[0] - 1.4} ${BULB[1] + 1.4} q1.4 -2.6 2.8 0`} fill="none" stroke={lit > 0 ? '#e5a52a' : '#9aa0a4'} strokeWidth="0.6" strokeLinecap="round" />
        {lit > 0 && <circle cx={BULB[0]} cy={BULB[1]} r={Math.max(0, 6 + lit * 8)} fill="#fff3a8" opacity={0.35 * lit} />}
      </Layer>
      {lit > 0 && (
        <g stroke="#f0b020" strokeWidth="1.2" strokeLinecap="round" opacity={during(t, IDEA, IDEA + 2.4, 0.3)}>
          {[-160, -125, -55, -20, 20, 160].map((deg) => {
            const a = (deg * Math.PI) / 180
            const r1 = 7.5 + lit * 1.5
            const r2 = 10.5 + lit * 3
            return <line key={deg} x1={BULB[0] + Math.cos(a) * r1} y1={BULB[1] + Math.sin(a) * r1} x2={BULB[0] + Math.cos(a) * r2} y2={BULB[1] + Math.sin(a) * r2} />
          })}
        </g>
      )}
    </>
  )
}

/** 木の つくえ。天板(7画目)・まんなかの あし(8画目)・ひらいた あし(9・10画目) */
function Table({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const wood = PALETTE.bark
  return (
    <>
      <ellipse cx="54.5" cy="99.2" rx={34 * grow} ry="2.6" fill="#000000" opacity="0.12" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[54.5, 98]}>
        <Bone char={CHAR} n={9} color={wood} width={4.2} />
        <Bone char={CHAR} n={10} color={wood} width={4.2} />
        <Bone char={CHAR} n={8} color={PALETTE.barkDark} width={5} />
        <Bone char={CHAR} n={7} color={wood} width={4.6} />
      </Layer>
    </>
  )
}

/** つくえの 上: お茶(ゆげ)と、まっしろな 紙 */
function Desktop({ t }: SceneProps) {
  const appear = span(t, 0.7, 1.1, backOut)
  const steam = during(t, 1.2, SIP + 1.0, 0.4)
  const cupGone = 1 - span(t, SIP - 0.2, SIP + 0.4) * (1 - span(t, SIP + 1.0, SIP + 1.6))
  return (
    <Layer scale={appear} origin={[54.5, TABLE_TOP]}>
      <rect x="62" y={TABLE_TOP - 1.4} width="14" height="1.4" rx="0.5" fill="#ffffff" />
      <rect x="62" y={TABLE_TOP - 1.4} width="14" height="1.4" rx="0.5" fill="none" stroke="#d8d2c4" strokeWidth="0.3" />
      <Layer opacity={cupGone > 0.5 ? 1 : 0}>
        <path d={`M${CUP_X - 2.6} ${TABLE_TOP - 5} h5.2 v3 q0 2 -2.6 2 q-2.6 0 -2.6 -2 Z`} fill="#f4efe6" />
        <path d={`M${CUP_X + 2.6} ${TABLE_TOP - 4.2} q2.2 0 2.2 1.4 q0 1.4 -2.2 1.4`} fill="none" stroke="#f4efe6" strokeWidth="0.8" />
        <ellipse cx={CUP_X} cy={TABLE_TOP - 5} rx="2.6" ry="0.7" fill="#b9772f" />
        <g opacity={steam * 0.8} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" fill="none">
          <path d={`M${CUP_X - 0.8} ${TABLE_TOP - 6.5} q-1.2 -1.6 0 -3 q1.2 -1.6 0 -3`} transform={`translate(${wave(t, 1.4) * 0.5} 0)`} />
          <path d={`M${CUP_X + 1.2} ${TABLE_TOP - 6.5} q-1.2 -1.4 0 -2.6 q1.2 -1.4 0 -2.6`} />
        </g>
      </Layer>
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const person = girl(t)
  const rig = personRig(person)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const enter = span(t, 0.3, 0.7)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={WALL} window={null} />
        <Ceiling t={t} />
        <Table t={t} />
        <Desktop t={t} />
        <Layer opacity={enter}>
          <Chair {...person} />
          <Person {...person} look={LOOKS.girl} />
          {/* こまった とき の ためいき・ほっと した とき の ためいき */}
          <Sigh x={head[0] + headR + 1} y={head[1]} p={span(t, THINK + 0.8, THINK + 1.8, easeOut)} show={during(t, THINK + 0.8, THINK + 1.8, 0.2)} dir={1} />
          <Sigh x={head[0] + headR + 1} y={head[1]} p={span(t, SIP + 1.6, SIP + 2.4, easeOut)} show={during(t, SIP + 1.6, SIP + 2.4, 0.2)} dir={1} />
        </Layer>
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
    { at: 0, label: '木の つくえが できる', sound: 'pop' },
    { at: THINK, label: '女の子が こまって かんがえこむ' },
    { at: SIP, label: 'お茶を ひとくち、ほっと ひといき', sound: 'pop' },
    { at: IDEA, label: 'いい 案が うかぶ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '案 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
