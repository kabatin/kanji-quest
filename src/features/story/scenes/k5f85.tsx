/*
 * 待(まつ): お寺へ 行く 道で、ともだち を じっと まつ。(彳 = 道、寺 = お寺)
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ) … 山の 中を ななめに くだる 道(彳の ふたつの ななめ)
 *   3画目(丨)   … 道ばたで まっている 子の からだ(あたま から あし まで)
 *   4画目(一)   … お寺の 上の 小さな やね
 *   5画目(丨)   … やねを つらぬく てっぺんの ほうじゅ(とがった かざり)
 *   6画目(一)   … お寺の 大きな やね(のき)
 *   7画目(一)   … ゆかの はり(ここから 下が 中の ひろま)
 *   8画目(亅)   … お寺の はしら
 *   9画目(丶)   … 中に つるされた つりがね
 *
 * ながれ
 *   お寺が たち、道が みえる → 子が あるいてきて、道ばたで たちどまる
 *   → ともだち を まつ(きょろきょろ、ためいき、「まだかな?」)
 *   → ともだちが はしってくる → 子は ぱっと うれしくなり、手を ふる(つりがねも ごーん)
 *   → ほね が ひかって、絵が うすくなり、字「待」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Pillar, Person, Question, run, Sigh, TiledRoof, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '待'

/** くぎり の時間(秒) */
const WALK = 0.9
/** 子が たちどまって、道の ほうへ むきを かえる */
const TURN = 2.7
/** ためいき と「まだかな?」 */
const SIGH = 4.2
/** ともだちが はしってくる */
const FRIEND = 5.3
const MEET = 6.7
const INK = 7.6
const DONE = 10.6
const DURATION = 11.3

const GROUND = 96.5
/** 子の こし の x。からだ が 3画目に のる */
const KID_X = 27.3
const KID_HEIGHT = 44
/** ともだちが とまる ところ(子の まえ) */
const FRIEND_X = 9.5

/** 道。1・2画目の ななめの すじ に そって、やま の 中を くだる */
function Road({ t }: SceneProps) {
  const p = span(t, 0.1, 0.8, easeOut)
  if (p <= 0) return null
  return (
    <Layer opacity={p}>
      {[1, 2].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.pathEdge} width={8} />
      ))}
      {[1, 2].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.path} width={6} />
      ))}
    </Layer>
  )
}

