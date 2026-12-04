/*
 * 勝(かつ): ふねを ちからいっぱい こいで、いちばんに ゴール。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月 = ふね) … こぐ ふね(右の ふね の たかい かわ と、よこ に わたした 板)
 *   5〜10画目(ソ・一・一・ノ・ヽ) … ゴールの ポール と テープ、とびちる しぶき
 *   11・12画目(力)     … 力いっぱい こぐ うで と、ゴール して ばんざい した うで
 *   (字の 形 に あわせて 人や ふね を ゆがめては いない。ほね が ひかる ときに だいたい 重なれば よい)
 *
 * ながれ
 *   川 と ゴール が できる → 男の子が ふねを こぎはじめる。となりの ふね の 子が 先に 行って しまい、ふあん
 *   → 「まけない!」 ちからいっぱい こぐ。ふねが ぐんぐん はやく なって、となりの ふね を おいこす
 *   → いちばんに ゴール の テープ を きる。ばんざい!
 *   → ほね が ひかって、絵が うすくなり、字「勝」が のこる
 *
 * 人は Person(こぐ ときは sitChair)。ふね・かい・テープ の きれはし は ここで 描く。
 * かい(オール)は 「手 → くるま(オールロック)→ 水の中の はね」が 1本の 線 に なる ように、手 の ばしょ から はね の ばしょ を 計算する。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, GoalPole, GoalTape, LOOKS, mixLimb, PALETTE, Person, personRig, posture, River, Sweat, Tool, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '勝'

/** くぎり の時間(秒) */
const SET = 1.2 // こぎはじめ
const WORRY_END = 2.9 // ふあん → 「まけない!」
const PASS = 4.6 // おいこす ころ
const GOAL = 5.9 // テープ を きる
const CHEER = 6.2 // ばんざい
const INK = 7.6
const DONE = 10.9
const DURATION = 11.6

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── 川 と ゴール ───── */
const WATER_TOP = 66
/** ゴール の ポール(てまえ と おく)と テープ の たかさ。すすむ 向きに テープ を わたす */
const POLE_NEAR = { x: 93, base: 103, top: 69 } as const
const POLE_FAR = { x: 77, base: 80, top: 58 } as const
const TAPE_A: Pt = [POLE_NEAR.x, POLE_NEAR.top]
const TAPE_B: Pt = [POLE_FAR.x, POLE_FAR.top]

/* ───── こぐ ふね ───── */
const HULL = '#e5543b'
const HULL_DARK = '#b83d2b'
const HULL_STRIPE = '#fff6e3'
const INSIDE = '#8a4a34'
const OAR_BLADE = '#c98a52'

/** 手 を にぎる たかさ(オールロック から 上へ)と、はね が 水に はいる ばいりつ */
const LEVER = 2.8

/** こぐ 1しゅう(0〜1)から、手の よこ の ずれ(まえ が +)と たかさ。まえへ おす = 水を かく、もどす = はねを 上げる */
function strokeAt(u: number): { readonly dx: number; readonly hy: number } {
  const drive = 0.55
  if (u < drive) return { dx: lerp(-3, 4, easeInOut(u / drive)), hy: 6 }
  const r = (u - drive) / (1 - drive)
  return { dx: lerp(4, -3, easeInOut(r)), hy: 6 - 3 * Math.sin(r * Math.PI) }
}

/** こぐ 回数(はじめ は ゆっくり、「まけない!」の あとは はやく) */
function cycles(t: number): number {
  const slow = 1.25
  const fast = 0.82
  const a = Math.max(0, Math.min(t, WORRY_END) - SET) / slow
  const b = Math.max(0, Math.min(t, GOAL) - WORRY_END) / fast
  return a + b
}

type RowerPlan = {
  readonly x: number
  readonly wy: number
  readonly s: number
  readonly u: number
  readonly rowing: number
  readonly bob: number
  readonly face: PersonProps['face']
  readonly look: PersonProps['look']
  readonly cheer: number
  readonly leanBase: number
}

