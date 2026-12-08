/*
 * 費(ひ・ついやす): おまつりで、貝の おかねを ぱっぱと はらって、ほしかった かざぐるまを かう。
 *
 * ほね(画と絵の対応)
 *   弗(ふつ)= 屋台の うえの ほう
 *     1・2画目 … 屋台の ひさし(赤い 日よけ)
 *     3画目    … ひさし から つった、おもちゃを のせる たな(左に ささえの かぎ)
 *     4・5画目 … たなを つる 2ほんの ひも
 *   貝(かい)= おかねの 貝を いれる はこ
 *     6画目    … はこの 左はしの はしら
 *     7画目    … はこの ふち(うえ・みぎ・した)
 *     8〜10画目 … はこに まいた 3ほんの おび
 *     11・12画目 … はこの 2本の あし
 *   (字の 画に あたる ところは Bone で えがく。子と おじさんは 画の まわりに おく)
 *
 * ながれ
 *   屋台が たつ(ひさし・たな・ひも)→ 子が あるいてきて、かざぐるまを 見つけて ほしくなる
 *   → 「たりるかな」と ふくろを のぞく → 貝を ぱっぱと なげいれて はらう(おじさんは うなずく)
 *   → かざぐるまを もらって にっこり → ほね が ひかって、絵が うすくなり、字「費」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '費'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.5
/** 貝を なげはじめる・なげおわる */
const PAY = 3.6
const PAY_STEP = 0.32
const SHELLS = 6
const PAID = PAY + PAY_STEP * SHELLS + 0.5
/** かざぐるまを とる */
const TAKE = PAID + 0.2
const GOT = TAKE + 0.9
const INK = 6.9
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
const KID_X = 20
const KID_H = 44
const VENDOR_X = 91
/** 貝の はこの うえの ふち(7画目)。貝は ここへ おちる */
const CHEST_TOP = 54
const CHEST_LEFT = 38
const CHEST_RIGHT = 72
/** かざぐるま の おいてある ばしょ(たなの 左はし) */
const TOY_AT: readonly [number, number] = [31, 33]
const SHELL_COLOR = '#fff3dc'
const SHELL_LINE = '#e7b98a'

/** 貝 1つの おとす ばしょ(はこの 中で 少し ずつ ずらす) */
function landing(i: number): readonly [number, number] {
  return [46 + (i % 3) * 8 + (i > 2 ? 3 : 0), CHEST_TOP - 1 - Math.floor(i / 3) * 3]
}

/** 貝を なげる ばんごと の 時刻 */
function throwAt(i: number): number {
  return PAY + PAY_STEP * i
}

/* ---------- 屋台 ---------- */

function Stall({ t }: SceneProps) {
  const awning = span(t, 0, 0.6, backOut)
  const rope = span(t, 0.3, 0.8, easeOut)
  const shelf = span(t, 0.45, 0.95, backOut)
  const chest = span(t, 0.2, 0.8, backOut)
  return (
    <>
      <ellipse cx="55" cy="98" rx={26 * chest} ry="2.6" fill="#000000" opacity="0.1" />
      {/* たなを つる ひも(4・5画目) */}
      <Layer scaleY={rope} origin={[54, 12]}>
        <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={1.5} />
        <Bone char={CHAR} n={5} color={PALETTE.barkDark} width={1.5} />
      </Layer>
      {/* ひさし(1・2画目): 赤い 日よけ。したに ふち */}
      <Layer scaleY={awning} origin={[54, 14]}>
        <Bone char={CHAR} n={1} color="#e2574c" width={7} />
        <Bone char={CHAR} n={2} color="#f4e3d0" width={3.2} />
      </Layer>
      {/* たな(3画目) */}
      <Layer scale={shelf} origin={[54, 40]}>
        <Bone char={CHAR} n={3} color={PALETTE.wood} width={3.4} />
      </Layer>
      {/* たなの うえの おもちゃ(まるい こま)。かざぐるまを とった あとも のこる */}
      <g opacity={shelf}>
        <circle cx="62" cy="37.4" r="2.2" fill="#f4a64a" />
        <circle cx="70" cy="37.4" r="2.2" fill="#6bbcf0" />
        <circle cx="78" cy="37.4" r="2.2" fill="#9bd36a" />
      </g>
      {/* 貝の はこ(6〜12画目) */}
      <Layer scale={chest} origin={[55, 96]}>
        <rect x={CHEST_LEFT - 1.6} y={CHEST_TOP - 1.4} width={CHEST_RIGHT - CHEST_LEFT + 3.2} height={34.4} rx="2.4" fill="#d9a066" />
        <Bone char={CHAR} n={11} color={PALETTE.barkDark} width={4} />
        <Bone char={CHAR} n={12} color={PALETTE.barkDark} width={4} />
        <Bone char={CHAR} n={6} color={PALETTE.wood} width={3.2} />
        <Bone char={CHAR} n={7} color={PALETTE.wood} width={3.4} />
        {[8, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#b9763f" width={2.8} />
        ))}
      </Layer>
    </>
  )
}

