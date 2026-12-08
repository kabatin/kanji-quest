/*
 * 景(けしき): あさ はやく おか に のぼった 子が、のぼる 朝日と ひかる 町の けしき に おどろく。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日) … のぼってくる 朝日(まるい お日さま)
 *   5画目(丨)   … 町の はずれの はた(ポール)
 *   6画目(一)   … とおくの 町の さかいめ(おか の ふち)
 *   7・8・9画目  … 町の いちばん 大きな たてもの(口)
 *   10・11・12画目 … たてもの から ひろがる 道(小)
 *
 * ながれ
 *   まだ くらい 朝、ねむそうな 子が おか を のぼってくる → 立ちどまって 東の空を 見る
 *   → お日さまが のぼり、空が あかるくなって 町の まどに あかり が ともる
 *   → 子は びっくり、そして 大よろこび(ばんざい)→ ほね が ひかって、絵が うすくなり、字「景」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, House, mixColor, mixPose, Notice, Person, posture, Sky, Stars, Sun, walk, type PersonPose } from '../sceneFigures'

const CHAR = '景'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.3
const LOOK = 2.5
const RISE_START = 2.8
const RISE_END = 5.0
const JOY = 5.0
const INK = 6.3
const DONE = 9.2
const DURATION = 10

/** 子の 足もと(おかの てまえ) */
const GROUND = 98
const KID_X = 93
const KID_HEIGHT = 44
/** お日さま(1〜4画目の 四角 の まんなか) */
const SUN: readonly [number, number] = [54, 25]
/** 町 と おか の さかい(6画目)。この線より 下が 陸 */
const RIDGE = 47

const LAND = '#9fd6a0'
const LAND_DARK = '#6dba7e'
const WALL = '#f6e2bd'
const ROOF = '#d9785a'
const ROAD = '#e8cf9c'
const LIGHT = '#ffd24a'

/** あさの 空: くらい → あかるい */
function morning(t: number): number {
  return mix(t, RISE_START, RISE_END + 0.4, 2, 0, easeInOut)
}

function SkyLayer({ t }: SceneProps) {
  const time = morning(t)
  return (
    <>
      <Sky time={time} />
      <Stars t={t} show={Math.max(0, Math.min(1, time - 0.8))} />
    </>
  )
}

/** 町: 大きな たてもの(7・8・9画目)と、はた(5画目)、小さな 家 */
function Town({ t }: SceneProps) {
  // お日さまが のぼる ほど、まどの あかり が ついて、町が めざめる
  const lit = span(t, RISE_START + 1.0, RISE_END + 0.2)
  const dawn = span(t, RISE_START + 0.8, RISE_END + 0.6)
  const wall = mixColor('#b9b4cc', WALL, dawn)
  const wave1 = wave(t, 1.6) * 1.2
  return (
    <>
      {/* 5画目: はた の ポール と はた */}
      <Bone char={CHAR} n={5} color="#9a8468" width={1.6} />
      <path d={`M54.2 37.6 q${5 + wave1} -1.2 ${9 + wave1 * 1.4} 0.4 q${-3} 2 ${-9 - wave1 * 1.4} 3.4 Z`} fill="#e8605a" />
      {/* 左の 小さな 家(山の かげ に ならぶ) */}
      <House x={21} y={61} width={13} light={lit} />
      <House x={85} y={60} width={10} light={lit} />
      {/* 7・8・9画目: 大きな たてもの。かべ・やね・まど */}
      <rect x="37" y="56" width="35" height="17" rx="1.5" fill={wall} />
      <rect x="37" y="56" width="35" height="3.2" rx="1.2" fill={mixColor('#8d86a8', ROOF, dawn)} />
      {[43.5, 54, 64.5].map((x) => (
        <rect key={x} x={x - 2.6} y="63" width="5.2" height="5.2" rx="1" fill={mixColor('#6f6a8c', LIGHT, lit)} />
      ))}
      <Bone char={CHAR} n={7} color="#b98a63" width={1.5} />
      <Bone char={CHAR} n={8} color="#b98a63" width={1.5} />
      <Bone char={CHAR} n={9} color="#b98a63" width={1.5} />
    </>
  )
}

