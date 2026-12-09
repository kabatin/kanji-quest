/*
 * 朗(ほがらか): あかるい 月の 夜、よい こえで 詩を よむ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(良) … 子の ところ。本を もって、よい こえで よむ 子(あたま・本・からだ)
 *   7〜10画目(月) … 空の 大きな 月。月が ひかって、こえが とどく
 *   (字の 画に ぴったり 重ならなくても、子は 左がわ・月は 右がわ に おいた)
 *
 * ながれ
 *   くらい 夜、月は 雲に かくれている → 本を もった 子が あるいてくる
 *   → くらくて 本が よめず、こまった かお
 *   → 雲が ながれて、まんまるの 月が あかるく かがやく(わけ)
 *   → 子は 月を 見上げて びっくり → 月の ひかりで 本が よめて、にっこり
 *   → 月に むかって、よい こえで 詩を よむ(こえの すじと おんぷ が 月へ とどく)
 *   → ほね が ひかって、絵が うすくなり、字「朗」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Cloud, holdPose, LOOKS, Moon, PALETTE, Person, personRig, Stars, walk, type Expression } from '../sceneFigures'

const CHAR = '朗'

/** くぎり の時間(秒) */
const WALK = 0.5
const STOP = 1.9
/** 雲が ながれはじめる / 月が あらわれる */
const CLEAR = 2.7
const BRIGHT = 3.7
/** 月を 見上げる → 本が よめて にっこり → よみはじめる */
const LOOK = 3.3
const READ = 4.5
const INK = 6.9
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
/** 子の こし の x(左がわ・良の あたり) */
const KID_X = 33
const KID_HEIGHT = 44
/** 月の まんなか と 半径(右がわ・月の あたり) */
const MOON_X = 76
const MOON_Y = 38
const MOON_R = 14

/** 月が 雲から 出て、ぱっと あかるくなる度合い(0〜1) */
function brightAt(t: number): number {
  return span(t, CLEAR + 0.5, BRIGHT, easeInOut)
}

/** 子の 場所と かっこう。本を むねの まえに もつ */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const base = { ...w, y: GROUND }
  const hold = holdPose(base, 'chest', 9)
  const up = span(t, LOOK, LOOK + 0.5, easeOut) // 月を 見上げる
  const down = span(t, BRIGHT + 0.2, READ - 0.2, easeInOut) // 本に もどす
  const lookUp = up * (1 - down)
  const reading = t >= READ
  const face: Expression = t < CLEAR ? 'worried' : t < BRIGHT + 0.4 ? 'surprised' : t < READ ? 'smile' : 'joy'
  const beat = reading ? wave(t, 0.7) : 0
  return {
    base,
    hold,
    place: {
      ...base,
      pose: { ...base.pose, ...hold.pose, head: -18 * lookUp + (reading ? -3 + beat * 2.5 : t < CLEAR ? 8 : 0), torso: reading ? -2 : 0 },
      face,
      gazeY: t < CLEAR ? 1 : lookUp > 0.2 ? -1 : 0.2,
    },
  }
}

/** 本(ひらいた 本)。手の あいだ に ある */
function Book({ x, y, glow }: { readonly x: number; readonly y: number; readonly glow: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <rect x="-5" y="-3.4" width="10" height="6.8" rx="0.8" fill="#c9674a" />
      <path d="M-4.4 -2.8 H-0.3 V2.8 H-4.4 Z M0.3 -2.8 H4.4 V2.8 H0.3 Z" fill={`rgba(255,247,214,${0.65 + glow * 0.35})`} />
      <path d="M-3.4 -1.2 H-1.2 M-3.4 0.2 H-1.2 M-3.4 1.6 H-1.6 M1.4 -1.2 H3.6 M1.4 0.2 H3.6 M1.4 1.6 H3" stroke="#8a8f9c" strokeWidth="0.35" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** 月 と、ながれて いく 雲(雲が どいて あかるくなる わけ) */
function NightSky({ t }: SceneProps) {
  const bright = brightAt(t)
  const cloudX = mix(t, CLEAR - 0.4, BRIGHT + 0.9, 0, 78, easeInOut)
  const bloom = Math.max(0, bright) * (1 + 0.06 * wave(t, 2.2))
  return (
    <>
      <Stars t={t} show={0.9} at={[[8, 9], [24, 5], [39, 12], [56, 6], [97, 6], [104, 24], [8, 26], [62, 20]]} />
      <circle cx={MOON_X} cy={MOON_Y} r={MOON_R * (1.7 + bloom * 0.9)} fill={PALETTE.moonGlow} opacity={0.12 * bloom} />
      <Moon x={MOON_X} y={MOON_Y} r={MOON_R} show={0.4 + bright * 0.6} />
      {/* 月を かくして いる 雲。ゆっくり 右へ ながれて いく */}
      <Cloud x={MOON_X - 8 + cloudX} y={MOON_Y + 5} size={2.9} color={PALETTE.cloudNight} opacity={0.96} />
      <Cloud x={MOON_X + 8 + cloudX} y={MOON_Y - 6} size={1.9} color={PALETTE.cloudNight} opacity={0.96} />
    </>
  )
}

/** 月の ひかりが 地面に おちて、子の まわりが あかるくなる */
function MoonLight({ t }: SceneProps) {
  const k = brightAt(t)
  if (k <= 0) return null
  return <ellipse cx={KID_X + 6} cy={GROUND + 1.2} rx={26} ry={4.6} fill={PALETTE.moonGlow} opacity={0.3 * k} />
}

/** こえ。口から 月へ ひろがる 3本の すじ と、のぼる おんぷ */
function Voice({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const show = during(t, READ + 0.1, INK + 0.2, 0.3)
  if (show <= 0) return null
  const [mx, my] = mouth
  return (
    <g opacity={show}>
      <g fill="none" stroke="#f0a43c" strokeWidth="1" strokeLinecap="round">
        {[0, 0.33, 0.66].map((offset) => {
          const p = ((t - READ + offset) % 1) / 1
          const r = 2 + p * 6
          const cx = mx + 3 + p * 8
          return <path key={offset} d={`M${cx} ${my - r} Q${cx + r * 0.7} ${my} ${cx} ${my + r}`} opacity={1 - p} />
        })}
      </g>
      {[0, 0.5].map((offset) => {
        const p = ((t - READ + offset * 1.6) % 1.6) / 1.6
        const nx = mx + 8 + p * 20
        const ny = my - 4 - p * 18 + Math.sin(p * 8) * 1.6
        return (
          <g key={offset} opacity={Math.sin(p * Math.PI)} fill="#f07f9e">
            <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
            <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
          </g>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid.place)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bright = brightAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} sun={null} moon={null} clouds={[]} />
        <NightSky t={t} />
        <MoonLight t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...kid.place} look={LOOKS.girl} held={<Book x={kid.hold.at[0]} y={kid.hold.at[1]} glow={bright} />} />
          <Voice t={t} mouth={[head[0] + headR * 0.9, head[1] + headR * 0.35]} />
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
    { at: 0, label: 'くらい 夜。月は 雲に かくれている', sound: 'pop' },
    { at: WALK, label: '本を もった 子が あるいてくる。くらくて こまった' },
    { at: CLEAR, label: '雲が ながれて、月が あかるく かがやく', sound: 'pop' },
    { at: READ, label: '月の ひかりで、よい こえで 詩を よむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '朗 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

