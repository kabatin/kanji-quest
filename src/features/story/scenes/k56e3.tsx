/*
 * 団(だん): 運動会の おうえん団。みんなで わに なって、手を あげる。
 *
 * ほね(画と絵の対応)
 *   1・2・6画目(囗) … 地面の 白い わ(まる)の まわりに 立つ 子どもたち。
 *                       左がわ・右がわ の 子 が たて線、おく の 子の 頭 が 上の 線、てまえ の 子の 足もと が 下の 線
 *   3画目(一)       … おうえん旗の よこぼう(旗を つるす 棒)
 *   4画目(丨)       … おうえん旗の ポール(わの まんなか に 立つ)
 *   5画目(丶)       … 旗の 下に たれた 黄色い リボン
 *   「手」の 意味(寸)は、みんなで あげる 手(りょううで)で つたえる
 *
 * ながれ
 *   運動会の 朝。地面に 白い わ が かかれ、まんなか に おうえん旗 が 立つ。なかま が 1人ずつ わ に 立つ
 *   → ひとり ぼっちの 女の子が、ふあんそうに あるいてくる(おうえんの 係は はじめて)
 *   → おく の 子が 手まねきして、左の あき に 入ると、にっこり。みんなで わ に なる
 *   → 「フレー! フレー!」 みんな いっしょに 手を あげて とびはねる。紙ふぶき が まう
 *   → ほね が ひかって、絵が うすくなり、字「団」が のこる
 *
 * 人は Person(あるきは walk)。わ の 子は ちゅうしんを むく 向き(正面・横)で、足もとの y で 前後を ByDepth に まかせる。
 * 旗・わ・紙ふぶき は この 場面で 描く。
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Facing, type Limb, type Look, type PersonProps } from '../sceneFigures'

const CHAR = '団'

/** くぎり の時間(秒) */
const RING = 0.2
const COME = 1.5
const BECKON = 2.2
const JOIN = 3.7
const CHEER = 5.0
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

/** わ の まんなか と 大きさ(わ の 左右 の はし が 囗 の たて線 の あたり) */
const CX = 54.5
const CY = 72
const RX = 34
const RY = 16

/** 手を あげた うで(かた から ま上 に ちかい) */
const UP: Limb = { swing: 138, bend: 6 }
const DOWN: Limb = { swing: 3, bend: 8 }

const rad = (deg: number): number => (deg * Math.PI) / 180

/** わ の 上の 点。deg = 0 が いちばん てまえ、180 が いちばん おく、+ が 右 */
function ringPoint(deg: number): readonly [number, number] {
  return [CX + RX * Math.sin(rad(deg)), CY + RY * Math.cos(rad(deg))]
}

/** ちゅうしん を むく 向き */
function facingOf(deg: number): Facing {
  const d = Math.abs(deg)
  if (d < 30) return 'back'
  if (d > 135) return 'front'
  return deg > 0 ? 'left' : 'right'
}

/** おくの 子は 少し 小さく(とおく) */
const heightAt = (deg: number): number => 39 + 5 * ((1 + Math.cos(rad(deg))) / 2)

const red = (look: Look): Look => ({ ...look, top: CLOTHES.red.top })

interface Mate {
  readonly deg: number
  readonly look: Look
  readonly at: number
}

/** わ に 立つ なかま(1人ずつ 出てくる)。ぼうし・かみがた で 見分ける */
const MATES: readonly Mate[] = [
  { deg: 40, look: red(LOOKS.boy), at: 0.65 },
  { deg: -140, look: red({ ...LOOKS.girl, hairStyle: 'bob' }), at: 0.8 },
  { deg: 90, look: red({ ...LOOKS.girl, hairStyle: 'pigtails' }), at: 0.95 },
  { deg: 140, look: red({ ...LOOKS.boy, hat: 'cap' }), at: 1.1 },
  { deg: -40, look: red({ ...LOOKS.boy, glasses: true }), at: 1.25 },
]

/** 女の子(主役)が 入る あき の 場所 */
const GAP_DEG = -90
const GAP = ringPoint(GAP_DEG)

/** みんな いっしょの 「フレー」。2回 とびはねる */
function cheerAmount(t: number): number {
  return span(t, CHEER, CHEER + 0.3, easeOut) * (1 - span(t, INK + 0.8, INK + 1.2))
}
function hop(t: number): number {
  const p = t - CHEER
  if (p < 0.1 || p > 1.9) return 0
  return Math.abs(Math.sin(((p - 0.1) / 0.9) * Math.PI)) * 3.2
}

