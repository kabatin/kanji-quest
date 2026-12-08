/*
 * 略(はぶく): がっこうの かえり、たんぼの よこを 通って、まわり道を はぶく。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(田)  … 左の たんぼ。そとわく(1・2画)と、まんなかの あぜ(3・4画)と、下の あぜ(5画)
 *   6〜8画目(夂)  … 山の うえまで ぐるぐる まわる 「まわり道」(ながい 道)
 *   9〜11画目(口) … 子の おうち(かべ の かたち)
 *
 * ながれ
 *   たんぼ・山の まわり道・おうち が 出てくる → つかれた子が がっこうから あるいてくる
 *   → 山の ながい まわり道 を 見あげて「えーっ」 → 足もとの まっすぐな 近道 に 気づく
 *   → 近道 を すすんで、おうちに ついて にっこり → ほね が ひかって、絵が うすくなり、字「略」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, House, LOOKS, Notice, PALETTE, Person, Question, Sigh, Sweat, walk, type Expression } from '../sceneFigures'

const CHAR = '略'

/** くぎり の時間(秒) */
const WALK1 = 0.9
/** 山の まわり道 の前で 立ちどまる */
const STOP = 2.7
/** 近道 に 気づく */
const NOTICE = 4.0
/** 近道 を すすむ */
const WALK2 = 4.6
const ARRIVE = 6.1
const INK = 6.6
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
/** 立ちどまる 場所 と おうちの まえ(こし の x) */
const FORK_X = 42
const HOME_X = 70
const HEIGHT = 44

/** いろ(場面の 上だけ で つかう) */
const SOIL = '#b98a5e'
const SOIL_DARK = '#9c7048'
const RIDGE = '#a98d58'
const RICE = '#6fc26f'

/** 左の たんぼ(田)。だんだんばたけ の よう に 土の かべ の 上へ のる */
function Paddy({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  const rice = span(t, 0.5, 1.4, easeOut)
  const shine = wave(t, 2.6)
  // 4つ の 田の 中心(あぜ で 区切られた 上下 2 x 左右 2 ではなく、あぜ の 通り の ま)
  const cells: ReadonlyArray<readonly [number, number, number, number]> = [
    [15, 36, 12, 15],
    [28.5, 36, 12, 15],
    [15, 54, 12, 18],
    [28.5, 54, 12, 18],
  ]
  return (
    <Layer scaleY={rise} origin={[26, 97]}>
      {/* 土の かべ と 草の ふち */}
      <path d="M9 78 L9 97 L45 97 L45 78 Z" fill={SOIL} />
      <path d="M9 90 L45 90 L45 97 L9 97 Z" fill={SOIL_DARK} opacity="0.35" />
      <rect x="9" y="29" width="36" height="52" rx="3" fill="#8cc57a" />
      <rect x="11" y="31" width="32" height="46" rx="2" fill={PALETTE.paddyWater} />
      {/* 水面の きらり */}
      <path d={`M${17 + shine * 1.5} 44 h6 M${32 - shine * 1.5} 64 h5`} stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      {/* 苗(なえ): 水から 小さな はっぱ が たつ */}
      {cells.map(([x, y, w, h]) =>
        [0.15, 0.4, 0.65, 0.9].map((k) => (
          <path key={`${x}-${y}-${k}`} d={`M${x + w * k} ${y + h * 0.7} l-1.3 ${-4.4 * rice} M${x + w * k} ${y + h * 0.7} l0.2 ${-5 * rice} M${x + w * k} ${y + h * 0.7} l1.5 ${-4.4 * rice}`} stroke={RICE} strokeWidth="1.1" strokeLinecap="round" fill="none" />
        )),
      )}
      {/* あぜ(田の 字の 画): そとわく・まんなか・した */}
      <Bone char={CHAR} n={1} color={RIDGE} width={2.2} />
      <Bone char={CHAR} n={2} color={RIDGE} width={2.2} />
      <Bone char={CHAR} n={3} color={RIDGE} width={1.8} />
      <Bone char={CHAR} n={4} color={RIDGE} width={1.8} />
      <Bone char={CHAR} n={5} color={RIDGE} width={2.2} />
    </Layer>
  )
}

/** 山 と、ぐるぐる まわる ながい 道(夂)。道は だんだん 山の うえへ のびる */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.9, backOut)
  const grow = span(t, 0.7, 2.2)
  // 道を 3本の 画で 順に のばす
  const part = (from: number, to: number) => Math.min(1, Math.max(0, (grow - from) / (to - from)))
  return (
    <>
      <Layer scaleY={rise} origin={[72, 98]}>
        <path d="M38 98 Q38 40 54 20 Q62 8 74 12 Q92 20 100 50 Q106 70 108 98 Z" fill="#9bd68a" />
        <path d="M74 12 Q92 20 100 50 Q106 70 108 98 L92 98 Q92 56 80 30 Q76 20 74 12 Z" fill="#7fc473" opacity="0.7" />
      </Layer>
      {[6, 7, 8].map((n, i) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={PALETTE.pathEdge} width={5} to={part(i / 3, (i + 1) / 3)} />
          <Bone char={CHAR} n={n} color={PALETTE.path} width={3.4} to={part(i / 3, (i + 1) / 3)} />
        </g>
      ))}
    </>
  )
}

