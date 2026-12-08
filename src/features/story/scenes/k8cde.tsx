/*
 * 賞(しょう): かけっこで いっとう。ひょうしょうだいに のぼって、メダルを もらう。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … メダルを かけてもらう 子の あたま(まっすぐ 立つ 体の じく)
 *   2・3画目(ハ)   … 「やったあ!」と ななめ上へ あげた 子の りょううで
 *   4画目           … ひょうしょうしきの はたの 左はしに たれた あかい ひも
 *   5画目           … 左右の はしらに わたした 太い つな(はたを つるす)
 *   6・7・8画目(口) … つなから つるした 「いっとう」の ふだ(わく)
 *   9・10画目(貝の わく) … ひょうしょうだいの わく(上の ふち と 左右の かど)
 *   11・12・13画目  … ひょうしょうだいの まえの 3まいの いた
 *   14・15画目      … (字の 足。絵では だいの したの かげ として うっすら のこる)
 *
 * ながれ
 *   かけっこ。ひっしに はしる 子が、ゴールの テープを きって いっとうに なる
 *   → ゴールが かたづき、ひょうしょうだい と はた が できる
 *   → 子が だいに かかった 3だんの かいだんを のぼる(おとなが ひだり がわで まっている)
 *   → だいの 上で びっくり。おとなが メダルを くびに かけてくれる
 *   → 「やったあ!」と りょううでを あげる。かみふぶき → ほね が ひかって、絵が うすくなり、字「賞」が のこる
 *
 * 人は Person。はしりは run、あるきは walk、ふりむきは turnAround。かいだんの たかさは からだの y を ずらして のぼる。
 * ゴールの ポールと テープは GoalPole・GoalTape。おとなの 手の メダルと、だいの いた・かいだん・ふだ・かみふぶき は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, Dust, GoalPole, GoalTape, LOOKS, mixLimb, PALETTE, Person, personRig, run, Sigh, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '賞'

/** くぎり の時間(秒) */
const RUN = 0.6
const RUN_END = 3.0
/** ゴールの かたづけ と、だいの せりあがり */
const CLEAR = 3.3
const POP = 3.5
const TURN1 = 3.9
const CLIMB = 4.0
const CLIMB_END = 6.2
const ADULT_FROM = 3.9
const ADULT_END = 5.5
const GIVE = 6.6
const HUNG = 7.3
const CHEER = 7.8
const INK = 8.8
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID_HEIGHT = 44
const ADULT_HEIGHT = 58

/* ───── ひょうしょうだい と かいだん(ほね 9〜13画目が だいの わく と いた) ───── */
const PODIUM_LEFT = 38.4
const PODIUM_RIGHT = 72.3
const PODIUM_TOP = 56
const STAGE = '#dcab6c'
const STAGE_TOP = '#efcb92'
const STAGE_SHADE = '#b9884f'
const STEP_B_TOP = 69
const STEP_A_TOP = 82
const STEP_B_RIGHT = 82.3
const STEP_A_RIGHT = 92.3
/** 子が 立つ ばしょ(だいの まんなか) */
const KID_X = 54.5
const KID_STOP = 97
/** おとなが まつ ばしょ(だいの ひだり) */
const ADULT_X = 32

/* ───── ゴール(ポールは おくと てまえ。子は その あいだを とおる) ───── */
const NEAR_POLE = { x: 82, base: 100, top: 66 } as const
const FAR_POLE = { x: 66, base: 90, top: 58 } as const
const TAPE_NEAR: readonly [number, number] = [82, 68]
const TAPE_FAR: readonly [number, number] = [66, 61]

const TAPE_PLAN = { from: -14, to: KID_STOP, start: RUN, end: RUN_END, height: KID_HEIGHT } as const
/** テープを きる しゅんかん(むねが テープに とどく ところ) */
const BREAK = (() => {
  for (let s = RUN; s < RUN_END; s += 0.01) if (run(s, TAPE_PLAN).x >= 73) return s
  return RUN_END
})()

