/*
 * 貿(ぼうえき): とおい くにの ひとと むかいあって、品物と かいがらを とりかえる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 店の ひさし(さお)から ぬの を つりさげる ひも
 *   2画目      … 左がわの ぬの(カーテン)。ひだり へ よせて ひらいている
 *   3画目(ノ)  … ぬの を たばねる ひも。さきに かいがらが ぶらさがる
 *   4画目      … 右がわの ぬの(カーテン)
 *   5画目(ノ)  … 右の ぬの を たばねる ひも
 *   6画目(丨)  … 店の たな の ひだりの はしら
 *   7画目      … たな の わく(うえ・みぎ・はしら)
 *   8〜10画目  … たな の いた(3だん。品物が のっている)
 *   11・12画目 … たな の 2ほんの あし(ハの字に ひらく)
 *   (たな は 貝の かたち。人は たな の まえに ならび、手を とどかせて ものを とりかえる)
 *
 * ながれ
 *   市場の 店が ぽん と できる → ひとりの 子が 品物の かご を もって、すこし しんぱいそうに あるいてくる
 *   → とおい くにの ひとが かいがらを もって むこうから やってくる → 「はっ」と 気づいて 向かいあう
 *   → りょうてを のばして、かご と かいがらを とりかえる → ふたりとも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「貿」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, shade, walk, type Expression, type LimbAngles, type LimbMix, type Placement } from '../sceneFigures'

const CHAR = '貿'

/** くぎり の時間(秒) */
const KID_COME = 0.9
const KID_STOP = 2.7
const TRADER_COME = 1.9
const TRADER_STOP = 3.7
/** 「はっ」と 気づく */
const NOTICE = 3.8
/** りょうてを のばして とりかえる */
const REACH = 4.3
const SWAP = 5.0
const BACK = 5.7
const INK = 7.3
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const KID_X = 45
const TRADER_X = 67
/** 手が あう ところ(たな の 2だん目と 3だん目 の あいだ) */
const MEET: readonly [number, number] = [56, 66]
/** 手に もつ とき の うで(ひじを まげて まえに かまえる) */
const CARRY_KID: LimbAngles = { swing: 42, bend: 78 }
const CARRY_TRADER: LimbAngles = { swing: 30, bend: 64 }
/** たな に ならべる 品物 の 色 */
const GOODS = ['#e8a24c', '#d9605a', '#6aa8dd', '#f1d36b']
const CLOTH_LEFT = '#e9726b'
const CLOTH_RIGHT = '#5aa5d8'
const ROPE = '#d9a441'
const SHELL = '#fbe6d6'

/** かいがら(たからがい)。x, y は まんなか。中央に ほそい みぞ */
function Shell({ x, y, size = 4 }: { readonly x: number; readonly y: number; readonly size?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={size / 2} ry={size * 0.36} fill={SHELL} />
      <ellipse cx={x} cy={y + size * 0.06} rx={size / 2} ry={size * 0.3} fill={shade(SHELL, 0.1)} opacity="0.5" />
      <path d={`M${x - size * 0.34} ${y} Q${x} ${y - size * 0.1} ${x + size * 0.34} ${y}`} fill="none" stroke="#b9805f" strokeWidth={size * 0.1} strokeLinecap="round" />
    </g>
  )
}

