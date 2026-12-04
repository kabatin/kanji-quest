/*
 * 速(はやい): 雨ぐもが きて、子どもが 道を びゅーんと かけぬける。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … たきぎの たばの 上に わたした 横ぼう
 *   2・3・4画目  … たばを しばった なわ(たて・わく・よこ)
 *   5画目(丨)    … たばの まんなかの 長い えだ
 *   6・7画目     … たばの 左右に ひらいた えだ
 *   8画目(てん)  … 雨ぐもから おちる 雨つぶ
 *   9画目        … 道の はじまり(まがりくねった 道)
 *   10画目       … 子どもが かけぬける 長い 道
 *
 * ながれ
 *   子どもが 空を 見あげる → 雨ぐもが きて 雨つぶが ぽつん → 「たいへん!」と 道を はしりだす
 *   → たきぎの たばを ぬけて びゅーんと かけぬける(風と つちけむり)
 *   → 雨ぐもを ふりきって にっこり → ほね が ひかって、絵が うすくなり、字「速」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, PALETTE, Person, run, Sweat, Wind } from '../sceneFigures'

const CHAR = '速'

/** くぎり の時間(秒) */
const CLOUD = 0.5
const DROP = 1.1
const GO = 1.7
const ARRIVE = 4.6
const INK = 5.9
const DONE = 9.0
const DURATION = 9.8

const ROAD = '#d9b98c'
const ROAD_EDGE = '#c29d6b'
const ROPE = '#e8c26a'
const ROPE_DARK = '#b8893a'
/** 道(10画目)の 上を はしる。道の まんなかの y を 点から 求める */
const ROAD_POINTS: ReadonlyArray<readonly [number, number]> = [
  [6, 82.2],
  [15.5, 82.3],
  [26.2, 81.3],
  [36.9, 83.1],
  [47.3, 85.8],
  [57.7, 88.8],
  [68, 91.8],
  [78.5, 94.3],
  [89.3, 95.5],
  [104, 96.5],
]
/** 道の ま上 の 足もと(はばの はんぶん ぐらい 手前) */
const FOOT_OFFSET = 1.5