/** のぼる ときの からだの たかさ(x が 小さく なるほど だいへ)。かどを こえる ところで すっと あがる */
const EDGES = [
  { at: STEP_A_RIGHT, rise: GROUND - STEP_A_TOP },
  { at: STEP_B_RIGHT, rise: STEP_A_TOP - STEP_B_TOP },
  { at: PODIUM_RIGHT, rise: STEP_B_TOP - PODIUM_TOP },
] as const
function heightAt(x: number): number {
  return GROUND - EDGES.reduce((sum, e) => sum + e.rise * easeInOut(Math.min(1, Math.max(0, (e.at + 3 - x) / 3.5))), 0)
}

type Pt = readonly [number, number]

/* ───── ゴール ───── */
function Goal({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.55)
  const fade = 1 - span(t, CLEAR, CLEAR + 0.3)
  if (fade <= 0) return null
  const pull = span(t, BREAK - 0.2, BREAK)
  const cut = t >= BREAK ? span(t, BREAK, BREAK + 0.5) : undefined
  const tapeNear = cut === undefined ? <GoalTape a={TAPE_NEAR} b={TAPE_FAR} pull={[5 * pull, 0.6 * pull]} range={[0, 0.5]} show={span(t, 0.3, 0.55)} /> : null
  const tapeFar = cut === undefined ? <GoalTape a={TAPE_NEAR} b={TAPE_FAR} pull={[5 * pull, 0.6 * pull]} range={[0.5, 1]} show={span(t, 0.3, 0.55)} /> : <GoalTape a={TAPE_NEAR} b={TAPE_FAR} cut={cut} />
  return (
    <Layer opacity={fade}>
      <ByDepth
        items={[
          { key: 'far', z: FAR_POLE.base, node: <><GoalPole x={FAR_POLE.x} base={FAR_POLE.base} top={FAR_POLE.top} grow={grow} />{tapeFar}</> },
          { key: 'near', z: NEAR_POLE.base, node: <><GoalPole x={NEAR_POLE.x} base={NEAR_POLE.base} top={NEAR_POLE.top} grow={grow} />{tapeNear}</> },
        ]}
      />
    </Layer>
  )
}

/* ───── ひょうしょうだい と かいだん ───── */
function Podium({ t }: SceneProps) {
  const rise = Math.max(0, span(t, POP, POP + 0.55, backOut))
  if (rise <= 0) return null
  return (
    <Layer scaleY={rise} origin={[54.5, 98]} opacity={span(t, POP, POP + 0.1)}>
      {/* かいだん(てまえから 1だん め・2だん め) */}
      <rect x={STEP_B_RIGHT} y={STEP_A_TOP} width={STEP_A_RIGHT - STEP_B_RIGHT} height={98 - STEP_A_TOP} fill={STAGE} />
      <rect x={STEP_B_RIGHT} y={STEP_A_TOP} width={STEP_A_RIGHT - STEP_B_RIGHT} height="1.6" fill={STAGE_TOP} />
      <rect x={PODIUM_RIGHT} y={STEP_B_TOP} width={STEP_B_RIGHT - PODIUM_RIGHT} height={98 - STEP_B_TOP} fill={STAGE} />
      <rect x={PODIUM_RIGHT} y={STEP_B_TOP} width={STEP_B_RIGHT - PODIUM_RIGHT} height="1.6" fill={STAGE_TOP} />
      <path d={`M${STEP_B_RIGHT} ${STEP_A_TOP + 1.6} V98 M${PODIUM_RIGHT} ${STEP_B_TOP + 1.6} V98`} stroke={STAGE_SHADE} strokeWidth="0.7" />
      {/* だいの からだ と 上の 面 */}
      <rect x={PODIUM_LEFT - 1} y={PODIUM_TOP} width={PODIUM_RIGHT - PODIUM_LEFT + 2} height={98 - PODIUM_TOP} fill={STAGE} />
      <rect x={PODIUM_LEFT - 1} y={PODIUM_TOP} width={PODIUM_RIGHT - PODIUM_LEFT + 2} height="2.2" fill={STAGE_TOP} />
      <rect x={PODIUM_LEFT - 1} y="84.5" width={PODIUM_RIGHT - PODIUM_LEFT + 2} height="13.5" fill={STAGE_SHADE} opacity="0.5" />
      {/* わく(9・10画目) と 3まいの いた(11・12・13画目) */}
      {[9, 10].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={1.5} />
      ))}
      {[11, 12, 13].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={STAGE_SHADE} width={1.1} />
      ))}
    </Layer>
  )
}

