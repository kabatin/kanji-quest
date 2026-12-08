/*
 * 兆(ちょう): ふるい かめの こうらに、ひびが ぴしぴし。かぞえきれない ほど たくさん。
 *
 * ほね(画と絵の対応)  ... 分けない字。こうら ぜんたい が 1つの絵で、ひび が 画
 *   1画目(ノ)  … こうら の 左がわ に 入る 長い ひび
 *   2・3画目   … 左の ひび から わかれた 短い ひび 2本
 *   4画目(乚)  … こうら の まんなか から 右へ まわりこむ 長い ひび
 *   5・6画目   … 右の ひび から わかれた 短い ひび 2本
 *   子ども(主役)は 左はし に 立って、こうら を 見上げる
 *
 * ながれ
 *   ふるい かめの こうら が 立てて ある → 子どもが あるいてきて 見上げる
 *   → たき火で あたためられた こうら に「ぴしっ」と ひびが 走る(子どもは びっくり)
 *   → ぴし ぴし と ひび が どんどん ふえる → 子どもが ゆびで かぞえはじめる
 *   → かぞえきれなくて「?」 → りょうてを あげて「いっぱい!」 → ほね が ひかって、字「兆」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, LOOKS, mixLimb, Notice, PALETTE, Person, Question, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '兆'

/** くぎり の時間(秒) */
const WALK_START = 0.7
const WALK_END = 1.9
/** ひび が 入りはじめる */
const CRACK = 2.4
/** かぞえはじめる */
const COUNT = 5.0
/** あきらめて ばんざい */
const CHEER = 6.1
const INK = 6.9
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
const KID_X = 11
const KID_HEIGHT = 44
/** こうら の まんなか と 大きさ(ひび=画 が ぜんぶ 入る) */
const SHELL = { cx: 57, cy: 52, rx: 44, ry: 45 } as const
/** こうら の かたち(上が せまい たまご がた) */
const EGG = 'M57 7 C80 7 99 28 101 54 C103 78 84 96 57 96 C30 96 11 78 13 54 C15 28 34 7 57 7 Z'
const CRACK_COLOR = '#3b2a22'

/** ひび 1本 ごと の 走る 時間(書き順どおり) */
const CRACK_TIMES: readonly (readonly [number, number])[] = [
  [CRACK, CRACK + 0.8],
  [CRACK + 0.8, CRACK + 1.15],
  [CRACK + 1.15, CRACK + 1.5],
  [CRACK + 1.5, CRACK + 2.3],
  [CRACK + 2.3, CRACK + 2.65],
  [CRACK + 2.65, CRACK + 3.0],
]

/** 立てて ある かめの こうら。ひび は 画の線 そのまま */
function Shell({ t }: SceneProps) {
  const pop = span(t, 0, 0.5, backOut)
  const { cx, cy } = SHELL
  // ひび が 走る しゅんかん、こうら が ぷるっと ふるえる
  const shake = CRACK_TIMES.reduce((sum, [from]) => sum + Math.sin(span(t, from, from + 0.18) * Math.PI) * (span(t, from, from + 0.18) < 1 ? 1 : 0), 0)
  // 立てかけて いる 木の ぼう(こうら の うしろ)
  return (
    <>
      <ellipse cx={cx} cy="97.6" rx={34 * pop} ry="2.6" fill="#000000" opacity="0.12" />
      <Layer scale={pop} origin={[cx, 96]} rotate={shake * 0.8}>
        <path d="M32 96 L40 78 L46 78 L40 96 Z M82 96 L74 78 L68 78 L74 96 Z" fill={PALETTE.bark} />
        {/* ちょっと たまご がた(上が せまい)。ふち は 小さな 板 が ならぶ */}
        <path d={EGG} fill="#8f6a3e" />
        <path d={EGG} fill="none" stroke="#a87c48" strokeWidth="4" strokeDasharray="7 1.6" transform={`translate(${cx} ${cy}) scale(0.93 0.94) translate(${-cx} ${-cy})`} />
        <path d={EGG} fill="#b98d52" transform={`translate(${cx} ${cy}) scale(0.88 0.9) translate(${-cx} ${-cy})`} />
        {/* こうら の もよう(あつい 板 の ならび)。ひび と ちがう いろ の 面 だけ */}
        <g fill="#cda467">
          <ellipse cx={cx} cy={cy - 20} rx="11" ry="8" />
          <ellipse cx={cx} cy={cy + 2} rx="12" ry="10" />
          <ellipse cx={cx} cy={cy + 24} rx="11" ry="8" />
          <ellipse cx={cx - 27} cy={cy - 6} rx="8" ry="11" />
          <ellipse cx={cx + 27} cy={cy - 6} rx="8" ry="11" />
          <ellipse cx={cx - 22} cy={cy + 22} rx="6" ry="7" />
          <ellipse cx={cx + 22} cy={cy + 22} rx="6" ry="7" />
        </g>
        <ellipse cx={cx - 20} cy={cy - 30} rx="9" ry="3.4" fill="#ffffff" opacity="0.18" transform={`rotate(-25 ${cx - 20} ${cy - 30})`} />
        {/* ひび(しだいに 走る) */}
        {CRACK_TIMES.map(([from, to], i) => (
          <Bone key={from} char={CHAR} n={i + 1} color={CRACK_COLOR} width={2.4} to={span(t, from, to)} />
        ))}
      </Layer>
    </>
  )
}

