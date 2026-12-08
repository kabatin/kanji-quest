/*
 * 救(すくう): いけで おぼれる こいぬを、子どもが ながい ぼうで ひっぱりあげて すくう。
 *
 * ほね(画と絵の対応)
 *   求(きゅう) 1〜7画目 … ひだり がわ。いけで ばしゃばしゃ する こいぬ と、まわりの みずしぶき
 *   攵(むち)  8〜11画目 … みぎ がわ。ぼうを さしだす 子ども(10画目 の ながい ななめ は、ぼう と 手の むき)
 *   (子ども と ぼう が 字の 画に ぴったり 重なる わけでは ない。
 *    だいたい 同じ 場所・同じ むき に おいて、ほね が ひかる ところで つなぐ)
 *
 * ながれ
 *   いけが できる → こいぬが おちて、ばしゃばしゃ ないている(わんわん)
 *   → 子どもが ぼうを かついで あるいてきて、こいぬに きづく(はっ)
 *   → ながい ぼうを さしだす → こいぬが かみつく → 子どもが ぐっと ひっぱる
 *   → こいぬが きしに あがる → ぶるぶる して、しっぽを ふって よろこぶ(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「救」が のこる
 *
 * 人は Person、あるきは walk。こいぬ と ぼう は 部品が ないので、この場面の 中で 描く。
 * ぼうは「こいぬの くち」から「手の うしろ」まで 同じ 長さ(手の中を すべって、おしり が のびる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Pond, Sweat, Tool, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '救'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const WALK_TO = 3.0
const EXTEND_FROM = 3.1
const BITE = 3.9
const PULL_FROM = 4.2
const PULL_TO = 5.8
const RELEASE = 6.0
const SHAKE_FROM = 6.3
const INK = 7.8
const DONE = 11.4
const DURATION = 12

const GROUND = 96.5
const CHILD_X = 88
const CHILD_HEIGHT = 44

/* ───── いけ・こいぬ ───── */
const POND = { x: 27, y: 90, rx: 14, ry: 6 }
/** ぼうの 先(こいぬの くち)。おぼれている ところ → きしに あがった ところ */
const MOUTH_IN: Pt = [40, 89]
const MOUTH_OUT: Pt = [60.5, 88.6]
/** くち から あたま の まんなか まで */
const MOUTH_TO_HEAD: Pt = [-4.6, -1.5]
/** ぼうの ながさ(くち から おしり まで) */
const STICK_LENGTH = 40
/** はこんでいる とき、手から 先 まで */
const CARRY_REACH: Pt = [-31.3, -6.7]

const FUR = '#d9a066'
const FUR_DARK = '#b97a45'
const FUR_LIGHT = '#f3dcb8'
const NOSE = '#4a3328'
const MOUTH_INSIDE = '#7a2f2f'
const TONGUE = '#f08a8a'

/* ───── 子ども: 手の 場所 と ぼう の 先 ───── */

/** 手を とどかせる 点(あるく あいだ は かついで、そのあと ぼうを さしだし、ひっぱり、おろす) */
function handTarget(t: number, bodyX: number): Pt {
  const carry: Pt = [bodyX - 9, 73]
  const extend = span(t, EXTEND_FROM, BITE, easeInOut)
  const pull = span(t, PULL_FROM, PULL_TO, easeInOut)
  const lower = span(t, RELEASE, RELEASE + 0.5, easeInOut)
  const out = lerpPt(carry, [75, 74], extend)
  const back = lerpPt(out, [82, 74], pull)
  return lerpPt(back, [80, 78], lower)
}

/** ぼうの 先。はこぶ → こいぬの くち へ → ひっぱって きしへ → 地面に おろす */
function stickTip(t: number, hand: Pt): Pt {
  const carry: Pt = [hand[0] + CARRY_REACH[0], hand[1] + CARRY_REACH[1]]
  const extend = span(t, EXTEND_FROM, BITE, easeInOut)
  const pull = span(t, PULL_FROM, PULL_TO, easeInOut)
  const lower = span(t, RELEASE, RELEASE + 0.5, easeInOut)
  const rest: Pt = [hand[0] - 16, hand[1] + 22]
  const out = lerpPt(carry, MOUTH_IN, extend)
  const back = lerpPt(out, MOUTH_OUT, pull)
  return lerpPt(back, rest, lower)
}

