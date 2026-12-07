/*
 * 康(こう): そとから いえに かえって、手を ごしごし あらう。げんきな からだ。
 *
 * ほね(画と絵の対応)
 *   1画目      … やねの てっぺんの えんとつ
 *   2画目      … やね の ひさし(よこに のびた はり)
 *   3画目      … いえの 左がわの はしら
 *   4・5・6画目 … かべの 上の たな と タオルかけ の ぼう(5画目)
 *   7画目      … あらう 子の どう と あし(たて)
 *   8・9画目   … 足もとの ふみ石(ななめ の 小さな 2つ)
 *   10・11画目 … あらい場の みず の ながれ と 台(やじるし の ように ひらく)
 *   (字の 画の 場所と 絵が ぴったり 重ならなくても、だいたい 同じ あたり なら よい)
 *
 * ながれ
 *   いえが できる → 子どもが 外から あるいて かえってくる(手は どろんこ)
 *   → あらい場の まえに 立ち、みず を 出して 手を ごしごし(あわが ふくらむ)
 *   → すっかり きれいに なって、「げんき!」と ちからこぶ を つくる
 *   → ほね が ひかって、絵が うすくなり、字「康」が のこる
 *
 * 人は Person。あるきは walk、ちからこぶは posture('banzai') の うでを まぜて。
 * 手を あらう 点は 子の 手先に あわせ、あわ・どろ は 手先の 場所(personRig)に ついてくる。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Limb, type Placement } from '../sceneFigures'

const CHAR = '康'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.9
/** てを あらいはじめる・すすぐ・ちからこぶ */
const WASH = 3.5
const RINSE = 5.2
const FLEX = 5.8
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 57
const KID_HEIGHT = 44
/** あらい場(台の うえの 水ばち)の ふち の たかさ と x */
const BASIN_X = 74
const BASIN_TOP = 76
/** 手を あらう ばしょ(水ばち の すこし 上) */
const HANDS: readonly [number, number] = [71, 71]

const WALL = '#f6ead2'
const WALL_SHADE = '#ecdcb9'
const ROOF = '#d9674f'
const ROOF_DARK = '#b84f3b'
const WOOD = '#a5764b'
const BRICK = '#c98d6b'
const TOWEL = '#7cc4f2'
const SOAP = '#ffffff'
const MUD = '#8a5a3a'

function House({ t }: SceneProps) {
  // 地面から せりあがる ように いえが できる
  const grow = span(t, 0, 0.9, backOut)
  const smoke = span(t, 0.9, 1.6)
  return (
    <Layer scaleY={Math.max(0, grow)} origin={[54, 97]}>
      {/* うしろの かべ と ゆか */}
      <rect x="22" y="26" width="72" height="71" fill={WALL} />
      <rect x="22" y="90" width="72" height="7" fill={WALL_SHADE} />
      {/* 右の かべ(まえが あいた いえ の おくゆき) */}
      <rect x="92" y="24" width="4" height="73" fill={WOOD} rx="1" />
      {/* 1画目: えんとつ */}
      <Bone char={CHAR} n={1} color={BRICK} width={5.6} />
      <rect x="50.6" y="10" width="7.8" height="3" rx="1" fill="#a96f50" />
      {/* やね */}
      <path d="M14 27.5 Q16 26 20 25 L52 16 Q54 15.4 56 16 L88 24 Q92 25 94 27 Z" fill={ROOF} />
      <path d="M16 27.5 L92 27.5 L94 28.4 L14 28.4 Z" fill={ROOF_DARK} />
      {/* 2画目: ひさしの はり */}
      <Bone char={CHAR} n={2} color={WOOD} width={3.4} />
      {/* 3画目: 左の はしら */}
      <Bone char={CHAR} n={3} color={WOOD} width={4.6} />
      {/* えんとつの けむり: ふわっと 上へ */}
      <g opacity={smoke * 0.85} fill="#ffffff">
        {[0, 1, 2].map((i) => {
          const p = (t * 0.45 + i / 3) % 1
          return <circle key={i} cx={55 + Math.sin(p * 6 + i) * 2 + p * 6} cy={9 - p * 8} r={Math.max(0, 1.6 + p * 2.2)} opacity={Math.sin(p * Math.PI)} />
        })}
      </g>
    </Layer>
  )
}

