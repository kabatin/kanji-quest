/*
 * 快(こころよい): あさ、まどを あけて のびーっ。こころが すっきり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(忄の ちょん ちょん) … 「すっきり!」と 心が かるくなった ときの、かるい 風の すじ(左と 右)
 *   3画目(忄の たて)           … 左に たばねた カーテン
 *   4画目(夬の 四角)           … まどの わく(右に 2まいの とびら)
 *   5画目(よこ)               … まどの したの いた(まどべ)。さいごは 子どもが ひろげた りょううで も ここ
 *   6画目(ノ)                 … まどの まんなかの しきり と、そこから 左ななめ下へ のびる 朝の ひかり
 *   7画目(はらい)             … まどの まんなかから 右ななめ下へ のびる 朝の ひかり
 *
 * ながれ
 *   へや が できる(まどは しまって いる)
 *   → ねむそうな 子どもが、まどの ほうへ あるいていく(うしろすがた)
 *   → あくび をして、せのびで まどの かけがね に 手を のばし、りょうほうの とびら を そとへ あける
 *   → 朝の ひかり と 風が ながれこみ、小鳥が うたう
 *   → 子どもが こちらを むいて、りょううで を ひろげて「のびーっ」。心が すっきり、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「快」が のこる
 *
 * 人は Person。あるきは walkDepth(おくへ)、むきを かえるのは turnAround。
 * まど・カーテン・ひかり・小鳥 は この場面で 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, Room, turnAround, walkDepth, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '快'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.3
const YAWN = 2.5
const REACH = 3.4
const OPEN_FROM = 4.1
const OPEN_TO = 5.1
const TURN = 5.5
const STRETCH = 6.0
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const FLOOR = 96
const KID_X = 62
const KID_HEIGHT = 46

/** まど(外わく)。5画目の よこ線 が まどべ(下の いた) */
const WIN = { x: 45, y: 20, w: 36, h: 35 } as const
const WIN_MID = WIN.x + WIN.w / 2
/** かけがね の 場所(まどの まんなか) */
const LATCH: readonly [number, number] = [WIN_MID, 47]

const FRAME = '#a5764b'
const SKY = '#bfe3fa'
const GLASS = '#e7f5ff'
const CURTAIN = '#f4a9a0'
const CURTAIN_DARK = '#e48d86'
const BEAM = '#fff0a8'

/** まどの そと の けしき(空・お日さま・雲)。あけると あかるく なる */
function Outside({ open }: { readonly open: number }) {
  return (
    <>
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={SKY} />
      <circle cx={WIN.x + 27} cy={WIN.y + 9} r={11 + open * 2} fill="#fff6c4" opacity={0.5 + open * 0.3} />
      <circle cx={WIN.x + 27} cy={WIN.y + 9} r="5.4" fill={PALETTE.sun} />
      <ellipse cx={WIN.x + 10} cy={WIN.y + 20} rx="8" ry="2.6" fill="#ffffff" />
      <ellipse cx={WIN.x + 14} cy={WIN.y + 18.5} rx="5" ry="2.4" fill="#ffffff" />
      <path d={`M${WIN.x} ${WIN.y + WIN.h} V${WIN.y + 29} Q${WIN.x + 12} ${WIN.y + 25} ${WIN.x + WIN.w} ${WIN.y + 29} V${WIN.y + WIN.h} Z`} fill="#8fd38f" />
    </>
  )
}

/** まどの とびら 1まい。つけねの がわ を じくに、そとへ ひらくと 細く 見える */
function Sash({ side, open }: { readonly side: 'left' | 'right'; readonly open: number }) {
  const w = WIN.w / 2
  const x = side === 'left' ? WIN.x : WIN_MID
  const hinge = side === 'left' ? WIN.x : WIN.x + WIN.w
  return (
    <Layer scaleX={1 - 0.86 * open} origin={[hinge, WIN.y + WIN.h / 2]}>
      <rect x={x} y={WIN.y} width={w} height={WIN.h} fill={GLASS} opacity={0.5} />
      <rect x={x + 0.7} y={WIN.y + 0.7} width={w - 1.4} height={WIN.h - 1.4} fill="none" stroke={FRAME} strokeWidth="1.4" rx="0.6" />
      <path d={`M${x + w * 0.25} ${WIN.y + 3} L${x + w * 0.55} ${WIN.y + 3 + 8}`} stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity={0.7 * (1 - open)} />
    </Layer>
  )
}

