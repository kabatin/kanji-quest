/*
 * 居(いる): おじいさんが ふるい いすに こしを おろして、ずっと そこに いる。
 *
 * ほね(画と絵の対応)
 *   1画目(つ)   … えんがわの やね の いちばん上の はり。右はしは 下へ おりる かど の いた
 *   2画目(一)   … やね の ひさし(のき)の いた
 *   3画目(ノ)   … やねを ななめに ささえる つっかえぼう
 *   4画目(一)   … つっかえぼう から 右へ はった せんたく ひも(おじいさんの せなかの うしろ)
 *   5画目(丨)   … いすに すわった おじいさんの 上体
 *   6画目(丨)   … いすの 左がわ(あし)
 *   7画目(┐)   … いすの ざめん と 右がわ(あし)
 *   8画目(一)   … いすの 下の よこぎ
 *
 * ながれ
 *   えんがわ が できる → こしの わるい おじいさんが ふるい いすの ところへ あるいてくる
 *   → 「どっこいしょ」と こしを おろして ほっと する
 *   → そのまま ずっと そこに いる(日が かたむいて、夕やけに。小鳥が きて、葉が おちて、せんたくものが ゆれる)
 *   → ほね が ひかって、絵が うすくなり、字「居」が のこる
 *
 * 人は Person(あるきは walk、すわりは posture('sitChair'))、いすは Chair、背景は Backdrop。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, byTime, Chair, LOOKS, mixPose, PALETTE, Person, posture, shade, Sigh, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '居'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const ARRIVE = 3.0
const SIT = 3.1
const SETTLED = 3.8
/** ずっと そこに いる あいだ(日が かたむく) */
const STAY_FROM = 3.9
const STAY_TO = 6.6
const INK = 6.9
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** いす と おじいさんの こし の x。5画目の たて線 の 下に あたる */
const SEAT_X = 60
const ELDER_HEIGHT = 56

const WALL = '#f3e6cc'
const ROOF = '#b5654a'
const ROOF_DARK = '#8f4a36'
const FLOOR_WOOD = '#c99a68'
const CLOTH_A = '#ffffff'
const CLOTH_B = '#8fc7ee'

/** 夕やけ(0 = 昼、1 = 夕方) */
const duskAt = (t: number): number => mix(t, STAY_FROM, STAY_TO, 0, 1)

/** えんがわ: かべ・ゆか が 立ち、やね が 上から ぽん と のる。1・2画目 = やね、3画目 = つっかえぼう */
function Porch({ t }: SceneProps) {
  const dusk = duskAt(t)
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.25, 0.8, -26, 0, backOut)
  const wall = byTime(dusk, WALL, '#f0cfa2', '#a99ab0')
  return (
    <>
      <Layer scaleY={posts} origin={[56, 97]}>
        <rect x="30" y="34" width="56" height="58" fill={wall} />
        <rect x="30" y="90" width="56" height="7" rx="1.2" fill={byTime(dusk, FLOOR_WOOD, '#b88455', '#7d6a6e')} />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.25, 0.4)}>
        <path d="M26 35 L33 13 H83 L90 35 Z" fill={ROOF} />
        <path d="M30 24 H86" stroke={ROOF_DARK} strokeWidth="0.8" opacity="0.5" />
        <Bone char={CHAR} n={1} color={ROOF_DARK} width={3.6} />
        <Bone char={CHAR} n={2} color={shade(ROOF_DARK, 0.9)} width={3.2} />
      </Layer>
      <Layer scale={span(t, 0.4, 0.85, backOut)} origin={[14, 92]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.6} />
        <ellipse cx="13.6" cy="91.4" rx="5.4" ry="2.4" fill="#9a9a9a" />
      </Layer>
    </>
  )
}

