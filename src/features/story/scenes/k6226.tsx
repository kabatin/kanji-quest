/*
 * 戦(たたかう): ダンボールの たてと おもちゃの ほこ で、「えいっ」と たたかいごっこ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(ノ・ノ・ノ) … たての てっぺんに さした 3本の かざり羽
 *   4・5画目(ロ)           … たて(ダンボールの 板)の ふちの テープ
 *   6・7画目(二)           … たての 中の 2本の しましま
 *   8画目(一)              … たての 下の にぎり(手が にぎる よこ ぼう)
 *   9画目(丨)              … たてを じめんに 立てる ささえの ぼう
 *   10画目(一)             … ほこの よこに のびた はね(ダンボールの は)
 *   11画目(ノ)             … ほこの えの ながい ぼう
 *   12画目(ノ)             … は の さきから たれた 赤い ひも
 *   13画目(丶)             … ぼうの てっぺんの 小さな はた
 *
 * ながれ
 *   たてと ほこが 立つ(おもちゃの ならぶ あそび場) → 子どもが あるいてきて、見つけて びっくり
 *   → 右手で たて、左手で ほこ を にぎって うれしい → ほこを ひいて、「えいっ」と つく
 *   → ごっこが できて にっこり → ほね が ひかって、絵が うすくなり、字「戦」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。たて・ほこ・小鳥の にぎやかし は ここで 描く。
 * ほこは にぎった 手を じく に ひく・つく ので、手は うごかさず、ほこ の ほうを まわす。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '戦'

const CARDBOARD = '#d9b27c'
const CARDBOARD_DARK = '#b8864f'
const TAPE = '#e5463b'
const STRIPE = '#4f9be0'
const FOIL = '#cfd8e0'
const FOIL_EDGE = '#9fb0bf'

/** くぎり の時間(秒) */
const WALK = 1.1
const ARRIVE = 3.0
const TURN = 3.0
const NOTICE = 3.5
const GRAB = 4.0
const WIND = 5.0
const THRUST = 5.35
const BACK = 5.65
const SMILE = 6.0
const INK = 6.9
const DONE = 9.7
const DURATION = 10.6

const GROUND = 96
const KID_X = 62
const KID_HEIGHT = 44

/** 右手(画面の 左)が にぎる たての にぎり、左手(画面の 右)が にぎる ほこの ぼう */
const SHIELD_GRIP: readonly [number, number] = [47, 69.5]
const SPEAR_GRIP: readonly [number, number] = [78.3, 62]

/** ほこの うごき: 手を じく に、ひいて(左へ かたむく)、つく(右へ ふる) */
function spearMotion(t: number): { readonly rot: number; readonly dx: number; readonly dy: number } {
  const idle = wave(t, 2.6) * 0.8
  const pull = span(t, WIND, THRUST - 0.05, easeInOut)
  const stab = span(t, THRUST - 0.05, THRUST + 0.2, easeOut)
  const back = span(t, BACK, SMILE + 0.3, easeInOut)
  const rot = idle + mix(t, WIND, THRUST - 0.05, 0, -13, easeInOut) * (1 - stab) + 17 * stab * (1 - back)
  void pull
  return { rot, dx: 3 * stab * (1 - back), dy: -3 * stab * (1 - back) + 2 * pull * (1 - stab) }
}

/** ダンボールの たて: じめんに 立てた ぼうに、板・テープ・しましま・かざり羽 */
function Shield({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.9, backOut)
  const plume = span(t, 0.7, 1.2, backOut)
  const wob = wave(t, 3) * 0.4
  return (
    <>
      <ellipse cx="34" cy="97.4" rx={9 * grow} ry="1.8" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[34, 96]}>
        {/* 9画目: ささえの ぼう */}
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.2} />
        {/* 8画目: にぎり */}
        <Bone char={CHAR} n={8} color={PALETTE.barkDark} width={3} />
        {/* ダンボールの 板 */}
        <rect x="15" y="31" width="37" height="33" rx="3.5" fill={CARDBOARD} />
        <rect x="15" y="31" width="37" height="4" rx="2" fill={CARDBOARD_DARK} opacity="0.35" />
        <Bone char={CHAR} n={4} color={TAPE} width={2.4} />
        <Bone char={CHAR} n={5} color={TAPE} width={2.4} />
        <Bone char={CHAR} n={6} color={STRIPE} width={2.2} />
        <Bone char={CHAR} n={7} color={STRIPE} width={2.2} />
      </Layer>
      <Layer scale={plume} origin={[34, 32]} rotate={wob}>
        <Bone char={CHAR} n={1} color="#e5463b" width={3.4} />
        <Bone char={CHAR} n={2} color="#ffd24a" width={3.4} />
        <Bone char={CHAR} n={3} color="#4f9be0" width={3.4} />
      </Layer>
    </>
  )
}

