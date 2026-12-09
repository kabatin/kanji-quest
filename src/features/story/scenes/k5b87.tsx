/*
 * 宇(う): のきの下から 出て、夜空を みあげる。星が いっぱい。うちゅうの「う」。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … やねの てっぺんの かざり(むなぎの 小さな はしら)
 *   2画目(ノ)  … やねの 左の はし(のきの さき)
 *   3画目(一)  … やねの うえの へり(右はしは 少し まがって のきに なる)
 *   4画目(一)  … やねの 下の はり(かべの 上の よこ木)
 *   5画目(一)  … えんがわの てすり
 *   6画目(亅)  … のきを ささえる はしら(下は 石の だい)
 *
 * ながれ
 *   ゆうぐれ、のきの下で 子が ひとり つまらなそうに している → 空が くらく なって、1つ 目の 星が ちかっ
 *   → 「はっ」と 気づいて、のきの 外へ あるいていく → あたまを そらして みあげる
 *   → 星が ぽつぽつ ふえて 星空に → 大よろこびで ぴょん → ほね が ひかって、絵が うすくなり、字「宇」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, Person, personRig, walk, type PersonPose } from '../sceneFigures'

const CHAR = '宇'

/** くぎり の時間(秒) */
const FIRST_STAR = 2.1
const NOTICE = 2.6
const WALK_START = 3.0
const WALK_END = 4.7
/** みあげる */
const LOOK = 4.7
const JOY = 6.4
const INK = 7.6
const DONE = 10.7
const DURATION = 11.4

const GROUND = 95
/** のきの 下 → のきの 外 の あるきはじめ・あるきおわり(こし の x) */
const FROM_X = 44
const TO_X = 9
const HEIGHT = 44

const ROOF = '#a8584a'
const ROOF_DARK = '#7d3f37'
const WALL = '#d9b48a'
const WALL_SHADE = '#b88f66'
const WOOD = '#8c5b3c'
const WOOD_DARK = '#6b4129'
const STONE = '#9a9aa4'
const LIGHT = '#ffe08a'

/** 星の 場所と、あらわれる 時刻。1つ 目(いちばん 左)だけ 先に ちかっと 光る */
const STARS: readonly (readonly [number, number, number])[] = [
  [14, 24, FIRST_STAR],
  [6, 8, 4.9],
  [22, 12, 5.1],
  [34, 5, 5.3],
  [46, 10, 5.0],
  [66, 6, 5.5],
  [78, 13, 5.2],
  [95, 8, 5.6],
  [103, 36, 5.4],
  [18, 36, 5.7],
  [5, 50, 5.9],
]

/** 4つの とがった 星(中心 が 0,0) */
function Star({ x, y, r, glow }: { readonly x: number; readonly y: number; readonly r: number; readonly glow: number }) {
  if (r <= 0) return null
  const k = r * 0.28
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.7} fill={LIGHT} opacity={0.22 * glow} />
      <path d={`M0 ${-r} Q${k} ${-k} ${r} 0 Q${k} ${k} 0 ${r} Q${-k} ${k} ${-r} 0 Q${-k} ${-k} 0 ${-r} Z`} fill={LIGHT} />
    </g>
  )
}

function Starfield({ t }: SceneProps) {
  return (
    <>
      {STARS.map(([x, y, at], i) => {
        const pop = span(t, at, at + 0.4, backOut)
        const twinkle = 1 + 0.18 * wave(t, 1.1, i * 0.41)
        return <Star key={`${x}:${y}`} x={x} y={y} r={Math.max(0, pop * (i === 0 ? 3.1 : 2.2) * twinkle)} glow={Math.min(1, pop)} />
      })}
    </>
  )
}