/** たき火 の ねつ。こうら の ほうへ ゆらゆら のぼる */
function Heat({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show * 0.55} fill="none" stroke="#ff9a4a" strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const x = 90 + i * 4
        const p = ((t * 0.9 + i * 0.33) % 1)
        return <path key={i} d={`M${x} ${88 - p * 8} q-2 -3 0 -6 q2 -3 0 -6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** 子どもの かっこう。あるく → びっくり → かぞえる → ばんざい */
function kidPlan(t: number) {
  const w = walk(t, { from: KID_X - 34, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const startled = span(t, CRACK, CRACK + 0.3, easeOut)
  // かぞえる: ゆびで ひびを 左から 右へ ゆっくり さしていく
  const countK = span(t, COUNT, CHEER - 0.4, easeInOut)
  const up = span(t, COUNT - 0.4, COUNT, easeOut)
  const down: PersonPose = { rightArm: { swing: 4, bend: 8 }, leftArm: { swing: 4, bend: 8 } }
  const point = mixLimb({ to: [30, 46] }, { to: [36, 66] }, countK)
  const hands = t < CHEER ? { rightArm: mixLimb(down.rightArm ?? { swing: 4, bend: 8 }, point, up), leftArm: { swing: 4 + startled * 14, bend: 8 } } : null
  const cheer = span(t, CHEER, CHEER + 0.4, backOut)
  const banzai = { rightArm: { swing: 125 * cheer, bend: 10 }, leftArm: { swing: 125 * cheer, bend: 10 } }
  const pose: PersonPose = t < WALK_END ? w.pose : { ...(hands ?? banzai), head: t < CHEER ? -6 : -10, torso: -startled * 4 * (1 - cheer) }
  const jump = t >= CHEER ? Math.abs(wave(t - CHEER, 0.5)) * 2.2 * span(t, CHEER + 0.3, CHEER + 0.5) * (1 - span(t, INK - 0.3, INK)) : 0
  const face = t < CRACK ? 'normal' : t < COUNT - 0.2 ? 'surprised' : t < CHEER ? 'worried' : 'joy'
  return { ...w, y: GROUND, pose, lift: jump, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidPlan(t)
  const question = during(t, COUNT + 1.0, CHEER, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shell t={t} />
        <Campfire t={t} x={96} y={96} size={0.75} lit={span(t, 0.3, 0.9)} />
        <Heat t={t} show={during(t, CRACK - 0.4, CRACK + 3.2, 0.3)} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.1)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.boy} />
          <Notice x={KID_X + 3} y={55} r={3.2} show={during(t, CRACK, CRACK + 0.9, 0.15)} dir={1} />
          <Sweat t={t} x={KID_X - 7} y={54} show={during(t, COUNT + 0.8, CHEER, 0.2)} />
          <Question x={KID_X + 4} y={44} show={question} t={t} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ふるい かめの こうら', sound: 'pop' },
    { at: WALK_START, label: '子どもが あるいてくる' },
    { at: CRACK, label: 'ぴしっ! ひびが 走る', sound: 'pop' },
    { at: COUNT, label: 'ひびを かぞえる。かぞえきれない' },
    { at: CHEER, label: 'いっぱい!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '兆 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
void mix
