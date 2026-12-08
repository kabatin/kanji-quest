/*
 * 幹(みき): 朝日の なか、子どもが ふとい 木の みきに ぎゅっと だきつく。
 *
 * ほね(画と絵の対応)
 *   1〜6画目   … 左の 朝日(日の まるい 形)。のぼった お日さま
 *   7画目(一)  … 朝日の 下の ちへいせん(おかの つらなり)
 *   8画目(丨)  … 朝日が 地面まで のばす ひかりの すじ
 *   9・10画目  … 木の てっぺんで ひろがる しげみ(葉の かたまり)
 *   11・12画目 … 木の みきから よこへ のびた えだ
 *   13画目(丨) … ふとい 木の みき(子どもが だきつく ところ)
 *
 * ながれ
 *   朝日が のぼって 木が そだつ → 子どもが 木を 見つけて あるいてくる
 *   → あまりの ふとさに びっくり(手を ひろげて 見あげる)
 *   → そばへ いって りょうてを まわし、ぎゅっと だきつく(とどききれない!)
 *   → うれしくて ハート → ほね が ひかって、絵が うすくなり、字「幹」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, mixLimb, PALETTE, Person, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '幹'

/** くぎり の時間(秒) */
const SUNRISE = 2.4
const COME = 1.2
const STOP = 3.3
/** びっくり の まま 見あげる */
const GO = 4.2
const NEAR = 4.9
/** ぎゅっと だきつく */
const HUG = 5.0
const INK = 6.8
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 木の みき(13画目)の まんなか の x と、はば */
const TRUNK_X = 71.4
const TRUNK_W = 11
/** 子どもの こし の x(とまった ところ と、だきついた ところ) */
const STOP_X = 48
const HUG_X = 59
const KID_HEIGHT = 44

/** 朝日の 場所(1〜6画目の 日の まんなか あたり) */
const SUN_X = 31
const SUN_Y = 48

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0.2, 0.9, backOut)
  const boughs = span(t, 0.6, 1.1, backOut)
  const leaves = span(t, 0.8, 1.4, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx={TRUNK_X} cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[TRUNK_X, 96]}>
        {/* ねもとの ふくらみ */}
        <path d="M61 97 Q67.5 91 66 82 L76.8 82 Q75.4 91 82.4 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={13} color={PALETTE.bark} width={TRUNK_W} />
        <path d="M68.6 54 q1.6 5 0 11 M74 70 q-1.4 5 0.2 10 M69 84 q1 3 0 6" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[TRUNK_X, 50]}>
        <Bone char={CHAR} n={11} color={PALETTE.bark} width={5.4} />
        {/* 12画目は 子どもの 手の まえで みじかく 切らず、みきの 右がわに ながく のばす */}
        <Bone char={CHAR} n={12} color={PALETTE.bark} width={5.4} from={0.3} />
      </Layer>
      <Layer scale={leaves} origin={[TRUNK_X, 50]} rotate={sway * 0.6}>
        <circle cx="94.6" cy="62" r="5.6" fill={PALETTE.leafDark} />
        <circle cx="93" cy="59.4" r="4" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={TRUNK_X} y={17} r={32} grow={span(t, 0.8, 1.5)} sway={sway} fruit />
    </>
  )
}

/** 朝日の ひかりの すじ(8画目)。地面まで とどく */
function SunBeam({ t }: SceneProps) {
  const p = span(t, SUNRISE - 0.6, SUNRISE + 0.4, easeOut)
  if (p <= 0) return null
  return (
    <>
      <rect x={SUN_X - 1.9} y={SUN_Y + 12} width="3.8" height={(97 - SUN_Y - 12) * p} rx="1.9" fill={PALETTE.sun} opacity="0.3" />
      <circle cx={SUN_X + Math.sin(t * 2) * 1.2} cy={72 + wave(t, 2.6) * 2} r="0.9" fill="#fff6c8" opacity={0.7 * p} />
    </>
  )
}