function Window({ open }: { readonly open: number }) {
  const bottom = WIN.y + WIN.h
  return (
    <>
      <rect x={WIN.x - 2} y={WIN.y - 2} width={WIN.w + 4} height={WIN.h + 4} rx="1.2" fill={FRAME} />
      <Outside open={open} />
      <Sash side="left" open={open} />
      <Sash side="right" open={open} />
      {/* しきり(6画目の たて)と かけがね */}
      <rect x={WIN_MID - 0.8} y={WIN.y} width="1.6" height={WIN.h} fill={FRAME} opacity={1 - open} />
      <rect x={LATCH[0] - 1.6} y={LATCH[1] - 1.2} width="3.2" height="2.4" rx="0.8" fill="#d6a23a" opacity={1 - open} />
      {/* まどべ(5画目) */}
      <rect x={WIN.x - 5} y={bottom + 1.2} width={WIN.w + 10} height="3.2" rx="1" fill="#c68e5c" />
    </>
  )
}

/** カーテン(3画目)。左に たばねて ある。風が はいると ゆれる */
function Curtain({ t, breeze }: { readonly t: number; readonly breeze: number }) {
  const sway = breeze * wave(t, 1.6)
  return (
    <>
      <rect x="18" y="12.4" width="72" height="2" rx="1" fill="#8c5b3c" />
      <Bone char={CHAR} n={3} color={CURTAIN} width={9.4} />
      <path d={`M${22.6 + sway} 16 Q${21.8} 55 ${22.8 + sway * 1.5} 95 M${27.4} 16 Q${28.4} 55 ${27.8 + sway} 95`} fill="none" stroke={CURTAIN_DARK} strokeWidth="0.9" strokeLinecap="round" />
      <path d="M20 58 Q25.2 61 30.4 58 L30.4 62 Q25.2 65 20 62 Z" fill="#f2c94c" />
    </>
  )
}

