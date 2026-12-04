/*
 * 薬(くすり): かぜを ひいた 子に、おばあちゃんが 草を にて のませて あげる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … てんじょうから つるした 竿(さお)。草の たばが ぶらさがる
 *   2・3画目(艹) … 竿に つるした 2たばの 草(くさ)。おばあちゃんが 左の たばを とる
 *   4〜8画目     … にている なべ(4 = ふたの つまみの あたり、6 = なべ の どう、7・8 = なべ の 中の 線)
 *   9〜12画目    … なべの まわりを ただよう ゆげ と おと(楽 の かざり)。だいたい の 場所
 *   13〜16画目(木) … 台(だい)。よこ板 と、まんなかの 足 と、ふんばる 2本の 足
 *   さいごの しゅんかん に、おばあちゃんと 子が 絵の 左右に たって、字の まわり に ならぶ
 *
 * ながれ
 *   へやと 台と なべが できる → かぜを ひいた 子が ふるえながら あるいてくる
 *   → おばあちゃんが 「はっ」と 気づいて、竿の 草を とって なべに いれる
 *   → おたまで ぐつぐつ にる(ゆげが のぼる)→ わん に とりわける
 *   → わんを はこんで 子に わたす → 子が ごくごく のむ
 *   → ぽかぽか あたたまって にっこり → ほね が ひかって、絵が うすくなり、字「薬」が のこる
 *
 * 人は Person。あるきは walk。おたまは tools の stick(手に もたせる)。
 * 草の たば・なべ・だい・わん・ゆげ は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, Hearts, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Room, Sweat, Tool, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '薬'

/** くぎり の時間(秒) */
const KID_IN = 0.5
const KID_STOP = 1.6
const NOTICE_AT = 1.8
const REACH_FROM = 2.0
const GRAB = 2.5
const OVER_POT = 2.95
const DROP = 3.05
const LADLE_GRAB = 3.4
const STIR_FROM = 3.6
const STIR_TO = 4.3
const POUR_TO = 4.8
const LADLE_BACK = 5.1
const BOWL_GRAB = 5.45
const WALK_FROM = 5.55
const WALK_TO = 6.5
const HAND_OVER = 6.5
const DRINK = 7.0
const GULP_END = 7.8
const INK = 8.2
const DONE = 11.2
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── 場所 ───── */
const GROUND = 98
const GRANNY_X = 25
const GRANNY_HEIGHT = 54
const KID_HEIGHT = 44
/** 台の よこ板の 上の 面(ここに わんを おく) */
const COUNTER_TOP = 70
const WOOD = '#a5764b'
const WOOD_DARK = PALETTE.bark
/** なべの まんなか と、口(ふち)の 高さ */
const POT_X = 52.5
const POT_RIM = 39
/** 草の たば(竿に ぶらさがる。手で にぎる ところ が 原点) */
const BUNDLE_A: Pt = [37.5, 29.5]
const BUNDLE_B: Pt = [66, 28]
/** おたま: ふだんは なべに たてかけて ある(先 = なべの 中、持つところ = 左うえ) */
const LADLE_TIP_REST: Pt = [53.5, 39.6]
const LADLE_HAND_REST: Pt = [38.5, 35]
/** わん(だいの 上)と、それを つかむ 手の 場所 */
const BOWL_REST: Pt = [34, COUNTER_TOP - 1.8]
const BOWL_HAND_REST: Pt = [34, COUNTER_TOP - 1]
/** おたま から わん へ そそぐ ときの 先と 手 */
const POUR_TIP: Pt = [34.5, 64.5]
const POUR_HAND: Pt = [30, 53]

const BREW = '#8a7a2c'
const CLEAR = '#cfe8ee'

/* ───── おばあちゃん ───── */

/** かきまぜる おたま の 先(なべの 口を ゆっくり まわる)と、そのときの 手 */
function stirTip(t: number): Pt {
  const phase = (Math.min(t, STIR_TO) - STIR_FROM) * Math.PI * 2 * 1.6
  return [LADLE_TIP_REST[0] - 2 + Math.cos(phase) * 4, LADLE_TIP_REST[1] + Math.sin(phase) * 0.7]
}
const ladleHandOf = (tip: Pt): Pt => [tip[0] - 15, tip[1] - 4.6]

