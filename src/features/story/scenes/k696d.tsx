/*
 * 業(ぎょう): ぎざぎざの 台に、たいこを かける。(共通部品 sceneFigures で 書いた場面)
 *
 * ほね(画と絵の対応)
 *   1・2画目     … 台の てっぺんに ならぶ ぎざぎざの 木の くい(2本。あいだに たいこを つるす)
 *   3・4画目     … 台の 左右の はしの、ななめの くい(ぎざぎざ の ついた はし)
 *   5画目        … 台の いちばん 上の よこ木(たいこを つるす はり)
 *   6・7画目     … はり と 柱を つなぐ ななめの 小さな 木
 *   8・9・10画目 … 台の 3だんの よこ木
 *   11画目       … 台の まんなかの 太い 柱
 *   12・13画目   … 台を ささえる 左右の あし
 *
 * ながれ
 *   木の 台が たちあがる → おとなが おもい たいこを かかえて あるいてくる(つかれた かお・あせ)
 *   → 台の 下で 立ちどまり、見上げて「はっ」→ たいこを 持ち上げて、てっぺんの はり に ひっかける
 *   → ほっと ひといき → ばちで どん! どん! どん! と うつ(小鳥が とんできて 音を きく)
 *   → ほね が ひかって、絵が うすくなり、字「業」が のこる
 *
 * 人は Person。あるきは walk。たいこを かかえる のは holdPose。たいこ・ばち・台 は ここで 描く。
 * たいこが 台の はり より 下に さがるので、人の 手が とどく(背 58 の ままで よい)。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '業'

const WOOD = PALETTE.bark
const WOOD_LIGHT = '#a5764b'
const DRUM_RED = '#d2493d'
const DRUM_SKIN = '#f6e3b4'
const DRUM_GOLD = '#e9b43c'
const NOTE = '#f07f9e'

/** くぎり の時間(秒) */
const RACK_DONE = 1.5
const WALK = 1.3
const STOP = 3.5
const LIFT = 4.1
const HUNG = 5.4
const HIT = 6.5
const INK = 8.6
const DONE = 11.0
const DURATION = 11.8

const GROUND = 97
const PERSON_X = 33
const HEIGHT = 58
/** たいこ を かかえて 立った とき の 手の はば */
const DRUM_WIDTH = 18
const DRUM_R = 9
/** たいこを かける 場所(はり の 下。くい の あいだ) */
const HANG: Point = [55, 43]
/** はり の 上の かぎ(たいこの ひもが ひっかかる) */
const HOOK: Point = [54, 30.8]
/** うつ ばち: 手 と 先 の ふりあげ・うちおろし */
const HAND_UP: Point = [44, 54]
const HAND_DOWN: Point = [45.5, 56]
const TIP_UP: Point = [49, 35]
const TIP_DOWN: Point = [53, 43]
/** 1うち の 長さ */
const BEAT = 0.62

type Point = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Point, b: Point, k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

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

/** うつ 1回ぶん の ようす。phase 0〜1 の うち 0.5 で たたく。strike = ばち の おろし具合、hit = たたいた しゅんかん の つよさ */
function beatAt(t: number): { readonly strike: number; readonly hit: number; readonly active: boolean } {
  const local = t - HIT
  if (local < 0 || t > INK - 0.3) return { strike: 0, hit: 0, active: false }
  const phase = (local % BEAT) / BEAT
  const strike = phase < 0.5 ? easeIn(phase / 0.5) : 1 - easeOut((phase - 0.5) / 0.5)
  const hit = phase >= 0.5 ? Math.max(0, 1 - (phase - 0.5) / 0.3) : 0
  return { strike, hit, active: true }
}

/* ───── 台(ぎざぎざの 木の 台) ───── */

/** 画 n を、下(あし・はし)から のばして 描く */
function Wood({ n, width, p, color = WOOD }: { readonly n: number; readonly width: number; readonly p: number; readonly color?: string }) {
  if (p <= 0) return null
  return <Bone char={CHAR} n={n} color={color} width={width} from={1 - Math.min(1, p)} to={1} />
}