/* ───── はた(つな・ふだ・ひも) ───── */
function Banner({ t }: SceneProps) {
  const drop = mix(t, POP + 0.25, POP + 0.8, -28, 0, backOut)
  const show = span(t, POP + 0.25, POP + 0.4)
  if (show <= 0) return null
  const star = Math.max(0, span(t, POP + 0.7, POP + 1.1, backOut))
  return (
    <Layer y={drop} opacity={show}>
      {/* 左右の はしら と つな(5画目) */}
      <path d="M6 33 V96 M103 26 V96" stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M22.2 33.2 L6 34.6 M90.2 28.5 L103 28" stroke="#c9a66b" strokeWidth="1.2" strokeLinecap="round" />
      <Bone char={CHAR} n={5} color="#c9a66b" width={1.5} />
      {/* たれた あかい ひも(4画目) */}
      <Bone char={CHAR} n={4} color="#e5463b" width={2.6} />
      {/* ふだ の ひも と ふだ(6・7・8画目が わく) */}
      <path d="M44.5 31 V38 M66 29.2 V37.4" stroke="#8c6a40" strokeWidth="0.9" strokeLinecap="round" />
      <rect x="37.6" y="37.4" width="34" height="13.8" rx="1.2" fill="#fff3d6" />
      {[6, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#c0452f" width={1.5} />
      ))}
      <Layer scale={star} origin={[54.5, 44.3]}>
        <path d="M54.5 40.1 L55.8 42.9 L58.9 43.2 L56.6 45.2 L57.3 48.2 L54.5 46.6 L51.7 48.2 L52.4 45.2 L50.1 43.2 L53.2 42.9 Z" fill="#ffc933" stroke="#e0a21d" strokeWidth="0.5" strokeLinejoin="round" />
      </Layer>
    </Layer>
  )
}

/* ───── 子ども ───── */

const HANG: Limb = { swing: 4, bend: 8 }
/** 「やったあ」の りょううで(2・3画目の ほうへ)。右手は 画面の 左 */
const CHEER_RIGHT: Limb = { to: [31, 15] }
const CHEER_LEFT: Limb = { to: [75, 14] }

function kidAt(t: number): PersonProps {
  const sprint = run(t, TAPE_PLAN)
  const climb = walk(t, { from: KID_STOP, to: KID_X, start: CLIMB, end: CLIMB_END, height: KID_HEIGHT, step: 12, armSwing: 16 })
  const going = t < CLIMB ? sprint : climb
  const turned = t < TURN1 ? { facing: sprint.facing, squash: 1 } : t < CLIMB_END ? turnAround(t, TURN1, 'right', 'left') : turnAround(t, CLIMB_END, 'left', 'front')
  const onPodium = t >= CLIMB_END
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const bounce = Math.sin(span(t, CHEER, CHEER + 0.8) * Math.PI * 2) * 1.6
  const stand = { rightArm: mixLimb(HANG, CHEER_RIGHT, cheer), leftArm: mixLimb(HANG, CHEER_LEFT, cheer), head: t >= GIVE && t < CHEER ? 6 : 0 }
  const face = t < BREAK ? 'strain' : t < CLIMB_END ? (t < RUN_END + 0.5 ? 'joy' : 'smile') : t < GIVE ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  return {
    x: going.x,
    y: t < CLIMB ? GROUND : heightAt(going.x),
    build: 'child',
    height: KID_HEIGHT,
    ...turned,
    look: LOOKS.girl,
    face,
    lift: onPodium ? Math.max(0, bounce) : t < CLIMB ? sprint.lift : 0,
    gaze: onPodium ? -0.7 * during(t, CLIMB_END + 0.4, CHEER, 0.2) : 0,
    gazeY: 0,
    hairSway: t < CLIMB_END ? wave(t, 0.36) * 12 : cheer * wave(t, 0.4) * 8,
    pose: onPodium ? stand : going.pose,
  }
}

/* ───── おとな(ひだり がわで メダルを もって まっている) ───── */

const CARRY: Limb = { swing: 30, bend: 55 }
/** メダルを かける とき、手が とどく ばしょ(子の 左かた の よこ) */
const GIVE_HAND: Pt = [47.5, 33]

