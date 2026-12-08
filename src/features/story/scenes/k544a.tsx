/*
 * 告(つげる): 牛が 「もーっ」と ないて、ごはんの 時間を 子どもに 告げる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 牛の 左の つの(あたまの よこから ななめ上へ)
 *   2画目(一)  … ひたいに かかる まえがみ(つの と つの の あいだ)
 *   3画目(丨)  … あたまの てっぺんの けの たばから、はなすじまで の 白い すじ
 *   4画目(一)  … よこに ひろがる 左右の 耳(だいたい この たかさ)
 *   5・6・7画目(口) … 牛の はな と 口(「もーっ」と あける ところ)
 *   (右の つの は 左の つの の うつし。字の 画には ならない)
 *
 * ながれ
 *   ゆうがた。牧場の さくの むこうから 牛が 顔を 出す(小鳥が さくに とまる)
 *   → おなかを すかせた 子どもが とぼとぼ やってきて、おなかを おさえる
 *   → 牛が 子どもを 見て、大きく 口を あけて 「もーっ」(小鳥は おどろいて とぶ)
 *   → 子どもは 「はっ」と して、ごはんの 時間だと 気づき、とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「告」が のこる
 *
 * 子どもは Person(あるきは walk)。牛は 共通部品に ないので、この場面の中で 描く(ほしい部品: 動物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, Hearts, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Sigh, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '告'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 2.4
/** 牛が 子どもに 気づいて、いきを すう */
const LOOK = 2.7
const MOO = 3.5
const MOO_END = 5.5
const NOTICE = 4.0
const CHEER = 5.0
const INK = 7.0
const DONE = 10.0
const DURATION = 10.8

const GROUND = 98
/** 子ども(こし)の x。牛の 耳の すぐ よこ */
const KID_X = 101
const KID_HEIGHT = 44

/* ───── 色 ───── */
const COW = '#b07a4e'
const COW_DARK = '#7d5230'
const COW_LIGHT = '#c99a68'
const BLAZE = '#fff6e6'
const MUZZLE = '#f4b9aa'
const HORN = '#f6e7c0'
const INSIDE = '#6b2a2a'
const TONGUE = '#ef7f86'
const EYE = '#3b2a22'
const RAIL = '#b98a5e'

/** 右がわ: 左がわの 絵を 左右に ひっくりかえす(牛は 左右 そろっている ので 体の ゆがみは ない) */
function Mirror({ children }: { readonly children: React.ReactNode }) {
  return <g transform="translate(109 0) scale(-1 1)">{children}</g>
}

/** 口を あける 大きさ(0〜1)。はじめは もぐもぐ、「もーっ」で 大きく あく */
function mouthAt(t: number): number {
  const chew = t < LOOK ? Math.max(0, wave(t, 0.6)) * 0.14 : 0
  const moo = span(t, MOO, MOO + 0.35, easeOut) * (1 - span(t, MOO_END - 0.3, MOO_END + 0.2, easeInOut))
  return Math.max(chew, moo)
}

/** 牛の 耳。つけねから よこへ のびる。ふるえ は つけね を じく に まわす */
function Ear({ flick }: { readonly flick: number }) {
  return (
    <Layer rotate={flick} origin={[29, 55]}>
      <path d="M29 51 C23 50 19 53 16 58 C21 62.5 26 61.5 30 59 Z" fill={COW_DARK} />
      <path d="M28 54 C24 54 21.5 56 20 58 C23 60 26 59.6 28.4 58.4 Z" fill={MUZZLE} />
    </Layer>
  )
}

