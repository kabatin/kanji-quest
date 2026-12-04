/*
 * 陽(よう): おかの 上で、さむそうな 子が ひなたぼっこ。お日さまが のぼって ぽかぽか。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(阝)  … おかの 上に すわる 子。3画目 = 子の せなか(あたま から こし)、
 *                    1・2画目 = あたまの まわり(絵の おかの 点は とくに 作らない。字は <Ink> が書く)
 *   4〜7画目(日)  … お日さま(まるい 日。ほんとうは 円だけど、画の 位置に だいたい 合わせる)
 *   8画目(一)     … お日さまの 下に ながれる 雲の おび
 *   9・11・12画目 … 雲の あいだから おかへ ふりそそぐ ひかり の すじ(ななめ左下へ)
 *   10画目         … ひかり で あたたまった 空気(うすい きいろ の もや)
 *
 * ながれ
 *   子が おかの 上へ あるいてきて、さむそうに すわる(はく いき が 白い)
 *   → 東の 空から お日さまが のぼり、雲の すきま から ひかり が おかに さす
 *   → 子は 「はっ」と 見上げて、あたたかさに にっこり。りょうてを 上へ のびのび
 *   → 花が ぽん ぽん と さく → ほね が ひかって、絵が うすくなり、字「陽」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Cloud, Flower, Hills, LOOKS, Meadow, mixColor, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sigh, Sky, Sun, Tuft, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '陽'

/** くぎり の時間(秒) */
const WALK_START = 0.4
const SIT = 2.2
/** お日さまが のぼる */
const RISE = 3.6
const RISE_END = 5.6
/** 見上げて、あたたかさに きづく */
const NOTICE = 5.3
/** りょうてを 上へ のばす */
const STRETCH = 6.0
const INK = 7.3
const DONE = 10.6
const DURATION = 11.4

/** おかの 上(子が すわる 高さ) */
const TOP = 51.5
/** 子の こし の x。せなか が 3画目の 線に のる */
const SEAT_X = 21
const KID_HEIGHT = 44
/** お日さま(日の 画の まんなか) */
const SUN_X = 67
const SUN_Y = 26
const SUN_R = 11

/** おか の 形: 上は ひらたく、右が ゆるい さか */
const HILL = 'M-6 100 V54 Q-2 51.5 8 51.5 H34 Q42 52.5 48 64 Q55 80 70 97 L72 100 Z'

function Hill({ t }: SceneProps) {
  const lit = span(t, RISE + 0.6, RISE_END + 0.4)
  const base = mixColor('#9fcf8a', '#b9e59a', lit)
  const rise = span(t, 0, 0.5, backOut)
  return (
    <Layer scaleY={rise} origin={[30, 100]}>
      <path d={HILL} fill={base} />
      {/* おかの うえの 草(かげ の 一だん) */}
      <path d="M-6 54 Q-2 51.5 8 51.5 H34 Q38 52 41 55 H-6 Z" fill={mixColor('#8dc47a', '#a8dc88', lit)} />
      <Tuft x={4} y={53} color={PALETTE.leafDark} />
      <Tuft x={33} y={53} color={PALETTE.leafDark} size={0.9} />
    </Layer>
  )
}

/** 子の 場所と かっこう。あるく → すわる(さむい)→ ふるえる → のびのび */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: SEAT_X, start: WALK_START, end: SIT, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const sitK = span(t, SIT, SIT + 0.5, easeInOut)
  const shiver = during(t, SIT + 0.4, RISE + 1.4, 0.3) * wave(t, 0.11)
  // さむい: りょうてを むねの まえで ぎゅっと かかえる
  const hug: PersonPose = {
    ...posture('sitFloor', 'right'),
    leftArm: { swing: 38, bend: 118 },
    rightArm: { swing: 30, bend: 124 },
    torso: 8 + shiver * 2,
    head: 10 + shiver * 2,
  }
  const warm = span(t, NOTICE, STRETCH, easeInOut)
  const up = span(t, STRETCH, STRETCH + 0.9, easeInOut)
  // のびのび: すわった まま、りょうてを 上へ。ゆっくり ゆれる
  const seated = mixPose(hug, { ...posture('sitFloor', 'right'), torso: -4, head: -10 }, warm)
  const stretchArm = { swing: 140 + wave(t, 1.6) * 5, bend: 14 }
  const pose: PersonPose = {
    ...seated,
    leftArm: mixLimb(seated.leftArm ?? { swing: 0, bend: 0 }, stretchArm, up),
    rightArm: mixLimb(seated.rightArm ?? { swing: 0, bend: 0 }, { swing: 132 - wave(t, 1.6) * 5, bend: 18 }, up),
  }
  const walkPose: PersonPose = { ...walking.pose, torso: 8, head: 8 }
  const face: Expression = t < SIT ? 'worried' : t < NOTICE ? 'worried' : t < STRETCH ? 'surprised' : t < INK - 0.2 ? 'joy' : 'smile'
  return {
    ...walking,
    y: TOP,
    pose: t < SIT ? walkPose : mixPose(walkPose, pose, sitK),
    face,
    // さむい あいだは 下を むく。見上げる ときは 上へ
    gazeY: t < NOTICE ? 0.6 : -0.7,
  }
}