function Rack({ t }: SceneProps) {
  const grow = (from: number, to: number): number => span(t, from, to, easeOut)
  const post = grow(0, 0.5)
  const legs = grow(0.25, 0.75)
  const beam = grow(0.9, 1.25)
  const teeth = span(t, 1.15, RACK_DONE, backOut)
  return (
    <>
      <ellipse cx="54" cy="98.2" rx={40 * legs} ry="2.6" fill="#000000" opacity="0.1" />
      <Wood n={12} width={5.6} p={legs} />
      <Wood n={13} width={5.6} p={legs} />
      <Wood n={11} width={6.6} p={post} />
      {/* 3だんの よこ木 は 左から 右へ のびる */}
      {[8, 9, 10].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_LIGHT} width={4.4} from={0} to={grow(0.5 + i * 0.12, 0.8 + i * 0.12)} />
      ))}
      <Bone char={CHAR} n={5} color={WOOD} width={5.4} from={0} to={beam} />
      <Wood n={6} width={3.8} p={beam} />
      <Wood n={7} width={3.8} p={beam} />
      {/* ぎざぎざの くい */}
      {[1, 2, 3, 4].map((n) => (
        <Wood key={n} n={n} width={4.2} p={teeth} color={WOOD_LIGHT} />
      ))}
      {/* ひもを かける かぎ */}
      <circle cx={HOOK[0]} cy={HOOK[1]} r={1.5 * beam} fill={PALETTE.barkDark} />
    </>
  )
}

/* ───── たいこ ───── */

/** たいこ の 正面。まんなか が (0, 0)。上の ひも は かぎ へ つながる */
function DrumFace({ withCord }: { readonly withCord: boolean }) {
  return (
    <>
      {withCord && <path d={`M0 ${-DRUM_R - 0.6} L${-5.4} ${-DRUM_R + 1.4} M0 ${-DRUM_R - 0.6} L${5.4} ${-DRUM_R + 1.4}`} fill="none" stroke={DRUM_GOLD} strokeWidth="1" strokeLinecap="round" />}
      <circle cx="0" cy="0.5" r={DRUM_R} fill="#a9362d" />
      <circle cx="0" cy="0" r={DRUM_R} fill={DRUM_RED} />
      {/* ふちの びょう */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return <circle key={i} cx={Math.cos(a) * (DRUM_R - 1.1)} cy={Math.sin(a) * (DRUM_R - 1.1)} r="0.55" fill={DRUM_GOLD} />
      })}
      <circle cx="0" cy="0" r={DRUM_R - 2.2} fill={DRUM_SKIN} />
      <path d={`M${-DRUM_R + 3.2} -1.6 Q${-DRUM_R + 3.8} -3.8 -2 -${DRUM_R - 3.2}`} fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

/** かぎ に かかった たいこ。うたれると かるく ゆれて ふくらむ */
function HungDrum({ t, hit, settle }: { readonly t: number; readonly hit: number; readonly settle: number }) {
  // かけた ときの ぶらぶら は だんだん おさまる。うたれる たびに ぷるっと ゆれる
  const swing = wave(t - HUNG, 0.5) * 5 * (1 - settle) + wave(t, 0.31) * 3.2 * hit
  return (
    <Layer rotate={swing} origin={HOOK}>
      <Layer scale={1 + hit * 0.07} origin={HANG}>
        <g transform={`translate(${HANG[0]} ${HANG[1]})`}>
          <DrumFace withCord />
        </g>
      </Layer>
    </Layer>
  )
}

/* ───── 人 ───── */

type Hands = { readonly left: Limb; readonly right: Limb }

