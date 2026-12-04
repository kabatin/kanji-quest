/*
 * 坂(さか): 土の さかみちを、よいしょ よいしょと のぼる。
 *
 * ほね(画と絵の対応)  ※ 土 = つち、反 = がけ の ある 土の おか
 *   1画目(一)  … 道しるべの 矢じるし の いた(右の おかを さす)
 *   2画目(丨)  … 道しるべの はしら
 *   3画目(ノ)  … 右へ のぼる さかみち(子は この線の上を あるく)
 *   4画目(一)  … おかの てっぺん(平らな ところ)
 *   5画目(ノ)  … おかの がけ(上は がけの ふち、下は 土の そうの すじ)
 *   6・7画目   … 土の なかの いわの そう と、すなの そう
 *
 * ながれ
 *   土の おかが せりあがり、道しるべが たつ → 子が 土の かごを かかえて さかを のぼる
 *   (つかれて あせ。でも あきらめない)→ さかの うえに ついて ほっと ひといき
 *   → かごを かたむけて 土を あけると、花が ぽん と さく → うれしくて ぴょんぴょん
 *   → ほね が ひかって、絵が うすくなり、字「坂」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Flower, Hearts, holdPose, LOOKS, PALETTE, Person, Sigh, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '坂'

/** くぎり の時間(秒) */
const SIGN = 0.6
const START = 1.0
/** さかの うえに ついた */
const ARRIVE = 4.7
/** かごを かたむけて 土を あける */
const POUR = 5.3
const POUR_END = 6.1
/** 花が さく */
const BLOOM = 6.2
const INK = 7.8
const DONE = 11.0
const DURATION = 11.6

/** 土の いろ(PALETTE の 土 と ふかい 土) */
const EARTH = PALETTE.soil
const EARTH_DEEP = PALETTE.soilDark
const EARTH_LIGHT = '#c9955f'
const ROCK = '#8e8a84'

/** 子が とまる ところ(さかの うえ の 平らな ところ)の x */
const STOP_X = 39.5
const CHILD_HEIGHT = 32
/** 土を あける 先(さかの うえ の 平らな ところ) */
const HEAP_X = 46
const TERRACE_Y = 58.4

/** さかみち の 高さ: 3画目の 線を 左へ のばして、さいごは 平らに(3画目の 線: (11.4,73) → (37,60.5)) */
function groundY(x: number): number {
  if (x <= 37) return 73 - (x - 11.4) * 0.4883
  return Math.max(TERRACE_Y, 60.5 - (x - 37) * 0.17)
}

/** 土の おか ぜんたい(よこから 見た だんめん)。がけ は 5画目、てっぺん は 4画目 に そう */
const HILL_PATH =
  'M-6 82.2 L37 60.5 L49.2 58.4 L50.3 52.8 L51.5 43.3 L52.1 33.6 L51.4 27 L47.8 23.5 C55 23.2 80 20.3 91.3 19.3 L112 19 V112 H-6 Z'

/** 土の おか。下から せりあがる */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, easeOut)
  return (
    <Layer scaleY={0.3 + 0.7 * rise} origin={[54.5, 110]} opacity={Math.min(1, rise * 3)}>
      <path d={HILL_PATH} fill={EARTH} stroke={EARTH} strokeWidth="0.6" strokeLinejoin="round" />
      {/* 土の そう: 5画目の 下の ぶぶん(がけの ふち の かげ に つづく すじ) */}
      <Bone char={CHAR} n={5} color={EARTH_DEEP} width={1.8} />
      {/* 6画目: いわの そう / 7画目: すなの そう */}
      <Bone char={CHAR} n={6} color={ROCK} width={4.4} />
      <Bone char={CHAR} n={7} color={EARTH_LIGHT} width={3.6} />
      {/* 土の つぶ(小石) */}
      <g fill={EARTH_DEEP} opacity="0.55">
        <circle cx="16" cy="92" r="1.1" />
        <circle cx="28" cy="100" r="1.4" />
        <circle cx="96" cy="100" r="1.2" />
        <circle cx="100" cy="36" r="1.1" />
        <circle cx="68" cy="30" r="1" />
        <circle cx="60" cy="100" r="1.1" />
      </g>
      {/* くさ: さかみち(3画目)と てっぺん(4画目)、さかの うえ の 平らな ところ */}
      <Bone char={CHAR} n={3} color={PALETTE.leaf} width={3} />
      <Bone char={CHAR} n={4} color={PALETTE.leaf} width={3} />
      <path d="M-6 81.3 L11.4 73 M37 60.5 L49.2 58.4" fill="none" stroke={PALETTE.leaf} strokeWidth="3" strokeLinecap="butt" />
      {/* がけの ふち: 5画目の 上の ぶぶん の かげ(がけの 面 を 少し くらく) */}
      <path d="M49.2 58.4 L50.3 52.8 L51.5 43.3 L52.1 33.6 L51.4 27" fill="none" stroke={EARTH_DEEP} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
    </Layer>
  )
}

