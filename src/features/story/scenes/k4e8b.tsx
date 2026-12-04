/*
 * 事(こと): 子どもが、はたの ついた ぼうを 手で しっかり もって、おしごと(おまつりの はた あげ)を する。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … はた を つるす いちばん上の よこぼう
 *   2・3・4画目  … ぼうから つるされた はた(ぬの)の ふち と、下の ふち
 *   5・6・7画目  … ぼうを ささえる 木の わく(よこ板 3まい)。子どもの 手は ここの 高さで ぼうを にぎる
 *   8画目(丨)    … 地面に さした ながい ぼう(した の はね は ぼうの 根もと の 石)
 *
 * ながれ
 *   はた は まいて ある → 子どもが あるいてきて、はた を 見上げる(とまっていた 小鳥)
 *   → 両手で ぼうを つかみ、ぐっと ゆらす → 小鳥が とびたち、はた が ばさっと ひらく
 *   → 子どもは 大よろこび → ほね が ひかって、絵が うすくなり、字「事」が のこる
 *
 * 人は Person(あるきは walk)。ぼうを にぎる 手は { to } で 点を さす。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '事'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 2.3
const LOOK_UP = 2.5
const GRAB = 3.2
const SHAKE = 3.9
const OPEN = 4.7
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const KID_X = 40
const KID_HEIGHT = 44
const POLE_X = 54.8
/** 両手で にぎる 場所(ぼうの うえ) */
const GRIP_LOW: readonly [number, number] = [POLE_X - 0.5, 69]
const GRIP_HIGH: readonly [number, number] = [POLE_X - 0.5, 63]

const WOOD = '#c9955f'
const WOOD_DARK = '#a5764b'
const POLE = '#e8d3a6'
const CLOTH = '#e5463b'
const CLOTH_DARK = '#c13a31'
const STONE = '#9aa0a6'

/** 子どもの かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 20 })
  const walking = t < WALK_TO + 0.3
  const reach = span(t, GRAB, GRAB + 0.5, easeInOut)
  // ゆらす ときは 体を ぐっと まえ・うしろ に
  const shaking = during(t, SHAKE, OPEN + 0.5, 0.2)
  const rock = wave(t - SHAKE, 0.5) * shaking
  const hang = { swing: 4, bend: 8 }
  const pose: PersonPose = walking
    ? { ...w.pose, head: 4 }
    : {
        leftArm: mixLimb(hang, { to: [GRIP_LOW[0], GRIP_LOW[1] + rock * 1.4] }, reach),
        rightArm: mixLimb(hang, { to: [GRIP_HIGH[0], GRIP_HIGH[1] - rock * 1.4] }, reach),
        torso: reach * 4 + rock * 3,
        head: mix(t, LOOK_UP, LOOK_UP + 0.4, 4, -12, easeInOut) * (1 - span(t, OPEN, OPEN + 0.4)),
      }
  const face = t < LOOK_UP ? 'worried' : t < SHAKE ? 'surprised' : t < OPEN + 0.5 ? 'strain' : 'joy'
  return { ...w, y: GROUND, pose, face } as const
}

/** 木の わく(5〜7画目)・ぼう(8画目)・よこぼう(1画目) */
function Frame({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <>
      <ellipse cx="55" cy="97.4" rx={20 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[POLE_X, 96]}>
        {/* ぼう の 根もと の 石(8画目の はね) */}
        <ellipse cx="50.5" cy="93.2" rx="6.5" ry="3.2" fill={STONE} />
        <Bone char={CHAR} n={8} color={POLE} width={3.4} />
        {[5, 6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={n === 6 ? WOOD : WOOD_DARK} width={n === 6 ? 3.4 : 3} />
        ))}
        <Bone char={CHAR} n={1} color={WOOD_DARK} width={2.6} />
      </Layer>
    </>
  )
}

/** はた(まいて ある → ひらく)。ふち が 2〜4画目 に あたる */
function Banner({ t }: SceneProps) {
  const open = span(t, OPEN, OPEN + 0.55, backOut)
  const k = Math.max(0, open)
  const flutter = span(t, OPEN + 0.5, OPEN + 1) * wave(t, 0.9)
  const jiggle = during(t, SHAKE, OPEN + 0.3, 0.1) * wave(t, 0.35) * 1.6
  const top = 25
  const left = 31
  const right = 77
  const bottom = top + 3 + 17 * k
  const sag = flutter * 3.2
  const roll = 1 - Math.min(1, k)
  return (
    <Layer rotate={jiggle} origin={[POLE_X, 30]}>
      <path
        d={`M${left} ${top} L${right} ${top} L${right} ${bottom} Q${(left + right) / 2 + 6} ${bottom + sag} ${left} ${bottom - sag * 0.4} Z`}
        fill={CLOTH}
      />
      <path d={`M${left} ${top} L${right} ${top} L${right} ${top + 3 + 2 * k} L${left} ${top + 3 + 2 * k} Z`} fill={CLOTH_DARK} />
      {/* まるい しるし(ひらいた ときだけ 見える) */}
      <circle cx="46" cy={top + 3 + 8.5 * k} r={4.4 * k} fill="#fff6e0" opacity={k} />
      {/* まいて ある とき は ぬのの まるまり */}
      <ellipse cx={(left + right) / 2} cy={top + 3} rx={23} ry={2.4} fill={CLOTH_DARK} opacity={roll} />
    </Layer>
  )
}

/** はたの よこぼうに とまる 小鳥。ゆらされて とびたつ */
function Perch({ t }: SceneProps) {
  const fly = span(t, SHAKE + 0.2, SHAKE + 1.4, easeOut)
  const flying = fly > 0
  const x = 88 + fly * 36
  const y = 20.2 - fly * 14 - (flying ? Math.sin(fly * 9) * 1.2 : 0)
  const here = span(t, 0.6, 0.85)
  if (x > 125 || here <= 0) return null
  return <Layer opacity={here}><Bird x={x} y={y} t={t} flying={flying} facing="right" size={0.9} /></Layer>
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Frame t={t} />
        <Banner t={t} />
        <Perch t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...kid} look={{ ...LOOKS.boy, hat: 'school' }} />
          <Sweat t={t} x={KID_X - 7} y={GROUND - KID_HEIGHT - 2} show={during(t, SHAKE + 0.2, OPEN + 0.2, 0.15)} />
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
    { at: 0, label: 'はた の ぼうが 立つ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてくる' },
    { at: GRAB, label: '手で ぼうを しっかり もつ', sound: 'pop' },
    { at: OPEN, label: 'はた が ひらく!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '事 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
