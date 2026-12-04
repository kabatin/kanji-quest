/*
 * 皿(さら): あしの ついた おおきな おさらに、ごちそうが もりつけられる。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … おさらの ふち と がわ(うつわ の かたち)
 *   3・4画目   … おさらの 2本の あし(たかつき の あし)
 *   5画目(一)  … おさらを のせる 台(ちゃぶ台の いた)
 *   (ごちそうは おさらの 上。字の 外がわ に ちいさく 出るだけ)
 *
 * ながれ
 *   台と おさらが ぽん と 出る → おなかを すかせた 子が おさらを みて しょんぼり
 *   → おかあさんが かごを もって あるいてくる → ごちそうを おさらに のせる(子は びっくり)
 *   → 子が 大よろこびで ぴょんぴょん、おかあさんは にっこり かえっていく
 *   → ほね が ひかって、絵が うすくなり、字「皿」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, CLOTHES, Hearts, holdPose, LOOKS, PALETTE, Person, Sigh, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '皿'

/** くぎり の時間(秒) */
const KID = 0.5
const WALK_IN = 1.2
const ARRIVE = 2.8
/** ごちそうを のせる(1つめ) */
const SERVE = 3.2
const SERVE_GAP = 0.3
const FLIGHT = 0.7
/** おかあさん かえる */
const TURN = 5.0
const WALK_OUT = 5.3
const LEFT = 6.3
const INK = 6.8
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** 台の いたの たかさ(5画目) */
const TABLE_Y = 78.4
/** 子の あしもと(台の みぎ はし のそば) */
const KID_X = 95
const KID_HEIGHT = 40
/** おかあさんが とまる ところ */
const MOM_X = 10
const MOM_HEIGHT = 50
const BASKET_COLORS = ['#e0504a', '#f2b84b', '#8bd69a'] as const

const BOWL = '#f6f2ea'
const BOWL_SHADE = '#d9d2c4'
const BOWL_RIM = '#5f8fd1'

/** ごちそう: ねらう ばしょ・かたち・おさらの 上での 高さ */
const FOODS = [
  { to: [38, 31], kind: 'apple' },
  { to: [70, 31], kind: 'rice' },
  { to: [54, 27], kind: 'fish' },
  { to: [54, 18], kind: 'apple' },
] as const

type FoodKind = (typeof FOODS)[number]['kind']

/** ごちそう 1つ(x, y は まんなか) */
function Food({ kind, x, y }: { readonly kind: FoodKind; readonly x: number; readonly y: number }) {
  if (kind === 'apple') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r="6" fill="#e0504a" />
        <circle cx="-2" cy="-2" r="2" fill="#f58a7c" />
        <path d="M0 -5.6 Q1 -8.4 3.4 -9" fill="none" stroke="#7a5a3a" strokeWidth="1" strokeLinecap="round" />
        <path d="M1.4 -7 Q4 -9.6 6.4 -7.4 Q3.6 -6 1.4 -7 Z" fill={PALETTE.leaf} />
      </g>
    )
  }
  if (kind === 'rice') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path d="M0 -7.4 Q2 -6 6.4 4 Q7.6 6.6 4.6 6.8 H-4.6 Q-7.6 6.6 -6.4 4 Q-2 -6 0 -7.4 Z" fill="#fffdf6" />
        <path d="M-4.4 2.2 H4.4 L5.4 6.8 H-5.4 Z" fill="#2f3a35" />
        <circle cx="-1.6" cy="-1.2" r="0.7" fill="#333" />
        <circle cx="1.6" cy="-1.2" r="0.7" fill="#333" />
      </g>
    )
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 0 Q-2 -6 5 -2 L9 -5.6 L9 5.6 L5 2 Q-2 6 -8 0 Z" fill="#8fb8d8" />
      <path d="M-8 0 Q-2 1 5 -2 L5 2 Q-2 6 -8 0 Z" fill="#c9e0ee" />
      <circle cx="-4.6" cy="-0.8" r="0.9" fill="#333" />
    </g>
  )
}

