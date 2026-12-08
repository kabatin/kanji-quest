/*
 * 障(さわる・さまたげる): 砂場で 土を もりあげて、水を とおせんぼ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(⻖ おか) … 子が もりあげた 大きな 砂の おか(3画目は おかの まんなかの たて線、
 *                       1・2画目は てっぺんの まるい ところ)
 *   4〜14画目(章)    … とおせんぼ された 水と、子の まわり(絵の線は とくに 作らない。字は <Ink> が書く)
 *
 * ながれ
 *   砂場の みぞを 水が ながれてくる → 子が あるいてきて「あっ、水が!」と こまる
 *   → 「そうだ!」と ひらめいて、シャベルで 砂を すくって おかへ もる(3かい)
 *   → おかが 高くなり、水が せきとめられて たまる → 子が にっこり
 *   → ほね が ひかって、絵が うすくなり、字「障」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type Expression } from '../sceneFigures'

const CHAR = '障'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 2.0
/** 「あっ、水が!」→ ひらめく */
const IDEA = 2.5
/** 砂を すくう 1かい の 長さ と、はじまり(3かい) */
const SCOOP = 1.0
const SCOOP_START = 3.0
const SCOOPS = 3
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

/** 子の 足もと(砂場の おく がわ)。みぞ は その てまえ */
const KID_X = 56
const KID_FEET = 86
/** 砂の おかの まんなか の x と、地面 */
const MOUND_X = 21
const MOUND_BASE = 97
/** すくう 砂の山(子の まえ) */
const SAND_SOURCE: readonly [number, number] = [45, 86]

const SAND = '#efd9a0'
const SAND_DARK = '#d9bd7c'
const SAND_WET = '#b99a5c'

/** おかが どこまで 高くなったか(0〜1)。砂を あけるたびに 1/3 ずつ ふえる */
function moundGrowth(t: number): number {
  let total = 0
  for (let i = 0; i < SCOOPS; i += 1) total += span(t, SCOOP_START + i * SCOOP + 0.7, SCOOP_START + i * SCOOP + 1.1, backOut)
  return Math.min(1, total / SCOOPS)
}

/** シャベルの 手もと(手先 と 先っぽ)。すくう → おかへ もちあげる → あける → もどる */
function shovelAt(t: number, growth: number): { readonly hand: readonly [number, number]; readonly tip: readonly [number, number]; readonly loaded: number } {
  const local = (t - SCOOP_START) % SCOOP
  const active = t >= SCOOP_START && t < SCOOP_START + SCOOPS * SCOOP
  const k = active ? local / SCOOP : 0
  // おかの はんぶん の 高さ あたり に 砂を あける
  const dumpTip: readonly [number, number] = [MOUND_X + 8 + 12 * growth, MOUND_BASE - 18 - 26 * growth]
  const dumpHand: readonly [number, number] = [dumpTip[0] + 6, dumpTip[1] + 10]
  const digTip: readonly [number, number] = [SAND_SOURCE[0] - 1, SAND_SOURCE[1] - 1]
  const digHand: readonly [number, number] = [digTip[0] + 6, digTip[1] - 10]
  const restTip: readonly [number, number] = [KID_X - 6, KID_FEET - 8]
  const restHand: readonly [number, number] = [KID_X - 2, KID_FEET - 24]
  if (!active) {
    // ひらめく まえ は もたない(うで を たらす)。おわった あとは たてて もつ
    const out = span(t, IDEA, IDEA + 0.4)
    return { hand: [restHand[0], restHand[1]], tip: [restTip[0] + (digTip[0] - restTip[0]) * out, restTip[1] + (digTip[1] - restTip[1]) * out], loaded: 0 }
  }
  // 0〜0.35 ほる、0.35〜0.7 もちあげる、0.7〜0.85 あける、0.85〜1 もどす
  const lift = span(k, 0.3, 0.7, easeInOut)
  const back = span(k, 0.85, 1, easeInOut)
  const lerp = (a: readonly [number, number], b: readonly [number, number], r: number): readonly [number, number] => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]
  const toDump = lerp(digTip, dumpTip, lift)
  const handToDump = lerp(digHand, dumpHand, lift)
  const tip = lerp(toDump, digTip, back)
  const hand = lerp(handToDump, digHand, back)
  return { hand, tip, loaded: k > 0.2 && k < 0.78 ? 1 : 0 }
}