function mateProps(t: number, m: Mate): PersonProps {
  const [x, y] = ringPoint(m.deg)
  const cheer = cheerAmount(t)
  const arm = mixLimb(DOWN, UP, cheer)
  const calling = m.deg === -140
  // おく の 子 は 女の子に 手まねき(右手 を ふる)。ほかの 子は さいしょ ただ 立っている
  const beckon = calling ? during(t, BECKON, JOIN + 0.2, 0.2) * (1 - cheer) : 0
  const wavingArm = mixLimb(DOWN, { swing: 150, bend: 30 + wave(t, 0.5) * 22 }, beckon)
  return {
    x,
    y,
    build: 'child',
    height: heightAt(m.deg),
    facing: facingOf(m.deg),
    // 横むき の 子は、「フレー」で みんなの ほう(こちら)を むく
    ...(facingOf(m.deg) === 'left' || facingOf(m.deg) === 'right' ? turnAround(t, CHEER - 0.4, facingOf(m.deg), 'front') : {}),
    look: m.look,
    face: cheer > 0.5 ? 'joy' : t >= JOIN ? 'smile' : 'normal',
    // 横むき の 子は ちゅうしん を 見て、女の子が 来ると そちらを 見る
    gaze: calling ? mix(t, COME, JOIN, 0, -1) : 0,
    lift: cheer > 0.5 ? hop(t) : 0,
    opacity: span(t, m.at, m.at + 0.12),
    pose: { rightArm: calling && cheer < 0.3 ? wavingArm : arm, leftArm: arm, torso: 0, head: 0 },
  }
}

/** 女の子(主役)。ひとりで あるいてきて、あき に 入って、にっこり */
function heroProps(t: number): PersonProps {
  const w = walk(t, { from: -16, to: GAP[0], start: COME, end: JOIN - 0.5, build: 'child', height: heightAt(GAP_DEG), armSwing: 14 })
  const cheer = cheerAmount(t)
  const arrived = t >= JOIN - 0.5
  const worry = t < JOIN ? 1 : 0
  const arm = mixLimb(DOWN, UP, cheer)
  const face = cheer > 0.5 ? 'joy' : t < JOIN ? 'worried' : 'smile'
  return {
    ...w,
    ...(t >= CHEER - 0.4 ? turnAround(t, CHEER - 0.4, 'right', 'front') : {}),
    y: GAP[1],
    look: LOOKS.girl,
    face,
    // 歩く あいだは うつむき、友だちに よばれると 顔を あげる
    gazeY: worry * (1 - span(t, BECKON + 0.3, BECKON + 0.8)) * 0.8,
    lift: cheer > 0.5 ? hop(t) : 0,
    hairSway: wave(t, 0.4) * (w.moving ? 6 : 0) + (cheer > 0.5 ? wave(t, 0.36) * 12 : 0),
    pose: arrived && cheer > 0 ? { leftArm: arm, rightArm: arm, torso: 0, head: 0 } : { ...w.pose, torso: worry * 4, head: worry * 8 * (1 - span(t, BECKON + 0.3, BECKON + 0.8)) },
  }
}

/** おうえん旗。ポール(4画目)・よこぼう(3画目)・赤い 旗 と リボン(5画目) */
function Banner({ t }: SceneProps) {
  const rise = span(t, 0, 0.55, backOut)
  const unfurl = span(t, 0.25, 0.8, backOut)
  const flutter = wave(t, 1.6) * 1.3
  return (
    <>
      <ellipse cx="64" cy="77" rx="5" ry="1.4" fill="#000000" opacity="0.12" />
      <Layer scaleY={rise} origin={[64, 77]}>
        <rect x="63" y="24" width="2" height="53" rx="1" fill={PALETTE.barkDark} />
        <circle cx="64" cy="23.4" r="2.2" fill={PALETTE.sun} />
      </Layer>
      <Layer scaleX={unfurl} origin={[64, 41]}>
        <rect x="29" y="40" width="51" height="2" rx="1" fill={PALETTE.bark} />
        <circle cx="29" cy="41" r="1.6" fill={PALETTE.sun} />
        <circle cx="80" cy="41" r="1.6" fill={PALETTE.sun} />
        <Layer scaleY={unfurl} origin={[54.5, 42]}>
          {/* 赤い 旗(下の ふちが 風で ゆれる)と、まる の しるし */}
          <path d={`M36 42 H73 V57 Q67 ${59 + flutter} 61 57 Q54 ${55 - flutter} 48 57 Q42 ${59 + flutter} 36 57 Z`} fill={CLOTHES.red.top} />
          <path d={`M36 42 H73 V45 H36 Z`} fill="#ffffff" opacity="0.28" />
          <circle cx="54.5" cy="49.5" r="4.4" fill="#ffffff" />
          <circle cx="54.5" cy="49.5" r="2.3" fill={CLOTHES.red.top} />
        </Layer>
      </Layer>
      {/* 5画目: 旗の 左 から ななめ に たれた 黄色い リボン */}
      <Layer scale={unfurl} origin={[39, 54]}>
        <path d={`M39 54 Q43 ${58 + flutter * 0.4} ${48 + flutter * 0.3} 67`} fill="none" stroke={CLOTHES.yellow.top} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx={48 + flutter * 0.3} cy="67.4" r="1.6" fill={CLOTHES.yellow.top} />
      </Layer>
    </>
  )
}

