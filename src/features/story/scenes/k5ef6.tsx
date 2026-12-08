/*
 * 延(のびる): たびびとが あるくと、長い 道が どこまでも のびていく。
 *
 * ほね(画と絵の対応)
 *   8画目(廴の ながい 線) … 山の 斜面を くだって のびる 道(道は この線の 上)
 *   6・7画目(廴の はじまり) … 道の とおい はじまり(たびびとの 背中の うしろ)
 *   1〜5画目(正)  … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   部位は「廴(のばす)= 6,7,8画目」「正(ただしい)= 1〜5画目」。
 *   正は「まっすぐ 目あての ほうへ 行く」の 意味。たびびとが 目あての 家へ まっすぐ あるく。
 *
 * ながれ
 *   たびびとが 道の はじめで、どこまで 行けば いいのか こまって 立つ(「?」)
 *   → とおくに あかりの ついた 家が 見える。「はっ」として にっこり
 *   → あるきだす。足の まえへ、道が どんどん のびていく(とちゅう で 汗、小鳥)
 *   → 家の まえに ついて 手を ふる → ほね が ひかって、絵が うすくなり、字「延」が のこる
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, House, LOOKS, mixLimb, Notice, PALETTE, Person, Question, Sweat, walk } from '../sceneFigures'

const CHAR = '延'

/** くぎり の時間(秒) */
const POP = 0.3
const NOTICE = 2.0
const GO = 2.6
const ARRIVE = 6.2
const INK = 7.3
const DONE = 10.2
const DURATION = 10.8

/** 道(8画目)の とちゅう の点。x から 道の 中心の y を 出す */
const ROAD_XS = [14.8, 25.5, 35.6, 45.8, 56.3, 67.1, 78.2, 89.7] as const
const ROAD_YS = [61.8, 66.5, 72.5, 78.4, 83.9, 88.6, 92.4, 95] as const
const ROAD_WIDTH = 6.4

const START_X = 21
const GOAL_X = 78
const HEIGHT = 50

function roadY(x: number): number {
  const last = ROAD_XS.length - 1
  if (x <= ROAD_XS[0]) return ROAD_YS[0]
  if (x >= ROAD_XS[last]) return ROAD_YS[last]
  const i = ROAD_XS.findIndex((v) => v > x) - 1
  const k = (x - ROAD_XS[i]) / (ROAD_XS[i + 1] - ROAD_XS[i])
  return ROAD_YS[i] + (ROAD_YS[i + 1] - ROAD_YS[i]) * k
}

/** たびびとの あるき(横むき)。足もとは 道の 上 */
function traveler(t: number) {
  const w = walk(t, { from: START_X, to: GOAL_X, start: GO, end: ARRIVE, build: 'adult', height: HEIGHT, step: HEIGHT * 0.34, armSwing: 20 })
  return { ...w, y: roadY(w.x) + 0.6 }
}

/** 道。たびびとの すこし 先まで のびる(たびびとの あるきに あわせて) */
function Road({ t }: SceneProps) {
  const walker = traveler(t)
  // 道の 長さ(0〜1)は、x の すすみ に ほぼ 比例する
  const reach = Math.min(1, (walker.x + 13 - ROAD_XS[0]) / (ROAD_XS[7] - ROAD_XS[0]))
  const head = t < GO ? 0.12 : reach
  const to = Math.max(0.12, head)
  return (
    <>
      <Bone char={CHAR} n={8} color={PALETTE.pathEdge} width={ROAD_WIDTH + 1.8} to={to} />
      <Bone char={CHAR} n={8} color={PALETTE.path} width={ROAD_WIDTH} to={to} />
    </>
  )
}

/** 道が くだる 山の 斜面。道の すこし 下を 山の へり に する(道が 空に うかばない ように) */
function Slope() {
  const edge = ROAD_XS.map((x, i) => `L${x} ${ROAD_YS[i] + 2.2}`).join(' ')
  return (
    <>
      <path d={`M-2 61 ${edge} L112 98 L112 112 L-2 112 Z`} fill="#bfe5a6" />
      <path d={`M-2 61 ${edge} L112 98`} fill="none" stroke="#a3d58a" strokeWidth="1.2" strokeLinejoin="round" />
    </>
  )
}

/** 目あての 家。まど に あかりが ともる */
function Goal({ t }: SceneProps) {
  const grow = span(t, NOTICE - 0.5, NOTICE + 0.1)
  return <House x={99} y={97} width={22} grow={grow} light={span(t, NOTICE - 0.2, NOTICE + 0.5)} />
}

/** あるいている 間の 小鳥(空を よこぎる) */
function PassingBird({ t }: SceneProps) {
  const p = span(t, GO + 0.3, GO + 3.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 100} y={16 + Math.sin(p * 5) * 3} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const w = traveler(t)
  const arrived = t >= ARRIVE
  const noticed = t >= NOTICE
  const face = !noticed ? 'worried' : arrived ? 'joy' : t > GO + 1.6 && t < GO + 2.9 ? 'sad' : 'smile'
  // 家に ついたら、てまえ(左)の うで を 上げて 手を ふる
  const greet = span(t, ARRIVE + 0.1, ARRIVE + 0.5, easeOut)
  const wavingArm = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 18 + wave(t, 0.5) * 14 }, greet)
  const pose = arrived ? { ...w.pose, leftArm: wavingArm } : w.pose
  // 立ちどまって 首を ふって まよう(はじめ)
  const wonder = t < NOTICE ? wave(t, 1.6) * 5 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Slope />
        <Goal t={t} />
        <Road t={t} />
        <PassingBird t={t} />
        <Layer opacity={span(t, POP, POP + 0.3)}>
          <Person
            {...w}
            pose={{ ...pose, head: !noticed ? 4 + wonder : 0 }}
            look={{ ...LOOKS.man, hat: 'straw', top: '#e8864a' }}
            pack="rucksack"
            face={face}
          />
          <Question x={w.x + 6} y={w.y - HEIGHT - 5} show={during(t, 0.8, NOTICE - 0.1, 0.25)} t={t} />
          <Notice x={w.x + 3} y={w.y - HEIGHT - 4} r={5} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
          <Sweat t={t} x={w.x - 6} y={w.y - HEIGHT + 3} show={during(t, GO + 1.6, GO + 2.9, 0.25)} />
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
    { at: 0, label: '山の 道の はじめ。たびびとが こまっている', sound: 'pop' },
    { at: NOTICE, label: 'とおくに 家の あかりが 見える', sound: 'pop' },
    { at: GO, label: 'あるくと 道が のびていく' },
    { at: ARRIVE, label: '家に ついて 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '延 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
