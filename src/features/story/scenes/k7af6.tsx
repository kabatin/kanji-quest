/*
 * 競(きそう): ふたりが ならんで かけっこ。ゴールを きそう。
 *
 * ほね(画と絵の対応)  ※ 字は 左右 同じ 形の「竞」が 2つ。ふたりの はしる人 が 左と右に ならぶ(だいたい の 重なり)
 *   左の 竞(1〜10画目)  … 左を はしる 女の子。あたま・かみ(1〜4画目)、むね と うで(5〜8画目)、あし(9・10画目)
 *   右の 竞(11〜20画目) … 右を はしる 男の子。同じ じゅんで あたま・むね・あし
 *
 * ながれ
 *   ゴールの ポール と テープが たつ → 女の子 と 男の子が スタートに ならぶ(女の子は どきどき)
 *   → 「どん!」男の子が 少し さきに とびだす。女の子は おくれて 「むむっ」
 *   → ぐんぐん おいかけて、ならんで、ゴール まぎわで 女の子が ぬく
 *   → 女の子の むねが テープを ぷつん ときる。りょううでを ひろげて「やったー!」(紙ふぶき)
 *   → 男の子は くやしがるが、すぐ 笑って はくしゅ
 *   → ほね が ひかって、絵が うすくなり、字「競」が のこる
 *
 * はしりは runDepth()(足あと を 先に きめるので 足は すべらない)。ふたりは 手まえへ むかう 2本の レーン。
 * 人は Person。はちまき だけ ここで 描く(あたまに つける もの)。
 */
import type { ReactNode } from 'react'
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles, Star } from '../sceneParts'
import { Backdrop, ByDepth, GoalPole, GoalTape, HANG_ARM, LOOKS, mixLimb, Path, Person, personRig, runDepth, Sweat, type DepthRunPlan } from '../sceneFigures'

const CHAR = '競'

const TRACK = '#d9a07c'
const TAPE = '#ff5d73'

/** くぎり の時間(秒) */
const GO = 1.9
const BREAK = 5.3
const INK = 7.0
const DONE = 10.4
const DURATION = 11

/** ゴール: ポール 2本 の x、あしもと、てっぺん。テープ は ふたりの むね の たかさ */
const POLE_XS = [13, 96] as const
const POLE_BASE = 97
const POLE_TOP = 40
const TAPE_LEFT = [14, 54] as const
const TAPE_RIGHT = [95, 54] as const

const GIRL_LOOK = { ...LOOKS.girl, top: '#ff7a8a', bottom: '#3e5c86', sleeves: 'short' } as const
const BOY_LOOK = { ...LOOKS.boy, hair: '#3a2a22', top: '#4f9be0', bottom: '#34507a', sleeves: 'short' } as const

/** 女の子(主役): 左の レーン。ちょっと おくれて とびだし、あとから おいついて ぬく */
const GIRL_RUN: DepthRunPlan = { from: [32, 72], to: [32, 96], start: GO + 0.1, end: BREAK, height: 38, toHeight: 60, stride: 26 }
/** 男の子: 右の レーン。さきに とびだすが、ゴールには 少し おそく つく */
const BOY_RUN: DepthRunPlan = { from: [76, 72], to: [76, 95.5], start: GO - 0.15, end: BREAK + 0.3, height: 38, toHeight: 59, stride: 26 }

/* ───────── 場所 ───────── */

/** かけっこの みち、スタートの 白い線、ゴールの しろくろ もよう */
function Track() {
  return (
    <>
      <Path near={[55, 110, 82]} far={[54, 69, 40]} color={TRACK} />
      <path d="M22 73 L88 73" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      {Array.from({ length: 20 }, (_, i) =>
        [0, 1].map((row) => <rect key={`${i}-${row}`} x={13 + i * 4.2} y={94.6 + row * 2.2} width="4.2" height="2.2" fill={(i + row) % 2 === 0 ? '#3a3a3a' : '#ffffff'} />),
      )}
    </>
  )
}