/** お寺。したから ぽん と たつ。やね・はしら・つりがね が 4〜9画目 */
function Temple({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  // ごーん: ともだちに あえた ときに つりがね が ゆれる
  const ring = during(t, MEET - 0.1, MEET + 2.4, 0.3)
  const swing = wave(t - MEET, 0.9) * 9 * ring
  return (
    <Layer scaleY={grow} origin={[69, 96]} opacity={span(t, 0, 0.3)}>
      {/* かげ */}
      <ellipse cx="69" cy="97.4" rx="34" ry="2.4" fill="#000000" opacity="0.1" />
      {/* 5画目: てっぺんの ほうじゅ(やねの おく に かくれる) */}
      <Bone char={CHAR} n={5} color="#d9a13a" width={2.6} />
      <circle cx="65.8" cy="14.6" r="2.6" fill="#f0c35a" />
      {/* 上の かべ(やね と やね の あいだ) と 下の ひろま */}
      <rect x="44" y="29" width="44" height="9" fill="#f7e6c4" />
      <rect x="44" y="44" width="52" height="16" fill="#f7e6c4" />
      <rect x="44" y="60" width="52" height="33" fill="#7a5238" />
      <rect x="44" y="82" width="52" height="11" fill="#5d3e2b" />
      {/* 4画目: 上の 小さな やね */}
      <TiledRoof x={66} y={29.5} width={38} height={7} />
      {/* 6画目: 大きな やね */}
      <TiledRoof x={69} y={44.5} width={60} height={9} />
      {/* 7画目: ゆかの はり */}
      <rect x="40" y="58.4" width="56" height="3.4" rx="1" fill={PALETTE.pillarDark} />
      {/* 8画目: はしら(右) と 左の はしら */}
      <Pillar x={78} top={47} bottom={94} width={4.6} />
      <Pillar x={46} top={47} bottom={94} width={4.6} />
      {/* 9画目: つりがね。はりから ひもで さがる */}
      <Layer rotate={swing} origin={[58, 61.5]}>
        <path d="M58 61.5 L58 69" stroke={PALETTE.pillarDark} strokeWidth="0.9" strokeLinecap="round" fill="none" />
        <path d="M54.2 80.6 Q54.4 70.4 58 69.4 Q61.6 70.4 62 80.6 Z" fill="#d9a13a" />
        <path d="M55.6 79 Q55.8 72.6 57.4 70.8" stroke="#f3d27a" strokeWidth="1" strokeLinecap="round" fill="none" />
        <rect x="53.6" y="80" width="9" height="1.6" rx="0.8" fill="#b8821f" />
      </Layer>
      {/* 石の だん */}
      <rect x="40" y="93" width="60" height="3.6" rx="1.2" fill="#d6d0c4" />
    </Layer>
  )
}

/** 子の 場所と かっこう。あるく → たちどまる → むきを かえる → まつ → よろこぶ */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'joy' | 'smile'; readonly pose: PersonPose } {
  const walking = walk(t, { from: KID_X + 55, to: KID_X, start: WALK, end: TURN, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  // この子は 右から あるいてきて、道の ほう(左)を むく
  const turn = turnAround(t, TURN, 'left', 'left')
  const happy = span(t, FRIEND + 1.0, FRIEND + 1.35, easeOut)
  // てまえの うで(右うで)を ふる
  const raised = mixLimb({ swing: 4, bend: 8 }, { swing: 98, bend: 10 + wave(t, 0.42) * 8 }, happy)
  const slump = during(t, SIGH, MEET - 0.9, 0.25)
  const pose: PersonPose = {
    rightArm: raised,
    leftArm: { swing: 5, bend: 8 },
    torso: t < TURN ? 4 : slump * 5 - happy * 3,
    head: t < TURN ? 6 : slump * 8,
  }
  const hop = Math.abs(wave(t - (FRIEND + 1.0), 0.55)) * 2.2 * during(t, FRIEND + 1.0, MEET + 1.4, 0.15)
  const face = t < TURN ? 'smile' : happy > 0 ? 'joy' : t >= SIGH ? 'worried' : 'normal'
  return { ...walking, ...(t < TURN ? { facing: 'left' as const } : turn), y: GROUND, lift: hop, pose: t < TURN ? { ...walking.pose, torso: 4 } : pose, face }
}

/** ともだち。左から はしってきて、子の まえで とまる。さいごは にこにこ */
function friendAt(t: number) {
  const plan = run(t, { from: -16, to: FRIEND_X, start: FRIEND, end: MEET, build: 'child', height: 42, stride: 22 })
  const arrived = span(t, MEET, MEET + 0.4, easeOut)
  const wave2 = mixLimb({ swing: 4, bend: 8 }, { swing: 118, bend: 12 + wave(t, 0.4) * 8 }, arrived)
  const pose: PersonPose = t < MEET ? plan.pose : { ...plan.pose, leftArm: wave2 }
  return { ...plan, y: GROUND, pose }
}

/** 道の ほうを きょろきょろ みる、じれったい あいだ だけ 出す「?」 */
function Waiting({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  return (
    <>
      <Sigh x={head[0] - 8} y={head[1] + 5} p={span(t, SIGH, SIGH + 0.9, easeOut)} show={during(t, SIGH, SIGH + 0.9, 0.2)} dir={-1} />
      <Question x={head[0] + 4} y={head[1] - 9} show={during(t, SIGH + 1.0, FRIEND - 0.3, 0.25)} t={t} />
    </>
  )
}

/** お寺の やねに とまった 小鳥。ともだちが くると とびたつ */
function RoofBird({ t }: SceneProps) {
  const appear = span(t, 0.9, 1.3)
  if (appear <= 0) return null
  const fly = span(t, FRIEND + 0.4, FRIEND + 1.6, easeInOut)
  if (fly >= 1) return null
  return <Bird x={92 + fly * 28} y={37.6 - fly * 22 - (fly > 0 ? Math.sin(fly * Math.PI) * 4 : 0)} t={t} flying={fly > 0} facing="left" size={0.9} />
}

/** まっている あいだ、葉が 1まい ひらひら おちる(ながい 時間 を 出す) */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, TURN + 0.4, FRIEND + 0.2)
  if (p <= 0 || p >= 1) return null
  const x = 44 - p * 12 + Math.sin(p * 11) * 5
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${14 + p * 80}) rotate(${Math.sin(p * 11) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const friend = friendAt(t)
  const kidHead = [KID_X, 52] as const
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const meet = during(t, FRIEND + 0.7, MEET + 0.4, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 12]} tufts={[6, 36, 102]} />
        <Temple t={t} />
        <Road t={t} />
        <RoofBird t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} look={LOOKS.boy} />
          <Waiting t={t} head={kidHead} />
        </Layer>
        {t >= FRIEND - 0.3 && <Person {...friend} look={{ ...LOOKS.girl, top: CLOTHES.green.top }} face={t < MEET ? 'smile' : 'joy'} />}
        <Notice x={KID_X - 6} y={44} r={4} show={meet} dir={-1} />
        <Hearts t={t} x={18} y={46} show={during(t, MEET + 0.4, DONE - 1.6, 0.3)} />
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
    { at: 0, label: 'お寺が たつ', sound: 'pop' },
    { at: WALK, label: '子が お寺へ 行く 道を あるいてくる' },
    { at: TURN, label: 'たちどまって、ともだち を まつ', sound: 'pop' },
    { at: SIGH, label: 'まだかな? じっと まつ' },
    { at: FRIEND, label: 'ともだちが はしってくる', sound: 'pop' },
    { at: MEET, label: 'あえて うれしい! 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '待 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
