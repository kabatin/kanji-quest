/*
 * 貧(まずしい): たからの 貝を みんなで わけたら、ひとりぶんは ちょっぴり。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ハ)   … 大きな 貝が 空へ のぼって 3つに わかれる ときの、左と右へ とぶ 道すじ(分ける)
 *   3・4画目(刀)   … わかれる しゅんかん の ひかり(分ける)
 *   5〜11画目(貝)  … 岩の 上の たからの 貝(かい)。字の 貝は この絵の 大きさ・場所
 *
 * ながれ
 *   岩の 上に 大きな たからの 貝 → 3人の 子が 走って きて 大よろこび
 *   → 貝が ふわっと 浮かんで、ぱかっと 3つに わかれ、1人に ひとつずつ とんで いく
 *   → 手の 上の 貝は ちっちゃい。「あれ…これだけ?」と しょんぼり(主役は 左の 女の子)
 *   → ほね が ひかって、絵が うすくなり、字「貧」が のこる
 *
 * 人は Person、あるきは walk。貝(たから貝)と 岩の 上の ざぶとん は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Person, Rock, Sigh, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '貧'

/** くぎり の時間(秒) */
const ARRIVE = 0.5
const CHEER = 2.0
const LIFT = 3.2
const SPLIT = 4.3
const LAND = 5.3
const GLUM = 5.4
const INK = 6.6
const DONE = 9.7
const DURATION = 10.5

const GROUND = 96
/** 貝(5〜11画目)の まんなか と 岩 */
const SHELL: readonly [number, number] = [55, 79]
const ROCK_X = 55
/** 空へ のぼった とき の 貝の 場所(ここで 3つに わかれる) */
const TOP: readonly [number, number] = [55, 26]

const SHELL_BODY = '#f7e6c8'
const SHELL_SHADE = '#e6c99a'
const SHELL_SPOT = '#e9b37a'
const SHELL_SLIT = '#9c6a46'

interface Kid {
  readonly key: string
  readonly x: number
  readonly from: number
  readonly start: number
  readonly end: number
  readonly look: PersonProps['look']
  readonly hand: readonly [number, number]
  readonly lag: number
}

/** 主役は 左の 女の子(はじめに はしって きて、いちばん よろこぶ) */
const KIDS: readonly Kid[] = [
  { key: 'main', x: 15, from: -22, start: 0.3, end: 1.5, look: { ...LOOKS.girl, top: CLOTHES.red.top }, hand: [25, 70], lag: 0 },
  { key: 'friend', x: 36, from: -42, start: 0.6, end: 1.9, look: LOOKS.boy, hand: [46, 73], lag: 0.08 },
  { key: 'other', x: 93, from: 135, start: 0.5, end: 1.7, look: LOOKS.studentGirl, hand: [83, 72], lag: 0.15 },
]

/** たから貝(たから貝の 形): まんなか が 0,0。おもて むき。s は はば の はんぶん */
function Cowry({ x, y, s, rot = 0, show = 1 }: { readonly x: number; readonly y: number; readonly s: number; readonly rot?: number; readonly show?: number }) {
  if (show <= 0 || s <= 0) return null
  return (
    <g opacity={show} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="1" ry="0.72" fill={SHELL_BODY} />
      <path d="M-0.95 0.1 Q-0.9 0.68 0 0.7 Q0.9 0.68 0.95 0.1 Q0.5 0.5 0 0.5 Q-0.5 0.5 -0.95 0.1 Z" fill={SHELL_SHADE} />
      <circle cx="-0.45" cy="-0.28" r="0.12" fill={SHELL_SPOT} />
      <circle cx="0.25" cy="-0.38" r="0.1" fill={SHELL_SPOT} />
      <circle cx="0.55" cy="-0.1" r="0.12" fill={SHELL_SPOT} />
      <circle cx="-0.1" cy="-0.05" r="0.09" fill={SHELL_SPOT} />
      <path d="M-0.8 0.04 Q0 -0.12 0.8 0.04" fill="none" stroke={SHELL_SLIT} strokeWidth="0.1" strokeLinecap="round" />
      {[-0.55, -0.3, -0.05, 0.2, 0.45].map((tx) => (
        <path key={tx} d={`M${tx} -0.02 l0.02 0.14`} stroke={SHELL_SLIT} strokeWidth="0.06" strokeLinecap="round" />
      ))}
    </g>
  )
}

/** 岩の 上の たからの 貝。はじめに ぽん と 出て、のぼる まで きらきら ゆれる */
function BigShell({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0.1, 0.7, backOut))
  const lift = span(t, LIFT, SPLIT - 0.1, easeInOut)
  const wob = during(t, LIFT - 0.4, LIFT + 0.1, 0.1) * wave(t, 0.18) * 4
  const x = mix(t, LIFT, SPLIT - 0.1, SHELL[0], TOP[0], easeInOut)
  const y = mix(t, LIFT, SPLIT - 0.1, SHELL[1], TOP[1], easeInOut) + (1 - pop) * 6
  const gone = t >= SPLIT
  const size = 11 * pop * (1 + lift * 0.08)
  return <Cowry x={x} y={y} s={size} rot={wob} show={gone ? 0 : 1} />
}