/** たいこを かかえる(つかれた かお)→ 持ち上げて かける → ばちで うつ 、までの 人 */
function workerAt(t: number): { readonly person: PersonProps; readonly drum: Point; readonly carrying: boolean; readonly tip: Point; readonly hasMallet: boolean } {
  const walking = walk(t, { from: PERSON_X - 58, to: PERSON_X, start: WALK, end: STOP, build: 'adult', height: HEIGHT, armSwing: 8 })
  const base = { ...walking, y: GROUND }
  const hold = holdPose(base, 'chest', DRUM_WIDTH)
  const lift = span(t, LIFT, HUNG - 0.15, easeInOut)
  const carrying = t < HUNG
  const drum = lerpPt(hold.at, HANG, lift)
  // 持ち上げる とき は、ほんの少し せのび(あしさきで 立つ)。うでが たいこの 左がわ に そう
  const up = Math.sin(lift * Math.PI)
  const grab: Hands = { left: { to: [drum[0] - DRUM_R + 0.6, drum[1] + 2.6] }, right: { to: [drum[0] - DRUM_R + 1.8, drum[1] - 0.8] } }
  const holdLeft: Limb = (hold.pose.leftArm ?? grab.left) as Limb
  const holdRight: Limb = (hold.pose.rightArm ?? grab.right) as Limb
  const hang: Limb = { swing: 5, bend: 10 }
  const beat = beatAt(t)
  const ready = mix(t, HUNG + 0.2, HIT - 0.15, 0, 1, easeInOut)
  const hand = lerpPt(HAND_UP, HAND_DOWN, beat.strike)
  const tip = lerpPt(TIP_UP, TIP_DOWN, beat.strike)
  const strikeArm: Limb = { to: hand }
  const readyArm: Limb = { to: HAND_UP }
  // 近い(左)うで: かかえる → 持ち上げる → たらす → ばちを かまえる → うつ
  const leftArm = keyed<Limb>(
    t,
    [[LIFT, mixLimb(holdLeft, grab.left, 0)], [HUNG - 0.15, grab.left], [HUNG + 0.2, hang], [HUNG + 0.25, hang]],
    mixLimb,
  )
  const left: Limb = t < HUNG + 0.25 ? (t < LIFT ? holdLeft : leftArm) : t < HIT - 0.15 ? mixLimb(hang, readyArm, ready) : strikeArm
  const right: Limb = t < LIFT ? holdRight : t < HUNG + 0.25 ? mixLimb(holdRight, grab.right, lift) : mixLimb(grab.right, hang, span(t, HUNG + 0.25, HUNG + 0.8, easeInOut))
  const stillRight: Limb = t < HUNG + 0.25 ? right : { swing: hang.swing + wave(t, 1.6) * 3, bend: hang.bend }
  const finished = t >= INK - 0.3
  const face: PersonProps['face'] = t < STOP ? 'worried' : t < LIFT ? 'surprised' : t < HUNG ? 'strain' : t < HIT ? 'smile' : 'joy'
  const person: PersonProps = {
    ...base,
    look: LOOKS.man,
    face,
    lift: up * 1.2,
    pose: {
      ...walking.pose,
      leftArm: walking.moving && t < STOP ? hold.pose.leftArm : left,
      rightArm: walking.moving && t < STOP ? hold.pose.rightArm : t < HUNG + 0.25 ? right : stillRight,
      // 見上げる(はっ)→ 持ち上げる あいだ は あごを 上げる。うたう あいだ は たいこを 見る
      head: t < STOP ? 6 : t < HUNG ? -12 : -4 + beat.strike * 3,
      torso: t < STOP ? 6 : t < HUNG ? -4 : finished ? 0 : beat.strike * 2,
    },
  }
  return { person, drum, carrying, tip, hasMallet: t >= HUNG + 0.2 || (t >= 0 && t < HUNG) }
}

/** ひといき の「ふう」を あたまの よこ に */
function Relief({ t, head }: { readonly t: number; readonly head: Point }) {
  const p = span(t, HUNG + 0.1, HUNG + 0.9, easeOut)
  return <Sigh x={head[0] - 4} y={head[1] - 9} p={p} show={during(t, HUNG + 0.1, HUNG + 0.9, 0.2)} />
}

/* ───── おと・小鳥 ───── */