/** 子どもの うごき。あるく → びっくり → そばへ → だきつく */
function kidPlan(t: number) {
  const first = walk(t, { from: -14, to: STOP_X, start: COME, end: STOP, build: 'child', height: KID_HEIGHT })
  const second = walk(t, { from: STOP_X, to: HUG_X, start: GO, end: NEAR, build: 'child', height: KID_HEIGHT, step: 3.6 })
  const plan = t < GO ? first : second

  // 見あげて びっくり: うでを ひろげて もちあげる。そこから そばで りょうてを まわす
  const startled = span(t, STOP, STOP + 0.4, backOut)
  const hugging = span(t, HUG, HUG + 0.55, easeInOut)
  const squeeze = during(t, HUG + 0.55, INK, 0.2) * Math.abs(wave(t - HUG, 0.9)) * 0.25
  const open = { swing: 78, bend: 12 }
  const near = mixLimb({ swing: 6, bend: 6 }, open, startled)
  // りょうて を みきに まわす。奥の うで は みきの むこう がわ へ のばす
  const farHand: readonly [number, number] = [TRUNK_X + 3.4 - squeeze * 3, 64]
  const nearHand: readonly [number, number] = [TRUNK_X - 4.4 + squeeze * 2, 69]
  const swung = (arm: Parameters<typeof mixLimb>[0], to: readonly [number, number]) => mixLimb(arm, { to }, hugging)
  const walking = t >= GO && t < NEAR
  const armOpen = walking ? mixLimb(open, { swing: 50, bend: 20 }, span(t, GO, NEAR)) : near

  const lookUp = during(t, STOP, GO + 0.5, 0.25)
  const pose: PersonPose = {
    ...plan.pose,
    leftArm: swung(t >= HUG ? open : armOpen, nearHand),
    rightArm: swung(t >= HUG ? open : armOpen, farHand),
    head: t < STOP ? 2 : t < HUG ? -10 * lookUp : 6 + hugging * 6,
  }
  const lean = mix(t, HUG - 0.1, HUG + 0.55, 0, 7, backOut)
  const face: Expression = t < STOP ? 'smile' : t < GO + 0.5 ? 'surprised' : t < HUG ? 'joy' : t < HUG + 0.55 ? 'strain' : 'closed'
  return { plan, pose, lean, face }
}

function Kid({ t }: SceneProps) {
  const { plan, pose, lean, face } = kidPlan(t)
  const squeezed = t >= HUG + 0.55 && t < INK
  return (
    <Person
      {...plan}
      y={GROUND}
      pose={pose}
      lean={lean}
      look={{ ...LOOKS.girl, hairStyle: 'bob' }}
      face={squeezed ? 'closed' : face}
    />
  )
}

/** 木の 葉が 2まい ひらひら おちる(木が ゆれた わけ) */
function FallingLeaves({ t }: SceneProps) {
  const start = HUG + 0.4
  return (
    <>
      {[0, 0.9].map((offset, i) => {
        const p = span(t, start + offset, start + offset + 1.8)
        if (p <= 0 || p >= 1) return null
        const x = 84 - i * 20 + Math.sin(p * 8 + i) * 4 - p * 8
        return <path key={offset} d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${40 + p * 54}) rotate(${Math.sin(p * 8) * 50 + 20})`} opacity={1 - p * p} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const sunY = mix(t, 0, SUNRISE, 84, SUN_Y, easeOut)
  const hugged = t >= HUG + 0.55
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[SUN_X, sunY]} time={mix(t, 0, SUNRISE + 0.4, 0.7, 0)} clouds={[[-4, 20, 0.9]]} />
        <SunBeam t={t} />
        <Tree t={t} />
        <Bird x={118 - span(t, 0.4, 3.4) * 130} y={12 + Math.sin(t * 2) * 1.5} t={t} flying size={0.8} />
        <Kid t={t} />
        <Hearts t={t} x={HUG_X - 4} y={GROUND - KID_HEIGHT - 6} show={hugged ? during(t, HUG + 0.7, INK, 0.3) : 0} />
        <FallingLeaves t={t} />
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
    { at: 0, label: '朝日が のぼって、木が そだつ', sound: 'pop' },
    { at: COME, label: '子どもが あるいてくる' },
    { at: STOP, label: 'ふとい みきに びっくり', sound: 'pop' },
    { at: HUG, label: 'ぎゅっと だきつく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '幹 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