/** おたま の 先と 手(持っている あいだ だけ) */
function ladleAt(t: number): { readonly tip: Pt; readonly hand: Pt } {
  const stirTipNow = stirTip(t)
  const stirHandNow = ladleHandOf(stirTipNow)
  if (t < STIR_TO) {
    const take = span(t, LADLE_GRAB, STIR_FROM, easeInOut)
    return { tip: lerpPt(LADLE_TIP_REST, stirTipNow, take), hand: lerpPt(LADLE_HAND_REST, stirHandNow, take) }
  }
  if (t < POUR_TO) {
    const k = span(t, STIR_TO, STIR_TO + 0.35, easeInOut)
    return { tip: lerpPt(stirTipNow, POUR_TIP, k), hand: lerpPt(stirHandNow, POUR_HAND, k) }
  }
  const back = span(t, POUR_TO + 0.1, LADLE_BACK, easeInOut)
  return { tip: lerpPt(POUR_TIP, LADLE_TIP_REST, back), hand: lerpPt(POUR_HAND, LADLE_HAND_REST, back) }
}

function grannyAt(t: number): PersonProps {
  const w = walk(t, { from: GRANNY_X, to: 64, start: WALK_FROM, end: WALK_TO, build: 'elder', height: GRANNY_HEIGHT, armSwing: 14 })
  const hang: Limb = { swing: 3, bend: 8 }
  const carry: Pt = [w.x + 7.5, 62]
  const offer: Pt = [w.x + 10, 63.2]
  const ladle = ladleAt(t)
  const left: Limb =
    t < LADLE_GRAB
      ? keyed<Limb>(t, [[REACH_FROM - 0.3, hang], [GRAB - 0.2, { to: BUNDLE_A }], [GRAB + 0.1, { to: BUNDLE_A }], [OVER_POT, { to: [46, 33] }], [DROP + 0.3, { to: [46, 33] }], [LADLE_GRAB, { to: LADLE_HAND_REST }]], mixLimb)
      : t < LADLE_BACK
        ? { to: ladle.hand }
        : keyed<Limb>(t, [[LADLE_BACK, { to: LADLE_HAND_REST }], [BOWL_GRAB - 0.1, { to: BOWL_HAND_REST }], [BOWL_GRAB + 0.1, { to: BOWL_HAND_REST }], [WALK_FROM + 0.45, { to: carry }], [HAND_OVER - 0.1, { to: carry }], [HAND_OVER + 0.2, { to: offer }], [HAND_OVER + 0.5, { to: offer }], [HAND_OVER + 1.0, hang]], mixLimb)
  const walking = t >= WALK_FROM && t < WALK_TO + 0.1
  const torso = keyed(t, [[BOWL_GRAB - 0.3, 0], [BOWL_GRAB, 9], [BOWL_GRAB + 0.3, 0]], lerp)
  // 草を とる ときは 上を 見あげ、なべ・わん の ときは 下を 見る
  const head = keyed(t, [[REACH_FROM - 0.2, 0], [REACH_FROM + 0.3, -12], [GRAB + 0.3, -12], [OVER_POT, 6], [BOWL_GRAB + 0.3, 8], [WALK_FROM + 0.4, 0]], lerp)
  const face = t < NOTICE_AT - 0.2 ? 'smile' : t < REACH_FROM + 0.4 ? 'worried' : t < HAND_OVER + 0.3 ? 'normal' : 'smile'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.grandma,
    face,
    pose: { ...w.pose, leftArm: left, rightArm: walking ? w.pose.rightArm : hang, torso, head },
    tools: t >= LADLE_GRAB && t < LADLE_BACK ? { left: { kind: 'stick', tip: ladle.tip } } : undefined,
  }
}

/* ───── 子ども ───── */