/** 砂場の じめん と、水の みぞ(とおせんぼ されると 水が たまる) */
function SandBox({ t, growth }: { readonly t: number; readonly growth: number }) {
  const edge = Math.min(MOUND_X + 21 * (0.45 + 0.55 * growth), growth * 110)
  const rise = 2.6 * growth
  const flow = (t * 14) % 12
  return (
    <>
      <rect x="0" y="80" width="109" height="30" fill={SAND} />
      <rect x="0" y="80" width="109" height="2.4" fill={SAND_DARK} />
      {/* 水の みぞ(ほりこんだ ところ) */}
      <rect x="0" y="89.5" width="109" height="8" rx="2" fill={SAND_WET} />
      <rect x={edge} y={90.8 - rise} width={110 - edge} height={6.2 + rise} fill={PALETTE.water} />
      <rect x={edge} y={90.8 - rise} width={110 - edge} height="1.2" fill="#ffffff" opacity="0.5" />
      {/* ながれる すじ。せきとめられると とまる */}
      <g opacity={0.6 * (1 - growth)} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const x = 108 - ((i * 12 + flow) % 108)
          return x > edge + 2 ? <line key={i} x1={x} y1={93.4} x2={x + 4} y2={93.4} /> : null
        })}
      </g>
      {/* すこしだけ ゆれる 水面 */}
      <rect x={edge} y={90.8 - rise + wave(t, 0.9) * 0.3} width={110 - edge} height="0.8" fill="#ffffff" opacity={0.35 * growth} />
    </>
  )
}

/** 砂の おか。下から もりあがる(3かい に わけて) */
function Mound({ growth }: { readonly growth: number }) {
  const sy = growth
  const sx = 0.45 + 0.55 * growth
  return (
    <Layer scaleX={sx} scaleY={sy} origin={[MOUND_X, MOUND_BASE]}>
      <path d="M-1 98.5 Q5 74 11 48 Q16 30 22 30 Q28 30 33 48 Q39 74 45 98.5 Z" fill={SAND} />
      {/* ひかげ(右がわ)と、すじ */}
      <path d="M22 30 Q28 30 33 48 Q39 74 45 98.5 L28 98.5 Q30 62 24 40 Q25 33 22 30 Z" fill={SAND_DARK} />
      <path d="M12 76 q3 4 7 3 M25 66 q3 4 8 4 M6 92 q5 3 10 1.5" fill="none" stroke={SAND_DARK} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** 砂を あける とき、ぱらぱら おちる つぶ */
function FallingSand({ t, growth }: { readonly t: number; readonly growth: number }) {
  const dumpTip: readonly [number, number] = [MOUND_X + 8 + 12 * growth, MOUND_BASE - 18 - 26 * growth]
  return (
    <>
      {Array.from({ length: SCOOPS }, (_, s) => {
        const start = SCOOP_START + s * SCOOP + 0.68
        const p = span(t, start, start + 0.4)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={s} fill={SAND_DARK}>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={dumpTip[0] - 1 - i * 1.4 + p * 2} cy={dumpTip[1] + 2 + p * (14 + i * 2)} r={0.9 + 0.2 * (i % 2)} opacity={1 - p} />
            ))}
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const growth = moundGrowth(t)
  const walking = walk(t, { from: 126, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: 44, armSwing: 14 })
  const shovel = shovelAt(t, growth)
  const using = t >= IDEA + 0.3
  const finished = t >= SCOOP_START + SCOOPS * SCOOP
  const face: Expression = t < WALK_END ? 'normal' : t < IDEA ? 'worried' : finished ? 'joy' : 'strain'
  // さいごは ぴょんぴょん よろこぶ
  const hop = Math.abs(wave(t - (SCOOP_START + SCOOPS * SCOOP), 0.55)) * 2.4 * during(t, SCOOP_START + SCOOPS * SCOOP + 0.3, INK - 0.4, 0.15)
  const pose = using ? { ...walking.pose, rightArm: { to: [shovel.hand[0], shovel.hand[1]] as [number, number] }, leftArm: mixLimb({ swing: 5, bend: 8 }, { swing: 40, bend: 30 }, span(t, IDEA + 0.3, IDEA + 0.8)) } : walking.pose
  const person = { ...walking, y: KID_FEET, face, lift: hop, pose, ...(using ? { tools: { right: { kind: 'stick', tip: [shovel.tip[0], shovel.tip[1]] as [number, number] } } as const } : {}) }
  const head = personRig({ ...walking, y: KID_FEET, build: 'child', height: 44 }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <SandBox t={t} growth={growth} />
        <Mound growth={growth} />
        <FallingSand t={t} growth={growth} />
        <Person {...person} look={LOOKS.boy} />
        {shovel.loaded > 0 && using ? <ellipse cx={shovel.tip[0]} cy={shovel.tip[1] - 1} rx="2.6" ry="1.6" fill={SAND_DARK} /> : null}
        <Notice x={head[0] - 3} y={head[1] - 12} r={3.2} show={during(t, WALK_END + 0.15, IDEA, 0.15)} dir={-1} />
        <Sigh x={head[0] + 5} y={head[1] + 3} p={span(t, WALK_END, IDEA, easeOut)} show={during(t, WALK_END, IDEA, 0.15)} dir={1} />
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
    { at: 0, label: '砂場の みぞを 水が ながれる', sound: 'pop' },
    { at: WALK_END, label: '子が「あっ、水が!」とこまる' },
    { at: IDEA, label: 'そうだ!と ひらめく', sound: 'pop' },
    { at: SCOOP_START, label: '砂を すくって おかに もる' },
    { at: SCOOP_START + SCOOPS * SCOOP, label: '水が とおせんぼ されて にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '障 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