/** ふね の まわり の ばしょ(ふね の まんなか が x、水面 が wy。s = 大きさ) */
function rig(p: RowerPlan) {
  const { x, wy, s, u, rowing } = p
  const y = wy + p.bob
  const { dx, hy } = strokeAt(u)
  // こいで いない あいだ は 手 を ひざの 上 へ(かい は おろして ある)
  const lock: Pt = [x + 1 * s, y - 12.5 * s]
  const handNear: Pt = [lock[0] + dx * s, lock[1] - hy * s]
  const bladeNear: Pt = [lock[0] - dx * s * LEVER, lock[1] + hy * s * LEVER]
  const lockFar: Pt = [lock[0] + 1.8 * s, lock[1] - 1.4 * s]
  const handFar: Pt = [lockFar[0] + dx * s, lockFar[1] - hy * s]
  const bladeFar: Pt = [lockFar[0] - dx * s * LEVER, lockFar[1] + hy * s * LEVER]
  return { y, lock, handNear, bladeNear, handFar, bladeFar, rowing }
}

/** かい の はね(さき の ひろく なった ところ) */
function Blade({ from, to, s }: { readonly from: Pt; readonly to: Pt; readonly s: number }) {
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  const c: Pt = [to[0] + (to[0] - from[0]) * 0.12, to[1] + (to[1] - from[1]) * 0.12]
  return <ellipse cx={c[0]} cy={c[1]} rx={3.6 * s} ry={1.25 * s} fill={OAR_BLADE} transform={`rotate(${ang} ${c[0]} ${c[1]})`} />
}

/** ふね の 水の 下の かげ と、ふね の 後ろ に のびる なみ */
function Wake({ x, wy, s, speed, t }: { readonly x: number; readonly wy: number; readonly s: number; readonly speed: number; readonly t: number }) {
  if (speed <= 0.05) return null
  return (
    <g opacity={Math.min(1, speed)} stroke={PALETTE.waterLight} strokeWidth={0.9 * s} strokeLinecap="round" fill="none">
      {[0, 1, 2].map((i) => {
        const run = (((t * 3 + i * 0.7) % 2.1) + 2.1) % 2.1
        return <path key={i} d={`M${x - 17 * s - run * 5 * s} ${wy + (0.8 + i * 1.5) * s} h${(6 - i) * s}`} opacity={Math.max(0, 1 - run / 2.1)} />
      })}
    </g>
  )
}

/** ふね の 手前の かわ(人の からだの したを かくす)。つくえ の 紙 と 同じく、人の held に わたす */
function HullFront({ x, wy, s }: { readonly x: number; readonly wy: number; readonly s: number }) {
  const px = (n: number) => x + n * s * 1.18
  const py = (n: number) => wy + n * s
  const body = `M${px(-16)} ${py(-12)} L${px(-14.5)} ${py(1)} Q${px(-12)} ${py(5)} ${px(-6)} ${py(5)} L${px(9)} ${py(5)} Q${px(16)} ${py(2)} ${px(19.5)} ${py(-15)} Q${px(10)} ${py(-12)} ${px(0)} ${py(-12)} Q${px(-8)} ${py(-12)} ${px(-16)} ${py(-12)} Z`
  return (
    <g data-part="hull-front">
      <path d={body} fill={HULL} />
      <path d={`M${px(-15.4)} ${py(-8.4)} Q${px(-6)} ${py(-8.4)} ${px(2)} ${py(-8.4)} Q${px(12)} ${py(-9)} ${px(18.6)} ${py(-11.6)}`} fill="none" stroke={HULL_STRIPE} strokeWidth={1.9 * s} strokeLinecap="round" />
      <path d={`M${px(-14.4)} ${py(-0.6)} Q${px(-12)} ${py(3.5)} ${px(-6)} ${py(3.8)} L${px(9)} ${py(3.8)} Q${px(14)} ${py(2)} ${px(16.6)} ${py(-3)}`} fill="none" stroke={HULL_DARK} strokeWidth={1.4 * s} strokeLinecap="round" />
    </g>
  )
}