function kidAt(t: number, wx: number): PersonProps {
  const inWalk = walk(t, { from: 128, to: 88, start: KID_IN, end: KID_STOP, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const step = walk(t, { from: 88, to: 82, start: WALK_FROM, end: WALK_TO - 0.2, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const w = t < WALK_FROM ? inWalk : step
  const hang: Limb = { swing: 3, bend: 8 }
  const shiver = t >= KID_STOP && t < HAND_OVER ? wave(t, 0.22) * 1.2 : 0
  const tilt = keyed(t, [[DRINK - 0.1, 5], [DRINK + 0.3, -9], [GULP_END - 0.3, -9], [GULP_END, 3]], lerp)
  const base: PersonProps = { ...w, y: GROUND, look: LOOKS.boy, pose: { ...w.pose, torso: 4 + shiver, head: tilt } }
  const head = personRig(base).world.head
  const mouth: Pt = [head[0] - 4.5, head[1] + 5]
  const receive: Pt = [wx + 10, 63.2]
  const down: Pt = [w.x - 5, 67]
  const right: Limb =
    t < HAND_OVER - 0.7 ? hang : keyed<Limb>(t, [[HAND_OVER - 0.7, hang], [HAND_OVER - 0.1, { to: receive }], [HAND_OVER + 0.4, { to: receive }], [DRINK + 0.2, { to: mouth }], [GULP_END - 0.2, { to: mouth }], [GULP_END + 0.4, { to: down }]], mixLimb)
  const happy = t >= GULP_END
  const face = happy ? 'joy' : t >= DRINK + 0.15 ? 'closed' : t < KID_STOP + 0.2 ? 'sad' : t < LADLE_GRAB ? 'worried' : 'normal'
  const bounce = happy ? Math.abs(Math.sin(span(t, GULP_END + 0.1, GULP_END + 0.9) * Math.PI * 2)) * 2 * (1 - span(t, GULP_END + 0.5, GULP_END + 0.9)) : 0
  return {
    ...base,
    face,
    lift: bounce,
    gaze: 0,
    pose: { ...w.pose, leftArm: t < WALK_FROM ? w.pose.leftArm : hang, rightArm: t < KID_STOP ? w.pose.rightArm : right, torso: base.pose?.torso, head: tilt },
  }
}

/* ───── 絵の 部品 ───── */

/** 竿から ぶらさがる 草の たば(にぎる ところ が 原点。ひもで むすんだ ところ が 上) */
function Bundle({ x, y, scale = 1, opacity = 1, sway = 0 }: { readonly x: number; readonly y: number; readonly scale?: number; readonly opacity?: number; readonly sway?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${scale})`} opacity={opacity}>
      <path d="M0 -9 L-3.6 4 M0 -9 L-1.4 5 M0 -9 L1.4 5 M0 -9 L3.6 4" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round" fill="none" />
      {[[-3.6, 4], [-1.4, 5], [1.4, 5], [3.6, 4]].map(([lx, ly]) => (
        <ellipse key={lx} cx={lx} cy={ly - 1.6} rx="1.5" ry="3" fill={PALETTE.leaf} />
      ))}
      <ellipse cx="0" cy="1" rx="2.4" ry="2.6" fill={PALETTE.leafLight} opacity="0.85" />
      <rect x="-1.5" y="-7" width="3" height="1.5" rx="0.7" fill="#d9a441" />
    </g>
  )
}

/** てんじょう から つるした 竿 と、2たばの 草 */
function Rack({ t }: SceneProps) {
  const sway = wave(t, 2.4) * 1.5
  const takenA = t >= GRAB
  return (
    <>
      <path d="M17 -2 V20 M89 -2 V19" stroke="#b99a66" strokeWidth="0.8" />
      <Bone char={CHAR} n={1} color="#b99a66" width={1.8} />
      {!takenA && <Bundle x={BUNDLE_A[0]} y={BUNDLE_A[1]} sway={sway + (t > GRAB - 0.4 ? wave(t, 0.2) * 3 : 0)} />}
      <Bundle x={BUNDLE_B[0]} y={BUNDLE_B[1]} sway={-sway} />
    </>
  )
}

/** 台(よこ板・足 3本)。足は 台の 中の 字の 画に そっている */
function Stand() {
  return (
    <>
      <Bone char={CHAR} n={14} color={WOOD_DARK} width={5} />
      <Bone char={CHAR} n={15} color={WOOD_DARK} width={3.6} />
      <Bone char={CHAR} n={16} color={WOOD_DARK} width={3.6} />
      <rect x="13" y={COUNTER_TOP} width="82" height="5" rx="1.6" fill={WOOD} />
      <rect x="13" y={COUNTER_TOP + 3.4} width="82" height="1.6" rx="0.8" fill={WOOD_DARK} opacity="0.6" />
    </>
  )
}

/** ひばち(なべを のせる 土の こんろ)。中で ほのお が ゆれる */
function Stove({ t }: SceneProps) {
  const fire = 0.4 + 0.3 * span(t, OVER_POT - 0.2, STIR_FROM)
  return (
    <>
      <path d="M41 70 L43 60.5 Q43.3 59 45 59 L60 59 Q61.7 59 62 60.5 L64 70 Z" fill="#c9835f" />
      <path d="M57.5 59 L60 59 Q61.7 59 62 60.5 L64 70 L60 70 Z" fill="#b06f4e" />
      <path d="M47 70 V65.5 Q47 62.8 52.5 62.8 Q58 62.8 58 65.5 V70 Z" fill="#3a2a22" />
      <Flame t={t} x={52.5} y={70} size={fire} glow={false} />
    </>
  )
}

/** なべ: 口(ふち)・しる・ゆげ・あわ。草を いれると しるが 色づく */
function Pot({ t }: SceneProps) {
  const brew = span(t, DROP + 0.2, STIR_TO)
  const boil = span(t, STIR_FROM, STIR_FROM + 0.6)
  const liquid = mixColor(CLEAR, BREW, brew)
  return (
    <>
      <path d="M40.5 40 L40.5 51 Q40.5 58.5 47.5 58.5 L57.5 58.5 Q64.5 58.5 64.5 51 L64.5 40 Z" fill="#5f6b7a" />
      <path d="M58 40 L64.5 40 L64.5 51 Q64.5 58.5 57.5 58.5 L55 58.5 Q58 55 58 50 Z" fill="#4d5866" />
      <ellipse cx="40.4" cy="45" rx="1.6" ry="2.2" fill="#4d5866" />
      <ellipse cx="64.6" cy="45" rx="1.6" ry="2.2" fill="#4d5866" />
      <ellipse cx={POT_X} cy={POT_RIM} rx="12.6" ry="2.7" fill="#7d8896" />
      <ellipse cx={POT_X} cy={POT_RIM} rx="11.4" ry="2.1" fill="#3c444f" />
      <ellipse cx={POT_X} cy={POT_RIM + 0.1} rx="10.6" ry="1.7" fill={liquid} />
      {boil > 0 &&
        [0, 1, 2].map((k) => {
          const p = (t * 1.6 + k * 0.37) % 1
          return <circle key={k} cx={45 + k * 7.5 + Math.sin(t * 3 + k) * 0.8} cy={POT_RIM + 0.1} r={0.4 + p * 0.9} fill="#ffffff" opacity={(1 - p) * 0.8 * boil} />
        })}
    </>
  )
}

/** なべの ゆげ。草を いれると のぼりはじめる */
function Steam({ t, x, y, amount, rise = 15 }: { readonly t: number; readonly x: number; readonly y: number; readonly amount: number; readonly rise?: number }) {
  if (amount <= 0) return null
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const p = (t * 0.55 + k / 4) % 1
        return <circle key={k} cx={x + (k - 1.5) * 4.6 + Math.sin(p * 6 + k * 2) * 1.8} cy={y - p * rise} r={1.6 + p * 2.2} fill="#ffffff" opacity={Math.sin(p * Math.PI) * 0.7 * amount} />
      })}
    </>
  )
}

/** おたま(なべに たてかけて ある とき) */
function RestingLadle({ show }: { readonly show: boolean }) {
  if (!show) return null
  return <Tool kind="stick" end={LADLE_HAND_REST} tip={LADLE_TIP_REST} />
}

/** わん。しるが はいって いると ゆげが たつ */
function Bowl({ at, fill, t }: { readonly at: Pt; readonly fill: number; readonly t: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <path d="M-3.6 -1.5 L3.6 -1.5 Q3.4 2 0 2 Q-3.4 2 -3.6 -1.5 Z" fill="#f4ead0" />
      <path d="M-3.4 0.2 L3.4 0.2" stroke="#6f9fd8" strokeWidth="0.8" />
      <ellipse cx="0" cy="-1.5" rx="3.4" ry="0.9" fill={fill > 0 ? BREW : '#e4d9b8'} />
      {fill > 0 && (
        <>
          <circle cx={-1 + wave(t, 1.1) * 0.8} cy={-4 - Math.abs(wave(t, 0.9)) * 1.5} r="1" fill="#ffffff" opacity={0.7 * fill} />
          <circle cx={1.4 - wave(t, 1.3) * 0.8} cy={-6 - Math.abs(wave(t, 0.7)) * 1.5} r="1.3" fill="#ffffff" opacity={0.5 * fill} />
        </>
      )}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const granny = grannyAt(t)
  const kid = kidAt(t, granny.x ?? GRANNY_X)
  const grannyRig = personRig(granny)
  const kidRig = personRig(kid)
  const gHand = grannyRig.world.arms.left.end
  const kHand = kidRig.world.arms.right.end
  const grannyHead = grannyRig.world.head
  const kidHead = kidRig.world.head

  // 草の たば: 手に にぎられて なべへ → ぽとん と おちる
  const bundleHeld = t >= GRAB && t < DROP
  const bundleFall = span(t, DROP, DROP + 0.35, easeOut)
  const bundleAt: Pt = bundleHeld ? add(gHand, [0.5, 0.8]) : lerpPt([46.5, 33.8], [POT_X, POT_RIM + 0.5], bundleFall)
  const showBundle = t >= GRAB && bundleFall < 1
  const leaf = span(t, GRAB + 0.1, GRAB + 1.1)

  // わん: だいの 上 → おばあちゃんの 手 → 子の 手
  const poured = span(t, STIR_TO + 0.3, POUR_TO)
  const toKid = span(t, HAND_OVER, HAND_OVER + 0.3, easeInOut)
  const bowlAt: Pt =
    t < BOWL_GRAB + 0.1
      ? BOWL_REST
      : t < HAND_OVER
        ? add(gHand, [0, -0.8])
        : lerpPt(add(gHand, [0, -0.8]), add(kHand, [0, -0.8]), toKid)
  const bowlAtFinal: Pt = t >= HAND_OVER + 0.3 ? add(kHand, [0, -0.8]) : bowlAt
  // のみおわると わんは からに なる
  const bowlFill = poured * (1 - span(t, DRINK + 0.3, GULP_END - 0.1))

  const steamAmount = span(t, DROP + 0.2, DROP + 0.8)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const appear = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={86} window={null} />
        <Layer scale={appear} origin={[54.5, 98]}>
          <Rack t={t} />
          <Stand />
          <Stove t={t} />
          <Pot t={t} />
          <RestingLadle show={t < LADLE_GRAB || t >= LADLE_BACK} />
        </Layer>
        <Steam t={t} x={POT_X} y={POT_RIM - 2} amount={steamAmount} />

        {t < BOWL_GRAB + 0.1 && <Bowl at={BOWL_REST} fill={poured} t={t} />}
        <Person {...granny} />
        <Person {...kid} opacity={span(t, KID_IN - 0.05, KID_IN + 0.1)} />
        {t >= BOWL_GRAB + 0.1 && <Bowl at={bowlAtFinal} fill={bowlFill} t={t} />}
        {showBundle && <Bundle x={bundleAt[0]} y={bundleAt[1]} scale={1 - bundleFall * 0.35} opacity={1 - Math.max(0, bundleFall - 0.7) * 3} />}
        {leaf > 0 && leaf < 1 && (
          <path d="M0 -2 Q2 0 0 2 Q-2 0 0 -2 Z" fill={PALETTE.leafLight} transform={`translate(${BUNDLE_A[0] + 2 + Math.sin(leaf * 7) * 3} ${BUNDLE_A[1] + leaf * 38}) rotate(${leaf * 200})`} opacity={1 - leaf * 0.5} />
        )}
        <Notice x={grannyHead[0] + 2} y={grannyHead[1] - 11} r={3} show={during(t, NOTICE_AT, REACH_FROM + 0.5, 0.15)} dir={1} />
        <Sweat t={t} x={kidHead[0] + 6} y={kidHead[1] - 3} show={during(t, KID_STOP, HAND_OVER, 0.3) * (1 - span(t, LADLE_GRAB, WALK_FROM))} dir={1} />
        <Hearts t={t} x={kidHead[0]} y={kidHead[1] - 8} show={during(t, GULP_END + 0.1, INK + 0.4, 0.3)} />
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
    { at: 0, label: 'へやと だいと なべ が できる', sound: 'pop' },
    { at: KID_IN, label: 'かぜを ひいた 子が ふるえながら やってくる' },
    { at: REACH_FROM, label: 'おばあちゃんが 竿の 草を とる', sound: 'pop' },
    { at: DROP, label: '草を なべに いれて にる' },
    { at: POUR_TO - 0.4, label: 'わんに とりわける' },
    { at: HAND_OVER, label: '子に わたす', sound: 'pop' },
    { at: DRINK, label: 'ごくごく のんで、ぽかぽか' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '薬 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