/** 子ども の 場所 と かっこう。あるいてきて、きしで ぼうを さしだし、ひっぱり、よろこぶ */
function childAt(t: number): PersonProps {
  const w = walk(t, { from: 135, to: CHILD_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT })
  const hand = handTarget(t, w.x)
  // はんたいの 手 も ぼうに そえる
  const grab = span(t, EXTEND_FROM, EXTEND_FROM + 0.4) * (1 - span(t, RELEASE, RELEASE + 0.4))
  const left: Limb = mixLimb(w.pose.leftArm ?? { swing: 0, bend: 0 }, { to: [hand[0] + 3, hand[1] + 0.8] }, grab)
  const pulling = t >= PULL_FROM && t < RELEASE - 0.1
  const face = t >= RELEASE - 0.1 ? 'joy' : pulling ? 'strain' : t >= WALK_TO - 0.1 ? 'worried' : t >= 1.9 ? 'surprised' : 'normal'
  // ひっぱる あいだ、足もとを じくに うしろへ のけぞる
  const lean = mix(t, PULL_FROM, PULL_FROM + 0.4, 0, 9) * (1 - span(t, RELEASE - 0.3, RELEASE + 0.2))
  return {
    ...w,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lean,
    pose: { ...w.pose, rightArm: { to: hand }, leftArm: left },
  }
}

/* ───── こいぬ ───── */

type Mood = 'cry' | 'bite' | 'joy'

