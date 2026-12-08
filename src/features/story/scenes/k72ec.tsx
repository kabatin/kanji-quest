/*
 * 独(ひとり): 子犬が おかあさんから はなれて、ひとりで ちょうちょ(むし)を おいかける。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(けものへん) … 子犬。1画目 = みみ、2画目 = せなか から むね の まるみ、3画目 = まえあし
 *                          (子犬は ひだりがわ、ちょうちょ の まえ あたりに いる)
 *   4〜9画目(虫)        … ちょうちょ(むし)。はねの 広がり と からだ の たて線が みぎがわ に のる
 *   (画の 線は 絵の「だいたい の 場所・向き」。犬 や むし の 形は 本物 の まま 描く)
 *
 * ながれ
 *   おかあさん犬の そばで 子犬が ぼんやり → ちょうちょ が ひらひら とんでくる
 *   → 子犬が「はっ」と 気づいて 立ちあがる → おかあさん から はなれて、ひとりで 追いかける
 *   → ぴょん と とびつく(ちょうちょ は ひらり と にげる)→ 子犬は うれしそう、おかあさん は みまもる
 *   → ほね が ひかって、絵が うすくなり、字「独」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, mixColor, Notice, shade } from '../sceneFigures'

const CHAR = '独'

/** くぎり の時間(秒) */
const BUTTERFLY = 1.3
const NOTICE = 2.0
const CHASE = 2.5
const POUNCE = 4.6
const HAPPY = 5.5
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 93
/** おかあさん犬 と 子犬 の 大きさ(犬 の からだ の 長さ に かける) */
const MOTHER_SIZE = 1.3
const PUP_SIZE = 0.95
const MOTHER_X = 21
const PUP_START_X = 61
const PUP_END_X = 75

type Mood = 'calm' | 'alert' | 'joy'

interface DogProps {
  readonly x: number
  readonly y: number
  readonly size: number
  readonly coat: string
  readonly patch: string
  /** 足の ふり(ラジアン)。ぜんぶ 0 で 立っている */
  readonly phase: number
  /** 足を うごかす 度合い(0 〜 1) */
  readonly run: number
  /** あたまを 上げる 度合い(0 〜 1) */
  readonly up: number
  /** とびあがる ときの 足の のび(0 〜 1) */
  readonly stretch: number
  readonly lift: number
  readonly mood: Mood
  readonly wag: number
  /** 子犬は あたまが 大きい */
  readonly headScale: number
}

/** 犬の あし 1本。つけね から 長さ 8 の まま 角度 だけ かわる(のびたり ちぢんだり しない) */
function Leg({ hipX, angle, lift, color }: { readonly hipX: number; readonly angle: number; readonly lift: number; readonly color: string }) {
  const px = hipX + Math.sin(angle) * 8
  const py = -8 + 8 * Math.cos(angle) - lift
  return (
    <>
      <line x1={hipX} y1="-8" x2={px} y2={py} stroke={color} strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx={px + 0.7} cy={py - 0.2} rx="2.5" ry="1.6" fill={color} />
    </>
  )
}

/** 犬(よこむき・みぎむき)。x は からだ の まんなか、y は 地面 */
function Dog({ x, y, size, coat, patch, phase, run, up, stretch, lift, mood, wag, headScale }: DogProps) {
  const dark = shade(coat, 0.28)
  // ふつうの 走り: たいかく線 の あし が いっしょ に うごく。とびあがる ときは まえ が のび、うしろ が のびる
  const swing = (shift: number) => {
    return Math.sin(phase + shift) * 0.7 * run * (1 - stretch)
  }
  const reach = (front: boolean) => (front ? 0.75 : -0.75) * stretch
  const raise = (shift: number) => Math.max(0, Math.cos(phase + shift)) * 1.8 * run
  const frontNear = swing(0) + reach(true)
  const frontFar = swing(Math.PI) + reach(true)
  const hindNear = swing(Math.PI) + reach(false)
  const hindFar = swing(0) + reach(false)
  const earUp = mood === 'alert' ? -38 : mood === 'joy' ? -14 : 0
  const headTurn = -up * 26
  return (
    <g transform={`translate(${x} ${y - lift}) scale(${size})`}>
      <ellipse cx="1" cy={lift / size + 0.8} rx="13" ry="2.2" fill="#000000" opacity={0.12 * Math.max(0.3, 1 - lift / 14)} />
      {/* むこうがわ の あし */}
      <g opacity="0.95">
        <Leg hipX={5} angle={frontFar} lift={raise(Math.PI)} color={dark} />
        <Leg hipX={-6} angle={hindFar} lift={raise(0)} color={dark} />
      </g>
      {/* しっぽ(ふる) */}
      <g transform={`rotate(${wave(wag, 0.32) * 22} -9.5 -11)`}>
        <path d="M-9.5 -11 Q-14.5 -12.5 -13.4 -18.6" fill="none" stroke={coat} strokeWidth="2.8" strokeLinecap="round" />
      </g>
      {/* どう */}
      <ellipse cx="0" cy="-10.5" rx="10.6" ry="5.8" fill={coat} />
      <ellipse cx="-3" cy="-13" rx="4.6" ry="2.6" fill={patch} />
      {/* てまえ の あし */}
      <Leg hipX={6.5} angle={frontNear} lift={raise(0)} color={coat} />
      <Leg hipX={-5} angle={hindNear} lift={raise(Math.PI)} color={coat} />
      {/* くび と あたま。くび の つけね(8, -12)を じくに 上を むく */}
      <g transform={`rotate(${headTurn} 8 -12)`}>
        <ellipse cx="8.4" cy="-13" rx="4" ry="4.4" fill={coat} />
        <g transform={`translate(8 -12) scale(${headScale}) translate(-8 12)`}>
          <circle cx="12" cy="-16" r="4.8" fill={coat} />
          <ellipse cx="16.6" cy="-14.6" rx="3.5" ry="2.5" fill={mixColor(coat, '#ffffff', 0.35)} />
          <circle cx="19.6" cy="-15.4" r="1.05" fill="#3a2a22" />
          <circle cx="13.6" cy="-17" r="0.85" fill="#3a2a22" />
          {mood === 'joy' ? (
            <>
              <path d="M15.2 -12.6 Q17.4 -11.2 19 -12.8" fill="none" stroke="#3a2a22" strokeWidth="0.55" strokeLinecap="round" />
              <ellipse cx="17.2" cy="-11" rx="1.3" ry="1.7" fill="#f07f9e" />
            </>
          ) : (
            <path d="M15.2 -12.8 Q17.2 -12 19 -13.2" fill="none" stroke="#3a2a22" strokeWidth="0.55" strokeLinecap="round" />
          )}
          {/* みみ: ふだんは たれる、気づくと ぴんと 立つ */}
          <g transform={`rotate(${earUp} 10.4 -19.4)`}>
            <path d="M10.4 -19.8 Q5.8 -19 6.4 -12.4 Q10.6 -12.6 12.6 -17.4 Z" fill={dark} />
          </g>
        </g>
      </g>
    </g>
  )
}