/** ふね の 中(むこう がわ の かわの うら) */
function HullInside({ x, wy, s }: { readonly x: number; readonly wy: number; readonly s: number }) {
  const px = (n: number) => x + n * s * 1.18
  const py = (n: number) => wy + n * s
  return <path d={`M${px(-16)} ${py(-12.8)} L${px(-13)} ${py(0)} L${px(9)} ${py(0)} L${px(19.5)} ${py(-15.8)} Q${px(10)} ${py(-13)} ${px(0)} ${py(-13)} Q${px(-8)} ${py(-13)} ${px(-16)} ${py(-12.8)} Z`} fill={INSIDE} />
}

/** 水面 の おおい。ふね の 下を 水の 中 に する(うすい 水いろ) */
function WaterVeil({ x, wy, s, t, speed }: { readonly x: number; readonly wy: number; readonly s: number; readonly speed: number; readonly t: number }) {
  const x0 = x - 24 * s
  const x1 = x + 26 * s
  const w = (n: number) => wy + Math.sin((n - x) * 0.35 - t * 4) * 0.45 * s
  const top = Array.from({ length: 11 }, (_, i) => {
    const px = x0 + ((x1 - x0) * i) / 10
    return `${i === 0 ? 'M' : 'L'}${px.toFixed(2)} ${w(px).toFixed(2)}`
  }).join(' ')
  // へさき に ぶつかる なみ(はやい ほど おおきい)
  const foam = Math.min(1, speed) * s
  return (
    <>
      <path d={`${top} L${x1} ${wy + 12 * s} L${x0} ${wy + 12 * s} Z`} fill={PALETTE.water} opacity={0.62} />
      <path d={`M${x + 15 * s} ${wy + 0.4 * s} q${3 * foam} ${-3.2 * foam} ${6.5 * foam} ${-1.2 * foam} q${-1.2 * foam} ${2 * foam} ${-6.5 * foam} ${1.6 * foam} Z`} fill={PALETTE.waterLight} opacity={foam > 0 ? 0.95 : 0} />
    </>
  )
}

type Boat = { readonly plan: RowerPlan; readonly person: PersonProps; readonly oarTool: PersonProps['tools']; readonly parts: ReturnType<typeof rig> }

function buildBoat(plan: RowerPlan, extras: { readonly armsUp: number; readonly strain: number }): Boat {
  const parts = rig(plan)
  const { s } = plan
  const seat = posture('sitChair', 'right')
  const near: Limb = { to: parts.handNear }
  const far: Limb = { to: parts.handFar }
  const up: Limb = { swing: 140, bend: 12 }
  const rowing = 1 - extras.armsUp
  const lean = (plan.leanBase + (strokeAt(plan.u).dx - 0.5) * 1.5) * rowing
  return {
    plan,
    parts,
    person: {
      x: plan.x - 2.5 * s,
      y: parts.y - 1.5 * s,
      build: 'child',
      height: 44 * s,
      facing: 'right',
      look: plan.look,
      face: plan.face,
      lean,
      pose: {
        ...seat,
        leftArm: mixLimb(near, up, extras.armsUp),
        rightArm: mixLimb(far, up, extras.armsUp),
        torso: 3 + lean * 0.5 + (strokeAt(plan.u).dx - 0.5) * 1.4 * rowing,
        head: 2 - extras.armsUp * 10,
      },
    },
    oarTool: extras.armsUp < 0.05 ? { left: { kind: 'stick', tip: parts.bladeNear } } : undefined,
  }
}

