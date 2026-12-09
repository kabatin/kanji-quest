/*
 * 枚(まい): ぼうで 木を つんつん。はっぱが 1まい、2まい と おちてくる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木) … 左の 木。1画目は よこに のびた えだ、2画目は みき、3・4画目は 左右に たれた えだ
 *   5画目(ノ)    … 子が にぎった ぼう(ななめに 木へ むかう)
 *   6画目(一)    … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   7・8画目     … 子の からだ と あし(すこし ひらいた ところ)
 *
 * ながれ
 *   木が そだつ → 子が ぼうを もって あるいてくる。「なにか おちるかな?」
 *   → つんつん と ぼうで つつく → 葉っぱが 1まい ひらひら おちる(びっくり)
 *   → もう1回 つつくと 2まい め が おちる(にっこり) → 3まい め も おちて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「枚」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Person, walk, type Expression } from '../sceneFigures'

const CHAR = '枚'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.5
/** つんつん する時刻(3回) */
const POKES = [3.0, 4.1, 5.2] as const
const INK = 6.9
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
/** 子の こし の x と 背 */
const KID_X = 63
const KID_H = 44
/** ぼうを にぎる 手と、ぼうの 先 の ずれ(先は 手の 左上) */
const STICK: readonly [number, number] = [-14, -10]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  // つつかれた しゅんかん、木が ぷるっと ゆれる
  const shake = POKES.reduce((sum, at) => sum + Math.sin(span(t, at + 0.1, at + 0.7) * Math.PI * 4) * (1 - span(t, at + 0.1, at + 0.7)) * 1.6, 0)
  return (
    <>
      <ellipse cx="33" cy="97.6" rx={19 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[33, 96]}>
        <path d="M24 97 Q30 91 29 83 L37.6 83 Q37 91 43 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M31 66 q1.6 5 0 11 M35 80 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[33, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
      </Layer>
      <Layer rotate={shake} origin={[33, 40]}>
        {/* えだの先の 小さな しげみ */}
        <Layer scale={leaves} origin={[33, 40]}>
          <circle cx="12.5" cy="76" r="5" fill={PALETTE.leafDark} />
          <circle cx="14.5" cy="73" r="3.8" fill={PALETTE.leaf} />
          <circle cx="45.5" cy="62" r="4.6" fill={PALETTE.leafDark} />
          <circle cx="47" cy="59.5" r="3.4" fill={PALETTE.leaf} />
        </Layer>
        <Canopy x={31} y={14} r={27} grow={span(t, 0.5, 1)} sway={sway} />
      </Layer>
    </>
  )
}

/** 枝から はなれて ひらひら おちる 葉っぱ。at で はなれ、rest の x に おちる */
function FallingLeaf({ t, at, from, rest }: { readonly t: number; readonly at: number; readonly from: readonly [number, number]; readonly rest: number }) {
  const p = span(t, at + 0.15, at + 1.9)
  if (t < at + 0.15) return null
  const settle = span(p, 0.88, 1)
  // ゆれは おちるほど 小さく、さいごは 地面で ぺたんと
  const sway = Math.sin(p * 11) * 6 * (1 - settle)
  const x = mix(p, 0, 1, from[0], rest) + sway
  const y = mix(p, 0, 1, from[1], 94.6, easeInOut)
  const turn = Math.sin(p * 11 + 1) * 55 * (1 - settle) + settle * 80
  return <path d="M0 -3.6 Q3.2 0 0 3.6 Q-3.2 0 0 -3.6 Z M0 -3.6 L0 3.6" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.55" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)}) scale(1.45 ${(1.45 * (1 - settle * 0.45)).toFixed(2)})`} />
}

/** 子の 気持ち: 気になる → びっくり → にっこり → 大よろこび */
function kidFace(t: number): Expression {
  if (t < POKES[0] + 0.5) return 'normal'
  if (t < POKES[0] + 1.6) return 'surprised'
  if (t < POKES[2] + 0.2) return 'smile'
  return 'joy'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const w = walk(t, { from: 122, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_H, armSwing: 20 })
  // つんつん: 手が 木のほうへ すっと のびて もどる
  const poke = POKES.reduce((best, at) => Math.max(best, Math.sin(span(t, at, at + 0.35) * Math.PI)), 0)
  const raise = span(t, ARRIVE - 0.2, ARRIVE + 0.3, easeOut)
  const hand: readonly [number, number] = [53 - poke * 6, 68]
  const tip: readonly [number, number] = [hand[0] + STICK[0], hand[1] + STICK[1]]
  const holding = t >= ARRIVE - 0.2
  const arm = holding ? mixLimb(w.pose.rightArm ?? { swing: 0, bend: 0 }, { to: hand }, raise) : w.pose.rightArm
  // よろこびの ぴょん
  const hop = Math.max(0, Math.sin(span(t, POKES[2] + 0.3, POKES[2] + 1.5) * Math.PI * 2)) * 2.2
  const pose = { ...w.pose, rightArm: arm, head: t < ARRIVE ? 6 : -4 }
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <FallingLeaf t={t} at={POKES[0]} from={[16, 34]} rest={22} />
        <FallingLeaf t={t} at={POKES[1]} from={[44, 30]} rest={47} />
        <FallingLeaf t={t} at={POKES[2]} from={[28, 38]} rest={36} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person
            {...w}
            y={GROUND}
            pose={pose}
            look={LOOKS.boy}
            face={kidFace(t)}
            lift={hop}
            tools={holding ? { right: { kind: 'stick', tip } } : undefined}
          />
        </Layer>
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: 'ぼうを もった 子が あるいてくる' },
    { at: POKES[0], label: 'ぼうで 木を つんつん。葉っぱが 1まい', sound: 'pop' },
    { at: POKES[1], label: 'もういちど。2まい め', sound: 'pop' },
    { at: POKES[2], label: '3まい め も おちて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '枚 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