function adultAt(t: number): PersonProps {
  const w = walk(t, { from: -14, to: ADULT_X, start: ADULT_FROM, end: ADULT_END, build: 'adult', height: ADULT_HEIGHT, armSwing: 10 })
  const give = span(t, GIVE, GIVE + 0.45, easeInOut) * (1 - span(t, HUNG + 0.1, HUNG + 0.5, easeInOut))
  const arm = mixLimb(CARRY, { to: GIVE_HAND }, give)
  return {
    x: w.x,
    y: GROUND,
    build: 'adult',
    height: ADULT_HEIGHT,
    facing: 'right',
    look: { ...LOOKS.man, glasses: true },
    face: t >= CHEER ? 'joy' : 'smile',
    gazeY: -0.5 * span(t, ADULT_END, ADULT_END + 0.3),
    pose: w.moving ? { ...w.pose, leftArm: { swing: 24, bend: 50 } } : { leftArm: arm, head: -8 },
  }
}

/** メダル: まるい きん と、りぼん の ひも */
function Medal({ x, y, ribbon = 7 }: { readonly x: number; readonly y: number; readonly ribbon?: number }) {
  return (
    <g>
      <path d={`M${x - 2} ${y - ribbon} L${x} ${y - 1} L${x + 2} ${y - ribbon}`} fill="none" stroke="#e5463b" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x} cy={y + 1.4} r="3.3" fill="#e0a21d" />
      <circle cx={x} cy={y + 1.4} r="2.6" fill="#ffd24a" />
      <path d={`M${x} ${y - 0.4} l0.6 1.2 l1.3 0.2 l-0.95 0.9 l0.25 1.3 l-1.2 -0.65 l-1.2 0.65 l0.25 -1.3 l-0.95 -0.9 l1.3 -0.2 Z`} fill="#fff1b8" />
    </g>
  )
}

/** かみふぶき: ひらひら ふってくる(ばらばらの 時間と 色) */
const CONFETTI = ['#ff5d73', '#ffd24a', '#4f9be0', '#55b86e', '#f08cc0', '#ff8f5a'] as const
function Confetti({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const p = span(t, CHEER + (i % 5) * 0.1, CHEER + 1.7 + (i % 5) * 0.1)
        if (p <= 0 || p >= 1) return null
        const x = 4 + i * 7.6 + Math.sin(p * 7 + i) * 3
        const y = -4 + p * 104
        return <rect key={i} x="-1.1" y="-0.6" width="2.2" height="1.2" rx="0.3" fill={CONFETTI[i % CONFETTI.length]} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 8 + i) * 70 + i * 25})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const adult = adultAt(t)
  const kidRig = personRig(kid)
  const head = kidRig.world.head
  const neckY = head[1] + kidRig.body.headR * kidRig.scale
  const chest: Pt = [head[0], neckY + 7.5]
  const adultHand = personRig(adult).world.arms.left.end
  const handing = t < HUNG
  // メダルは おとなの 手から 子の むねへ うつる
  const medalAt: Pt = handing ? [adultHand[0] + 1, adultHand[1] + 1.5] : chest
  const medalVisible = t >= ADULT_END - 0.5
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Goal t={t} />
        <Banner t={t} />
        <Podium t={t} />
        <Person {...adult} />
        {medalVisible && handing && <Medal x={medalAt[0]} y={medalAt[1]} ribbon={5} />}
        <Person {...kid} />
        {!handing && <Medal x={chest[0]} y={chest[1]} ribbon={5} />}
        <Dust x={KID_STOP} y={GROUND} p={span(t, RUN_END - 0.25, RUN_END + 0.45)} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, RUN + 0.5, BREAK + 0.2, 0.2)} />
        <Sigh x={head[0] + 12} y={head[1] - 3} p={span(t, RUN_END, RUN_END + 0.6, easeOut)} show={during(t, RUN_END, RUN_END + 0.7, 0.15)} />
        <Confetti t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'かけっこ。ゴールの テープが はられる', sound: 'pop' },
    { at: RUN, label: 'ひっしに はしる' },
    { at: BREAK, label: 'テープを きって いっとう!', sound: 'pop' },
    { at: POP, label: 'ひょうしょうだい が できる', sound: 'pop' },
    { at: CLIMB, label: 'かいだんを のぼって、だいの 上へ' },
    { at: GIVE, label: 'おとなが メダルを かけてくれる' },
    { at: CHEER, label: 'やったあ! かみふぶき', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '賞 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