/** 空: 朝やけ(夕方の いろ)から 昼の 空へ */
function Heaven({ t }: SceneProps) {
  const dawn = mix(t, RISE, RISE_END + 0.6, 0.5, 0, easeInOut)
  const sunY = mix(t, RISE, RISE_END, 90, SUN_Y, easeOut)
  return (
    <>
      <Sky time={dawn} />
      <Sun t={t} x={SUN_X} y={sunY} r={SUN_R} rays={span(t, RISE + 0.8, RISE_END)} />
      <Hills y={0} color={mixColor('#cfe6c2', PALETTE.hill, 1 - dawn * 1.4)} />
    </>
  )
}

/** 雲の おび(8画目)と、雲の すきま から さす ひかり(9・11・12画目) */
function Light({ t }: SceneProps) {
  const band = span(t, RISE + 0.9, RISE_END, easeOut)
  const beam = span(t, RISE_END - 0.2, RISE_END + 0.7, easeOut)
  const glow = span(t, RISE_END + 0.3, RISE_END + 1.2)
  if (band <= 0) return null
  return (
    <>
      <Layer opacity={band}>
        <Bone char={CHAR} n={8} color="#ffffff" width={4.4} opacity={0.95} />
      </Layer>
      {/* お日さまから 雲の おび まで おりてくる あたたかい ひかり */}
      <path d="M58 34 L76 34 L94 46 L42 47 Z" fill="#fff0a8" opacity={0.28 * beam} />
      {[9, 11, 12].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#ffe27a" width={n === 12 ? 4.4 : 3.4} opacity={0.6} to={beam} />
      ))}
      <Layer opacity={glow * 0.38}>
        <Bone char={CHAR} n={10} color="#ffe9a0" width={7} />
      </Layer>
    </>
  )
}

/** はく いき(白い)。さむい あいだだけ */
function Breath({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const show = during(t, SIT + 0.5, RISE + 1.2, 0.3)
  if (show <= 0) return null
  const p = (((t - SIT) % 1.3) + 1.3) % 1.3 / 1.3
  return <Sigh x={head[0] + 7} y={head[1] + 4} p={p} show={show} dir={1} />
}

/** 小鳥: ぽかぽかに さそわれて とんできて、おかの はしに とまる */
function WarmBird({ t }: SceneProps) {
  const arrive = span(t, STRETCH + 0.3, STRETCH + 1.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={112 - arrive * 76} y={12 + arrive * 28.5 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.7)) * 0.9 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const flowerGrow = (at: number) => span(t, at, at + 0.6, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Heaven t={t} />
        <Cloud x={92} y={14} size={0.8} opacity={0.9} />
        <Meadow y={98} tufts={[46, 80, 100]} />
        <Hill t={t} />
        <Light t={t} />
        <Flower x={12} y={TOP + 0.5} grow={flowerGrow(STRETCH + 0.2)} sway={wave(t, 2.4) * 4} />
        <Flower x={30} y={TOP + 0.8} color="#ffd24a" grow={flowerGrow(STRETCH + 0.5)} sway={wave(t, 2.1) * 4} size={0.9} />
        <Person {...kid} look={{ ...LOOKS.girl, bottomKind: 'pants', bottom: '#4a6fa5', sleeves: 'long' }} />
        <Breath t={t} head={head} />
        <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <WarmBird t={t} />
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
    { at: 0, label: 'おかが できる', sound: 'pop' },
    { at: WALK_START, label: '子が おかの 上へ あるいてくる' },
    { at: SIT, label: 'さむくて ぶるぶる' },
    { at: RISE, label: 'お日さまが のぼる', sound: 'pop' },
    { at: NOTICE, label: 'ひかりが さして、ぽかぽか' },
    { at: STRETCH, label: 'りょうてを 上へ のびのび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '陽 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