/** ちょうちょ の とぶ 道(ひらひら ゆれながら、子犬 の すこし 先 を にげる) */
function butterflyAt(t: number): readonly [number, number] {
  const wiggleX = Math.sin(t * 5.2) * 2.2
  const wiggleY = Math.sin(t * 7.1) * 2.6
  if (t < NOTICE + 0.3) {
    return [mix(t, BUTTERFLY, NOTICE + 0.3, 104, 88) + wiggleX, mix(t, BUTTERFLY, NOTICE + 0.3, 40, 62) + wiggleY]
  }
  if (t < POUNCE) {
    // おいかけっこ: 子犬 の すこし 先、おなじ たかさ くらい を ふらふら
    return [mix(t, NOTICE + 0.3, POUNCE, 88, 86, easeInOut) + wiggleX, 62 + Math.sin(t * 2.2) * 6 + wiggleY]
  }
  // とびつかれて、ひらり と 上へ にげる
  return [mix(t, POUNCE, HAPPY + 0.6, 86, 90, easeOut) + wiggleX, mix(t, POUNCE, HAPPY + 0.6, 62, 36, easeOut) + wiggleY]
}

function Mother({ t }: SceneProps) {
  const watching = span(t, NOTICE, CHASE + 0.4)
  return (
    <>
      <Dog
        x={MOTHER_X}
        y={GROUND}
        size={MOTHER_SIZE}
        coat="#d9a35f"
        patch="#c28845"
        phase={0}
        run={0}
        up={0.15 + watching * 0.2}
        stretch={0}
        lift={0}
        mood={t >= POUNCE ? 'joy' : 'calm'}
        wag={t}
        headScale={1}
      />
      <Hearts t={t} x={MOTHER_X + 16} y={GROUND - 30} show={during(t, HAPPY - 0.2, INK + 0.4, 0.3)} />
    </>
  )
}

function Puppy({ t }: SceneProps) {
  const run = during(t, CHASE, POUNCE, 0.15)
  const x = mix(t, CHASE, POUNCE - 0.1, PUP_START_X, PUP_END_X, easeInOut)
  // とびつき: 2回 ぴょん(うれしくて また ぴょん)
  const hop1 = Math.sin(span(t, POUNCE, POUNCE + 0.55) * Math.PI)
  const hop2 = Math.sin(span(t, HAPPY - 0.1, HAPPY + 0.5) * Math.PI) * 0.6
  const jump = Math.max(hop1, hop2)
  const noticed = during(t, NOTICE - 0.1, NOTICE + 0.5, 0.1)
  const up = Math.max(noticed * 0.6, jump, t >= HAPPY ? 0.5 : 0)
  const mood: Mood = t < NOTICE - 0.1 ? 'calm' : t < POUNCE ? 'alert' : 'joy'
  return (
    <>
      <Dog
        x={x}
        y={GROUND}
        size={PUP_SIZE}
        coat="#efc98a"
        patch="#d7ab68"
        phase={t * 15}
        run={run}
        up={up}
        stretch={jump}
        lift={jump * 9}
        mood={mood}
        wag={t * (mood === 'calm' ? 0.4 : 1.4)}
        headScale={1.3}
      />
      <Notice x={x + 16 * PUP_SIZE} y={GROUND - 30} r={5} show={during(t, NOTICE - 0.1, NOTICE + 0.45, 0.1)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const [bx, by] = butterflyAt(t)
  const fly = span(t, BUTTERFLY - 0.1, BUTTERFLY + 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Mother t={t} />
        <Puppy t={t} />
        <Layer opacity={fly}>
          <Butterfly x={bx} y={by} t={t} size={1.5} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'おかあさん犬の そばの 子犬', sound: 'pop' },
    { at: BUTTERFLY, label: 'ちょうちょ が とんでくる' },
    { at: NOTICE, label: '子犬が はっと 気づく', sound: 'pop' },
    { at: CHASE, label: 'ひとりで 追いかける' },
    { at: POUNCE, label: 'ぴょんと とびつく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '独 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