/** せんたく ひも(4画目)。左は つっかえぼう、右は 細い ぼう に むすぶ。せんたくものが ゆれる */
function Laundry({ t }: SceneProps) {
  const appear = span(t, 0.6, 1.0, easeOut)
  const sway = wave(t, 2.6) * 1.6
  return (
    <Layer opacity={appear}>
      <rect x="92" y="52" width="1.8" height="44" rx="0.8" fill={PALETTE.bark} />
      <Bone char={CHAR} n={4} color="#8d8d86" width={0.9} />
      {/* ひもに ぶらさがる 小さな ぬの(ひもの 下へ たれる) */}
      <g transform={`rotate(${sway} 42 55)`}>
        <path d="M39 55 h7 v9 q-3.5 1.4 -7 0 Z" fill={CLOTH_A} />
      </g>
      <g transform={`rotate(${-sway} 84 55)`}>
        <path d="M80 55 h8 v7 q-4 1.4 -8 0 Z" fill={CLOTH_B} />
      </g>
    </Layer>
  )
}

/** おじいさんの 場所と かっこう。あるいてきて、どっこいしょ と すわる */
function elderAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: SEAT_X, start: WALK_FROM, end: ARRIVE, build: 'elder', height: ELDER_HEIGHT, armSwing: 10 })
  const sit = span(t, SIT, SETTLED, easeInOut)
  const sitting = mixPose(posture('stand', 'right'), posture('sitChair', 'right'), sit)
  const doze = during(t, 5.0, 6.0, 0.3)
  const face = t < SIT ? 'worried' : t < SETTLED + 0.3 ? 'normal' : doze > 0.5 ? 'closed' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.elder,
    face,
    pose: t < SIT ? { ...walking.pose, torso: 14 } : { ...sitting, head: mix(t, 5.0, 5.4, 0, 4) * (1 - span(t, 5.9, 6.3)) },
  }
}

/** いす(ふるい いす: ざめん に つぎあて) */
function OldChair({ t }: SceneProps) {
  const pop = span(t, 0.5, 0.95, backOut)
  const seat = { x: SEAT_X, y: GROUND, facing: 'right', pose: posture('sitChair', 'right') } as const
  return (
    <Layer scale={pop} origin={[SEAT_X, GROUND]}>
      <Chair {...seat} />
    </Layer>
  )
}

/** ずっと そこに いる あいだ に、小鳥が とんできて ひもに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 4.3, 5.1, easeOut)
  const leave = span(t, 6.3, 7.0, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? 118 - arrive * 31 : 87 + leave * 40
  const y = arrive < 1 ? 6 + arrive * 41 - Math.sin(arrive * Math.PI) * 7 : 47 - leave * 30
  return <Bird x={x} y={y} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/** 葉が ひらひら おちる(ときが たつ しるし) */
function FallingLeaf({ t, from, x0 }: { readonly t: number; readonly from: number; readonly x0: number }) {
  const p = span(t, from, from + 2.8)
  if (p <= 0 || p >= 1) return null
  const x = x0 + p * 10 + Math.sin(p * 8) * 4
  return <path d="M0 -2.8 Q2.5 0 0 2.8 Q-2.5 0 0 -2.8 Z" fill="#e59a3d" transform={`translate(${x} ${6 + p * 88}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const elder = elderAt(t)
  const dusk = duskAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={dusk} sun={[90, 24 + dusk * 52]} clouds={[[20, 16, 0.7], [98, 12, 0.6]]} tufts={[6, 104]} />
        <Porch t={t} />
        <Laundry t={t} />
        <OldChair t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...elder} />
          <Sweat t={t} x={SEAT_X - 24} y={GROUND - 46} show={during(t, 1.6, ARRIVE, 0.2)} />
          <Sigh x={SEAT_X + 14} y={GROUND - 40} p={span(t, SETTLED, SETTLED + 0.8, easeOut)} show={during(t, SETTLED, SETTLED + 0.8, 0.2)} />
        </Layer>
        <Songbird t={t} />
        <FallingLeaf t={t} from={4.2} x0={4} />
        <FallingLeaf t={t} from={5.2} x0={98} />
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
    { at: 0, label: 'えんがわ と ふるい いす が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'おじいさんが あるいてくる' },
    { at: SIT, label: 'どっこいしょ と こしを おろす', sound: 'pop' },
    { at: STAY_FROM, label: 'ずっと そこに いる。日が かたむく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '居 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
