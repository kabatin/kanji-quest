/*
 * 辺(へん): にんじゃが かたなを もって、みちの はしっこを そろり そろり。この へんを みまわる。
 *
 * ほね(画と絵の対応)
 *   1画目(おれ)  … 村の さかいに たつ「はた」(右の ポールと、かぜに なびく ぬの)
 *   2画目(ノ)    … にんじゃの かたな(手から ななめ上へ のびた 刃)
 *   3画目(丶)    … 空に うかぶ ほそい 雲
 *   4画目        … みちから わかれて 上へ のぼる 小みち
 *   5画目(ながい線) … 左から 右へ のびる、みち(にんじゃが あるく ところ)
 *
 * ながれ
 *   はたと みちが できる → にんじゃが かたなを もって、そろり そろり みちを あるく
 *   → ガサッと しげみが ゆれて、小鳥が とびだす。にんじゃ は はっと して かたなを かまえる
 *   → ただの 小鳥だった。ほっと にっこり、あたりを みまわして あんしん
 *   → ほね が ひかって、絵が うすくなり、字「辺」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, Notice, PALETTE, Person, personRig, Sigh, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '辺'

/** くぎり の時間(秒) */
const BUILD = 0.9
const WALK_END = 3.0
/** しげみが ゆれて、はっと する */
const NOTICE = 3.3
/** 小鳥だと わかって、ほっと する */
const RELIEF = 4.9
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 84
const HEIGHT = 44
/** にんじゃが とまる ところ(こし の x)。ここで かたなの 刃 が 2画目に のる */
const STOP_X = 33
/** かたなの 刃 の はじめ(つば)から さきまで の 長さ */
const BLADE = 38
/** しげみ の 場所 */
const BUSH: readonly [number, number] = [73, 85]
/** はた の ポール の x */
const POLE_X = 87

const NINJA = { ...LOOKS.boy, hair: '#2b2f3a', top: '#2f3542', bottom: '#2f3542', shoes: '#1f232b', accent: '#e8505b', hat: 'knit', hatColor: '#2f3542' } as const

/** みち と 小みち。うすい つち の 色で、はしを すこし ふとく */
function Roads({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, easeOut)
  return (
    <Layer opacity={grow}>
      <Bone char={CHAR} n={5} color="#c49a62" width={11} />
      <Bone char={CHAR} n={5} color="#dcbc86" width={8.4} />
      <Bone char={CHAR} n={4} color="#c49a62" width={7} />
      <Bone char={CHAR} n={4} color="#dcbc86" width={4.8} />
    </Layer>
  )
}

/** さかいに たつ はた。ぬのは かぜで ひらひら(左へ なびく) */
function Banner({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.9, backOut)
  const top = 22
  const bottom = 34
  const left = 65
  const steps = 8
  const edge = (y: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const k = i / steps
      const x = POLE_X - k * (POLE_X - left)
      return [x, y + Math.sin(k * 5 - t * 5) * 1.6 * k] as const
    })
  const upper = edge(top)
  const lower = edge(bottom).reverse()
  const d = [...upper, ...lower].map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z'
  const mid = Math.sin(0.5 * 5 - t * 5) * 1.6 * 0.5
  return (
    <Layer scaleY={grow} origin={[POLE_X, 90]}>
      <ellipse cx={POLE_X} cy="91" rx="5" ry="1.6" fill="#000000" opacity="0.1" />
      {/* ポール(1画目の たてぼう の ぶぶん から じめんまで) */}
      <rect x={POLE_X - 1.1} y="19.5" width="2.2" height="71.5" rx="1.1" fill={PALETTE.bark} />
      <circle cx={POLE_X} cy="19.3" r="2" fill="#ffd24a" />
      <path d={d} fill="#e8505b" />
      <circle cx={(POLE_X + left) / 2 + 2} cy={(top + bottom) / 2 + mid} r="3" fill="#fff4e0" />
    </Layer>
  )
}

/** ほそい 雲(3画目)。ゆっくり ながれる */
function Wisp({ t }: SceneProps) {
  const drift = wave(t, 5) * 1.2
  return (
    <Layer x={drift} opacity={span(t, 0.1, 0.6)}>
      <Bone char={CHAR} n={3} color="#ffffff" width={3.6} />
    </Layer>
  )
}