/** うちの かべ・まど・えんがわ・のき(やね)。1〜6画目 が ここに のる */
function House({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  // くらく なる と まど に あかり が つく
  const lamp = span(t, 1.4, 3.2)
  return (
    <Layer scaleY={0.85 + 0.15 * rise} opacity={Math.min(1, rise * 1.4)} origin={[54, GROUND]}>
      {/* かべ(のき の 下) */}
      <rect x="22.5" y="36" width="67" height={GROUND - 36} fill={WALL} />
      <rect x="22.5" y="36" width="67" height="10" fill={WALL_SHADE} opacity="0.6" />
      {/* まど: あかり が つくと 光が 外へ にじむ */}
      <rect x="66" y="66" width="14" height="14" rx="1.5" fill={WOOD_DARK} />
      <rect x="67.4" y="67.4" width="11.2" height="11.2" rx="1" fill={LIGHT} opacity={0.35 + 0.65 * lamp} />
      <path d="M73 67.4 v11.2 M67.4 73 h11.2" stroke={WOOD_DARK} strokeWidth="0.9" />
      {/* やね */}
      <path d="M21.8 44 Q22 37 26.5 28.5 L84 25.6 Q92 25.6 90 31 Q88.5 34.5 85 36.6 L26 38.4 Z" fill={ROOF} />
      <Bone char={CHAR} n={1} color={ROOF_DARK} width={3} />
      <Bone char={CHAR} n={2} color={ROOF_DARK} width={3.2} />
      <Bone char={CHAR} n={3} color={ROOF_DARK} width={3.4} />
      {/* はり と てすり */}
      <Bone char={CHAR} n={4} color={WOOD} width={3} />
      <Bone char={CHAR} n={5} color={WOOD} width={3.2} />
      {/* てすり の 下の こまかい たて木(はしら の よこ 2本) */}
      {[26, 38, 70, 86].map((x) => (
        <rect key={x} x={x - 0.9} y="61.5" width="1.8" height="16" rx="0.9" fill={WOOD_DARK} opacity="0.85" />
      ))}
      {/* はしら と 石の だい */}
      <ellipse cx="54.2" cy={GROUND - 1.4} rx="7" ry="3" fill={STONE} />
      <Bone char={CHAR} n={6} color={WOOD} width={4.4} />
    </Layer>
  )
}

/** 子の 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: FROM_X, to: TO_X, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT, armSwing: 20 })
  const tired = t < NOTICE
  // みあげる: あたま を うしろへ そらす。きもち よく 息を すう
  const look = span(t, LOOK, LOOK + 0.7, easeInOut)
  const hop = Math.max(0, Math.sin(span(t, JOY, JOY + 1.6) * Math.PI * 3)) * (t >= JOY && t < JOY + 1.6 ? 3.2 : 0)
  const cheer = span(t, JOY, JOY + 0.4, easeOut)
  const hang = { swing: 4, bend: 8 }
  const up = { swing: 125, bend: 12 }
  const walking = t < WALK_END
  const pose: PersonPose = walking
    ? { ...w.pose, head: t < NOTICE ? 12 : 0 - span(t, WALK_END - 0.5, WALK_END) * 6 }
    : {
        leftArm: mixLimb(hang, up, cheer),
        rightArm: mixLimb(hang, up, cheer),
        torso: -5 * look + 4 * wave(t, 1.6) * (1 - cheer),
        head: -16 * look,
      }
  // 立ちどまっている ときの ゆれ: 足が そろう まで は あるきの ポーズ
  const face = tired ? 'sleepy' : t < JOY - 0.8 ? 'surprised' : 'joy'
  return { ...w, y: GROUND, lift: hop, pose, face, gazeY: look > 0 ? -1 : 0.8 } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const dusk = mix(t, 0.4, 4.4, 1, 2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={dusk} sun={[92, 78]} clouds={[[-4, 56, 0.9]]} ground={GROUND + 2} moon={[100, 15]} moonPhase="crescent" />
        <Starfield t={t} />
        <House t={t} />
        <Person {...kid} build="child" height={HEIGHT} look={LOOKS.girl} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} dir={1} />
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
    { at: 0, label: 'ゆうぐれ。のきの 下で 子が ひとり', sound: 'pop' },
    { at: FIRST_STAR, label: '星が ひとつ ちかっ' },
    { at: WALK_START, label: 'のきの 外へ でていく' },
    { at: LOOK, label: '空を みあげる。星が いっぱい', sound: 'pop' },
    { at: JOY, label: '大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宇 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
