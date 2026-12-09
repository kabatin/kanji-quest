/*
 * 紅(こう・べに): こうさくの じかん。赤い 糸 と 白い 糸 を あんで、ひもを つくる。
 *
 * ほね(画と絵の対応)
 *   7画目(一)  … 「あみだい」の 上の よこぼう(糸は ここから ぶらさがる)
 *   8画目(丨)  … あみだい の はしら
 *   9画目(一)  … あみだい の 土台の いた(つくえの 上に のる)
 *   1〜6画目(糸) … 左がわ。あんだ ひもと 男の子の いるあたり(だいたいの 場所。人の 体は ゆがめない)
 *
 * ながれ
 *   こうさくしつ。つくえの 上に あみだい が できて、赤と白の 糸が ぶらさがる
 *   → 男の子が あるいてきて、糸を あもうと する。けれど からまって こまる(あせ)
 *   → 「はっ」と ひらめく。赤と白を、こうごに かさねていく
 *   → あみめ が 下へ のびて、ひもが できていく。かおが にっこり
 *   → できた! 両手を あげて とびはねる(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「紅」が のこる
 *
 * 人は Person。あるきは walk。あみだい・ひも・つくえ・糸玉 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '紅'

const RED = '#e5463b'
const RED_DARK = '#b8322c'
const WHITE = '#f7f4ee'
const WHITE_DARK = '#cfc8ba'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const WALK_END = 2.3
const WORRY = 2.4
const NOTICE = 3.6
const BRAID_FROM = 4.2
const BRAID_TO = 6.7
const CHEER = 6.8
const INK = 7.6
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
const KID_X = 40
const KID_HEIGHT = 44

/** つくえの 上の 面(あみだい の 土台が のる) */
const SLAB_TOP = 84
/** 糸が ぶらさがる x。よこぼうの 下(y = 37)から */
const BX = 61
const BAR_BOTTOM = 37
/** あみはじめの 高さ(はじめから 少し あんである)と、あみおわり。おもり は 下に ぶらさがる */
const BRAID_START = 56
const BRAID_END = 71
const BOBBIN_Y = 76

type Pt = readonly [number, number]

/** あみだい と つくえ。つくえ → だい の じゅんに ぽん と 立つ */
function Bench({ t }: SceneProps) {
  const desk = span(t, 0, 0.45, backOut)
  const frame = span(t, 0.3, 0.8, backOut)
  return (
    <>
      <Layer scaleY={desk} origin={[71, GROUND]}>
        <ellipse cx="72" cy="97.4" rx="30" ry="2.4" fill="#000000" opacity="0.1" />
        <rect x="47" y="87" width="4.4" height={GROUND - 87} rx="1" fill={PALETTE.furnitureDark} />
        <rect x="92" y="87" width="4.4" height={GROUND - 87} rx="1" fill={PALETTE.furnitureDark} />
        <rect x="42" y={SLAB_TOP} width="60" height="4.6" rx="1.6" fill={PALETTE.furniture} />
        <rect x="42" y={SLAB_TOP} width="60" height="1.4" rx="0.7" fill="#ffffff" opacity="0.25" />
      </Layer>
      {/* あみだい: 土台の いた(9画目)・はしら(8画目)・上の よこぼう(7画目) */}
      <Layer scaleY={frame} origin={[71, SLAB_TOP]}>
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={4} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.6} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.6} />
      </Layer>
    </>
  )
}

