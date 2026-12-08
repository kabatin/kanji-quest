/*
 * 殺(さつ): チャンバラごっこ。しんぶんしの ぼうで、木の まとに えいっ、ばってん。ひっさつわざ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ばってん) … まとの 上に ぼうで つけた 赤い 2本の きず(ばってん)
 *   3画目(一)          … 木の よこに のびた えだ
 *   4画目(丨)          … 木の みき(上は まとを のせた ところ)
 *   5・6画目            … 左右に たれた えだ
 *   7〜10画目(殳 = ぼう) … 子と ぼう。7画目は 子の からだ、9・10画目は ふりおろした ぼうの あとの すじ
 *                          (子の ぼうは ほぼ この向き。ぴったりは 重ねない)
 *
 * ながれ
 *   木に まとが かかる → 子が ぼうを かついで はしってくる(わくわく)
 *   → ぼうを ふりかぶる(ぐっと 力) → えいっ と とびあがって 1回目の きず
 *   → くるっと もどして 2回目の きず(ばってん) → まとが ゆれて、子は「ひっさつわざ!」と 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「殺」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, run, type Expression, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '殺'

/** くぎり の時間(秒) */
const RUN = 0.9
const STOP = 2.2
/** ふりかぶる */
const READY = 2.5
/** 1回目・2回目の ふりおろし */
const HIT1 = 3.1
const HIT2 = 3.8
/** ひっさつわざ! と よろこぶ */
const CHEER = 4.5
const INK = 6.3
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 58
const KID_HEIGHT = 44
/** ぼうの 長さ(しんぶんしを まるめた 長い ぼう) */
const STICK = 27

/** まとの まんなか と 大きさ(ばってん の 1・2画目が 中に 入る) */
const BOARD: readonly [number, number] = [30.5, 30]
const BOARD_HALF = 17
const RED = '#e0483e'
const STICK_PAPER = '#e9e2cf'

function Tree({ t }: SceneProps) {
  // みき が 下から のびて、えだ が ひろがる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="37" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[37, 96]}>
        <path d="M28 97 Q34 91 33 83 L41.6 83 Q41 91 47 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={9} />
        <path d="M35 58 q1.6 5 0 11 M40 72 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[37, 46]}>
        {[3, 5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 3 ? 5.6 : 5} />
        ))}
      </Layer>
      {/* えだの先の しげみ */}
      <Layer scale={leaves} origin={[37, 46]} rotate={sway * 0.6}>
        <circle cx="15.5" cy="51" r="5.6" fill={PALETTE.leafDark} />
        <circle cx="17.4" cy="48.4" r="4" fill={PALETTE.leaf} />
        <circle cx="49.5" cy="46.6" r="5" fill={PALETTE.leafDark} />
        <circle cx="48" cy="44.4" r="3.6" fill={PALETTE.leaf} />
        <circle cx="16.4" cy="84.6" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="18" cy="82.4" r="3.2" fill={PALETTE.leaf} />
        <circle cx="49.8" cy="68.6" r="3.6" fill={PALETTE.leafDark} />
      </Layer>
    </>
  )
}