/** こいぬ(右むき)。hc は あたまの まんなか。sink が 1 の ときは 水に つかって、あたま と せなか だけ 出る */
function Puppy({ t, hc, sink, mood, wag, shake, paddle }: { readonly t: number; readonly hc: Pt; readonly sink: number; readonly mood: Mood; readonly wag: number; readonly shake: number; readonly paddle: number }) {
  const [hx, hy] = hc
  const waterline = lerp(100, hy + 3.2, sink)
  const eye: Pt = [hx + 1.9, hy - 1.1]
  const bodyY = hy + 3.6
  const tailAngle = wave(t, 0.28) * wag
  const feet: Pt = [hx - 8, GROUND]
  const clipId = 'puppy-above-water'
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="109" height={waterline} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g transform={`rotate(${shake.toFixed(2)} ${feet[0]} ${feet[1]})`}>
          {/* しっぽ */}
          <g transform={`rotate(${(tailAngle - 20).toFixed(2)} ${hx - 15} ${bodyY - 1})`}>
            <path d={`M${hx - 15} ${bodyY - 1} q-2.4 -0.6 -3.2 -4`} fill="none" stroke={FUR_DARK} strokeWidth="2.2" strokeLinecap="round" />
          </g>
          {/* あし(まえ 2・うしろ 2) */}
          {[-4.6, -1.6, -14, -11].map((dx) => (
            <rect key={dx} x={hx + dx - 1.2} y={bodyY} width="2.4" height={GROUND - bodyY} rx="1.1" fill={dx > -8 ? FUR : FUR_DARK} />
          ))}
          <ellipse cx={hx - 8} cy={bodyY} rx="8.2" ry="4.4" fill={FUR} />
          <ellipse cx={hx - 8} cy={bodyY + 1.8} rx="5.6" ry="2.2" fill={FUR_LIGHT} />
          {/* あたま */}
          <circle cx={hx} cy={hy} r="5" fill={FUR} />
          <ellipse cx={hx + 4.2} cy={hy + 1.4} rx="3.1" ry="2.4" fill={FUR_LIGHT} />
          {mood !== 'bite' && <ellipse cx={hx + 4.4} cy={hy + 3.5} rx="1.7" ry={mood === 'joy' ? 1.5 : 1.3} fill={MOUTH_INSIDE} />}
          {mood === 'joy' && <ellipse cx={hx + 4.4} cy={hy + 4.3} rx="1.1" ry="0.8" fill={TONGUE} />}
          <circle cx={hx + 6.8} cy={hy + 0.5} r="0.9" fill={NOSE} />
          {/* たれた みみ */}
          <ellipse cx={hx - 2.8} cy={hy + 0.6} rx="1.9" ry="3.8" fill={FUR_DARK} transform={`rotate(14 ${hx - 2.8} ${hy - 2})`} />
          {/* め */}
          {mood === 'cry' && <path d={`M${eye[0] - 1.2} ${eye[1] - 1} L${eye[0] + 0.7} ${eye[1]} L${eye[0] - 1.2} ${eye[1] + 1}`} fill="none" stroke={NOSE} strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />}
          {mood === 'bite' && (
            <>
              <circle cx={eye[0]} cy={eye[1]} r="0.9" fill={NOSE} />
              <path d={`M${eye[0] - 1.6} ${eye[1] - 1.7} L${eye[0] + 1.1} ${eye[1] - 2.6}`} stroke={NOSE} strokeWidth="0.6" strokeLinecap="round" />
            </>
          )}
          {mood === 'joy' && <path d={`M${eye[0] - 1.3} ${eye[1] + 0.5} q1.3 -1.9 2.6 0`} fill="none" stroke={NOSE} strokeWidth="0.7" strokeLinecap="round" />}
        </g>
      </g>
      {/* 水の おもて: なみの わ と、ばしゃばしゃ とぶ しぶき */}
      {sink > 0.05 && (
        <g opacity={sink}>
          <ellipse cx={hx - 6} cy={hy + 3.8} rx={10 + wave(t, 0.5) * 0.8} ry="1.2" fill={PALETTE.water} opacity="0.75" />
          {paddle > 0 && [0, 1, 2].map((i) => {
            const p = (((t * 1.7 + i * 0.34) % 1) + 1) % 1
            return <circle key={i} cx={hx + 2 + i * 3.4 - 3} cy={hy + 3.4 - Math.sin(p * Math.PI) * 6.5} r="0.9" fill={PALETTE.waterLight} opacity={paddle * (1 - p * 0.4)} />
          })}
          {paddle > 0 && [0, 1].map((i) => (
            <ellipse key={i} cx={hx + 3 + i * 3} cy={hy + 3.2 - Math.abs(wave(t + i * 0.3, 0.45)) * 3} rx="1.3" ry="1.8" fill={i === 0 ? FUR : FUR_DARK} opacity={paddle} />
          ))}
        </g>
      )}
      {/* なみだ と「わんわん」 */}
      {mood === 'cry' && <Whine t={t} x={hx + 9.6} y={hy - 1.5} eye={eye} />}
    </>
  )
}

/** なきごえ(くちの まえの 音の すじ)と なみだ */
function Whine({ t, x, y, eye }: { readonly t: number; readonly x: number; readonly y: number; readonly eye: Pt }) {
  const beat = Math.max(0, wave(t, 0.8))
  const p = (((t * 1.5) % 1) + 1) % 1
  return (
    <>
      <g opacity={0.35 + beat * 0.65} fill="none" stroke={NOSE} strokeWidth="0.7" strokeLinecap="round">
        {[0, 1, 2].map((i) => <path key={i} d={`M${x + i * 2.6} ${y - 2.6 - i * 0.9} q1.6 2.6 0 5.2 q-0.4 0.8 0 1.4`} />)}
      </g>
      <circle cx={eye[0] - 0.4} cy={eye[1] + 1 + p * 4} r="0.7" fill={PALETTE.water} opacity={1 - p} />
    </>
  )
}