/** ゴールの ポール2本 と テープ。女の子の むねで おされて のび、BREAK で ぷつん と きれる */
function Goal({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.7)
  const show = span(t, 0.35, 0.8)
  const pull = span(t, BREAK - 0.6, BREAK, easeOut)
  return (
    <>
      {POLE_XS.map((x) => (
        <GoalPole key={x} x={x} base={POLE_BASE} top={POLE_TOP} grow={rise} width={2.6} />
      ))}
      {t < BREAK ? (
        <GoalTape a={TAPE_LEFT} b={TAPE_RIGHT} pull={[-6 * pull, 4 * pull]} show={show} width={2.4} />
      ) : (
        <GoalTape a={TAPE_LEFT} b={TAPE_RIGHT} cut={span(t, BREAK, BREAK + 0.5, easeOut)} width={2.4} />
      )}
    </>
  )
}

/** ゴールした しゅんかんの 紙ふぶき */
function Confetti({ t }: SceneProps) {
  const p = t - BREAK
  if (p <= 0 || p > 1.8) return null
  const pieces = [
    { vx: -26, vy: -26, spin: 300, color: TAPE },
    { vx: -14, vy: -34, spin: -240, color: '#ffd24a' },
    { vx: -4, vy: -38, spin: 200, color: '#7cc4f2' },
    { vx: 7, vy: -33, spin: -320, color: TAPE },
    { vx: 17, vy: -36, spin: 260, color: '#8bd69a' },
    { vx: 27, vy: -27, spin: -200, color: '#ffd24a' },
    { vx: 33, vy: -18, spin: 340, color: '#7cc4f2' },
    { vx: -33, vy: -17, spin: -280, color: '#8bd69a' },
  ]
  return (
    <g opacity={1 - span(p, 1.2, 1.8)}>
      {pieces.map((piece, i) => (
        <rect key={i} x="-1.6" y="-0.9" width="3.2" height="1.8" rx="0.4" fill={piece.color} transform={`translate(${34 + piece.vx * p} ${46 + piece.vy * p + 24 * p * p}) rotate(${piece.spin * p})`} />
      ))}
    </g>
  )
}

/** はちまき(あたまの まんなか が 0,0、半径 1。正面)。flutter で 後ろの しっぽ が ゆれる */
function Headband({ color, flutter }: { readonly color: string; readonly flutter: number }): ReactNode {
  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      <path d="M-0.98 -0.12 Q0 -0.6 0.98 -0.12" strokeWidth="0.3" />
      <g transform={`rotate(${flutter} -0.98 -0.1)`}>
        <path d="M-0.98 -0.1 Q-1.25 0.3 -1.1 0.8" strokeWidth="0.3" />
      </g>
    </g>
  )
}

/** ならんで はしる あいだ、ふたりの よこを ながれる かぜの すじ */
function WindStreaks({ t, x, y, scale, side }: { readonly t: number; readonly x: number; readonly y: number; readonly scale: number; readonly side: 1 | -1 }) {
  const on = during(t, GO + 0.5, BREAK - 0.1, 0.3) * 0.7
  return (
    <g opacity={on} stroke="#c58763" strokeWidth="1.4" strokeLinecap="round">
      {[0.25, 0.5, 0.75].map((k, i) => {
        const slide = (t * 28 + i * 5) % 10
        return <path key={k} d={`M${x + side * (20 * scale + slide)} ${y - k * 84 * scale} h${side * (7 - slide * 0.3)}`} />
      })}
    </g>
  )
}