/** 木に かかった まと。ぼうが あたると ゆれる(ゆれは ぶつかった 時刻から だんだん ちいさく) */
function Board({ t }: SceneProps) {
  const pop = span(t, 0.6, 1.2, backOut)
  const hit = (at: number) => (t > at ? Math.exp(-(t - at) * 5) * Math.sin((t - at) * 30) : 0)
  const shake = (hit(HIT1 + 0.15) + hit(HIT2 + 0.15)) * 3.2
  const [cx, cy] = BOARD
  return (
    <Layer scale={pop} origin={[cx, cy + BOARD_HALF]}>
      <Layer rotate={shake} origin={[37, 44]}>
        <rect x={cx - BOARD_HALF} y={cy - BOARD_HALF} width={BOARD_HALF * 2} height={BOARD_HALF * 2} rx="3.5" fill="#d9b77a" />
        <rect x={cx - BOARD_HALF + 2} y={cy - BOARD_HALF + 2} width={BOARD_HALF * 2 - 4} height={BOARD_HALF * 2 - 4} rx="2.5" fill="#fff6e6" />
        <circle cx={cx} cy={cy} r="12" fill="#f4a0a0" />
        <circle cx={cx} cy={cy} r="8" fill="#fff6e6" />
        <circle cx={cx} cy={cy} r="4" fill="#f7b3a8" />
        {/* ばってん の きず(1・2画目)。ぼうが とおった ぶんだけ 出る */}
        <Bone char={CHAR} n={1} color={RED} width={3.6} to={span(t, HIT1 + 0.02, HIT1 + 0.22)} />
        <Bone char={CHAR} n={2} color={RED} width={3.6} to={span(t, HIT2 + 0.02, HIT2 + 0.24)} />
      </Layer>
    </Layer>
  )
}

/** ぼうが あたった しゅんかん の ぱっと ひかる すじ */
function Impact({ t, at, x, y }: { readonly t: number; readonly at: number; readonly x: number; readonly y: number }) {
  const p = span(t, at, at + 0.4, easeOut)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} stroke="#ffd24a" strokeWidth="1.5" strokeLinecap="round">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3
        return <path key={i} d={`M${x + Math.cos(a) * (4 + p * 3)} ${y + Math.sin(a) * (4 + p * 3)} L${x + Math.cos(a) * (6 + p * 9)} ${y + Math.sin(a) * (6 + p * 9)}`} />
      })}
    </g>
  )
}

/** ぼうの うごき: 手が ある 点と、ぼうの むき(画面の 角度。-90 が 上、180 が 左) */
type Swing = { readonly hand: readonly [number, number] | null; readonly angle: number; readonly strain: number }

function swingAt(t: number): Swing {
  if (t < READY) return { hand: null, angle: -62, strain: 0 }
  const lift = span(t, READY, HIT1 - 0.15, easeInOut)
  const raised: readonly [number, number] = [68, 50]
  if (t < HIT1 - 0.15) return { hand: [mix(t, READY, HIT1 - 0.15, 62, raised[0]), mix(t, READY, HIT1 - 0.15, 56, raised[1], easeInOut)], angle: -62 - lift * 26, strain: 1 }
  // 1回目: 右上から 左下へ ふりおろす
  if (t < HIT1 + 0.22) {
    const k = span(t, HIT1 - 0.15, HIT1 + 0.22, easeInOut)
    return { hand: [68 - 24 * k, 50 - 4 * k], angle: -88 - 62 * k, strain: 1 }
  }
  // もどして、左上へ ふりかぶりなおす
  if (t < HIT2 - 0.05) {
    const k = span(t, HIT1 + 0.22, HIT2 - 0.05, easeInOut)
    return { hand: [44 - 3 * k, 46 - 8 * k], angle: -150 + 5 * k, strain: 1 }
  }
  // 2回目: 左上から 右下へ
  if (t < HIT2 + 0.28) {
    const k = span(t, HIT2 - 0.05, HIT2 + 0.28, easeInOut)
    return { hand: [41 + 8 * k, 38 + 8 * k], angle: -145 + 120 * k, strain: 1 }
  }
  if (t < CHEER) {
    const k = span(t, HIT2 + 0.28, CHEER, easeInOut)
    return { hand: [49 + 17 * k, 46 + 2 * k], angle: -25 - 62 * k, strain: 0 }
  }
  return { hand: [66, 48 - Math.abs(wave(t, 0.8)) * 2], angle: -87 + wave(t, 0.8) * 4, strain: 0 }
}

