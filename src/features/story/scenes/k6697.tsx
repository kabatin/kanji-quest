/*
 * 暗(くらい): お日さまが しずんで まっくら。音だけ きこえる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … 左の空の お日さま(しずんで いく ところ)。さいごに 字の「日」が 左に のこる
 *   5〜9画目(立) … 右の はらっぱで なく こおろぎの「音」(ひろがる 音の すじ・音ぷ)
 *   10〜13画目(日) … 音を きいて 耳に 手を あてる 子ども(字の 下がわ)
 *   ※ お日さまの 丸さ は そのまま。字の 四角には 重ねず、だいたい 同じ 場所(左の空)だけ そろえる。
 *
 * ながれ
 *   ゆうがた。男の子が あるいてきて、お日さまを みあげる
 *   → お日さまが しずんで、空も はらも まっくらに なる(星が ちらちら)
 *   → こまった 男の子(「?」・あせ)
 *   → リーン リーン と 音が する。はっと して 耳に 手を あてる
 *   → 音の ほうを さがして にっこり
 *   → ほね が ひかって、絵が うすくなり、字「暗」が のこる
 *
 * 人は Person。あるきは walk。お日さま・こおろぎ・音の すじ は ここで 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Question, Sweat, walk, type Limb } from '../sceneFigures'

const CHAR = '暗'

/** くぎり の時間(秒) */
const WALK_FROM = 0.4
const WALK_TO = 2.1
const SET_FROM = 1.8
const SET_TO = 4.3
const WORRY = 4.2
const SOUND = 5.3
const LISTEN = 5.6
const FOUND = 6.9
const INK = 7.5
const DONE = 10.4
const DURATION = 11

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44
/** お日さま の 場所(左の空) と 地平線 */
const SUN_X = 22
const SUN_R = 8
const SUN_TOP_Y = 36
const SUN_SET_Y = 100
const HORIZON = 77
/** こおろぎ の いる 場所(右の はら) */
const CRICKET_X = 80
const CRICKET_Y = 95

const HANG: Limb = { swing: 3, bend: 8 }
/** こまって 手を むねに あてる */
const WORRIED: Limb = { swing: 28, bend: 85 }

/** 時間の ながれ: 昼 → 夕方 → 夜 */
const timeOf = (t: number): number => mix(t, SET_FROM - 0.2, SET_TO + 0.2, 0, 2, easeInOut)

/** しずんで いく お日さま。地平線より 下は 見えない(丘の むこうへ かくれる) */
function SettingSun({ t }: SceneProps) {
  const p = span(t, SET_FROM, SET_TO, easeIn)
  const y = SUN_TOP_Y + (SUN_SET_Y - SUN_TOP_Y) * p
  const color = mixColor(PALETTE.sun, '#ff7a36', Math.min(1, p * 1.4))
  const glow = Math.max(0, 1 - span(t, SET_TO - 0.5, SET_TO + 0.2))
  return (
    <>
      <clipPath id="k6697-above-horizon">
        <rect x="-2" y="-2" width="113" height={HORIZON + 2} />
      </clipPath>
      <g clipPath="url(#k6697-above-horizon)" opacity={glow}>
        <circle cx={SUN_X} cy={y} r={SUN_R * 1.9} fill="#ffb15c" opacity={0.28 * p + 0.12} />
        <circle cx={SUN_X} cy={y} r={SUN_R} fill={color} />
      </g>
    </>
  )
}