/* ---------- 貝 ---------- */

/** 貝 1つ(おうぎがた。すじ を 1だん だけ) */
function Shell({ x, y, rot = 0, size = 1 }: { readonly x: number; readonly y: number; readonly rot?: number; readonly size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}>
      <path d="M-2.6 1.4 Q-3 -2.2 0 -2.8 Q3 -2.2 2.6 1.4 Q0 2.4 -2.6 1.4 Z" fill={SHELL_COLOR} stroke={SHELL_LINE} strokeWidth="0.3" />
      <path d="M0 1.8 L0 -2.4 M0 1.8 L-1.7 -1.8 M0 1.8 L1.7 -1.8" stroke={SHELL_LINE} strokeWidth="0.3" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** なげた 貝: 手から はこへ、ふわっと おちる。おちた あとは はこの 上に のこる */
function Shells({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  return (
    <>
      {Array.from({ length: SHELLS }, (_, i) => {
        const p = span(t, throwAt(i), throwAt(i) + 0.45)
        if (p <= 0) return null
        const [lx, ly] = landing(i)
        const x = from[0] + (lx - from[0]) * p
        const y = from[1] + (ly - from[1]) * p - Math.sin(p * Math.PI) * 9
        return <Shell key={i} x={x} y={y} rot={p < 1 ? p * 300 : (i * 37) % 50 - 25} />
      })}
    </>
  )
}

/* ---------- 子 ---------- */

type KidState = { readonly face: Expression; readonly pose: PersonPose; readonly lift: number; readonly lean: number }

/** なげる うで: ふくろ(P)から 貝を つかんで、はこ のほう(R)へ ぱっ と ふりだす */
function throwArm(t: number, bag: readonly [number, number], release: readonly [number, number]) {
  const k = Math.floor((t - PAY) / PAY_STEP)
  const u = (t - PAY) / PAY_STEP - k
  const toBag = { to: bag }
  const toOut = { to: release }
  // はじめ の 半分で ふくろへ もどり、のこり で ぱっと なげる
  return u < 0.45 ? mixLimb(toOut, toBag, easeInOut(u / 0.45)) : mixLimb(toBag, toOut, easeOut((u - 0.45) / 0.55))
}

function kidAt(t: number, bag: readonly [number, number], release: readonly [number, number]): { readonly place: ReturnType<typeof walk>; readonly state: KidState } {
  const w = walk(t, { from: -16, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_H, armSwing: 22 })
  const checking = during(t, STOP + 0.3, PAY - 0.1, 0.15)
  const paying = t >= PAY && t < PAID
  const taking = span(t, TAKE, TAKE + 0.5, easeInOut) * (1 - span(t, GOT + 0.3, GOT + 0.9))
  // ふくろを のぞく ときは あたまを さげる。かざぐるまを とる ときは せのび
  const face: Expression = t < STOP ? 'normal' : t < STOP + 0.3 ? 'surprised' : t < PAY ? 'worried' : t < PAID ? 'strain' : 'joy'
  const rest: PersonPose = { leftArm: { swing: 4, bend: 6 }, rightArm: { swing: 4, bend: 6 } }
  let pose: PersonPose
  if (t < STOP) pose = w.pose
  else if (paying) pose = { ...rest, leftArm: throwArm(t, bag, release), torso: 4 + wave(t, PAY_STEP) * 3 }
  else if (t < PAY) pose = { ...rest, leftArm: mixLimb({ swing: 4, bend: 6 }, { to: bag }, span(t, STOP + 0.4, PAY - 0.3, easeInOut)), torso: 6 * checking, head: 8 * checking }
  else pose = { ...rest, leftArm: mixLimb(mixLimb({ swing: 4, bend: 6 }, { to: TOY_AT }, taking), { swing: 20, bend: 70 }, span(t, GOT + 0.3, GOT + 0.9)), head: -6 * taking }
  const lift = taking > 0.7 ? Math.sin(span(t, TAKE + 0.35, TAKE + 0.75) * Math.PI) * 2.5 : 0
  return { place: w, state: { face, pose, lift, lean: taking * 3 } }
}

/** ふくろ(ベルト の ところ)。貝を なげる たびに ちいさく なる */
function Pouch({ x, y, left }: { readonly x: number; readonly y: number; readonly left: number }) {
  const s = 0.7 + 0.3 * left
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2.4 -2.2 Q-3.4 2.4 0 3 Q3.4 2.4 2.4 -2.2 Z" fill="#c98a52" />
      <path d="M-2.4 -2.2 Q0 -3.8 2.4 -2.2" fill="none" stroke="#8c5b3c" strokeWidth="0.7" strokeLinecap="round" />
      <circle cx="0" cy="-3.3" r="0.9" fill="#e2574c" />
    </g>
  )
}

/** かざぐるま: たなの うえ → 子の 手 → 手に もって くるくる */
function Pinwheel({ t, at, held }: { readonly t: number; readonly at: readonly [number, number]; readonly held: boolean }) {
  const spin = held ? t * 420 : wave(t, 2) * 12
  const colors = ['#e2574c', '#f2b632', '#4f9be0', '#55b86e']
  return (
    <g opacity={span(t, 0.9, 1.2)} transform={`translate(${at[0]} ${at[1]})`}>
      <path d="M0 0 L0.2 6.4" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
      <g transform={`rotate(${spin})`}>
        {colors.map((c, i) => (
          <path key={c} d="M0 0 L4.4 -0.4 Q4.8 -4.2 0.8 -4.6 Z" fill={c} transform={`rotate(${i * 90})`} />
        ))}
      </g>
      <circle cx="0" cy="0" r="0.9" fill="#fff" />
    </g>
  )
}

/* ---------- おじさん ---------- */

function vendorPose(t: number): { readonly pose: PersonPose; readonly face: Expression } {
  // 貝が はこへ はいる たびに、うんうん と うなずく。かざぐるまの ときは 手で「どうぞ」
  const nod = t >= PAY && t < PAID ? Math.abs(wave(t, PAY_STEP * 2)) * 8 : 0
  const offer = span(t, PAID - 0.2, TAKE + 0.3, easeInOut) * (1 - span(t, GOT + 0.4, GOT + 1.0))
  const hello = wave(t, 1.4) * 5
  return {
    pose: {
      rightArm: mixLimb({ swing: 12 + hello, bend: 28 }, { swing: 50, bend: 30 }, offer),
      leftArm: { swing: 4, bend: 12 },
      head: nod,
    },
    face: t < PAY ? 'smile' : 'joy',
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kidPlan = walk(t, { from: -16, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_H, armSwing: 22 })
  // ふくろ と なげる 手の ばしょ(体 の まえ)は、こし の いち から きめる
  const bag: readonly [number, number] = [KID_X + 5, GROUND - 19]
  const release: readonly [number, number] = [KID_X + 17, GROUND - 31]
  const { state } = kidAt(t, bag, release)
  const kid = { ...kidPlan, y: GROUND, build: 'child' as const, height: KID_H, pose: state.pose, face: state.face, lift: state.lift, lean: state.lean }
  const kidRig = personRig(kid)
  const hand = kidRig.world.arms.left.end
  const vendor = vendorPose(t)
  const thrown = Math.min(SHELLS, Math.max(0, Math.floor((t - PAY) / PAY_STEP) + 1))
  const left = t < PAY ? 1 : 1 - thrown / SHELLS
  const taken = t >= TAKE + 0.3
  const gained = span(t, TAKE + 0.2, GOT + 0.2)
  const head = kidRig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[24, 14, 8]]} />
        <Stall t={t} />
        <Layer opacity={span(t, 0.7, 1.0)}>
          <Person x={VENDOR_X} y={GROUND} build="adult" height={58} facing="left" look={{ ...LOOKS.elder, hairStyle: 'short' }} face={vendor.face} pose={vendor.pose} />
        </Layer>
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.15)}>
          <Person {...kid} look={LOOKS.boy} />
          <Pouch x={KID_X + 5 + kidPlan.x - KID_X} y={GROUND - 19} left={left} />
          <Question x={head[0] + 8} y={head[1] - 9} show={during(t, STOP + 0.35, PAY - 0.15, 0.2)} t={t} size={0.9} />
          <Notice x={head[0] + 9} y={head[1] - 6} r={3.6} show={during(t, STOP, STOP + 0.4, 0.1)} />
          <Hearts t={t} x={head[0] - 3} y={head[1] - 8} show={during(t, GOT + 0.3, INK - 0.1, 0.25)} />
        </Layer>
        <Shells t={t} from={release} />
        {/* かざぐるま: たなの うえ から、子の 手に うつる */}
        {taken ? <Pinwheel t={t} at={[hand[0], hand[1] - 1]} held /> : <Pinwheel t={t} at={mixPoint(TOY_AT, hand, gained)} held={false} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

function mixPoint(a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] {
  return [mix(k, 0, 1, a[0], b[0]), mix(k, 0, 1, a[1], b[1])]
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おまつりの 屋台が たつ', sound: 'pop' },
    { at: ARRIVE, label: '子が あるいてきて、かざぐるまを 見つける' },
    { at: STOP + 0.3, label: '「たりるかな」と ふくろを のぞく' },
    { at: PAY, label: '貝の おかねを ぱっぱと はらう', sound: 'pop' },
    { at: TAKE, label: 'かざぐるまを もらって にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '費 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