/** 牛の あたま(正面)。かお が 大きく 見える 近くの 牛 */
function Cow({ t }: SceneProps) {
  const open = mouthAt(t)
  const rise = mix(t, 0, 0.9, 28, 0, backOut)
  // 「もーっ」の とき、あたまが 少し 上を むく
  const lift = Math.sin(span(t, MOO - 0.1, MOO_END) * Math.PI) * -1.4
  const looking = span(t, LOOK, LOOK + 0.4)
  const happy = span(t, MOO_END, MOO_END + 0.3)
  const flick = (t > LOOK - 0.3 && t < MOO ? wave(t, 0.25) * 9 : 0) + wave(t, 2.6) * 1.2
  const eyeX = looking * 1.1
  const mouthRy = 0.5 + open * 7
  return (
    <Layer y={rise + lift}>
      {/* あたまの てっぺんの けの たば */}
      <path d="M49 17 Q47 9 51 10 Q52 5 55 9 Q58 6 59 11 Q63 10 60 17 Z" fill={COW_DARK} />
      {/* 耳(あたまの うしろ) */}
      <Ear flick={flick} />
      <Mirror>
        <Ear flick={flick} />
      </Mirror>
      {/* あたま */}
      <path d="M54.5 15 C40 15 28 24 26 38 C24 46 26 51 28.5 57 C30.5 62 31 66 31 71 L78 71 C78 66 78.5 62 80.5 57 C83 51 85 46 83 38 C81 24 69 15 54.5 15 Z" fill={COW} />
      {/* つの: 左の つの は 1画目。右は うつし */}
      <Bone char={CHAR} n={1} color={HORN} width={5.6} />
      <Mirror>
        <Bone char={CHAR} n={1} color={HORN} width={5.6} />
      </Mirror>
      {/* 白い すじ(3画目) と はなすじ */}
      <Bone char={CHAR} n={3} color={BLAZE} width={6.4} from={0.12} />
      <ellipse cx="54.3" cy="60" rx="4.6" ry="10" fill={BLAZE} />
      {/* まえがみ(2画目) */}
      <path d="M33 33.2 C38 31 40 36 44 33.6 C48 31 50 36 54.5 33.4 C59 31 61 36 65 33.6 C69 31 71 36 76 33" fill="none" stroke={COW_LIGHT} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* 目 */}
      {[42.5, 66.5].map((cx) =>
        happy > 0.5 ? (
          <path key={cx} d={`M${cx - 3} 47.6 Q${cx} 43.6 ${cx + 3} 47.6`} fill="none" stroke={EYE} strokeWidth="1.4" strokeLinecap="round" />
        ) : (
          <g key={cx}>
            <ellipse cx={cx} cy="47" rx="3.2" ry="3.4" fill="#ffffff" />
            <ellipse cx={cx + eyeX} cy="47.4" rx="2.3" ry={Math.max(0.2, 2.7 * (1 - Math.max(0, wave(t - 1.3, 5) - 0.97) * 30))} fill={EYE} />
            <circle cx={cx + eyeX + 0.8} cy="46.3" r="0.7" fill="#ffffff" />
          </g>
        ),
      )}
      {/* ほっぺ */}
      <ellipse cx="35.5" cy="58" rx="3.4" ry="2.2" fill="#e59a8a" opacity="0.55" />
      <ellipse cx="73.5" cy="58" rx="3.4" ry="2.2" fill="#e59a8a" opacity="0.55" />
      {/* はな と 口(5・6・7画目) */}
      <rect x="31" y="68.6" width="47" height="29.4" rx="12" fill={MUZZLE} />
      <ellipse cx="46.5" cy="76.4" rx="2" ry="1.5" fill={COW_DARK} />
      <ellipse cx="62.5" cy="76.4" rx="2" ry="1.5" fill={COW_DARK} />
      {open < 0.06 ? (
        <path d={`M44 88 Q54.5 ${93 + (happy > 0.5 ? -1 : 1)} 65 88`} fill="none" stroke={COW_DARK} strokeWidth="1.2" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="54.5" cy={82.5 + mouthRy} rx={6 + open * 7} ry={mouthRy} fill={INSIDE} />
          {open > 0.45 && <ellipse cx="54.5" cy={82.5 + mouthRy * 1.65} rx={4.2 + open * 3.2} ry={mouthRy * 0.42} fill={TONGUE} />}
        </>
      )}
    </Layer>
  )
}