/** しげみ。ガサッと ゆれる */
function Bush({ t }: SceneProps) {
  const shake = during(t, NOTICE - 0.15, NOTICE + 0.7, 0.1)
  const dx = wave(t, 0.14) * 1.1 * shake
  return (
    <Layer x={dx} opacity={span(t, 0.3, 0.8)}>
      <ellipse cx={BUSH[0]} cy={BUSH[1] + 1} rx="10" ry="2.2" fill="#000000" opacity="0.1" />
      <circle cx={BUSH[0] - 4.4} cy={BUSH[1] - 3.2} r="5.6" fill={PALETTE.leafDark} />
      <circle cx={BUSH[0] + 4} cy={BUSH[1] - 3.6} r="6" fill={PALETTE.leafDark} />
      <circle cx={BUSH[0]} cy={BUSH[1] - 6.4} r="6.4" fill={PALETTE.leaf} />
      <circle cx={BUSH[0] - 1.6} cy={BUSH[1] - 8} r="3.4" fill={PALETTE.leafLight} />
    </Layer>
  )
}

/** しげみ から とびだす 小鳥 */
function Startled({ t }: SceneProps) {
  const p = span(t, NOTICE + 0.15, NOTICE + 1.9, easeIn2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={BUSH[0] + p * 48} y={BUSH[1] - 8 - p * 58 - Math.sin(p * 18) * 1.4} t={t} flying facing="right" />
}

/** はじめ ゆっくり、あとで はやく とびさる ための かんきゅう */
function easeIn2(k: number): number {
  return k * (0.5 + 0.5 * k)
}

/** にんじゃ の 場所 と かっこう(あるく → はっと → ほっと) */
function ninjaAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'smile' } {
  const w = walk(t, { from: -14, to: STOP_X, start: BUILD, end: WALK_END, build: 'child', height: HEIGHT, step: 12, armSwing: 8 })
  const alert = span(t, NOTICE, NOTICE + 0.35, easeOut)
  // 手の 高さ: そろりと あるく ときは ひくく、かまえると すこし 上
  const hand: readonly [number, number] = [w.x + 9, mix(t, NOTICE, NOTICE + 0.35, 74, 69.5, easeOut)]
  // 小鳥を 目で おう ところで 見上げ、ほっと して 目を もどす
  const look = mix(t, NOTICE, NOTICE + 0.35, 6, -12, easeOut)
  const relax = span(t, RELIEF, RELIEF + 0.5, easeInOut)
  const head = look + relax * 14
  const torso = 7 - alert * 7
  const pose = { ...w.pose, leftArm: { to: hand }, torso, head }
  const face = t < NOTICE ? 'normal' : t < RELIEF ? 'surprised' : 'smile'
  return { ...w, y: GROUND, pose, face }
}

/** にんじゃ の かたな。手の 中の つか から、刃 が ななめ上へ のびる */
function Katana({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {/* つか(手の うしろへ 少し 出る) */}
      <rect x="-6" y="-1.1" width="9" height="2.2" rx="1" fill="#6b2f3a" />
      <rect x="-2" y="-1.1" width="1.1" height="2.2" fill="#8d4a56" />
      {/* つば */}
      <ellipse cx="3.2" cy="0" rx="1" ry="3" fill="#d9a63a" />
      {/* 刃 */}
      <path d={`M4 -1.5 L${BLADE - 3} -1.4 Q${BLADE} -1.2 ${BLADE + 0.6} 0 L${BLADE - 1} 1.5 L4 1.5 Z`} fill="#dfe6ee" />
      <path d={`M4 0.4 L${BLADE - 1} 0.4 L${BLADE - 1} 1.5 L4 1.5 Z`} fill="#b3bfcc" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const ninja = ninjaAt(t)
  const rig = personRig(ninja)
  const head = rig.world.head
  const handEnd = rig.world.arms.left.end
  // かたな の むき: そろり ではは ほぼ 上、はっと して 2画目の むき(まえ上がり)
  const angle = mix(t, NOTICE, NOTICE + 0.35, -74, -63, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Wisp t={t} />
        <Roads t={t} />
        <Banner t={t} />
        <Bush t={t} />
        <Layer opacity={span(t, BUILD - 0.1, BUILD + 0.15)}>
          <Person {...ninja} look={NINJA} />
          <Katana x={handEnd[0]} y={handEnd[1]} angle={angle} />
          <Notice x={head[0] + 7} y={head[1] - 9} r={3.2} show={during(t, NOTICE, NOTICE + 0.9, 0.12)} dir={1} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, NOTICE + 0.3, RELIEF, 0.2)} />
          <Sigh x={head[0] + 5} y={head[1] + 5} p={span(t, RELIEF, RELIEF + 0.9, easeOut)} show={during(t, RELIEF, RELIEF + 0.9, 0.2)} dir={1} />
        </Layer>
        <Startled t={t} />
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
    { at: 0, label: 'みちと はたが できる', sound: 'pop' },
    { at: BUILD, label: 'にんじゃが かたなを もって そろり そろり' },
    { at: NOTICE, label: 'ガサッ! しげみから 小鳥。はっと かまえる', sound: 'pop' },
    { at: RELIEF, label: '小鳥だった。ほっと して みまわす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '辺 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