/** こおろぎ(右むき で 羽を ふるわせて なく) */
function Cricket({ t }: SceneProps) {
  const pop = span(t, SOUND - 0.15, SOUND + 0.2, backOut)
  if (pop <= 0) return null
  const sing = t >= SOUND ? wave(t, 0.12) : 0
  const body = '#6b4a2b'
  return (
    <Layer scale={pop} origin={[CRICKET_X, CRICKET_Y]}>
      <ellipse cx={CRICKET_X} cy={CRICKET_Y + 1} rx="6" ry="1.2" fill="#000000" opacity="0.12" />
      {/* うしろあし */}
      <path d={`M${CRICKET_X + 2} ${CRICKET_Y - 2} L${CRICKET_X + 6} ${CRICKET_Y - 5} L${CRICKET_X + 8} ${CRICKET_Y}`} fill="none" stroke={body} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${CRICKET_X - 2} ${CRICKET_Y - 1} L${CRICKET_X - 3} ${CRICKET_Y + 0.6} M${CRICKET_X} ${CRICKET_Y - 1} L${CRICKET_X + 0.4} ${CRICKET_Y + 0.6}`} stroke={body} strokeWidth="0.8" strokeLinecap="round" />
      {/* からだ と あたま */}
      <ellipse cx={CRICKET_X + 1} cy={CRICKET_Y - 3} rx="5.4" ry="2.6" fill={body} />
      <circle cx={CRICKET_X - 4.6} cy={CRICKET_Y - 3.4} r="2" fill={body} />
      <circle cx={CRICKET_X - 5.3} cy={CRICKET_Y - 3.8} r="0.5" fill="#ffffff" />
      {/* しょっかく */}
      <path d={`M${CRICKET_X - 5.6} ${CRICKET_Y - 5} Q${CRICKET_X - 9} ${CRICKET_Y - 8} ${CRICKET_X - 11} ${CRICKET_Y - 7.4}`} fill="none" stroke={body} strokeWidth="0.5" strokeLinecap="round" />
      {/* はね(なくと ふるえる) */}
      <Layer rotate={sing * 7} origin={[CRICKET_X - 1, CRICKET_Y - 4.6]}>
        <ellipse cx={CRICKET_X + 1.4} cy={CRICKET_Y - 5} rx="4.6" ry="1.8" fill="#9a7345" />
      </Layer>
    </Layer>
  )
}

/** 音の すじ(こおろぎ から 子どもの ほうへ ひろがる)と 音ぷ */
function SoundWaves({ t }: SceneProps) {
  const show = during(t, SOUND, FOUND + 0.6, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.5, 1].map((offset) => {
        const p = ((t - SOUND + offset * 0.9) % 1.5) / 1.5
        if (p < 0) return null
        const r = 3 + p * 15
        const cx = CRICKET_X - 6
        const cy = CRICKET_Y - 5
        const a = 0.8
        return (
          <path
            key={offset}
            d={`M${(cx - Math.cos(a) * r).toFixed(2)} ${(cy - Math.sin(a) * r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${(cx - Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`}
            fill="none"
            stroke="#f2a93b"
            strokeWidth="1"
            strokeLinecap="round"
            opacity={1 - p}
          />
        )
      })}
      {[0, 1].map((i) => {
        const p = ((t - SOUND + i * 0.7) % 1.4) / 1.4
        if (p < 0) return null
        const nx = CRICKET_X - 2 + p * 4
        const ny = CRICKET_Y - 12 - p * 10
        return (
          <g key={i} opacity={Math.sin(p * Math.PI)} fill="#f07f9e">
            <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
          </g>
        )
      })}
    </g>
  )
}

/** ほし が ちらちら とおくで ひかる ほたる(まっくらな はらの にぎやかし) */
function Fireflies({ t }: SceneProps) {
  const show = span(t, SET_TO - 0.6, SET_TO + 0.6)
  if (show <= 0) return null
  return (
    <g fill="#e8f58a" opacity={show}>
      {[[60, 82, 0], [96, 88, 2], [14, 90, 4]].map(([x, y, ph]) => {
        const glow = 0.5 + 0.5 * wave(t, 1.8, ph)
        return <circle key={`${x}:${y}`} cx={x + wave(t, 3.2, ph) * 2} cy={y + wave(t, 2.6, ph) * 1.5} r={0.7 + glow * 0.5} opacity={0.35 + glow * 0.6} />
      })}
    </g>
  )
}

/** 男の子。あるいてきて、お日さまを みあげ、くらくて こまり、音に 耳を すます */
function kidAt(t: number) {
  const w = walk(t, { from: -8, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const sunUp = t < SET_TO
  const worry = span(t, WORRY, WORRY + 0.4, easeOut)
  const dark = t >= WORRY && t < SOUND
  const base = { ...w, y: GROUND, look: LOOKS.boy, hairSway: 0 }
  // みみ の 近く(あたま の まんなか の すこし した)へ 手を あてる
  const ear: Limb = { swing: 38, bend: 150 }
  const listen = span(t, LISTEN, LISTEN + 0.35, easeInOut) * (1 - span(t, FOUND + 0.3, FOUND + 0.7))
  const near = mixLimb(mixLimb(HANG, WORRIED, worry * (1 - span(t, SOUND, SOUND + 0.2))), ear, listen)
  const mood = t >= FOUND ? 'smile' : t >= SOUND ? 'surprised' : dark ? 'worried' : 'smile'
  // お日さま が しずむ ほうを みあげる(あたま を 上へ)。こまった ときは うつむく
  const tilt = -10 * span(t, WALK_TO, WALK_TO + 0.3) * (sunUp ? 1 : 0)
  const headTilt = t < SET_TO ? tilt : mix(t, WORRY, WORRY + 0.4, 0, 6) * (1 - span(t, SOUND, SOUND + 0.2)) - listen * 3
  return {
    ...base,
    face: mood,
    gazeY: t < WALK_TO ? 0 : sunUp ? -0.8 : dark ? 0.6 : 0,
    pose: t < WALK_TO ? w.pose : { leftArm: near, rightArm: HANG, head: headTilt, torso: dark ? 4 : 0 },
  } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} moon={null} time={timeOf(t)} clouds={[[94, 22, 0.8]]} tufts={[6, 36, 96]} />
        <SettingSun t={t} />
        <Fireflies t={t} />
        <Cricket t={t} />
        <SoundWaves t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, WORRY + 0.2, SOUND - 0.1, 0.2)} />
          <Question x={head[0] + 4} y={head[1] - 10} show={during(t, WORRY + 0.3, SOUND - 0.1, 0.2)} t={t} />
          <Notice x={head[0] + 1} y={head[1] - 6} r={9} show={during(t, SOUND, SOUND + 0.7, 0.15)} dir={1} />
        </Layer>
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
    { at: 0, label: 'ゆうがた。男の子が あるいてくる', sound: 'pop' },
    { at: SET_FROM, label: 'お日さまが しずんで いく' },
    { at: WORRY, label: 'まっくら。こまった' },
    { at: SOUND, label: 'リーン。音が きこえる', sound: 'pop' },
    { at: FOUND, label: 'こおろぎだ。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '暗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
