/*
 * 栃(とち): がけの そばの 大きな とちの木。みが いちまん つぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた えだ
 *   2画目(丨)  … 木の みき
 *   3・4画目   … 左右に たれた えだ
 *   5画目(ノ)  … がけの うえの、ななめに おちこむ ふち
 *   6画目(丨)  … がけの まえの かべ(木の ほうへ むいた へり)
 *   7〜9画目   … がけの はだに ある 岩の わかれめ(「万」のかたち。いちまん つぶ の 万)
 *
 * ながれ
 *   木が そだち、がけが せりあがる → かごを もった子が あるいてきて、木を 見あげて「わあ」
 *   → かぜで 木が ゆれ、みが ぽろぽろ おちる(かごに 入る・地面に つもる)
 *   → みが どんどん ふえて、子は 大よろこび(ぴょんぴょん)
 *   → ほね が ひかって、絵が うすくなり、字「栃」が のこる
 */
import { backOut, during, easeIn, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Canopy, holdPose, LOOKS, Notice, PALETTE, Person, Rock, walk, Wind, type Expression } from '../sceneFigures'

const CHAR = '栃'

/** くぎり の時間(秒) */
const WALK = 0.9
const WALK_END = 2.3
/** 木を 見あげて びっくり */
const LOOK = 2.4
/** かぜが ふく */
const GUST = 3.0
/** みが おちはじめる */
const FALL = 3.4
/** 大よろこび */
const HAPPY = 5.4
const INK = 6.8
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
/** 子の こし の x(木の ひだり。みぎがわ に かごを つき出す) */
const KID_X = 15
const KID_HEIGHT = 44

/** がけの ひだりの へり。6画目の 通り道の 点に そわせる */
const CLIFF_EDGE = 'L55 35 L54.8 39.5 L54.3 47.8 L53.3 56.1 L51.7 64.2 L49.5 72.3 L46.6 80.1 L42.8 87.5 L40 98'