/** かいがら の ひも。x, y は 手に にぎる ところ。したへ 3つ ぶらさがる */
function ShellString({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y + 8.4}`} stroke={ROPE} strokeWidth="0.7" />
      {[2.6, 5.2, 7.8].map((dy) => (
        <Shell key={dy} x={x} y={y + dy} size={3.6} />
      ))}
    </g>
  )
}

/** たな の うえの 品物(つぼ・ぬの・くだもの)。たな の いた の うえに のる */
function Goods() {
  return (
    <g>
      {/* 1だん目(いちばん うえ) */}
      <rect x="40" y="51.2" width="6" height="7.6" rx="1.6" fill={GOODS[1]} />
      <circle cx="68" cy="55.4" r="3.4" fill={GOODS[3]} />
      <circle cx="63.5" cy="56.6" r="2.2" fill={GOODS[0]} />
      {/* 2だん目 */}
      <ellipse cx="42" cy="66" rx="3.2" ry="3.4" fill={GOODS[2]} />
      <rect x="69" y="62.4" width="5" height="6.2" rx="1.4" fill={GOODS[0]} />
      {/* 3だん目 */}
      <rect x="38.4" y="73.4" width="7" height="6" rx="1.6" fill={GOODS[3]} />
      <ellipse cx="71" cy="76.6" rx="3.2" ry="2.6" fill={GOODS[1]} />
    </g>
  )
}

/** 店。たな(6〜12画目)と ひさし の ぬの(1〜5画目)。ぽん と できる */
function Stall({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.85, backOut)
  const toned = shade(PALETTE.bark, 0.1)
  return (
    <>
      <ellipse cx="55" cy="97.4" rx={25 * Math.max(0, grow)} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scale={grow} origin={[55, 97]}>
        {/* たな: はしら・わく・いた・あし */}
        <rect x="36" y="49" width="39.4" height="35.5" fill="#fff3da" opacity="0.7" />
        <Bone char={CHAR} n={6} color={toned} width={3.6} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.6} />
        {[8, 9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={2.4} />
        ))}
        <Bone char={CHAR} n={11} color={toned} width={3.6} />
        <Bone char={CHAR} n={12} color={toned} width={3.6} />
        <Goods />
      </Layer>
      {/* ひさし: さお と ぬの(ひだり・みぎ に たばねて ひらく) */}
      <Layer scale={span(t, 0.25, 0.95, backOut)} origin={[55, 12]}>
        <rect x="18" y="9.6" width="76" height="3" rx="1.5" fill={PALETTE.bark} />
        <path d="M22 11.4 H43.4 L44.3 33.5 L23.4 42 L22.4 22.9 Z" fill={CLOTH_LEFT} />
        <path d="M59.9 11.4 H88.4 L89 21 L83.4 38.4 L77.4 38.5 L59.9 19.6 Z" fill={CLOTH_RIGHT} />
        <Bone char={CHAR} n={2} color={shade(CLOTH_LEFT, 0.2)} width={1.4} />
        <Bone char={CHAR} n={4} color={shade(CLOTH_RIGHT, 0.2)} width={1.4} />
        <Bone char={CHAR} n={1} color={ROPE} width={1.4} />
        <Bone char={CHAR} n={3} color={ROPE} width={1.4} />
        <Bone char={CHAR} n={5} color={ROPE} width={1.4} />
        <Shell x={48.4} y={41.6} size={4.6} />
      </Layer>
    </>
  )
}

/** ふたりの うで の うごき。かまえ → まんなかへ → かごと かいがらを かえる → かまえ(うれしい) */
function armAt(t: number, carry: LimbAngles, goal: readonly [number, number], happyUp: LimbAngles): LimbMix {
  const reach = span(t, REACH, SWAP - 0.1, easeInOut)
  const back = span(t, SWAP + 0.15, BACK, easeInOut)
  const out = mixLimb(carry, { to: goal }, reach)
  return mixLimb(out, happyUp, back)
}

/** 子の 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const w = walk(t, { from: -18, to: KID_X, start: KID_COME, end: KID_STOP, build: 'child', height: 44, armSwing: 6 })
  const goal: readonly [number, number] = [MEET[0] - 1.6, MEET[1]]
  const arm = armAt(t, CARRY_KID, goal, { swing: 62, bend: 92 })
  const face: Expression = t < NOTICE ? 'worried' : t < SWAP ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - BACK, 0.5)) * 1.6 * during(t, BACK, DONE - 0.6, 0.15)
  return { ...w, y: GROUND, face, lift: hop, pose: { ...w.pose, leftArm: arm, rightArm: { swing: 38, bend: 80 }, head: t < NOTICE ? 4 : 0 } }
}

/** とおい くにの ひと の 場所と かっこう */
function traderAt(t: number): Placement & { readonly face: Expression } {
  const w = walk(t, { from: 132, to: TRADER_X, start: TRADER_COME, end: TRADER_STOP, build: 'adult', height: 52, armSwing: 6 })
  const goal: readonly [number, number] = [MEET[0] + 1.6, MEET[1]]
  const arm = armAt(t, CARRY_TRADER, goal, { swing: 55, bend: 85 })
  const face: Expression = t < NOTICE ? 'normal' : t < SWAP ? 'smile' : 'joy'
  return { ...w, y: GROUND, face, pose: { ...w.pose, rightArm: arm, leftArm: { swing: 10, bend: 14 } } }
}

const TRADER_LOOK = { ...LOOKS.man, hat: 'knit', top: CLOTHES.purple.top } as const

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const trader = traderAt(t)
  const kidHand = personRig(kid).world.arms.left.end
  const traderHand = personRig(trader).world.arms.right.end
  const swapped = t >= SWAP
  // かご は 子の 手 → あいての 手。かいがら は あいての 手 → 子の 手
  const basketAt = swapped ? traderHand : kidHand
  const shellsAt = swapped ? kidHand : traderHand
  const pop = Math.sin(span(t, SWAP - 0.12, SWAP + 0.3) * Math.PI)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const kidHead = personRig(kid).world.head
  const traderHead = personRig(trader).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stall t={t} />
        <Layer opacity={span(t, KID_COME - 0.1, KID_COME + 0.15)}>
          <Person {...kid} look={LOOKS.girl} />
        </Layer>
        <Layer opacity={span(t, TRADER_COME - 0.1, TRADER_COME + 0.15)}>
          <Person {...trader} look={TRADER_LOOK} />
        </Layer>
        <Layer opacity={span(t, KID_COME - 0.1, KID_COME + 0.15)}>
          <g transform={`translate(${basketAt[0] + (swapped ? -1 : 1.5)} ${basketAt[1] + 3.6})`}>
            <Basket x={0} y={0} width={9} items={[GOODS[0], GOODS[1], GOODS[3]]} />
          </g>
        </Layer>
        <Layer opacity={span(t, TRADER_COME - 0.1, TRADER_COME + 0.15)}>
          <ShellString x={shellsAt[0] + (swapped ? 1.5 : -1)} y={shellsAt[1] + 0.4} />
        </Layer>
        {/* とりかえた しゅんかんの きらり */}
        <g opacity={pop} transform={`translate(${MEET[0]} ${MEET[1]})`} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d={`M${Math.cos((a * Math.PI) / 180) * 4} ${Math.sin((a * Math.PI) / 180) * 4} L${Math.cos((a * Math.PI) / 180) * 7} ${Math.sin((a * Math.PI) / 180) * 7}`} />
          ))}
        </g>
        <Notice x={kidHead[0]} y={kidHead[1]} r={personRig(kid).body.headR * personRig(kid).scale} show={during(t, NOTICE, NOTICE + 0.6, 0.12)} />
        <Notice x={traderHead[0]} y={traderHead[1]} r={personRig(trader).body.headR * personRig(trader).scale} show={during(t, NOTICE + 0.1, NOTICE + 0.7, 0.12)} dir={1} />
        <Hearts t={t} x={kidHead[0] + 3} y={kidHead[1] - 7} show={during(t, BACK, DONE - 0.4, 0.3)} />
        <Hearts t={t + 0.4} x={traderHead[0] - 3} y={traderHead[1] - 7} show={during(t, BACK + 0.2, DONE - 0.4, 0.3)} />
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
    { at: 0, label: '市場の 店が できる', sound: 'pop' },
    { at: KID_COME, label: '子が 品物の かごを もって くる' },
    { at: TRADER_COME, label: 'とおい くにの ひとが かいがらを もって くる' },
    { at: NOTICE, label: 'むかいあう', sound: 'pop' },
    { at: REACH, label: 'りょうてを のばして とりかえる' },
    { at: SWAP, label: '品物 と かいがら を とりかえた', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