/** 3つに わかれた 貝が、それぞれの 子の 手へ とぶ */
function Pieces({ t }: SceneProps) {
  if (t < SPLIT) return null
  return (
    <>
      {KIDS.map((kid, i) => {
        const p = span(t, SPLIT + i * 0.12, LAND + i * 0.12, easeInOut)
        const goalX = kid.hand[0]
        const goalY = kid.hand[1] - 1.8
        const x = mix(t, SPLIT + i * 0.12, LAND + i * 0.12, TOP[0], goalX, easeInOut)
        const y = mix(t, SPLIT + i * 0.12, LAND + i * 0.12, TOP[1], goalY, easeInOut) - Math.sin(p * Math.PI) * 12
        const size = mix(t, SPLIT, SPLIT + 0.45, 7, 3.1, easeOut)
        return <Cowry key={kid.key} x={x} y={y} s={size} rot={p * 360 * (i % 2 === 0 ? 1 : -1)} />
      })}
    </>
  )
}

/** わかれる しゅんかん の ひかり(ぱっ と 3方向) */
function SplitFlash({ t }: SceneProps) {
  const p = span(t, SPLIT - 0.05, SPLIT + 0.55)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p} stroke="#fff7c2" strokeWidth="1.6" strokeLinecap="round">
      {[-150, -90, -30, 30, 90, 150].map((deg) => {
        const rad = (deg * Math.PI) / 180
        const a = 7 + p * 5
        const b = 11 + p * 16
        return <path key={deg} d={`M${TOP[0] + Math.cos(rad) * a} ${TOP[1] + Math.sin(rad) * a} L${TOP[0] + Math.cos(rad) * b} ${TOP[1] + Math.sin(rad) * b}`} />
      })}
    </g>
  )
}

/** 岩の 上の ざぶとん(貝を のせる) */
function Cushion({ t }: SceneProps) {
  const pop = Math.max(0, span(t, 0, 0.5, backOut))
  const hide = 1 - span(t, LIFT, LIFT + 0.3)
  return (
    <g opacity={hide} transform={`translate(${ROCK_X} 88.5) scale(${pop})`}>
      <ellipse cx="0" cy="0" rx="11" ry="2.6" fill="#e5463b" />
      <ellipse cx="0" cy="-0.7" rx="9.5" ry="1.8" fill="#f06a5e" />
    </g>
  )
}

/** 1人 ぶんの 人。おなじ 手順で、すこしずつ ずらして うごく */
function Kids({ t }: SceneProps) {
  return (
    <>
      {KIDS.map((kid) => {
        const w = walk(t, { from: kid.from, to: kid.x, start: kid.start, end: kid.end, build: 'child', height: 44, step: 11 })
        const face = t < CHEER ? 'normal' : t < SPLIT ? 'joy' : t < GLUM + kid.lag ? 'surprised' : 'sad'
        const cheer = during(t, CHEER, SPLIT - 0.1, 0.2)
        const bounce = cheer * Math.abs(wave(t, 0.5 + kid.lag)) * 2.2
        // 手を さし出す: 貝が とんで くる まえ から、手を まえへ だす
        const reach = span(t, SPLIT + 0.2 + kid.lag, LAND + kid.lag, easeInOut)
        const hang = { swing: 6, bend: 12 }
        const up = { swing: 125, bend: 6 }
        const cheerArm = mixLimb(hang, up, cheer)
        const arm = t < SPLIT ? cheerArm : mixLimb(cheerArm, { to: kid.hand }, reach)
        const dejected = span(t, GLUM + kid.lag, GLUM + 0.7 + kid.lag, easeOut)
        const pose = t < kid.end ? w.pose : { rightArm: arm, leftArm: t < SPLIT ? mixLimb(hang, up, cheer) : mixLimb(hang, { swing: 8, bend: 14 }, dejected), torso: dejected * 8, head: dejected * 9 }
        const head = t < kid.end ? 0 : pose.head
        return (
          <Person
            key={kid.key}
            {...w}
            y={GROUND}
            look={kid.look}
            face={t < kid.end ? 'smile' : face}
            gazeY={dejected}
            lift={t < kid.end ? 0 : bounce}
            pose={{ ...pose, head }}
          />
        )
      })}
      <Sweat t={t} x={KIDS[0].x + 3} y={50} show={during(t, GLUM + 0.3, INK - 0.1, 0.2)} />
      <Sigh x={KIDS[0].x + 10} y={56} p={span(t, GLUM + 0.6, INK - 0.3, easeOut)} show={during(t, GLUM + 0.6, INK - 0.3, 0.2)} />
    </>
  )
}

/** 手の 上に のった ちっちゃい 貝(人の てまえに 描く) */
function HeldPieces({ t }: SceneProps) {
  if (t < LAND + 0.3) return null
  return (
    <>
      {KIDS.map((kid, i) => (
        <Cowry key={kid.key} x={kid.hand[0]} y={kid.hand[1] - 1.8 + wave(t, 1.6, i) * 0.2} s={3.1} />
      ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rock x={ROCK_X} y={GROUND + 3} size={11} grow={span(t, 0, 0.5)} />
        <Cushion t={t} />
        <BigShell t={t} />
        <Kids t={t} />
        <SplitFlash t={t} />
        <Pieces t={t} />
        <HeldPieces t={t} />
        <Sparkles cx={SHELL[0]} cy={SHELL[1]} progress={span(t, 0.6, 1.4)} reach={14} count={6} />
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
    { at: 0, label: '岩の 上に たからの 貝', sound: 'pop' },
    { at: ARRIVE, label: '3人の 子が かけてくる' },
    { at: CHEER, label: '大よろこび!', sound: 'pop' },
    { at: SPLIT, label: '貝が 3つに わかれる', sound: 'pop' },
    { at: GLUM, label: 'ひとり ぶんは ちょっぴり…' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貧 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
