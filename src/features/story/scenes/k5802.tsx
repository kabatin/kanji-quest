/*
 * 堂(どう): つちを たかく もりあげて、その うえに ひろい たてものを たてる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … やねの まんなかの かざり(てっぺん)
 *   2・3画目   … やねの 左右の ななめの かざり
 *   4画目(ノ)  … やねの 左の ひさし(のき)の たれ
 *   5画目(一)  … やねの ひさし(よこに ひろい のき)
 *   6〜8画目   … たてものの かべ と とびら(入口の わく)
 *   9画目(一)  … もりあげた 土の いちばん 上(たてものの 土台)
 *   10画目(丨) … 土の まんなか(土台を ささえる しん)
 *   11画目(一) … 地面
 *   (部位: 尚 = やね と たてもの / 土 = もりあげた つち)
 *
 * ながれ
 *   子が つちを もった かごを かついで あるいてくる(おもくて ふうふう)
 *   → つちを どさっ どさっ と あけて、土が たかく もりあがる
 *   → その上に、ひろい たてものが 「ぽん」と たつ。子は とびはねて よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「堂」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, holdPose, LOOKS, PALETTE, Person, Sweat, TiledRoof, walk } from '../sceneFigures'

const CHAR = '堂'

/** くぎり の時間(秒) */
const WALK = 0.5
const ARRIVE = 2.2
/** つちを あける */
const DUMP = 2.5
const DUMP_END = 4.6
/** たてものが たつ */
const BUILD = 5.0
const INK = 7.4
const DONE = 10.6
const DURATION = 11.3

const GROUND = 96
/** 子が 立つ ところ(つちの 山の ひだりがわ) */
const KID_X = 15
const KID_HEIGHT = 44
/** つちの 山: 土台の いちばん 上(9画目)と ふもと(11画目) */
const MOUND_TOP = 77
const MOUND_FOOT = 95
const MOUND_X = 54
/** あける つちの かたまり の 数 */
const CLUMPS = 7
const SOIL = [PALETTE.soil, PALETTE.soilDark, PALETTE.soil]