/** おもちゃの ほこ: ぼう・ダンボールの は・赤い ひも・てっぺんの はた(手を じく に うごく) */
function Spear({ t }: SceneProps) {
  const grow = span(t, 0.4, 1.1, backOut)
  const motion = spearMotion(t)
  const sway = wave(t, 1.3) * 3 + (t >= THRUST - 0.05 && t < BACK + 0.4 ? wave(t, 0.3) * 6 : 0)
  return (
    <>
      <ellipse cx="88" cy="97.4" rx={6 * grow} ry="1.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[88, 96]}>
        <Layer x={motion.dx} y={motion.dy}>
          <Layer rotate={motion.rot} origin={SPEAR_GRIP}>
            {/* 12画目: は の さきから たれた 赤い ひも */}
            <Layer rotate={sway} origin={[84.5, 47.3]}>
              <Bone char={CHAR} n={12} color={TAPE} width={2} to={0.42} />
            </Layer>
            {/* 11画目: ながい ぼう(字では 大きく そった 線だが、ほこの ぼうは まっすぐ) */}
            <path d="M63.5 14 L88.5 96" stroke={PALETTE.bark} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            {/* 10画目: ダンボールの は(アルミホイルを はった) */}
            <Bone char={CHAR} n={10} color={FOIL_EDGE} width={4.4} />
            <Bone char={CHAR} n={10} color={FOIL} width={2.8} />
            {/* 13画目: てっぺんの はた */}
            <path d="M64 15 Q70 14 76 18" stroke={PALETTE.bark} strokeWidth="1.4" strokeLinecap="round" fill="none" />
            <Layer rotate={sway * 0.6} origin={[76.1, 18]}>
              <Bone char={CHAR} n={13} color={TAPE} width={3} />
            </Layer>
          </Layer>
        </Layer>
      </Layer>
    </>
  )
}

/** 「えいっ」の いきおい線(ほこの は の まわり) */
function Burst({ t }: SceneProps) {
  const show = during(t, THRUST, BACK, 0.12)
  if (show <= 0) return null
  const lines: readonly (readonly [number, number, number, number])[] = [
    [92, 32, 97, 28],
    [94, 38, 100, 37],
    [92, 45, 97, 49],
  ]
  return (
    <g opacity={show} stroke="#ffb02e" strokeWidth="1.4" strokeLinecap="round">
      {lines.map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
      ))}
    </g>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: 132, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: 13, armSwing: 26 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const motion = spearMotion(t)
  const spearHand: readonly [number, number] = [SPEAR_GRIP[0] + motion.dx, SPEAR_GRIP[1] + motion.dy]
  const grab = span(t, GRAB, GRAB + 0.5, easeInOut)
  const hang = { swing: 5, bend: 8 }
  const strong = t >= WIND && t < BACK + 0.2
  const pose: PersonPose = {
    rightArm: mixLimb(hang, { to: SHIELD_GRIP }, grab),
    leftArm: mixLimb(hang, { to: spearHand }, grab),
    head: strong ? -3 : 0,
  }
  const face = t < NOTICE ? 'normal' : t < GRAB + 0.2 ? 'surprised' : strong ? 'strain' : t < WIND ? 'smile' : 'joy'
  const base = t < TURN ? walking : { ...walking, ...turn, pose }
  return { ...base, y: GROUND, face } as const
}

/** あそび場の 空を 小鳥が よこぎる */
function PassingBird({ t }: SceneProps) {
  const p = span(t, 0.2, 3.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 124} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PassingBird t={t} />
        <Shield t={t} />
        <Spear t={t} />
        <Person {...kid} look={LOOKS.boy} />
        <Notice x={head[0] + 8} y={head[1] - 8} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
        <Dust x={KID_X} y={GROUND} p={span(t, THRUST, THRUST + 0.4)} reach={9} />
        <Burst t={t} />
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
    { at: 0, label: 'たてと ほこが 立つ', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: NOTICE, label: 'たてと ほこを 見つけて びっくり', sound: 'pop' },
    { at: GRAB, label: 'たてと ほこを にぎる' },
    { at: THRUST, label: 'えいっ!', sound: 'pop' },
    { at: SMILE, label: 'たたかいごっこ、たのしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '戦 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