/** 道しるべ: はしら(2画目)と 矢じるしの いた(1画目)。いた は 右の おかを さす */
function Signpost({ t }: SceneProps) {
  const pop = span(t, SIGN, SIGN + 0.55, backOut)
  if (pop <= 0) return null
  return (
    <Layer scaleY={pop} scaleX={0.7 + 0.3 * Math.min(1, pop)} origin={[27, 66]}>
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.2} />
      {/* 1画目の 線の まわりに、右を さす 矢の かたちの いた */}
      <path d="M10.9 37.8 L33 35.3 L36.8 37.4 L33 40.3 L10.9 42.7 Z" fill={PALETTE.wood} stroke={PALETTE.barkDark} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M13 40.4 L31 38.2" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.5" strokeLinecap="round" opacity="0.6" />
      <circle cx="27" cy="18.9" r="2" fill={PALETTE.wood} />
    </Layer>
  )
}

/** かご の 土(かたむけると あける) */
const SOIL_LUMPS = [EARTH_DEEP, EARTH, EARTH_DEEP] as const

/** 子の 場所と かっこう。のぼる → ほっと する → あける → よろこぶ */
function childAt(t: number) {
  const w = walk(t, { from: -16, to: STOP_X, start: START, end: ARRIVE, build: 'child', height: CHILD_HEIGHT, armSwing: 6, step: CHILD_HEIGHT * 0.24 })
  const y = groundY(w.x)
  const climbing = w.moving
  const poured = t >= POUR + 0.35
  const face: Expression = t < ARRIVE - 0.4 ? 'strain' : t < POUR - 0.2 ? 'worried' : t < BLOOM ? 'smile' : 'joy'
  // さかを のぼる あいだは まえのめり。ついたら すこし のびる
  const lean = -(climbing ? 8 : mixLean(t))
  const place = { ...w, y, lean }
  const hold = holdPose(place, 'chest', 9)
  // よろこびの ぴょんぴょん(かごを もったまま)
  const hop = Math.abs(wave(t - BLOOM - 0.9, 0.5)) * 2.6 * during(t, BLOOM + 0.9, INK - 0.3, 0.15)
  return { w, y, hold, face, lean, poured, hop }
}

/** ついたあとの まえのめり(8 → 0) */
function mixLean(t: number): number {
  return 8 * (1 - span(t, ARRIVE, ARRIVE + 0.6, easeInOut))
}

/** 土を あけるときの かごの かたむき(0 → 1 → 0) */
function tip(t: number): number {
  return span(t, POUR, POUR + 0.5, easeInOut) * (1 - span(t, POUR_END - 0.3, POUR_END + 0.2, easeInOut))
}