/** 1そう の ふね を まるごと 描く(かい・人・ふね・水) */
function BoatScene({ t, boat, speed, armsUp, oarRest, front }: { readonly t: number; readonly boat: Boat; readonly speed: number; readonly armsUp: number; readonly oarRest: boolean; readonly front: boolean }) {
  const { plan, parts, person, oarTool } = boat
  const { s } = plan
  const hull = <HullFront x={plan.x} wy={parts.y} s={s} />
  return (
    <>
      <Wake x={plan.x} wy={plan.wy} s={s} speed={speed} t={t} />
      {/* むこう の かい */}
      <Tool kind="stick" end={parts.handFar} tip={parts.bladeFar} width={1.3 * s} />
      <Blade from={parts.handFar} to={parts.bladeFar} s={s} />
      <HullInside x={plan.x} wy={parts.y} s={s} />
      <Person {...person} tools={oarTool} held={hull} />
      {(oarRest || armsUp >= 0.05) && front && (
        <>
          <Tool kind="stick" end={[parts.lock[0] - 4 * s, parts.lock[1] - 3 * s]} tip={[parts.lock[0] + 11 * s, parts.lock[1] + 12 * s]} width={1.4 * s} />
          <Blade from={[parts.lock[0] - 4 * s, parts.lock[1] - 3 * s]} to={[parts.lock[0] + 11 * s, parts.lock[1] + 12 * s]} s={s} />
        </>
      )}
      <Blade from={parts.handNear} to={parts.bladeNear} s={s} />
      <WaterVeil x={plan.x} wy={parts.y} s={s} t={t} speed={speed} />
    </>
  )
}

/* ───── 2そう の ふね の うごき ───── */

const START_X = 24
const FINISH_X = 80

/** 男の子(主役)の ふね の x。はじめ は おくれて、「まけない!」の あと ぐんぐん はやく */
function heroX(t: number): number {
  const run = FINISH_X - START_X
  if (t < GOAL) return START_X + run * Math.pow(span(t, SET, GOAL), 1.55)
  // ゴール の あと は すこし すべって とまる
  return FINISH_X + 6 * easeOut(span(t, GOAL, GOAL + 1.6))
}

/** となり の ふね。さいしょ は 先を いき、すこし ずつ おくれて いく */
function rivalX(t: number): number {
  const u = span(t, SET, GOAL + 0.6)
  const x = 42 + 26 * Math.pow(u, 0.92)
  return t < GOAL + 0.6 ? x : x + 2 * easeOut(span(t, GOAL + 0.6, GOAL + 2))
}

const HERO_LOOK = { ...LOOKS.boy, hat: 'cap' as const, hatColor: '#3a78d8' }
const RIVAL_LOOK = { ...LOOKS.girl, top: '#7a4fc0' }

function heroPlan(t: number): RowerPlan {
  const cyc = cycles(t)
  const rowing = t >= SET && t < GOAL ? 1 : 0
  const face: PersonProps['face'] = t < SET ? 'normal' : t < WORRY_END ? 'worried' : t < GOAL ? 'strain' : 'joy'
  const u = rowing > 0 ? cyc % 1 : 0
  return { x: heroX(t), wy: 98, s: 1, u, rowing, bob: wave(t, 1.3) * 0.35, face, look: HERO_LOOK, cheer: 0, leanBase: t >= WORRY_END ? 3 : 0 }
}

function rivalPlan(t: number): RowerPlan {
  const rowing = t >= SET && t < GOAL + 0.6 ? 1 : 0
  const u = rowing > 0 ? (((t - SET) / 1.15) % 1 + 1) % 1 : 0
  const face: PersonProps['face'] = t < PASS ? 'smile' : t < GOAL ? 'worried' : 'sad'
  return { x: rivalX(t), wy: 76, s: 0.82, u, rowing, bob: wave(t, 1.5, 1) * 0.3, face, look: RIVAL_LOOK, cheer: 0, leanBase: 0 }
}

/** ゴール の テープ(おす → きれる)。ポール は 川に たつ */
function Goal({ t, chestX }: { readonly t: number; readonly chestX: number }) {
  const grow = span(t, 0.2, 0.9)
  const push = span(t, GOAL - 0.5, GOAL) * (1 - span(t, GOAL, GOAL + 0.05))
  const cut = span(t, GOAL, GOAL + 0.7, easeOut)
  const cutting = t >= GOAL
  // テープ の まんなか が、へさき の ほうへ おされて のびる
  const bulge = Math.max(0, chestX - 70) * 0.06
  return (
    <>
      <GoalPole x={POLE_FAR.x} base={POLE_FAR.base} top={POLE_FAR.top} grow={grow} width={2} />
      <GoalTape a={TAPE_A} b={TAPE_B} show={grow} pull={[push * (4 + bulge), push * 1.4]} cut={cutting ? cut : undefined} />
    </>
  )
}

