/*
 * 照(てらす): よるの キャンプ。ひとりの 子が たいまつで 4つの たき火に 火を つけて、まわりが お日さまみたいに あかるくなる。
 *
 * ほね(画と絵の対応)
 *   1〜9画目(昭 = 日 と 刀 と 口)… 火が ついて ひろがる、お日さま みたいな あかるい ひかり
 *                                    (字に なる ときに、ひかりが 日 と 刀 の 形に そろう)
 *   10〜13画目(灬)                … 左から ならんだ 4つの たき火の ほのお(火の 数 は 4つ)
 *
 * ながれ
 *   くらい よる。さむくて こまった 子が、たいまつを もって あるいてくる
 *   → 1つめの たき火に たいまつを ちかづける。ぽっと 火が つく
 *   → となりへ あるいて、2つめ、3つめ、4つめ と つぎつぎに 火を つける(だんだん 子の かおが 明るくなる)
 *   → 4つとも ついて、まわりが ぱあっと あかるく。子は たいまつを かかげて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「照」が のこる
 *
 * 人は Person(あるきは walk)。たいまつは Person の tools(stick)と、先に Flame。
 * たき火は 共通部品 Campfire を 4つ ならべる(1つずつ 火が つく)。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, Flame, LOOKS, mixLimb, Person, walk, type Limb } from '../sceneFigures'

const CHAR = '照'

/** くぎり の 時間(秒) */
const FIRST_STOP = 1.2
/** 1つの たき火 に かける 時間(たいまつ を おろす → 火が つく → あるき だす) */
const GAP = 1.75
const CHEER = 7.6
const INK = 8.6
const DONE = 11.2
const DURATION = 12

const GROUND = 99
/** たき火 の 地面(子 より すこし おく)と、4つの x(灬 の 4つの 点 の 下) */
const FIRE_Y = 93
const FIRES: readonly number[] = [16, 42, 67, 91]
/** 子 が 立つ ところ(たき火 の 左) */
const STAND_X: readonly number[] = FIRES.map((x) => x - 8)
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

const lowerStart = (i: number): number => FIRST_STOP + GAP * i
/** たいまつ を つける しゅんかん */
const litAt = (i: number): number => lowerStart(i) + 0.5
/** たき火 i の 火の おおきさ(0〜1) */
const fireLit = (t: number, i: number): number => span(t, litAt(i), litAt(i) + 0.35, easeOut)
/** たいまつ を おろして もどす(0〜1〜0) */
const lowering = (t: number): number =>
  Math.max(...FIRES.map((_, i) => span(t, lowerStart(i), lowerStart(i) + 0.4, easeInOut) * (1 - span(t, lowerStart(i) + 0.6, lowerStart(i) + 1.0, easeInOut))))

/** ひかりが 広がった 度合い(0〜1)。火が ふえる たびに あかるく */
const brightness = (t: number): number => FIRES.reduce((sum, _, i) => sum + span(t, litAt(i), litAt(i) + 0.9, easeOut), 0) / FIRES.length

/** 子 の あるき。さいしょは 画面の 外から、あとは 1つ となりの たき火 へ */
function kidWalk(t: number) {
  const plans = STAND_X.map((to, i) =>
    i === 0
      ? { from: -10, to, start: 0.2, end: 1.1 }
      : { from: STAND_X[i - 1], to, start: lowerStart(i - 1) + 1.0, end: lowerStart(i) },
  )
  const current = [...plans].reverse().find((p) => t >= p.start) ?? plans[0]
  return walk(t, { ...current, build: 'child', height: KID_HEIGHT, step: 18, armSwing: 14 })
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const glow = brightness(t)
  const plan = kidWalk(t)
  const x = plan.x
  const low = lowering(t)
  const cheer = span(t, CHEER, CHEER + 0.6, easeInOut)

  // たいまつ: ふだん は 体の まえ で 立てて もつ。火に ちかづける ときは 手を さげ、先 を ほのお の ねもとへ
  const target = FIRES[Math.max(0, STAND_X.findIndex((s) => Math.abs(s - x) < 0.6))] ?? FIRES[0]
  const carryHand: Pt = [x + 8, 78]
  const carryTip: Pt = [x + 11, 65]
  const lowHand: Pt = [x + 8, 82]
  const lowTip: Pt = [target - 1, FIRE_Y - 2]
  const cheerHand: Pt = [x + 13, 59]
  const cheerTip: Pt = [x + 20, 47]
  const handBase = lerpPt(carryHand, lowHand, low)
  const tipBase = lerpPt(carryTip, lowTip, low)
  const hand = lerpPt(handBase, cheerHand, cheer)
  const tip = lerpPt(tipBase, cheerTip, cheer)

  const shiver = t < litAt(0) ? wave(t, 0.14) : 0
  const walkRight: Limb = plan.pose.rightArm ?? { swing: 0, bend: 0 }
  const face = t < litAt(0) ? 'worried' : t < litAt(2) ? 'normal' : t < CHEER ? 'smile' : 'joy'
  const hop = cheer >= 1 ? Math.abs(wave(t, 0.7)) * 2.2 : 0

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} sun={null} />
        {/* ひかり: たき火 が ふえる ごとに、お日さま みたいに ひろがる */}
        <g fill="#ffcf6b">
          {[1, 0.8, 0.62, 0.46, 0.32, 0.2].map((k) => (
            <circle key={k} cx="54.5" cy="70" r={(10 + glow * 62) * k} opacity={0.02 + glow * 0.07} />
          ))}
        </g>
        {FIRES.map((fx, i) => (
          <Campfire key={fx} t={t} x={fx} y={FIRE_Y} size={0.8} lit={fireLit(t, i)} />
        ))}
        <Person
          {...plan}
          y={GROUND}
          look={LOOKS.girl}
          face={face}
          lift={hop}
          pose={{ ...plan.pose, leftArm: { to: hand }, rightArm: mixLimb(walkRight, { swing: 150, bend: 10 }, cheer), torso: shiver * 3, head: shiver * 2 }}
          tools={{ left: { kind: 'stick', tip } }}
        />
        {/* たいまつ の ほのお(先) */}
        <Flame t={t} x={tip[0]} y={tip[1] + 0.8} size={0.34} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'くらい よる。さむい 子が たいまつを もって くる', sound: 'pop' },
    { at: litAt(0), label: '1つめの たき火に 火が つく', sound: 'pop' },
    { at: litAt(2), label: '2つ、3つ、4つ と 火が ふえる', sound: 'pop' },
    { at: CHEER, label: 'ぱあっと あかるく。子は よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '照 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