/** 地面の 白い わ(チョークの 線)。かすれた 点線で ひろがる */
function ChalkRing({ t }: SceneProps) {
  const p = span(t, RING, RING + 0.5, easeOut)
  if (p <= 0) return null
  return <ellipse cx={CX} cy={CY} rx={RX * p} ry={RY * p} fill="none" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="4 2.4" opacity="1" />
}

/** 「フレー!」: わ の 上へ むけて、いきおい の 線 が ひろがる */
function CheerRays({ t }: SceneProps) {
  const show = during(t, CHEER + 0.05, CHEER + 1.9, 0.15)
  if (show <= 0) return null
  const pulse = Math.abs(Math.sin((t - CHEER) * 3.5))
  return (
    <g opacity={show * (0.5 + 0.4 * pulse)} stroke={PALETTE.sun} strokeWidth="1.5" strokeLinecap="round">
      {[-70, -45, -20, 20, 45, 70].map((a) => {
        const r0 = 50 + pulse * 2
        const r1 = 58 + pulse * 4
        const x = (r: number): number => CX + Math.sin(rad(a)) * r
        const y = (r: number): number => 62 - Math.cos(rad(a)) * r
        return <path key={a} d={`M${x(r0).toFixed(1)} ${y(r0).toFixed(1)} L${x(r1).toFixed(1)} ${y(r1).toFixed(1)}`} />
      })}
    </g>
  )
}

const CONFETTI = ['#f2a93b', '#e8534a', '#4f9be0', '#59b88a', '#e8647a', '#8a6cc7'] as const

/** 紙ふぶき: 手を あげた とき 空から ひらひら おちる(きまった 点から) */
function Confetti({ t }: SceneProps) {
  const start = CHEER + 0.2
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const p = span(t, start + (i % 5) * 0.12, start + 2.3 + (i % 5) * 0.12)
        if (p <= 0 || p >= 1) return null
        const x = 6 + ((i * 37) % 97) + Math.sin(p * 7 + i) * 4
        const y = -3 + p * 90
        return <rect key={i} x="-1.3" y="-0.7" width="2.6" height="1.4" fill={CONFETTI[i % CONFETTI.length]} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(Math.sin(p * 8 + i) * 70 + i * 25).toFixed(1)})`} opacity={1 - p * 0.25} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const hero = heroProps(t)
  const head = personRig(hero).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const items = [
    { key: 'banner', z: 77, node: <Banner t={t} /> },
    ...MATES.map((m) => ({ key: `m${m.deg}`, z: ringPoint(m.deg)[1], node: <Person {...mateProps(t, m)} /> })),
    { key: 'hero', z: hero.y, node: <Person {...hero} /> },
  ]
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[90, 14, 0.7]]} />
        <ChalkRing t={t} />
        <CheerRays t={t} />
        <ByDepth items={items} />
        <Sweat t={t} x={head[0] + 3} y={head[1] - 7} show={during(t, COME + 0.2, JOIN - 0.6, 0.25)} dir={-1} />
        <Confetti t={t} />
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
    { at: 0, label: '運動会の 朝。わ と おうえん旗', sound: 'pop' },
    { at: COME, label: '女の子が ふあんそうに やってくる' },
    { at: BECKON, label: 'なかまが 手まねき' },
    { at: JOIN, label: 'わ に 入って にっこり', sound: 'pop' },
    { at: CHEER, label: 'フレー! みんなで 手を あげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '団 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