/** 糸玉(赤と白)。つくえの 上、はしらの 右に ころがっている */
function Yarn({ t }: SceneProps) {
  const pop = span(t, 0.5, 0.9, backOut)
  const ball = (cx: number, color: string, dark: string) => (
    <g>
      <circle cx={cx} cy={SLAB_TOP - 3} r="3.4" fill={color} />
      <path d={`M${cx - 2.6} ${SLAB_TOP - 4.4} q2.6 1.8 5.2 -0.4 M${cx - 2.2} ${SLAB_TOP - 1.8} q2.2 1.6 4.4 0`} fill="none" stroke={dark} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
  return (
    <Layer scale={pop} origin={[89, SLAB_TOP]}>
      {ball(82, RED, RED_DARK)}
      {ball(90, WHITE, WHITE_DARK)}
    </Layer>
  )
}

/** 糸の 1本。つけねから おもり まで。からまる ほど 波うつ */
function Strand({ t, side, fromY, tangle, grow }: { readonly t: number; readonly side: -1 | 1; readonly fromY: number; readonly tangle: number; readonly grow: number }) {
  const bottom = fromY + (BOBBIN_Y - fromY) * grow
  const spread = 2.5 + 4 * Math.min(1, (BOBBIN_Y - fromY) / 24)
  const color = side < 0 ? RED : WHITE
  const dark = side < 0 ? RED_DARK : WHITE_DARK
  const points = Array.from({ length: 13 }, (_, i) => {
    const u = i / 12
    const x = BX + side * spread * u + tangle * Math.sin(u * 9 + (side < 0 ? 0 : 2) + t * 4) * 3.4 * Math.sin(u * Math.PI)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${(fromY + (bottom - fromY) * u).toFixed(2)}`
  }).join(' ')
  const endX = BX + side * spread
  return (
    <g>
      <path d={points} fill="none" stroke={dark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={points} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={endX} cy={bottom + 1.4} r="1.7" fill={color} />
      <circle cx={endX} cy={bottom + 1.4} r="1.7" fill="none" stroke={dark} strokeWidth="0.5" />
    </g>
  )
}

/** あみめ: 赤と白が こうごに ななめに かさなる。wy まで あんである */
function Braid({ wy }: { readonly wy: number }) {
  const count = Math.max(0, Math.ceil((wy - BAR_BOTTOM) / 3))
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const y = BAR_BOTTOM + i * 3 + 1.5
        const k = Math.min(1, (wy - (BAR_BOTTOM + i * 3)) / 3)
        const red = i % 2 === 0
        const color = red ? RED : WHITE
        const dark = red ? RED_DARK : WHITE_DARK
        const rot = red ? 38 : -38
        return (
          <g key={i} transform={`translate(${BX} ${y}) rotate(${rot}) scale(${k})`}>
            <ellipse cx="0" cy="0.5" rx="2.9" ry="2.1" fill={dark} />
            <ellipse cx="0" cy="0" rx="2.9" ry="2.1" fill={color} />
          </g>
        )
      })}
    </>
  )
}

/** 男の子の 場所と かっこう。あるいてくる → 糸を あもうとして こまる → ひらめく → あむ → よろこぶ */
function kidAt(t: number, wy: number): PersonProps {
  const walking = walk(t, { from: -22, to: KID_X, start: ARRIVE, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const hang: Limb = { swing: 3, bend: 8 }
  const reach = span(t, WALK_END, WORRY + 0.3, easeInOut)
  // こまっている あいだは 手が あわあわ。あみはじめると、リズムよく こうごに うごく
  const fumble = during(t, WORRY + 0.3, NOTICE, 0.15)
  const rhythm = span(t, BRAID_FROM, BRAID_FROM + 0.3) * (1 - span(t, BRAID_TO - 0.1, BRAID_TO + 0.1))
  const beat = wave(t, 0.5)
  const near: Pt = [BX - 2.6 + fumble * wave(t, 0.28) * 2.2, wy + 2 + rhythm * beat * 1.8 + fumble * wave(t, 0.33) * 2]
  const far: Pt = [BX + 2.6 - fumble * wave(t, 0.3) * 2, wy - 1 - rhythm * beat * 1.8 - fumble * wave(t, 0.26) * 2]
  const cheer = span(t, CHEER, CHEER + 0.3, easeOut)
  const up: Limb = { swing: 125, bend: 10 }
  const leftArm = mixLimb(mixLimb(hang, { to: near }, reach), up, cheer)
  const rightArm = mixLimb(mixLimb(hang, { to: far }, reach), up, cheer)
  const jump = t >= CHEER + 0.1 ? Math.abs(Math.sin((t - CHEER - 0.1) * Math.PI * 2.2)) * 3.2 * (1 - span(t, INK - 0.5, INK)) : 0
  const lean = 5 * reach * (1 - cheer)
  // あたまは はじめ 上の あみめ を 見あげ、さがる ひもを おって 下を 向く
  const head = mix(t, WALK_END, BRAID_TO, -6, 7) * (1 - cheer)
  const face = t < WALK_END ? 'normal' : t < NOTICE ? 'worried' : t < NOTICE + 0.6 ? 'surprised' : t < CHEER ? (t < BRAID_FROM + 1.2 ? 'normal' : 'smile') : 'joy'
  return {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.boy },
    face,
    lean,
    lift: jump,
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    pose: t < WALK_END ? { ...walking.pose, head: 4 } : { leftArm, rightArm, torso: 4 * reach, head },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const wy = mix(t, BRAID_FROM, BRAID_TO, BRAID_START, BRAID_END)
  const tangle = span(t, 2.6, 2.9) * (1 - span(t, NOTICE + 0.2, NOTICE + 0.65, easeInOut))
  const strands = span(t, 0.6, 1.1, easeOut)
  const kid = kidAt(t, wy)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bundle = span(t, 0.7, 1.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={90} window={[8, 12, 26, 22]} />
        <Bench t={t} />
        <Yarn t={t} />
        {/* あみめ(はじめから 上の ところは あんである) */}
        <Layer opacity={bundle}>
          <Braid wy={wy} />
        </Layer>
        <Layer opacity={strands}>
          <Strand t={t} side={-1} fromY={wy} tangle={tangle} grow={strands} />
          <Strand t={t} side={1} fromY={wy} tangle={tangle} grow={strands} />
        </Layer>
        <Person {...kid} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, WORRY + 0.3, NOTICE, 0.2)} />
        <Notice x={head[0]} y={head[1] - 2} r={headR} show={during(t, NOTICE, NOTICE + 0.55, 0.12)} dir={-1} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - headR - 2} show={during(t, CHEER + 0.2, INK + 0.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={56} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'こうさくしつ。あみだい が できる', sound: 'pop' },
    { at: ARRIVE, label: '男の子が あるいてくる' },
    { at: WORRY, label: '赤と白の 糸が からまって こまる' },
    { at: NOTICE, label: 'はっ! こうごに かさねれば いい', sound: 'pop' },
    { at: BRAID_FROM, label: '赤と白の 糸を あんで いく' },
    { at: CHEER, label: 'ひもが できた! やったあ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '紅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