/** 「もーっ」の こえ。口の よこから、弧が 3本 ひろがる */
function MooWaves({ t }: SceneProps) {
  const show = during(t, MOO + 0.1, MOO_END, 0.2)
  if (show <= 0) return null
  const arcs = (cx: number, dir: number) =>
    [0, 1, 2].map((i) => {
      const p = ((t - MOO + i * 0.33) % 1) / 1
      const r = 5 + p * 10
      const a = 0.9
      const sx = cx + dir * Math.cos(a) * r
      return (
        <path
          key={i}
          d={`M${sx} ${88 - Math.sin(a) * r} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${sx} ${88 + Math.sin(a) * r}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity={Math.sin(p * Math.PI) * 0.9}
        />
      )
    })
  return (
    <g opacity={show}>
      {arcs(31, -1)}
      {arcs(78, 1)}
    </g>
  )
}

/** 牧場の さく(牛の うしろ)。左右の はしだけ 見える */
function Fence() {
  return (
    <>
      <rect x="0" y="63" width="109" height="4" rx="1" fill={RAIL} />
      <rect x="0" y="76" width="109" height="4" rx="1" fill={RAIL} />
      {[6, 98].map((x) => (
        <rect key={x} x={x - 1.8} y="57" width="3.6" height="43" rx="1.2" fill={PALETTE.bark} />
      ))}
    </>
  )
}

/** ごはん(ほし草 の かご)。さくの よこに ある */
function Feed({ t }: SceneProps) {
  const pop = span(t, 0.5, 0.9, backOut)
  const wiggle = Math.sin(span(t, MOO, MOO + 0.6) * Math.PI) * 4
  return (
    <Layer scale={pop} rotate={wiggle * 0.3} origin={[12, 97]}>
      <Basket x={11} y={92.5} width={13} items={['#e8c44a', '#d9b23c', '#8bd69a']} handle={false} />
    </Layer>
  )
}

/** さくに とまる 小鳥。牛が なくと おどろいて とんでいく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.5, 1.4, easeOut)
  const leave = span(t, MOO + 0.05, MOO + 0.9, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch = [6, 55.4] as const
  const flying = arrive < 1 || leave > 0
  const x = leave > 0 ? perch[0] - leave * 20 : -12 + (perch[0] + 12) * arrive
  const y = leave > 0 ? perch[1] - leave * 34 : 14 + (perch[1] - 14) * arrive - Math.sin(arrive * Math.PI) * 6
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.9
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'left' : 'right'} color="#a8743f" dark="#7d5230" />
}

/** おなかの「ぐぅ」。おなかの まえで 小さな すじが ふるえる */
function Rumble({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, STOP + 0.2, NOTICE, 0.2)
  if (show <= 0) return null
  const shake = wave(t, 0.18) * 0.7
  return (
    <g opacity={show} fill="none" stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x - i * 2.6 + shake} ${y - 2} q-1.6 2 0 4`} />
      ))}
    </g>
  )
}

const DOWN: Limb = { swing: 4, bend: 8 }

/** 子どもの 場所と かっこう。あるいてきて、おなかを おさえ、「はっ」→ とびあがって よろこぶ */
function kidAt(t: number) {
  const w = walk(t, { from: KID_X + 38, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const tummy = { to: [KID_X - 3.4, 79] as const }
  const hungry = span(t, STOP, STOP + 0.35, easeInOut) * (1 - span(t, NOTICE, NOTICE + 0.25))
  const cheer = span(t, CHEER, CHEER + 0.4, easeInOut)
  const jump = span(t, CHEER + 0.1, CHEER + 0.9)
  const right = mixLimb(mixLimb(DOWN, tummy, hungry), { swing: 128, bend: 14 }, cheer)
  const left = mixLimb(mixLimb(DOWN, { swing: 14, bend: 50 }, hungry), { swing: 128, bend: 14 }, cheer)
  const standing: PersonPose = { rightArm: right, leftArm: left, torso: 9 * hungry, head: 8 * hungry - 4 * cheer }
  const face = t < STOP ? 'worried' : t < NOTICE ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: Math.sin(jump * Math.PI * 2) * 3 * (jump < 1 ? 1 : 0),
    pose: t < STOP ? { ...w.pose, torso: 5 } : standing,
  } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[14, 40]} clouds={[[96, 14, 0.7]]} tufts={[4, 40, 70, 100]} time={mix(t, 2, MOO_END, 0, 1, easeInOut)} />
        <Fence />
        <Feed t={t} />
        <Songbird t={t} />
        <Cow t={t} />
        <MooWaves t={t} />
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...kid} />
          <Rumble t={t} x={KID_X - 7} y={82} />
          <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, STOP + 0.1, STOP + 0.9, easeOut)} show={during(t, STOP + 0.1, STOP + 0.9, 0.15)} />
          <Notice x={head[0]} y={head[1]} r={6.6} show={during(t, NOTICE, NOTICE + 0.7, 0.1)} />
          <Hearts t={t} x={head[0] - 2} y={head[1] - 9} show={during(t, CHEER + 0.5, INK, 0.3)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ゆうがたの ぼくじょう。牛が 顔を 出す', sound: 'pop' },
    { at: ARRIVE, label: 'おなかを すかせた 子どもが やってくる' },
    { at: LOOK, label: '牛が 子どもを 見る' },
    { at: MOO, label: 'もーっ! ごはんの 時間を 告げる', sound: 'pop' },
    { at: CHEER, label: '子どもは 気づいて、よろこぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '告 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