/* ───────── 場面 ───────── */

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 20)
  const appear = span(t, 0.5, 0.8)
  const spread = { swing: 95, bend: 4 }

  const girl = runDepth(t, GIRL_RUN)
  const boy = runDepth(t, BOY_RUN)
  const girlDone = t >= BREAK
  const boyDone = t >= BREAK + 0.35
  const girlJoy = span(t, BREAK + 0.1, BREAK + 0.6, backOut)
  const boyClap = span(t, BREAK + 1.5, BREAK + 1.8)
  const girlCheer = { leftArm: mixLimb(HANG_ARM, spread, girlJoy), rightArm: mixLimb(HANG_ARM, spread, girlJoy) }
  const hop = Math.sin(span(t, BREAK + 0.1, BREAK + 0.7) * Math.PI) * 3
  // 男の子は ゴールして がっくり → すぐ 笑って うでを 小さく ふる
  const boyPose = boyDone ? { leftArm: mixLimb(HANG_ARM, { swing: 40, bend: 50 }, boyClap), rightArm: mixLimb(HANG_ARM, { swing: 40, bend: 50 }, boyClap) } : boy.pose
  const wind = t < GO ? 0 : span(t, GO, GO + 0.6)

  // 顔: 女の子は どきどき → むむっ → 力いっぱい → 大よろこび。男の子は にやり → 力いっぱい → くやしい → 笑う
  const girlFace = girlDone ? 'joy' : t >= GO ? 'strain' : 'worried'
  const boyFace = boyDone ? (t >= BREAK + 1.5 ? 'smile' : 'sad') : t >= GO - 0.15 ? 'strain' : 'smile'
  const boyHead = personRig({ ...boy, pose: {} }).world.head

  const go = during(t, GO - 0.05, GO + 0.5, 0.15)
  const flash = span(t, BREAK - 0.12, BREAK + 0.5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06

  // 地面に 立つ もの は 足もと の y の じゅん。テープ は きれる まえ は ふたりの まえ、きれた あと は うしろ
  const items = [
    {
      key: 'boy',
      z: boy.y,
      node: (
        <Layer opacity={appear}>
          <WindStreaks t={t} x={boy.x} y={boy.y} scale={boy.height / 84} side={1} />
          <Person {...boy} look={BOY_LOOK} face={boyFace} pose={boyPose} headwear={<Headband color="#ffffff" flutter={wave(t, 0.3) * 8 * wind} />} />
        </Layer>
      ),
    },
    {
      key: 'girl',
      z: girl.y,
      node: (
        <Layer opacity={appear}>
          <WindStreaks t={t} x={girl.x} y={girl.y} scale={girl.height / 84} side={-1} />
          <Person {...girl} look={GIRL_LOOK} face={girlFace} lift={girl.lift + hop} pose={girlDone ? girlCheer : girl.pose} headwear={<Headband color="#e8534a" flutter={wave(t, 0.25) * 10 * wind} />} />
        </Layer>
      ),
    },
    { key: 'goal', z: t < BREAK ? 200 : 0, node: <Goal t={t} /> },
  ]

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 9]} tufts={[]} />
        <Track />
        <ByDepth items={items} />
        <Sweat t={t} x={boyHead[0] - 9} y={boyHead[1] - 2} show={during(t, BREAK + 0.45, BREAK + 1.5, 0.3) * appear} />
        {/* 「どん!」: はしりだす ところの ぴかっ */}
        <g opacity={go}>
          <Star cx={54} cy={66} r={4 + go * 2} color="#ffd24a" spin={go * 90} />
          <Star cx={65} cy={63} r={2.6} color="#ffffff" spin={20} />
        </g>
        {/* ゴール! むねが テープを きる ひかり */}
        <g opacity={flash * (1 - flash) * 4}>
          <Star cx={32} cy={56} r={6 * flash + 1} color="#ffd24a" spin={flash * 120} />
          <Star cx={42} cy={52} r={3} color="#ffffff" spin={40} />
        </g>
        <Confetti t={t} />
        <Sparkles cx={34} cy={46} progress={span(t, BREAK, BREAK + 0.8)} reach={24} count={8} />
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
    { at: 0, label: 'ゴールの ポールと テープが たつ', sound: 'pop' },
    { at: 1.0, label: 'ふたりが スタートに ならぶ。どきどき' },
    { at: GO, label: 'どん! 男の子が さきに とびだす', sound: 'pop' },
    { at: 3.6, label: '女の子が おいかけて、ならぶ' },
    { at: BREAK, label: '女の子が さきに テープを きる', sound: 'stroke' },
    { at: BREAK + 0.9, label: 'りょううでを ひろげて、やったー!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '競 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