/** つちの 山(9画目が てっぺん)。つちを あけるたびに おおきく なる */
function Mound({ t }: SceneProps) {
  const g = mix(t, DUMP + 0.3, DUMP_END, 0.18, 1, easeOut)
  return (
    <Layer scale={Math.max(0.01, g)} origin={[MOUND_X, MOUND_FOOT]}>
      <path d={`M19 ${MOUND_FOOT} Q24 ${MOUND_TOP + 2} 34 ${MOUND_TOP} L74 ${MOUND_TOP} Q84 ${MOUND_TOP + 2} 89 ${MOUND_FOOT} Z`} fill={PALETTE.soil} />
      {/* ひなた の かさなり と つちの すじ */}
      <path d={`M26 ${MOUND_FOOT} Q30 ${MOUND_TOP + 6} 36 ${MOUND_TOP + 1.4} L72 ${MOUND_TOP + 1.4} Q80 ${MOUND_TOP + 4} 84 ${MOUND_FOOT} Z`} fill={PALETTE.soilDark} opacity="0.28" />
      <path d={`M40 ${MOUND_TOP + 6} q3 1.5 7 0 M60 ${MOUND_TOP + 10} q3 1.5 7 0 M32 ${MOUND_TOP + 13} q2.6 1.2 6 0`} fill="none" stroke={PALETTE.soilDark} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** かごから とびだして、山に おちる つちの かたまり */
function Clumps({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  return (
    <>
      {Array.from({ length: CLUMPS }, (_, i) => {
        const start = DUMP + i * 0.28
        const p = span(t, start, start + 0.5)
        if (p <= 0 || p >= 1) return null
        const g = mix(t, DUMP + 0.3, DUMP_END, 0.18, 1)
        const landX = MOUND_X - 24 * g + (i % 3) * 5
        const landY = MOUND_FOOT - (MOUND_FOOT - MOUND_TOP) * g - 1
        const x = from[0] + (landX - from[0]) * p
        const y = from[1] + (landY - from[1]) * p * p - Math.sin(p * Math.PI) * 9
        return <circle key={i} cx={x} cy={y} r={2 + (i % 2) * 0.7} fill={SOIL[i % 3]} />
      })}
    </>
  )
}

/** たてもの: かべ と とびら が 土台の 上に のび、やねが ぽん と のる */
function Hall({ t }: SceneProps) {
  const wall = span(t, BUILD, BUILD + 0.7, easeOut)
  const roof = span(t, BUILD + 0.55, BUILD + 1.25, backOut)
  const door = span(t, BUILD + 0.5, BUILD + 0.9)
  if (wall <= 0) return null
  return (
    <>
      <Layer scaleY={wall} origin={[54, MOUND_TOP]}>
        <rect x="37" y="38" width="34" height={MOUND_TOP - 38} fill={PALETTE.wall} />
        {/* とびら の わく(6〜8画目 の あたり) */}
        <rect x="43" y="48" width="22" height={MOUND_TOP - 48} rx="1" fill={PALETTE.wood} />
        <rect x="45.4" y="50.4" width="17.2" height={MOUND_TOP - 50.4} fill={PALETTE.soilDark} opacity={door * 0.85} />
        <path d={`M54 50.4 V${MOUND_TOP}`} stroke={PALETTE.wood} strokeWidth="1.2" />
      </Layer>
      <Layer y={-(1 - Math.min(1, roof)) * 26} opacity={Math.min(1, roof * 3)}>
        <TiledRoof x={54} y={40} width={78} height={24} />
      </Layer>
    </>
  )
}

/** 子の ばしょ と かっこう。かごを もって あるき、つちを あけ、さいごに とびはねる */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -18, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const dump = span(t, DUMP, DUMP + 0.4)
  const cheer = span(t, BUILD + 0.6, BUILD + 1.0)
  const hop = Math.abs(wave(t - BUILD, 0.6)) * 3 * during(t, BUILD + 0.7, INK - 0.1, 0.1)
  const face = t < DUMP ? 'worried' : t < BUILD + 0.5 ? 'strain' : 'joy'
  const base = { ...w, y: GROUND, face, lift: hop, pose: { ...w.pose, torso: 16 * dump * (1 - cheer), head: -14 * cheer } } as const
  const hold = holdPose(base, 'chest', 12)
  const left = Math.ceil(3 * (1 - span(t, DUMP + 0.2, DUMP_END)))
  const basket = <Basket x={hold.at[0]} y={hold.at[1]} width={12} items={Array.from({ length: left }, (_, i) => SOIL[i % 3])} />
  return (
    <>
      <Person {...base} look={LOOKS.boy} pose={{ ...base.pose, ...hold.pose }} held={basket} />
      <Sweat t={t} x={KID_X - 4} y={GROUND - KID_HEIGHT - 3} show={during(t, WALK + 0.8, DUMP_END, 0.2)} />
      <Hearts t={t} x={KID_X + 6} y={GROUND - KID_HEIGHT - 6} show={during(t, BUILD + 1.0, INK - 0.2, 0.2)} />
      <Clumps t={t} from={[hold.at[0] + 2, hold.at[1] - 3]} />
    </>
  )
}

/** にぎやかし: おくの ほうを とんでいく 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 3.4, 6.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 120} y={24 + Math.sin(p * 5) * 2} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Songbird t={t} />
        <Mound t={t} />
        <Hall t={t} />
        <Layer opacity={span(t, 0.1, 0.4)}>
          <Kid t={t} />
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
    { at: 0, label: 'つちを かついで あるいてくる', sound: 'pop' },
    { at: DUMP, label: 'つちを あけて もりあげる', sound: 'pop' },
    { at: BUILD, label: '山の 上に ひろい たてものが たつ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '堂 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