/** たいこを うつ たびに、おとの わが ひろがる */
function Rings({ t }: SceneProps) {
  const local = t - HIT
  if (local < 0 || t > INK - 0.3) return null
  const age = (local % BEAT) / BEAT
  if (age < 0.5) return null
  const p = (age - 0.5) / 0.5
  return (
    <g fill="none" stroke={DRUM_GOLD} strokeWidth="1" strokeLinecap="round" opacity={1 - p}>
      <circle cx={HANG[0]} cy={HANG[1]} r={DRUM_R + 2 + p * 7} strokeDasharray="5 4" />
    </g>
  )
}

/** うつ たびに「♪」が 右上へ とんでいく */
function Notes({ t }: SceneProps) {
  const local = t - HIT - BEAT * 0.5
  if (local < 0 || t > INK + 0.1) return null
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = (local - i * BEAT) / (BEAT * 2.2)
        if (p <= 0 || p >= 1) return null
        const x = 66 + p * 20 + Math.sin(p * 6 + i) * 2
        const y = 40 - p * 24
        return (
          <g key={i} opacity={Math.sin(p * Math.PI)} fill={NOTE} stroke={NOTE}>
            <path d={`M${x} ${y} v-5 l3 -1 v4.6`} fill="none" strokeWidth="0.9" strokeLinecap="round" />
            <ellipse cx={x - 1} cy={y} rx="1.4" ry="1" stroke="none" />
            <ellipse cx={x + 2} cy={y - 0.8} rx="1.4" ry="1" stroke="none" />
          </g>
        )
      })}
    </>
  )
}

/** 小鳥が とんできて、右の くい に とまり、おとに あわせて ぴょん と はねる */
function Listener({ t, beat }: { readonly t: number; readonly beat: number }) {
  const arrive = span(t, HIT - 0.8, HIT + 0.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const perch: Point = [61.5, 8.6]
  const x = lerp(120, perch[0], arrive)
  const y = lerp(2, perch[1], arrive) - Math.sin(arrive * Math.PI) * 6 - (landed ? beat * 1.6 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} size={0.85} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const { person, drum, carrying, tip, hasMallet } = workerAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const beat = beatAt(t)
  // つるして いる ときの ばち は、うちおろし の 先。かまえ の とき は たいこの 左上
  const readyTip = lerpPt(TIP_UP, [48, 35], 1 - span(t, HUNG + 0.2, HIT - 0.15))
  const malletTip = beat.active ? tip : t < HIT ? readyTip : TIP_UP
  const handNow = rig.world.arms.left.end
  const carryTip: Point = [handNow[0] + 1, handNow[1] + 13]
  const toolTip = t < HUNG ? carryTip : malletTip
  const showMallet = hasMallet && t < INK - 0.3
  const settle = span(t, HUNG, HUNG + 0.9)
  const drumNode = carrying ? (
    <g transform={`translate(${drum[0]} ${drum[1]})`}>
      <DrumFace withCord={false} />
    </g>
  ) : null
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={104} />
        <Layer opacity={span(t, 0, 0.2)}>
          <Rack t={t} />
        </Layer>
        {!carrying && span(t, HUNG - 0.15, HUNG) > 0 && <HungDrum t={t} hit={beat.hit} settle={settle} />}
        <Rings t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...person} tools={showMallet ? { left: { kind: 'stick', tip: toolTip } } : undefined} held={drumNode} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, WALK + 0.3, STOP, 0.2)} />
          <Notice x={head[0] + 1} y={head[1] - 11} r={4.5} show={during(t, STOP + 0.1, STOP + 0.55, 0.15)} />
          <Relief t={t} head={head} />
        </Layer>
        <Notes t={t} />
        <Listener t={t} beat={beat.hit} />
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
    { at: 0, label: 'ぎざぎざの 木の 台が たちあがる', sound: 'pop' },
    { at: WALK, label: 'おもい たいこを かかえて あるいてくる' },
    { at: STOP, label: '台を 見上げる', sound: 'pop' },
    { at: LIFT, label: 'たいこを もちあげて、はり に かける' },
    { at: HIT, label: 'ばちで どん! どん! どん!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '業 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
