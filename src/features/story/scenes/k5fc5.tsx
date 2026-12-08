/*
 * 必(かならず): 夕やけの 下で、ふたりの 子が ゆびきり。「かならず まもる」と こころに ちかう。
 *
 * ほね(画と絵の対応)
 *   1画目(てん)   … 心の ひだりうえの てん(ハートの ひだりの ふくらみ あたり)
 *   2画目(ノ)     … ちかいを 見とどける 流れ星の すじ(右上 から 左下へ ぐっと ななめに おちる)
 *   3画目(ゆみ)   … 心の 大きな まるい カーブ(ふたりの 手の 下を ささえる ハートの 底)
 *   4画目(ひだり) … ひだりの 子の からだの ななめ(ひだり がわ の ふくらみ)
 *   5画目(てん)   … 心の みぎの てん(ハートの みぎの ふくらみ あたり)
 *   → 絵と 字は だいたい 同じ 場所・同じ むき。ぴったりは 重ねない(人や ハートの 形を ゆがめない)
 *
 * ながれ
 *   夕方。女の子が ひとり、「あの子 ほんとうに また 来て くれるかな」と しんぱい そうに 立っている
 *   → 男の子が はしって きて、こゆびを さしだす。女の子は はっと して、にっこり
 *   → ゆびきり げんまん(こゆびを からめて、手を ふる)
 *   → ふたりの 手の 上に 心の しるし(ハート)が ぽんと うかぶ。流れ星が 見とどけて すーっと ながれる
 *   → ほね が ひかって、絵が うすくなり、字「必」が のこる
 *
 * 人は Person。男の子の あるきは walk。うでは { to } で 手先を 1点へ(こゆびの ところ)。
 * ハート・流れ星・こゆびの 結び目 は 1回きり なので ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Notice, PALETTE, Person, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '必'

/** くぎり の時間(秒) */
const BOY_COMES = 0.6
const BOY_STOPS = 2.2
/** 男の子が こゆびを さしだす */
const OFFER = 2.4
/** 女の子が こたえて、こゆびを からめる */
const ANSWER = 3.0
const HOOK = 3.5
/** 手を ふる(ゆびきり げんまん) */
const SWING_FROM = 3.7
const SWING_TO = 5.1
/** ハートが うかぶ */
const HEART = 5.2
/** 流れ星 */
const STAR_FROM = 5.9
const STAR_TO = 6.7
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_HEIGHT = 44
const GIRL_X = 40
const BOY_X = 70
/** こゆびの 場所(ふたりの まんなか、かたの 少し 下) */
const PINKY: readonly [number, number] = [55, 71]
/** 手を ふる はば(上下) */
const SWING_RANGE = 3.2

const HEART_COLOR = '#f0708c'
const HEART_DARK = '#d94f72'
const STAR_COLOR = '#ffe27a'
const STAR_TAIL = '#fff3b5'

const HANG = { swing: 3, bend: 8 } as const

/** 手を ふる 上下(ふる まえ と あと は 0) */
function swingOffset(t: number): number {
  const p = span(t, SWING_FROM, SWING_TO)
  if (p <= 0 || p >= 1) return 0
  // ふりはじめ と ふりおわり は ゆるやかに
  return Math.sin(p * Math.PI * 5) * SWING_RANGE * Math.sin(p * Math.PI)
}

/** 手先の 場所(ふる あいだは 上下に ゆれる) */
function pinkyAt(t: number): readonly [number, number] {
  return [PINKY[0], PINKY[1] + swingOffset(t)]
}

/** 女の子(主役): しんぱい → はっ → にっこり → 大よろこび */
function Girl({ t }: SceneProps) {
  const reach = span(t, ANSWER, HOOK, easeInOut)
  const hand = pinkyAt(t)
  // 女の子の 左手が てまえ(右むき)。右手は むこう がわ で そっと たらす
  const leftArm = mixLimb(HANG, { to: hand }, reach)
  const worry = t < OFFER + 0.3
  const face = worry ? 'worried' : t < HEART ? 'smile' : 'joy'
  const pose: PersonPose = {
    leftArm,
    rightArm: { swing: 6, bend: 12 },
    torso: worry ? 5 : 0,
    head: worry ? 8 + wave(t, 2.4) * 1.2 : 0,
  }
  return <Person x={GIRL_X} y={GROUND} build="child" height={KID_HEIGHT} facing="right" look={LOOKS.girl} face={face} pose={pose} />
}

/** 男の子: はしって きて、こゆびを さしだす */
function Boy({ t }: SceneProps) {
  const w = walk(t, { from: 135, to: BOY_X, start: BOY_COMES, end: BOY_STOPS, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.42 })
  const reach = span(t, OFFER, HOOK, easeInOut)
  const hand = pinkyAt(t)
  // 左むき: てまえ の 手は 右手
  const rightArm = t < BOY_STOPS ? w.pose.rightArm : mixLimb(HANG, { to: hand }, reach)
  const pose: PersonPose = t < BOY_STOPS ? { ...w.pose, rightArm } : { rightArm, leftArm: { swing: 6, bend: 12 } }
  const face = t < OFFER ? 'smile' : t < HEART ? 'smile' : 'joy'
  return <Person x={w.x} y={GROUND} build="child" height={KID_HEIGHT} facing="left" look={LOOKS.boy} face={face} pose={pose} />
}