/** 足もとの まっすぐな 近道。気づいた ところから、おうちへ のびる */
function Shortcut({ t }: SceneProps) {
  const p = span(t, NOTICE, NOTICE + 0.7, easeOut)
  if (p <= 0) return null
  const end = 34 + 50 * p
  return (
    <g>
      <rect x="34" y="94.4" width={end - 34} height="4.6" rx="2.2" fill={PALETTE.pathEdge} />
      <rect x="34" y="95" width={end - 34} height="3.4" rx="1.7" fill={PALETTE.path} />
    </g>
  )
}

/** 主役の 子: つかれて あるく → 見あげる → 気づく → いきおいよく 近道 → うれしい */
function Kid({ t }: SceneProps) {
  const slow = walk(t, { from: -22, to: FORK_X, start: WALK1, end: STOP, build: 'child', height: HEIGHT, armSwing: 14 })
  const quick = walk(t, { from: FORK_X, to: HOME_X, start: WALK2, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 34, step: HEIGHT * 0.36 })
  const plan = t < WALK2 ? slow : quick
  const tired = t < STOP
  // まわり道を 見あげる ときは あたまが 上へ。気づいた 後は まえを 見る
  const look = during(t, STOP + 0.1, NOTICE - 0.1, 0.25)
  const head = tired ? 8 : -12 * look
  const torso = tired ? 7 : 0
  const face: Expression = t < STOP + 0.2 ? 'sad' : t < NOTICE ? 'worried' : t < NOTICE + 0.6 ? 'surprised' : t < ARRIVE ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - ARRIVE, 0.5)) * 2.2 * during(t, ARRIVE, INK - 0.2, 0.15)
  return <Person {...plan} y={GROUND} look={{ ...LOOKS.boy, hat: 'school' }} pack="randoseru" face={face} lift={hop} pose={{ ...plan.pose, torso, head }} />
}

/** 小さな にぎやかし: とんでいく 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.2, 6.5)
  if (p <= 0 || p >= 1) return null
  return <Bird x={112 - p * 118} y={10 + Math.sin(p * 6) * 2.5 + p * 4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const home = span(t, 0.2, 0.9, backOut)
  const kidHead = HEIGHT * 0.9
  const x = mix(t, WALK1, STOP, -22, FORK_X, easeInOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hill t={t} />
        <Paddy t={t} />
        {/* 口(9〜11画): おうち。かべ の ふち が 口の 形 */}
        <House x={68.6} y={92.4} width={35} grow={home} />
        <Shortcut t={t} />
        <Songbird t={t} />
        <Kid t={t} />
        <Sweat t={t} x={x + 6} y={GROUND - kidHead - 2} show={during(t, WALK1 + 0.3, STOP, 0.2) * (t < STOP ? 1 : 0)} />
        <Sigh x={FORK_X - 7} y={GROUND - kidHead + 1} p={span(t, STOP + 0.2, NOTICE - 0.2, easeOut)} show={during(t, STOP + 0.2, NOTICE - 0.2, 0.2)} />
        <Question x={FORK_X + 7} y={GROUND - HEIGHT - 8} show={during(t, STOP + 0.3, NOTICE - 0.1, 0.2)} t={t} />
        <Notice x={FORK_X + 6} y={GROUND - HEIGHT - 3} r={5} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
        <Hearts t={t} x={HOME_X} y={GROUND - HEIGHT - 6} show={during(t, ARRIVE + 0.2, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'たんぼ と 山の まわり道 が できる', sound: 'pop' },
    { at: WALK1, label: 'がっこうの かえり。つかれた子が あるいてくる' },
    { at: STOP, label: 'まわり道は ながくて えーっ', sound: 'pop' },
    { at: NOTICE, label: '足もとの 近道に 気づく', sound: 'pop' },
    { at: WALK2, label: '近道を すすんで、まわり道を はぶく' },
    { at: ARRIVE, label: 'おうちに ついて にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '略 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