/** がけ: 下から せりあがる。われめ(7〜9画目)は 岩の はだの すじ */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.9, easeOut)
  if (rise <= 0) return null
  return (
    <Layer scaleY={rise} origin={[80, 98]}>
      <path d={`M81 14 ${CLIFF_EDGE} L109 98 L109 14 Z`} fill={PALETTE.rock} />
      {/* 日の あたる ひだり がわの かべ */}
      <path d={`M81 14 ${CLIFF_EDGE} L47 98 L${47 + 4} 80 L58 55 L60 34 Z`} fill={PALETTE.rockLight} opacity="0.55" />
      {/* がけの うえの くさ */}
      <path d="M78 15 Q92 9 109 11 L109 16 L81 16 Z" fill={PALETTE.leaf} />
      <path d="M82 16 Q95 13 109 15 L109 18 Q95 17 82 18 Z" fill={PALETTE.leafDark} />
      {/* 岩の わかれめ(7〜9画目) */}
      {[7, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.rockDark} width={2.2} />
      ))}
    </Layer>
  )
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  // かぜが ふくと 木が ゆれて、みが おちる
  const gust = during(t, GUST, FALL + 2.2, 0.3)
  const sway = wave(t, 3.4) * 1.3 + wave(t, 0.28) * 2.6 * gust
  return (
    <>
      <ellipse cx="34" cy="97.6" rx={19 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[34, 96]}>
        <path d="M25 97 Q31 91 30.2 83 L38.4 83 Q38 91 44 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M31.6 56 q1.6 5 0 11 M36.4 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[34, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
      </Layer>
      <Layer scale={leaves} origin={[34, 38]} rotate={sway * 0.6}>
        <circle cx="14" cy="73" r="5" fill={PALETTE.leafDark} />
        <circle cx="15.8" cy="70.4" r="3.6" fill={PALETTE.leaf} />
        <circle cx="46" cy="59" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="44.8" cy="56.6" r="3.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={34} y={18} r={30} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

/** 木の みの かず(かごに 入る 5つ と、地面に つもる もの) */
const NUT_COUNT = 30
const BASKET_NUTS = [2, 6, 11, 15, 20]
const NUT_FALL = 0.6
const NUT_COLOR = '#8a4b24'

type Nut = { readonly at: number; readonly x: number; readonly toX: number; readonly toY: number; readonly inBasket: boolean }

/** おちる みの 一覧。時刻と 場所は 番号から きめる(同じ t なら いつも同じ) */
const NUTS: readonly Nut[] = Array.from({ length: NUT_COUNT }, (_, i) => {
  const inBasket = BASKET_NUTS.includes(i)
  const slot = (i * 7) % 11
  return {
    at: FALL + i * 0.085 + (i % 3) * 0.04,
    x: 16 + ((i * 13) % 29),
    toX: 23 + slot * 2.1,
    toY: GROUND + 2 - Math.max(0, 2.6 - Math.abs(slot - 5) * 0.55) * (1 + (i % 2) * 0.2),
    inBasket,
  }
})

/** おちて くる みと、地面に つもった みの やま */
function Nuts({ t, basket }: { readonly t: number; readonly basket: readonly [number, number] }) {
  return (
    <>
      {NUTS.map((n, i) => {
        const p = span(t, n.at, n.at + NUT_FALL)
        if (p <= 0) return null
        const toX = n.inBasket ? basket[0] + ((i % 3) - 1) * 1.6 : n.toX
        const toY = n.inBasket ? basket[1] - 3.2 : n.toY
        const x = n.x + (toX - n.x) * easeIn(Math.min(1, p) * 0.6 + 0.4 * Math.min(1, p) ** 2)
        const fall = 32 + (toY - 32) * easeIn(p)
        if (n.inBasket && p >= 1) return null
        // ちゃくち したら ちいさく はねる
        const bounce = n.inBasket ? 0 : Math.sin(span(t, n.at + NUT_FALL, n.at + NUT_FALL + 0.3) * Math.PI) * 2.2
        return (
          <g key={i} transform={`translate(${x} ${fall - bounce})`}>
            <circle r="1.7" fill={NUT_COLOR} />
            <ellipse cx="-0.2" cy="0.7" rx="0.9" ry="0.6" fill="#e8c9a0" />
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const place = { ...w, y: GROUND }
  const hold = holdPose(place, 'chest', 12)
  // かごに 入った みの かず
  const caught = BASKET_NUTS.filter((_, k) => t >= NUTS[BASKET_NUTS[k]].at + NUT_FALL).length
  const items = Array.from({ length: caught }, () => NUT_COLOR)
  const face: Expression = t < LOOK ? 'normal' : t < HAPPY ? 'surprised' : 'joy'
  const up = span(t, LOOK, LOOK + 0.35, easeOut) * (1 - span(t, HAPPY, HAPPY + 0.3))
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 2.4 * during(t, HAPPY, INK - 0.2, 0.15)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cliff t={t} />
        <Rock x={48} y={97.5} size={3.4} grow={span(t, 0.6, 1.0)} />
        <Tree t={t} />
        <Layer opacity={span(t, 0.7, 1.0)}><Bird x={93} y={11} t={t} flying={false} /></Layer>
        <Wind t={t} x={64} y={22} dir={-1} reach={26} show={during(t, GUST, FALL + 1.8, 0.3)} />
        <Nuts t={t} basket={hold.at} />
        <Layer opacity={span(t, WALK - 0.05, WALK + 0.05)}>
        <Person {...place} look={LOOKS.girl} face={face} lift={hop} pose={{ ...w.pose, ...hold.pose, head: -12 * up }} held={<Basket x={hold.at[0]} y={hold.at[1]} width={12} items={items} />} />
        </Layer>
        <Notice x={KID_X + 3} y={GROUND - KID_HEIGHT - 3} r={3.2} show={during(t, LOOK, LOOK + 0.8, 0.15)} dir={1} />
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
    { at: 0, label: '木が そだち、がけが せりあがる', sound: 'pop' },
    { at: WALK, label: 'かごを もった子が あるいてくる' },
    { at: LOOK, label: '大きな 木を 見あげて「わあ」', sound: 'pop' },
    { at: FALL, label: 'かぜで みが ぽろぽろ おちる' },
    { at: HAPPY, label: 'みが いっぱい。大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '栃 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