/** からめた こゆび(ふたりの 手の 中ほどに 小さな わっか) */
function LinkedPinkies({ t }: SceneProps) {
  const link = span(t, HOOK - 0.15, HOOK + 0.1)
  if (link <= 0) return null
  const [x, y] = pinkyAt(t)
  return (
    <g opacity={link}>
      <ellipse cx={x - 0.6} cy={y + 0.2} rx="2.1" ry="1.1" fill="none" stroke="#e8b48a" strokeWidth="1.2" />
      <ellipse cx={x + 0.6} cy={y + 0.2} rx="2.1" ry="1.1" fill="none" stroke={PALETTE.skin} strokeWidth="1.2" />
    </g>
  )
}

/** 「ゆびきり げんまん」の ふしの 音符 */
function Song({ t }: SceneProps) {
  const show = during(t, SWING_FROM + 0.1, SWING_TO + 0.2, 0.25)
  if (show <= 0) return null
  const [x, y] = pinkyAt(t)
  return (
    <g opacity={show} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.8">
      {[-9, 9].map((dx, i) => {
        const nx = x + dx
        const ny = y - 17 - Math.abs(wave(t + i * 0.3, 0.9)) * 3
        return (
          <g key={dx}>
            <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" stroke="none" />
            <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

/** ふたりの 手の 上に うかぶ 心の しるし(ハート) */
function PromiseHeart({ t }: SceneProps) {
  const grow = Math.max(0, span(t, HEART, HEART + 0.6, backOut))
  if (grow <= 0) return null
  const rise = span(t, HEART, HEART + 0.7, easeOut)
  const y = mix(t, HEART, HEART + 0.7, 66, 41, easeOut) + wave(t, 2.2) * 0.8
  const beat = 1 + Math.max(0, wave(t, 1.1)) * 0.06
  return (
    <g opacity={Math.min(1, rise * 1.5)} transform={`translate(${PINKY[0]} ${y}) scale(${(grow * 2.3 * beat).toFixed(3)})`}>
      <path d="M0 4.2 C-7.6 -1 -4.6 -6.6 0 -2.4 C4.6 -6.6 7.6 -1 0 4.2 Z" fill={HEART_COLOR} />
      <path d="M0 4.2 C-7.6 -1 -6.8 -3.6 -5.2 -4 C-6 -1.6 -3 2 0 4.2 Z" fill={HEART_DARK} opacity="0.35" />
      <ellipse cx="-2.8" cy="-2.6" rx="1.1" ry="0.7" fill="#ffffff" opacity="0.7" transform="rotate(-35 -2.8 -2.6)" />
    </g>
  )
}

/** 流れ星: 右上 から 左下へ ぐっと ななめに(2画目の すじ) */
const STAR_START: readonly [number, number] = [72, 20]
const STAR_END: readonly [number, number] = [20, 94]

function ShootingStar({ t }: SceneProps) {
  const p = span(t, STAR_FROM, STAR_TO)
  if (p <= 0 || p >= 1) return null
  const at = (k: number): readonly [number, number] => [mix(k, 0, 1, STAR_START[0], STAR_END[0]), mix(k, 0, 1, STAR_START[1], STAR_END[1])]
  const [hx, hy] = at(p)
  const fade = Math.min(1, Math.sin(p * Math.PI) * 2)
  return (
    <g opacity={fade} strokeLinecap="round">
      {[0.45, 0.3, 0.15].map((len, i) => {
        const [tx, ty] = at(Math.max(0, p - len))
        return <line key={len} x1={tx} y1={ty} x2={hx} y2={hy} stroke={i === 0 ? STAR_TAIL : STAR_COLOR} strokeWidth={1.8 + i * 1.6} opacity={0.45 + i * 0.25} />
      })}
      <circle cx={hx} cy={hy} r="4" fill={STAR_COLOR} />
      <circle cx={hx} cy={hy} r="2" fill="#ffffff" />
    </g>
  )
}

/** 夕空に とぶ 小鳥 */
function EveningBird({ t }: SceneProps) {
  const p = span(t, 0.2, 4.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={125 - p * 150} y={20 + Math.sin(p * 8) * 2.5} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const notice = during(t, OFFER + 0.15, OFFER + 0.65, 0.1)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const land = span(t, STAR_TO - 0.05, STAR_TO + 0.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={1} sun={[88, 70]} />
        <EveningBird t={t} />
        <ShootingStar t={t} />
        <Dust x={STAR_END[0]} y={97} p={land} reach={7} />
        <Girl t={t} />
        <Boy t={t} />
        <LinkedPinkies t={t} />
        <Sigh x={GIRL_X - 5} y={GROUND - KID_HEIGHT + 4} p={span(t, 0.5, 1.9, easeOut)} show={during(t, 0.5, 1.9, 0.25)} />
        <Notice x={GIRL_X} y={GROUND - KID_HEIGHT - 4} r={4.5} show={notice} dir={1} />
        <Song t={t} />
        <PromiseHeart t={t} />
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
    { at: 0, label: '夕方。女の子が ひとり しんぱいそうに 立っている', sound: 'pop' },
    { at: BOY_COMES, label: '男の子が はしって くる' },
    { at: OFFER, label: 'こゆびを さしだす', sound: 'pop' },
    { at: HOOK, label: 'ゆびきり げんまん' },
    { at: HEART, label: '心の しるしが うかぶ。流れ星が 見とどける', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '必 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