function GoalFront({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.9)
  return <GoalPole x={POLE_NEAR.x} base={POLE_NEAR.base} top={POLE_NEAR.top} grow={grow} width={2.4} />
}

/** ゴール の しゅんかん、ひらひら ちる かみふぶき(テープ の きれはし)。主役 の ちかく から 上へ */
function Confetti({ t }: SceneProps) {
  const p = span(t, GOAL + 0.05, GOAL + 1.8)
  if (p <= 0 || p >= 1) return null
  const colors = [PALETTE.tape, '#ffd24a', '#7cc4f2', '#8bd69a']
  return (
    <g>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x = 82 + (i - 3.5) * 4.4 + Math.sin(p * 6 + i) * 2
        const y = 54 - Math.sin(p * Math.PI * 0.8) * 22 * (0.7 + (i % 3) * 0.2) + p * p * 30
        return <rect key={i} x={x} y={y} width="2.2" height="1.1" rx="0.4" fill={colors[i % 4]} opacity={1 - p * 0.7} transform={`rotate(${p * 280 + i * 40} ${x} ${y})`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const hero = heroPlan(t)
  const rival = rivalPlan(t)
  const armsUp = span(t, CHEER, CHEER + 0.45, easeInOut)
  const heroBoat = buildBoat(hero, { armsUp, strain: 0 })
  const rivalBoat = buildBoat(rival, { armsUp: 0, strain: 0 })
  const heroSpeed = t >= GOAL ? 1 - span(t, GOAL, GOAL + 1.6) : span(t, SET, SET + 0.5)
  const rivalSpeed = t >= GOAL + 0.6 ? 1 - span(t, GOAL + 0.6, GOAL + 2) : span(t, SET, SET + 0.5)
  const head = personRig(heroBoat.person).world.head
  const sweat = during(t, WORRY_END + 0.3, GOAL, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const riverGrow = span(t, 0, 0.45, easeOut)
  // こぎだす とき、手 から かい を はなす と かたちが とぶ ので、ゴール の あと は かい を 水に ういた まま に する
  const oarRest = t >= GOAL
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={WATER_TOP - 4} clouds={[[24, 30, 0.8], [84, 22, 0.7]]} tufts={[8, 60, 100]} sun={[88, 14]} />
        <Layer opacity={riverGrow}>
          <River t={t} y={WATER_TOP} width={44} flow={0.25} />
        </Layer>
        <Goal t={t} chestX={heroBoat.person.x as number} />
        {/* おく の ふね、てまえ の ふね の じゅん */}
        <Layer opacity={span(t, 0.5, 0.9)}>
          <BoatScene t={t} boat={rivalBoat} speed={rivalSpeed} armsUp={0} oarRest={false} front />
        </Layer>
        <Layer opacity={span(t, 0.6, 1.0)}>
          <BoatScene t={t} boat={heroBoat} speed={heroSpeed} armsUp={armsUp} oarRest={oarRest} front />
        </Layer>
        <GoalFront t={t} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={sweat * (1 - span(t, GOAL - 0.2, GOAL))} />
        <Confetti t={t} />
        <Bird x={mix(t, 0, DURATION, -10, 130)} y={14 + wave(t, 2.6) * 2} t={t} flying facing="right" size={0.8} />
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
    { at: 0, label: '川 と ゴール が できる', sound: 'pop' },
    { at: SET, label: 'ふねを こぎはじめる。となりの ふね が 先に いく' },
    { at: WORRY_END, label: '「まけない!」 ちからいっぱい こぐ', sound: 'pop' },
    { at: PASS, label: 'ぐんぐん すすんで おいこす' },
    { at: GOAL, label: 'いちばんに ゴール!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '勝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