/** ぶるぶる の しぶき(体から そとへ とびちる) */
function Droplets({ t, cx, cy }: { readonly t: number; readonly cx: number; readonly cy: number }) {
  const show = during(t, SHAKE_FROM, SHAKE_FROM + 0.8, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.waterLight}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = (((t * 2.2 + i * 0.17) % 1) + 1) % 1
        const a = (-160 + i * 64) * (Math.PI / 180)
        return <circle key={i} cx={cx + Math.cos(a) * (6 + p * 8)} cy={cy + Math.sin(a) * (3 + p * 6) - 3} r={1.1 - p * 0.5} opacity={1 - p} />
      })}
    </g>
  )
}

/** こいぬ の 場所 と ようす */
function PuppyAt({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const biting = t >= BITE && t < RELEASE
  const mouth: Pt = biting ? tip : t >= RELEASE ? MOUTH_OUT : MOUTH_IN
  const pre = 1 - span(t, EXTEND_FROM, BITE)
  // はじめ は ばしゃばしゃ ういたり しずんだり する
  const bob = wave(t, 0.7) * 0.9 * (t < BITE ? pre : 0)
  const hc: Pt = [mouth[0] + MOUTH_TO_HEAD[0], mouth[1] + MOUTH_TO_HEAD[1] + bob]
  const sink = 1 - span(hc[0], 38, 46)
  const mood: Mood = t >= RELEASE ? 'joy' : t >= BITE ? 'bite' : 'cry'
  const shaking = during(t, SHAKE_FROM, SHAKE_FROM + 0.8, 0.1)
  const wag = t >= RELEASE ? 38 : 0
  const paddle = t < RELEASE ? 1 : 0
  return (
    <Layer scale={span(t, 0.5, 0.95, backOut)} origin={[hc[0], GROUND]}>
      <Puppy t={t} hc={hc} sink={sink} mood={mood} wag={wag} shake={Math.sin(t * 52) * 9 * shaking} paddle={paddle * sink} />
      <Droplets t={t} cx={hc[0] - 6} cy={hc[1] + 3} />
      <Hearts t={t} x={hc[0] - 2} y={hc[1] - 9} show={during(t, RELEASE + 0.3, INK - 0.2, 0.3)} />
    </Layer>
  )
}

/** ひとりでに とぶ 小鳥(はじめ に よこぎる) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.3, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={120 - p * 135} y={16 + Math.sin(p * 7) * 2.5} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const child = childAt(t)
  const rig = personRig(child)
  const hand = rig.world.arms.right.end
  const tip = stickTip(t, hand)
  const head = rig.world.head
  const dx = hand[0] - tip[0]
  const dy = hand[1] - tip[1]
  const len = Math.hypot(dx, dy) || 1
  // ぼうの おしり は、手の うしろ へ(ながさ は いつも 同じ)
  const end: Pt = [tip[0] + (dx / len) * STICK_LENGTH, tip[1] + (dy / len) * STICK_LENGTH]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pond t={t} x={POND.x} y={POND.y} rx={POND.rx} ry={POND.ry} fill={span(t, 0, 0.7, easeOut)} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Tool kind="stick" end={end} tip={tip} width={1.7} />
          <Person {...child} />
          <Notice x={head[0] - 2} y={head[1] - 9} r={5} show={during(t, 1.9, 2.9, 0.15)} />
          <Sweat t={t} x={head[0] + 5} y={head[1] - 5} show={during(t, PULL_FROM + 0.2, PULL_TO, 0.2)} dir={1} />
        </Layer>
        <PuppyAt t={t} tip={tip} />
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
    { at: 0, label: 'いけが できる', sound: 'pop' },
    { at: 0.6, label: 'こいぬが おちて、わんわん ないている' },
    { at: WALK_FROM, label: '子どもが ぼうを かついで あるいてくる' },
    { at: EXTEND_FROM, label: 'ながい ぼうを さしだす', sound: 'pop' },
    { at: PULL_FROM, label: 'こいぬが かみついた。ぐっと ひっぱる' },
    { at: RELEASE, label: 'きしに あがって、たすかった!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '救 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