function roadY(x: number): number {
  for (let i = 1; i < ROAD_POINTS.length; i += 1) {
    const [x0, y0] = ROAD_POINTS[i - 1]
    const [x1, y1] = ROAD_POINTS[i]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return ROAD_POINTS[ROAD_POINTS.length - 1][1]
}

const HEIGHT = 44
const START_X = 11
const GOAL_X = 99

/** 道: 9画目の まがり道 と 10画目の 長い道 を 土の 色で */
function Road() {
  return (
    <>
      <Bone char={CHAR} n={9} color={ROAD_EDGE} width={8.4} />
      <Bone char={CHAR} n={10} color={ROAD_EDGE} width={8.4} />
      <Bone char={CHAR} n={9} color={ROAD} width={6.2} />
      <Bone char={CHAR} n={10} color={ROAD} width={6.2} />
      {/* 画面の みぎはしまで つづく道 */}
      <path d="M89.3 95.5 Q96 96.2 111 97.4" fill="none" stroke={ROAD_EDGE} strokeWidth="8.4" strokeLinecap="round" />
      <path d="M89.3 95.5 Q96 96.2 111 97.4" fill="none" stroke={ROAD} strokeWidth="6.2" strokeLinecap="round" />
    </>
  )
}

/** たきぎの たば: 長い えだを ひろげて たて、なわで しばって ある */
function Bundle({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  // かぜで ほんの すこし ゆれる。はしる子が とおると ふわっと ゆれる
  const gust = Math.sin(span(t, GO + 1.0, GO + 2.2) * Math.PI) * 2.6
  return (
    <Layer scaleY={grow} origin={[66, 84]} rotate={wave(t, 3.1) * 0.5 + gust} >
      <ellipse cx="66" cy="85" rx="17" ry="2.6" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={4.4} />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={4.4} />
      <Bone char={CHAR} n={5} color={PALETTE.barkDark} width={5.2} />
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={3.6} />
      <path d="M62 58 q-1 -12 0 -26 M70 56 q1 -12 0 -24" fill="none" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      {/* なわ: 4画目(した の よこ) と 3画目(わく)、2画目(たて) */}
      <Bone char={CHAR} n={3} color={ROPE_DARK} width={3.4} />
      <Bone char={CHAR} n={3} color={ROPE} width={2.2} />
      <Bone char={CHAR} n={4} color={ROPE_DARK} width={3.4} />
      <Bone char={CHAR} n={4} color={ROPE} width={2.2} />
      <Bone char={CHAR} n={2} color={ROPE_DARK} width={3.4} />
      <Bone char={CHAR} n={2} color={ROPE} width={2.2} />
      {/* 1画目: たばの 上に わたした 横ぼう */}
      <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={4.4} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={3} />
    </Layer>
  )
}

/** 雨ぐも: ひだり上から ゆっくり やってくる。8画目の 雨つぶ が おちる */
function RainCloud({ t }: SceneProps) {
  const come = span(t, CLOUD - 0.2, DROP, easeOut)
  // 子が はしりだすと、雨ぐもは おいていかれて うしろへ ながれる
  const left = span(t, GO + 0.6, ARRIVE, easeInOut)
  const x = mix(t, CLOUD - 0.2, DROP, -26, 24, easeOut) - left * 40
  const gone = 1 - span(t, ARRIVE - 0.6, ARRIVE + 0.2)
  const op = Math.min(come * 1.4, 1) * gone
  if (op <= 0) return null
  return (
    <g opacity={op} transform={`translate(${x.toFixed(2)} 10)`}>
      <ellipse cx="0" cy="3.6" rx="15" ry="6.4" fill="#7d8aa0" />
      <circle cx="-6" cy="0" r="6.6" fill="#8895ab" />
      <circle cx="3" cy="-2.4" r="8" fill="#8895ab" />
      <circle cx="10" cy="1.2" r="5.6" fill="#8895ab" />
      <ellipse cx="0" cy="6.4" rx="13" ry="3.2" fill="#6c788e" />
    </g>
  )
}

/** 雨つぶ: 8画目の 場所を おちて、地面に ぽつん。さいごは いくつか ふる */
function Drops({ t }: SceneProps) {
  // 1つ目は 8画目の 道すじ(ほね の 場所)を おちる
  const fall = span(t, DROP, DROP + 0.5)
  const first = fall > 0 && fall < 1
  const x = 20.5 + fall * 11
  const y = 18.9 + fall * 11
  const extra = span(t, DROP + 0.5, ARRIVE - 0.7)
  return (
    <>
      {first && (
        <path d={`M${x} ${y - 2.6} Q${x + 1.8} ${y} ${x} ${y + 1.2} Q${x - 1.8} ${y} ${x} ${y - 2.6} Z`} fill={PALETTE.water} />
      )}
      {extra > 0 && extra < 1 &&
        [0, 1, 2].map((i) => {
          const p = (extra * 2 + i * 0.37) % 1
          const dx = 10 + i * 12 + Math.sin(i * 3) * 2
          const dy = 22 + p * 50
          return <ellipse key={i} cx={dx + mix(t, DROP, ARRIVE, 0, -6)} cy={dy} rx="0.8" ry="1.6" fill={PALETTE.water} opacity={0.8 * (1 - p)} />
        })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const r = run(t, { from: START_X, to: GOAL_X, start: GO, end: ARRIVE, build: 'child', height: HEIGHT })
  const y = roadY(r.x) + FOOT_OFFSET
  const looking = t < GO
  const worried = t >= CLOUD && t < GO
  const face = t < CLOUD ? 'normal' : worried ? 'worried' : t < ARRIVE - 0.3 ? 'strain' : 'joy'
  // はしる前は 空を 見あげる。はしりだしで 体を まえに かたむける
  const look = { ...LOOKS.boy }
  const standPose = { head: -14 + span(t, CLOUD, DROP) * 4, rightArm: { swing: 8, bend: 8 }, leftArm: { swing: 6, bend: 8 } }
  const pose = looking ? standPose : r.pose
  const dust = (t - GO) % 0.5
  const dustP = t > GO + 0.1 && t < ARRIVE ? dust / 0.5 : 0
  const happy = t >= ARRIVE - 0.3
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[]} overcast={0} />
        <Road />
        <Bundle t={t} />
        <RainCloud t={t} />
        <Drops t={t} />
        <Wind t={t} x={34} y={72} show={during(t, GO + 0.3, ARRIVE - 0.2, 0.4)} dir={-1} />
        <Dust x={r.x - 7} y={y} p={dustP} reach={6} />
        <Person {...r} x={r.x} y={y} look={look} face={face} pose={pose} lift={looking ? 0 : r.lift} />
        <Sweat t={t} x={r.x - 4} y={y - HEIGHT - 2} show={during(t, GO + 0.5, ARRIVE - 0.2, 0.3)} dir={-1} />
        {happy && <Sparkles cx={r.x} cy={y - HEIGHT - 12} progress={span(t, ARRIVE - 0.3, ARRIVE + 0.6)} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '子どもが 空を 見あげる', sound: 'pop' },
    { at: DROP, label: '雨ぐもから ぽつん。たいへん!', sound: 'pop' },
    { at: GO, label: '道を びゅーんと かけだす' },
    { at: ARRIVE, label: '雨ぐもを ふりきって にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '速 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