/** 主役の 子 と ぼう */
function kidAt(t: number): { readonly place: Placement; readonly face: Expression; readonly stick: { readonly angle: number } } {
  const running = run(t, { from: 132, to: KID_X, start: RUN, end: STOP, build: 'child', height: KID_HEIGHT, stride: 17 })
  const swing = swingAt(t)
  const hits = (at: number) => Math.sin(span(t, at - 0.15, at + 0.5) * Math.PI)
  const lift = 8 * Math.max(hits(HIT1), hits(HIT2) * 0.8)
  const settle = span(t, STOP, STOP + 0.3)
  const cheer = span(t, CHEER, CHEER + 0.35)
  const hop = t >= CHEER ? Math.abs(wave(t, 0.8)) * 3 : 0
  const base: Placement = { ...running, y: GROUND, lift: lift + hop }
  const pose: PersonPose =
    swing.hand === null
      ? { ...running.pose, torso: -4 * settle }
      : { rightArm: { to: swing.hand }, leftArm: mixLimb({ swing: -30, bend: 20 }, { swing: -60, bend: 30 }, swing.strain), torso: swing.strain * -6 + cheer * 6, head: swing.strain * -4 }
  const face: Expression = t < READY ? 'smile' : swing.strain > 0 ? 'strain' : 'joy'
  return { place: { ...base, pose }, face, stick: { angle: swing.angle } }
}

function Kid({ t }: SceneProps) {
  const { place, face, stick } = kidAt(t)
  if (t < 0.6) return null
  // 手の 場所は 部品が 計算する。ぼうの 先は そこから STICK の ところ
  const rig = personRig({ ...place, build: 'child', height: KID_HEIGHT })
  const hand = rig.world.arms.right.end
  const a = (stick.angle * Math.PI) / 180
  const tip: [number, number] = [hand[0] + Math.cos(a) * STICK * 0.85, hand[1] + Math.sin(a) * STICK * 0.85]
  return <Person {...place} build="child" height={KID_HEIGHT} look={LOOKS.boy} face={face} tools={{ right: { kind: 'stick', tip, length: STICK } }} />
}

/** しんぶんしの ぼう。手に にぎる ぼうは 部品の 木の ぼう。せなかの うしろに 立てかけた 予備は ここで 描く */
function SpareRoll({ t }: SceneProps) {
  const show = span(t, 0.5, 1.2)
  if (show <= 0 || t > RUN) return null
  return <rect x="104" y="76" width="2.4" height="20" rx="1.2" fill={STICK_PAPER} opacity={show} />
}

/** ぼうが あたるたび はじける 小さな 紙ふぶき */
function Confetti({ t }: SceneProps) {
  const p = span(t, CHEER, CHEER + 1.6)
  if (p <= 0 || p >= 1) return null
  const colors = ['#ffd24a', '#f7b3a8', '#7cc4f2', '#8bd69a']
  return (
    <g opacity={1 - p * p}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const x = 24 + i * 6 + Math.sin(i * 2.3) * 3
        const y = 6 + p * 22 + (i % 3) * 5 + Math.sin(p * 9 + i) * 2
        return <rect key={i} x={x} y={y} width="2" height="3" rx="0.5" fill={colors[i % 4]} transform={`rotate(${p * 200 + i * 40} ${x} ${y})`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Board t={t} />
        <SpareRoll t={t} />
        <Kid t={t} />
        <Dust x={KID_X + 6} y={GROUND} p={span(t, STOP - 0.1, STOP + 0.6)} />
        <Impact t={t} at={HIT1 + 0.05} x={29} y={32} />
        <Impact t={t} at={HIT2 + 0.12} x={42} y={34} />
        <Confetti t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木に まとが かかる', sound: 'pop' },
    { at: RUN, label: 'ぼうを かついで はしってくる' },
    { at: READY, label: 'ぐっと ふりかぶる' },
    { at: HIT1, label: 'えいっ!', sound: 'pop' },
    { at: HIT2, label: 'もう1回、ばってん!', sound: 'pop' },
    { at: CHEER, label: 'ひっさつわざ!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '殺 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