/** かごの 中身が とびだして おさらへ。ふわっと 山なりに とぶ */
function foodFlight(t: number, i: number, from: readonly [number, number]): { readonly x: number; readonly y: number; readonly p: number } {
  const start = SERVE + i * SERVE_GAP
  const p = span(t, start, start + FLIGHT, easeInOut)
  const [tx, ty] = FOODS[i].to
  return { x: from[0] + (tx - from[0]) * p, y: from[1] + (ty - from[1]) * p - Math.sin(p * Math.PI) * 16, p }
}

/** 台(5画目 が いた、あし 2本)。ぽん と 出る */
function Table({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={pop} origin={[54, GROUND]}>
      <ellipse cx="54" cy="97.6" rx="42" ry="2.4" fill="#000000" opacity="0.1" />
      {[17, 84].map((x) => (
        <rect key={x} x={x - 2.2} y={TABLE_Y} width="4.4" height={GROUND - TABLE_Y + 0.6} rx="1" fill={PALETTE.barkDark} />
      ))}
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.4} />
    </Layer>
  )
}

/** おさら(1・2画目 が うつわ、3・4画目 が あし) */
function Plate({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  return (
    <Layer scale={grow} origin={[54, TABLE_Y]}>
      {/* あし 2本 */}
      <Bone char={CHAR} n={3} color={BOWL_SHADE} width={4.6} />
      <Bone char={CHAR} n={4} color={BOWL_SHADE} width={4.6} />
      {/* うつわ: ふち から まるく ふくらむ あさい おわん */}
      <path d="M22 31.4 H86 Q86 51 54 52 Q22 51 22 31.4 Z" fill={BOWL} />
      <path d="M26 41 Q32 49.4 54 50.4 Q76 49.4 82 41 Q70 47.4 54 47.4 Q38 47.4 26 41 Z" fill={BOWL_SHADE} />
      <path d="M22 31.4 H86 Q86.4 34.2 86 36.4 H22 Q21.6 34.2 22 31.4 Z" fill={BOWL_RIM} />
    </Layer>
  )
}

/** 子の おなかの 音「ぐう」: おなかの まえで ちいさな はずみ */
function Tummy({ t }: SceneProps) {
  const show = during(t, KID + 0.9, ARRIVE - 0.2, 0.2)
  if (show <= 0) return null
  const p = (t - KID) % 0.9
  return (
    <g opacity={show * 0.9} fill="none" stroke="#c98a4a" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${KID_X - 11} 71 q-2 ${1 + p * 2} 0 ${3 + p * 2}`} />
      <path d={`M${KID_X - 14} 69 q-2.4 ${1.4 + p * 2} 0 ${4 + p * 2}`} />
    </g>
  )
}

/** 主役の 子。はじめは しょんぼり、ごちそうで ぴょんぴょん */
function Kid({ t }: SceneProps) {
  const pop = span(t, KID, KID + 0.5, backOut)
  if (pop <= 0) return null
  const lastFood = SERVE + (FOODS.length - 1) * SERVE_GAP + FLIGHT
  const face: Expression = t < WALK_IN + 0.6 ? 'worried' : t < SERVE + 0.6 ? 'surprised' : t < lastFood - 0.2 ? 'smile' : 'joy'
  const glad = span(t, lastFood - 0.1, lastFood + 0.15)
  const hop = Math.abs(wave(t - lastFood, 0.55)) * 3 * during(t, lastFood, TURN + 1.2, 0.2)
  // はじめは おなかに 手、よろこぶと りょうてを あげる
  const hungry = 1 - span(t, ARRIVE, ARRIVE + 0.4)
  const rightArm = hungry > 0.5 ? { to: [KID_X - 4, 69] as const } : { swing: 150 * glad + 12, bend: 12 }
  const leftArm = { swing: 150 * glad + 10, bend: 10 }
  const gaze = t < WALK_IN ? -0.4 : -0.9
  return (
    <Layer scale={pop} origin={[KID_X, GROUND]}>
      <Person x={KID_X} y={GROUND} facing="front" build="child" height={KID_HEIGHT} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} face={face} gaze={gaze} lift={hop} pose={{ rightArm, leftArm, head: t < ARRIVE ? 4 : 0 }} />
    </Layer>
  )
}

/** おかあさん: かごを もって あるいてきて、ごちそうを おさらに のせ、にっこり かえる */
function Mom({ t }: SceneProps) {
  if (t < WALK_IN || t > LEFT) return null
  const walkIn = walk(t, { from: -22, to: MOM_X, start: WALK_IN, end: ARRIVE, build: 'adult', height: MOM_HEIGHT, armSwing: 8 })
  const walkOut = walk(t, { from: MOM_X, to: -26, start: WALK_OUT, end: LEFT, build: 'adult', height: MOM_HEIGHT, armSwing: 8 })
  const plan = t < TURN ? walkIn : t < WALK_OUT ? { ...walkIn, ...turnAround(t, TURN, 'right', 'left') } : walkOut
  const place = { ...plan, y: GROUND }
  const hold = holdPose(place, 'chest', 11)
  const emptied = t > SERVE + FOODS.length * SERVE_GAP
  const lean = 6 * during(t, SERVE - 0.2, TURN - 0.2, 0.3)
  return (
    <Person
      {...place}
      look={LOOKS.woman}
      face={t < SERVE ? 'normal' : 'smile'}
      pose={{ ...place.pose, ...hold.pose, torso: (place.pose.torso ?? 0) + lean }}
      held={<Basket x={hold.at[0]} y={hold.at[1]} width={11} items={emptied ? [] : BASKET_COLORS} />}
    />
  )
}

/** かごの 位置(おかあさんが とまった ところ)から ごちそうが とぶ */
function Foods({ t }: SceneProps) {
  const from: readonly [number, number] = [MOM_X + 12, 62]
  return (
    <>
      {FOODS.map((food, i) => {
        const f = foodFlight(t, i, from)
        if (f.p <= 0) return null
        const size = f.p < 1 ? 0.7 + 0.3 * f.p : 1 + Math.sin(span(t, SERVE + i * SERVE_GAP + FLIGHT, SERVE + i * SERVE_GAP + FLIGHT + 0.25) * Math.PI) * 0.12
        return (
          <Layer key={i} scale={size} origin={[f.x, f.y]}>
            <Food kind={food.kind} x={f.x} y={f.y} />
          </Layer>
        )
      })}
    </>
  )
}

/** ごちそうの ゆげ */
function Steam({ t }: SceneProps) {
  const show = span(t, SERVE + 1.6, SERVE + 2.2)
  if (show <= 0) return null
  return (
    <g opacity={0.7 * show * (1 - span(t, INK - 0.3, INK))} fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round">
      {[44, 62].map((x, i) => {
        const p = ((t * 0.7 + i * 0.5) % 1)
        return <path key={x} d={`M${x} ${12 - p * 5} q-2.4 -3 0 -6 q2.4 -3 0 -6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Table t={t} />
        <Layer opacity={span(t, SERVE - 0.05, SERVE + 0.05)}>
          <Foods t={t} />
        </Layer>
        <Plate t={t} />
        <Steam t={t} />
        <Kid t={t} />
        <Tummy t={t} />
        <Mom t={t} />
        <Sigh x={KID_X - 8} y={50} p={span(t, KID + 0.6, ARRIVE - 0.4, easeOut)} show={during(t, KID + 0.6, ARRIVE - 0.4, 0.2)} />
        <Hearts t={t} x={KID_X - 6} y={44} show={during(t, SERVE + 1.4, TURN + 1.4, 0.3)} />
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
    { at: 0, label: '台と あしの ついた おさらが ぽん と 出る', sound: 'pop' },
    { at: KID, label: 'おなかを すかせた 子が しょんぼり' },
    { at: WALK_IN, label: 'おかあさんが かごを もって くる' },
    { at: SERVE, label: 'ごちそうを おさらに もりつける', sound: 'pop' },
    { at: SERVE + 1.6, label: '子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '皿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