/** 朝の ひかり(6画目の ななめ・7画目)。まどの まんなかから 左右の ゆかへ のびる */
function Beams({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  return (
    <>
      <Bone char={CHAR} n={6} color={BEAM} width={7} opacity={0.4} from={0.46} to={0.46 + 0.54 * grow} />
      <Bone char={CHAR} n={7} color={BEAM} width={7} opacity={0.4} from={0} to={grow} />
    </>
  )
}

/** すっきり の 風の すじ(1・2画目)。ひらいた まどから ふく 風と いっしょに、子どもの 心が かるくなる */
function FreshMarks({ show }: { readonly show: number }) {
  if (show <= 0) return null
  return (
    <>
      <Bone char={CHAR} n={1} color="#9fdcf5" width={2.4} opacity={0.9} from={1 - show} to={1} />
      <Bone char={CHAR} n={2} color="#9fdcf5" width={2.4} opacity={0.9} from={0} to={show} />
    </>
  )
}

/** そとから とんできて、まどべに とまる 小鳥(あけた あとに うたう) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, OPEN_TO - 0.3, OPEN_TO + 0.6, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const leave = span(t, STRETCH + 1.4, STRETCH + 2.2, easeInOut)
  const x = landed ? 70 + leave * 50 : 118 - arrive * 48
  const y = landed ? 51.6 - leave * 40 : 6 + arrive * 45.6 - Math.sin(arrive * Math.PI) * 8
  return <Bird x={x} y={y - (landed && leave === 0 ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed || leave > 0} />
}

/** あくび の「ふあ〜」。かたと あたまが ふわっと うごく ことで あらわす。うしろすがた なので 口の かわりに 息 */
function Yawn({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, YAWN, REACH, 0.2)
  if (show <= 0) return null
  const p = span(t, YAWN, REACH)
  return (
    <g opacity={show * 0.8} fill="none" stroke="#9aa4b2" strokeWidth="0.8" strokeLinecap="round">
      <path d={`M${x + 5 + p * 3} ${y - 2} q3 -1 4 -4`} />
      <path d={`M${x + 6 + p * 3} ${y + 1} q4 0 6 -3`} />
    </g>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walkDepth(t, { from: [KID_X, 108], to: [KID_X, FLOOR], start: WALK_FROM, end: WALK_TO, build: 'child', height: 52, toHeight: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'back', 'front', 0.3, 'right')
  const sleepy = 1 - span(t, OPEN_FROM, OPEN_TO)
  // かけがね へ 手を のばす(りょうて)。のびを した ときの すがた
  const up = span(t, YAWN + 0.3, REACH + 0.3, easeInOut)
  const hand = (dx: number): Limb => {
    // まず うでを 外へ ひらいて から、かけがね へ のばす(むねの まえで うでが からまらない)
    const out: Limb = { swing: 50, bend: 25 }
    const target: Limb = { to: [LATCH[0] + dx, LATCH[1] + 6] }
    return up < 0.5 ? mixLimb({ swing: 4, bend: 8 }, out, up * 2) : mixLimb(out, target, (up - 0.5) * 2)
  }
  const push = span(t, OPEN_FROM, OPEN_TO, easeInOut)
  const pushed = (dx: number, sign: number): Limb => mixLimb(hand(dx), { to: [LATCH[0] + sign * 9, LATCH[1] + 9] }, push)
  const down = span(t, OPEN_TO + 0.1, TURN)
  const spread = span(t, TURN + 0.25, STRETCH + 0.6, easeInOut)
  const wide: Limb = { swing: 98, bend: 0 }
  const settle = (a: Limb): Limb => mixLimb(a, { swing: 4, bend: 8 }, down)
  // 右手 は 画面の 右(うしろむき)、左手 は 画面の 左
  const arms = t < TURN ? { rightArm: settle(pushed(0.8, 1)), leftArm: settle(pushed(-0.8, -1)) } : { rightArm: mixLimb(settle(pushed(0.8, 1)), wide, spread), leftArm: mixLimb(settle(pushed(-0.8, -1)), wide, spread) }
  const nobi = Math.sin(span(t, STRETCH + 0.4, STRETCH + 1.5) * Math.PI)
  const head = t < TURN ? 10 * sleepy - 3 * up : -6 * spread
  const torso = t < TURN ? 5 * sleepy : -4 * nobi
  const face = t < TURN ? 'sleepy' : t < STRETCH ? 'surprised' : 'joy'
  const breathe = wave(t, 2.4) * 0.6
  return {
    ...walking,
    ...(t < TURN ? {} : turn),
    look: LOOKS.girl,
    face,
    gazeY: t < TURN ? 0 : -0.3,
    lift: nobi * 1.4,
    pose: { ...walking.pose, ...arms, head: head + breathe, torso },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const open = span(t, OPEN_FROM, OPEN_TO, easeInOut)
  const roomPop = span(t, 0, 0.7, backOut)
  const beams = span(t, OPEN_FROM + 0.5, OPEN_TO + 0.8, easeOut)
  const fresh = span(t, STRETCH + 0.4, STRETCH + 1.0, easeOut)
  const breeze = open * 1.4
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.4)} scale={0.96 + 0.04 * roomPop} origin={[54.5, 96]}>
          <Room floor={84} time={0} window={null} />
          <Window open={open} />
          <Curtain t={t} breeze={breeze} />
          <Beams grow={beams} />
        </Layer>
        <Yawn t={t} x={kid.x + 2} y={FLOOR - KID_HEIGHT + 4} />
        <Person {...kid} opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.2)} />
        <Songbird t={t} />
        <Hearts t={t} x={KID_X + 14} y={FLOOR - 28} show={during(t, STRETCH + 0.5, INK - 0.2, 0.3)} />
        <FreshMarks show={fresh} />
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
    { at: 0, label: 'あさの へや。まどは しまって いる', sound: 'pop' },
    { at: WALK_FROM, label: 'ねむそうな 子が まどへ あるく' },
    { at: REACH, label: 'せのびして、まどを あける', sound: 'pop' },
    { at: OPEN_TO, label: '朝の ひかり と 風が ながれこむ' },
    { at: STRETCH, label: 'りょううでを ひろげて のびーっ。心が すっきり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '快 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