/** 道(10・11・12画目): たてもの から てまえ へ ひろがる */
function Roads() {
  return (
    <>
      <Bone char={CHAR} n={10} color={ROAD} width={5} />
      <Bone char={CHAR} n={11} color={ROAD} width={4.4} />
      <Bone char={CHAR} n={12} color={ROAD} width={4.4} />
    </>
  )
}

/** 子の かっこう: ねむそう → 見上げる → びっくり → ばんざい */
function kidAt(t: number) {
  const walking = walk(t, { from: 135, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const walked = t >= WALK_END
  // 立ちどまって、左の 空を 見上げる。お日さまが 出ると ばんざい
  const look = span(t, LOOK, LOOK + 0.5, easeInOut)
  const cheer = span(t, JOY, JOY + 0.5, backOut)
  const still: PersonPose = { torso: 0, head: -14 * look }
  const cheerPose = mixPose(still, { ...posture('banzai', 'left'), rightArm: { swing: 128, bend: 12 }, leftArm: { swing: 150, bend: 8 }, head: -12 }, cheer)
  const hop = Math.max(0, Math.sin(span(t, JOY + 0.4, JOY + 2.4) * Math.PI * 3)) * 3 * span(t, JOY + 0.4, JOY + 0.6)
  const face = t < LOOK + 0.3 ? 'sleepy' : t < RISE_START + 1.4 ? 'normal' : t < JOY ? 'surprised' : 'joy'
  return {
    ...walking,
    pose: walked ? cheerPose : { ...walking.pose, torso: 5, head: 6 },
    ...(walked ? { facing: 'left' as const } : {}),
    y: GROUND,
    lift: hop,
    face,
  } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rise = span(t, RISE_START, RISE_END, easeOut)
  const sunY = mix(t, RISE_START, RISE_END, SUN[1] + 38, SUN[1], easeOut)
  const landIn = span(t, 0, 0.6, easeOut)
  const glow = rise * 0.55
  return (
    <>
      <Layer opacity={ink.picture}>
        <SkyLayer t={t} />
        {/* お日さま: 町の さかい の 向こうから のぼる(陸が かくす) */}
        <circle cx={SUN[0]} cy={sunY} r={26 * rise} fill="#ffe9a8" opacity={glow * 0.5} />
        <Sun t={t} x={SUN[0]} y={sunY} r={13} from={RISE_START} rays={rise} />
        <Bird x={26} y={26} t={t} flying facing="right" size={0.9} />
        {/* おか と 町 */}
        <Layer opacity={landIn} origin={[54, 100]} scaleY={0.6 + 0.4 * landIn}>
          <rect x="-2" y={RIDGE} width="113" height="64" fill={LAND} />
          <Bone char={CHAR} n={6} color={LAND_DARK} width={3.2} />
          <rect x="-2" y="76" width="113" height="40" fill={LAND_DARK} opacity="0.35" />
          <Roads />
          <Town t={t} />
        </Layer>
        <Layer opacity={span(t, WALK_START - 0.2, WALK_START + 0.1)}>
          <Person {...kid} build="child" height={KID_HEIGHT} />
        </Layer>
        <Notice x={KID_X - 7} y={GROUND - KID_HEIGHT - 4} r={5} show={during(t, RISE_START + 1.4, JOY + 0.2, 0.15)} dir={-1} />
        <Hearts t={t} x={KID_X - 4} y={GROUND - KID_HEIGHT - 6} show={during(t, JOY + 0.3, INK - 0.2, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.6, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}


const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'まだ くらい 朝', sound: 'pop' },
    { at: WALK_START, label: 'ねむそうな 子が おかを のぼる' },
    { at: RISE_START, label: 'お日さまが のぼる', sound: 'pop' },
    { at: JOY, label: '町が ひかって、子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '景 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