function Child({ t }: SceneProps) {
  if (t < START - 0.3) return null
  const c = childAt(t)
  const [bx, by] = c.hold.at
  const tilt = tip(t)
  // かごの ふち(あける がわ) を じくに かたむける
  const rim: readonly [number, number] = [bx + 5, by - 3]
  const basket = (
    <Layer rotate={tilt * 55} origin={rim}>
      <Basket x={bx} y={by} width={9} items={c.poured ? [] : SOIL_LUMPS} />
    </Layer>
  )
  return (
    <Person
      {...c.w}
      y={c.y}
      lean={c.lean}
      lift={c.hop}
      look={LOOKS.boy}
      face={c.face}
      pose={{ ...c.w.pose, ...c.hold.pose, torso: c.w.moving ? 7 : 2 + tilt * 8, head: c.w.moving ? 8 : 0 }}
      held={basket}
    />
  )
}

/** かごから おちる 土の つぶと、たまった 土の やま */
function Soil({ t }: SceneProps) {
  const c = childAt(t)
  const flow = during(t, POUR + 0.3, POUR_END, 0.1)
  const heap = span(t, POUR + 0.4, POUR_END + 0.1, easeOut)
  const [bx, by] = c.hold.at
  return (
    <>
      {flow > 0 && (
        <g opacity={flow}>
          {[0, 0.33, 0.66].map((offset, i) => {
            const p = ((t - POUR + offset) % 0.5) / 0.5
            const x0 = bx + 9
            return <circle key={offset} cx={x0 + (HEAP_X - x0) * p + i} cy={by + (TERRACE_Y - 2 - by) * p * p} r="1.2" fill={i === 1 ? EARTH : EARTH_DEEP} />
          })}
        </g>
      )}
      {heap > 0 && (
        <Layer scale={heap} origin={[HEAP_X, TERRACE_Y]}>
          <path d={`M${HEAP_X - 6} ${TERRACE_Y + 0.4} Q${HEAP_X - 3} ${TERRACE_Y - 5.4} ${HEAP_X} ${TERRACE_Y - 5.6} Q${HEAP_X + 3} ${TERRACE_Y - 5.4} ${HEAP_X + 6} ${TERRACE_Y + 0.4} Z`} fill={EARTH_DEEP} />
          <path d={`M${HEAP_X - 3.4} ${TERRACE_Y - 2} Q${HEAP_X} ${TERRACE_Y - 4.6} ${HEAP_X + 3.2} ${TERRACE_Y - 2}`} fill="none" stroke={EARTH} strokeWidth="1.1" strokeLinecap="round" />
        </Layer>
      )}
    </>
  )
}

/** ひとやすみ の 小鳥(さかの うえを とおる) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 2.2, 5.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 120} y={9 + Math.sin(p * 7) * 2.2} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const c = childAt(t)
  const headX = c.w.x + (c.w.facing === 'left' ? -2 : 3)
  const headY = c.y - CHILD_HEIGHT - 1
  const bloom = span(t, BLOOM, BLOOM + 0.7)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop
          t={t}
          sun={[13, 13]}
          clouds={[
            [-2, 28, 0.9],
            [78, 8, 0.7],
          ]}
        />
        <Hill t={t} />
        <Signpost t={t} />
        <Songbird t={t} />
        <Soil t={t} />
        <Flower x={HEAP_X} y={TERRACE_Y - 4.6} grow={bloom} sway={wave(t, 2.2) * 4} size={0.9} />
        <Child t={t} />
        {/* のぼる あいだ の あせ、ついた ときの ためいき、花の あとの ハート */}
        <Sweat t={t} x={headX - 4} y={headY + 3} show={during(t, START + 0.8, ARRIVE - 0.2, 0.3)} />
        <Sigh x={headX + 1} y={headY + 12} p={span(t, ARRIVE, ARRIVE + 0.7, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={HEAP_X + 3} y={TERRACE_Y - 18} show={during(t, BLOOM + 0.6, INK - 0.3, 0.3)} />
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
    { at: 0, label: '土の おかが せりあがる', sound: 'pop' },
    { at: START, label: '土を もって さかを のぼる' },
    { at: ARRIVE, label: 'さかの うえに ついて ほっと する', sound: 'pop' },
    { at: POUR, label: '土を あける' },
    { at: BLOOM, label: '花が ぽん と さく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '坂 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