/** 壁の たな(4画目)と タオルかけ(5画目)、6画目の ふみ台 */
function WallThings({ t }: SceneProps) {
  const show = span(t, 0.5, 1.1)
  const sway = wave(t, 2.6) * 0.5
  return (
    <g opacity={show}>
      {/* 5画目: タオルかけの ぼう と タオル */}
      <Bone char={CHAR} n={5} color={WOOD} width={2}  />
      <path d={`M${40 + sway} 44 L${50 + sway} 43 L${50 + sway * 1.5} 56 Q${45 + sway} 58 ${40 + sway} 56 Z`} fill={TOWEL} />
      <path d={`M${40 + sway} 48 L${50 + sway} 47`} stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

/** あらい場: 台の うえに 水ばち、かべから 水道 */
function Sink({ t, flow }: { readonly t: number; readonly flow: number }) {
  const pipeY = 58
  const drips = [0, 0.33, 0.66]
  return (
    <>
      {/* 10・11画目の あたり: 台 と 水ばち */}
      <rect x={BASIN_X - 7} y={BASIN_TOP + 4} width="14" height={GROUND - BASIN_TOP - 4} fill={WOOD} rx="1.2" />
      <rect x={BASIN_X - 4.4} y={BASIN_TOP + 8} width="8.8" height="12" fill="#8c5f3a" rx="1" />
      <path d={`M${BASIN_X - 9.5} ${BASIN_TOP - 1} L${BASIN_X + 9.5} ${BASIN_TOP - 1} L${BASIN_X + 7.5} ${BASIN_TOP + 5} L${BASIN_X - 7.5} ${BASIN_TOP + 5} Z`} fill="#dfe8ee" />
      <ellipse cx={BASIN_X} cy={BASIN_TOP - 1} rx="9.5" ry="1.5" fill="#bcd0dc" />
      <ellipse cx={BASIN_X} cy={BASIN_TOP - 0.6} rx={Math.max(0, 7.6 * flow)} ry="1" fill={PALETTE.water} />
      {/* かべの すいどう: くだ → 先が 下を むく */}
      <rect x="88.5" y={pipeY - 1.4} width="3.4" height="14" rx="1.2" fill="#9fb0bb" />
      <path d={`M91 ${pipeY} L${BASIN_X + 4} ${pipeY} Q${BASIN_X + 1.5} ${pipeY} ${BASIN_X + 1.5} ${pipeY + 3}`} fill="none" stroke="#9fb0bb" strokeWidth="2.4" strokeLinecap="round" />
      <rect x={BASIN_X + 0.5} y={pipeY + 2} width="2" height="2.2" fill="#9fb0bb" />
      {/* みず: 手の うえ へ ほそく ながれる */}
      {flow > 0 && (
        <g opacity={flow}>
          {drips.map((d) => {
            const p = (t * 1.7 + d) % 1
            return <ellipse key={d} cx={BASIN_X + 1.5} cy={pipeY + 5 + p * (HANDS[1] - pipeY - 6)} rx="0.7" ry={1.1} fill={PALETTE.water} opacity={0.9 - p * 0.3} />
          })}
        </g>
      )}
    </>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const hang: Limb = { swing: 3, bend: 8 }
  const rub = wave(t, 0.34) * 1.7
  const washing = span(t, STOP + 0.1, WASH, easeInOut)
  const hand = (side: -1 | 1): Limb => ({ to: [HANDS[0] + (side === 1 ? rub : -rub) - side * 0.6, HANDS[1] + side * 0.4] })
  const flex = span(t, FLEX, FLEX + 0.4, backOut)
  const cheer = { leftArm: { swing: 118, bend: 8 } as Limb, rightArm: { swing: 98, bend: 12 } as Limb }
  // ばんざい: りょううでを 上へ(さいごは はねて よろこぶ)
  const washArms = { left: mixLimb(hang, hand(1), washing), right: mixLimb(hang, hand(-1), washing) }
  const left = t >= FLEX ? mixLimb(washArms.left, cheer.leftArm, Math.min(1, flex)) : washArms.left
  const right = t >= FLEX ? mixLimb(washArms.right, cheer.rightArm, Math.min(1, flex)) : washArms.right
  const walkingPose = t < STOP ? w.pose : {}
  const face = t < ARRIVE + 1.2 ? 'smile' : t < RINSE ? 'normal' : 'joy'
  const bob = t >= FLEX + 0.4 ? Math.abs(wave(t, 0.5)) * 1.2 : 0
  const person: Placement & { readonly face: 'smile' | 'normal' | 'joy' } = {
    ...w,
    y: GROUND,
    lift: bob,
    pose: t < STOP ? { ...walkingPose } : { leftArm: left, rightArm: right, torso: washing * 8 * (1 - flex), head: washing * 6 * (1 - flex) },
    face,
  }
  return person
}

/** どろ・あわ・水しぶき(手の まわり) */
function HandStuff({ t, at }: { readonly t: number; readonly at: readonly [number, number] }) {
  const mud = 1 - span(t, WASH + 0.2, RINSE - 0.2)
  const lather = during(t, WASH + 0.1, RINSE + 0.3, 0.3)
  const bubbles = [
    [-3.4, -2.6, 0],
    [3.2, -3.6, 0.25],
    [0.4, -5, 0.5],
    [-4.8, 0.2, 0.7],
    [4.6, -0.4, 0.15],
    [-1.2, -3.2, 0.4],
  ] as const
  return (
    <g>
      {/* どろ(さいしょ だけ) */}
      {t >= STOP && mud > 0 && (
        <g opacity={mud}>
          <circle cx={at[0] - 0.6} cy={at[1] + 0.4} r="1.5" fill={MUD} />
          <circle cx={at[0] + 1.4} cy={at[1] - 0.5} r="1.1" fill={MUD} />
        </g>
      )}
      {lather > 0 &&
        bubbles.map(([dx, dy, ph], i) => {
          const p = ((t * 0.9 + ph) % 1)
          const r = Math.max(0, (1.1 + (i % 3) * 0.5) * Math.sin(p * Math.PI) * lather)
          return <circle key={i} cx={at[0] + dx + Math.sin(t * 3 + i) * 0.4} cy={at[1] + dy - p * 3.4} r={r} fill={SOAP} stroke="#cfe6f6" strokeWidth="0.35" />
        })}
    </g>
  )
}

/** ちからこぶ の まわりの ぴかぴか(げんき の しるし) */
function Vigor({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, FLEX + 0.1, INK, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#ffb02e" strokeWidth="1.1" strokeLinecap="round">
      {[-60, -20, 20].map((deg, i) => {
        const a = ((deg - 90) * Math.PI) / 180
        const grow = 3.4 + wave(t, 0.5, i) * 0.7
        return <line key={deg} x1={x + Math.cos(a) * 6} y1={y + Math.sin(a) * 6} x2={x + Math.cos(a) * (6 + grow)} y2={y + Math.sin(a) * (6 + grow)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const handEnd = rig.world.arms.left.end
  const flow = during(t, STOP + 0.3, RINSE + 0.6, 0.25)
  const flexHand = rig.world.arms.left.end
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House t={t} />
        <WallThings t={t} />
        <Layer opacity={span(t, 0.4, 0.9)}>
          <Sink t={t} flow={flow} />
        </Layer>
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.1)}>
          <Person {...kid} look={LOOKS.girl} pack="randoseru" />
        </Layer>
        <HandStuff t={t} at={handEnd} />
        <Vigor t={t} x={flexHand[0]} y={flexHand[1]} />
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
    { at: 0, label: 'いえが できる', sound: 'pop' },
    { at: ARRIVE, label: '外から かえってくる' },
    { at: WASH, label: '手を ごしごし あらう', sound: 'pop' },
    { at: FLEX, label: 'げんき! ちからこぶ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '康 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
