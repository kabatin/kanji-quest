/*
 * 樹(じゅ): 子どもが 手で なえぎを 立てて 土に うえる。やがて 大きな 木に そだつ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木)  … うえた なえぎ が そだった 大きな 木(えだ・みき・左右の えだ)
 *   5〜14画目(尌) … 木の よこで なえぎを たてる 子(うえる ようす)。字の 右がわ に あたる
 *   15・16画目(寸) … 子の 手。さいごに りょうてを あげて よろこぶ
 *   (尌の 画は、絵の 子の すがた と だいたい おなじ あたり。ぴったりは 重ねない)
 *
 * ながれ
 *   あなが ほって ある → 子が なえぎを だいじに かかえて あるいてくる
 *   → しゃがんで 土に うえ、まわりの 土を ぽんぽん と おさえる
 *   → 立って みまもると、なえぎが ぐんぐん のびて 大きな 木になる(びっくり)
 *   → りょうてを あげて 大よろこび。小鳥が とまる
 *   → ほね が ひかって、絵が うすくなり、字「樹」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, mixPose, PALETTE, Person, personRig, posture, walk, type Expression, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '樹'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.7
/** しゃがみきる */
const SQUAT = 3.4
/** 土を ぽんぽん と おさえる */
const PAT = 3.7
const STAND = 5.0
/** なえぎ が そだつ */
const GROW = 5.3
const GROWN = 6.7
/** りょうてを あげて よろこぶ */
const CHEER = 7.0
const INK = 8.2
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
/** 子の ひだりむき の あし もと(木の みぎがわ) */
const KID_X = 47
const KID_HEIGHT = 44
/** なえぎ を うえる ところ(木の みき の ねもと) */
const TREE_X = 28.7
/** 土に ふれる 手の 場所 */
const SOIL_HANDS: Point = [33, 92]

/** 木ぜんたい(みき・えだ・葉)。scale で 小さな なえぎ に なる。ねもと(TREE_X, GROUND)が じく */
function TreeShape({ scale, base, sway }: { readonly scale: number; readonly base: Point; readonly sway: number }) {
  return (
    <Layer x={base[0] - TREE_X} y={base[1] - GROUND}>
      <Layer scale={scale} origin={[TREE_X, GROUND]}>
        <path d="M19.5 97 Q25.5 91 24.6 83 L33.4 83 Q33 91 39 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M26.6 52 q1.6 5 0 11 M31.2 66 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
        {/* えだの先の 小さな しげみ */}
        <g transform={`rotate(${sway * 0.6} ${TREE_X} 38)`}>
          <circle cx="11.5" cy="73.4" r="5" fill={PALETTE.leafDark} />
          <circle cx="13.4" cy="70.8" r="3.6" fill={PALETTE.leaf} />
          <circle cx="40" cy="55" r="4.2" fill={PALETTE.leafDark} />
          <circle cx="38.8" cy="52.8" r="3" fill={PALETTE.leaf} />
        </g>
        <Canopy x={TREE_X} y={22} r={29} sway={sway} fruit />
      </Layer>
    </Layer>
  )
}

/** あなと 土(さいしょは あな、うえると 土が もりあがる) */
function Soil({ t }: SceneProps) {
  const fill = span(t, SQUAT, PAT + 0.9, easeOut)
  return (
    <>
      <ellipse cx={TREE_X} cy={97.4} rx={7.5} ry={2.1} fill={PALETTE.soilDark} opacity={1 - fill * 0.6} />
      <ellipse cx={TREE_X + 0.6} cy={96.6} rx={6 + fill * 3.4} ry={0.4 + fill * 2.4} fill={PALETTE.soil} opacity={fill} />
      <ellipse cx={TREE_X + 2.4} cy={95.9} rx={fill * 3} ry={fill * 1.1} fill={PALETTE.soilDark} opacity={0.5 * fill} />
    </>
  )
}

/** 子の ポーズ。あるく(なえぎ を かかえる)→ しゃがんで うえる → 立つ → りょうてを あげる */
function kidPose(t: number): { readonly placement: ReturnType<typeof walk>; readonly pose: PersonPose; readonly hands: Point; readonly face: Expression; readonly hop: number } {
  const w = walk(t, { from: 140, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const chest: Point = [w.x - 10, GROUND - 14]
  const squat = span(t, WALK_END, SQUAT, easeInOut)
  const rise = span(t, STAND - 0.5, STAND, easeInOut)
  const cheer = span(t, GROWN - 0.3, CHEER, easeInOut)
  const pat = Math.abs(wave(t, 0.5)) * 1.6 * during(t, SQUAT + 0.1, PAT + 1.0, 0.1)
  // 手の 場所: むねの まえ → 土の うえ。立ったら おろす
  const hands: Point = [chest[0] + (SOIL_HANDS[0] - chest[0]) * squat, chest[1] + (SOIL_HANDS[1] - chest[1]) * squat + pat]
  const holding: PersonPose = { ...w.pose, leftArm: { to: hands }, rightArm: { to: hands } }
  const squatting = mixPose(w.pose, posture('squat', 'left'), squat)
  const planting: PersonPose = t < WALK_END ? holding : { ...squatting, leftArm: { to: hands }, rightArm: { to: hands } }
  const standing = mixPose(posture('squat', 'left'), posture('stand', 'left'), rise)
  const base = t < STAND - 0.5 ? planting : t < STAND ? standing : mixPose(posture('stand', 'left'), { leftArm: { swing: 125, bend: 25 }, rightArm: { swing: 125, bend: 25 } }, cheer)
  const looking = -mix(t, STAND, GROWN - 0.4, -2, 12, easeInOut) * span(t, STAND, STAND + 0.01)
  const head = t < STAND ? 6 : looking * 0.9 + 4
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 2.6 * during(t, CHEER, INK - 0.1, 0.2)
  const face: Expression = t < WALK_END ? 'normal' : t < STAND + 0.2 ? 'smile' : t < GROWN - 0.6 ? 'surprised' : 'joy'
  return { placement: w, pose: { ...base, head }, hands, face, hop }
}

function Kid({ t }: SceneProps) {
  const k = kidPose(t)
  return (
    <Person
      {...k.placement}
      y={GROUND}
      facing="left"
      build="child"
      height={KID_HEIGHT}
      face={k.face}
      gazeY={t < STAND ? 1 : -0.8}
      lift={k.hop}
      pose={k.pose}
    />
  )
}

/** うでの 手の 場所に あわせた なえぎ(はこび中 は 手に、うえたら 土に) */
function Sapling({ t }: SceneProps) {
  const k = kidPose(t)
  const planted = span(t, SQUAT + 0.1, PAT, easeOut)
  const base: Point = [k.hands[0] + (TREE_X - k.hands[0]) * planted, k.hands[1] + (GROUND - k.hands[1]) * planted]
  const grow = span(t, GROW, GROWN, easeInOut)
  const scale = 0.2 + 0.8 * grow
  const sway = wave(t, 3.4) * 1.3 * grow
  // なえぎは まず 小さく うえられ、あとから 大きく なる
  const hold = t < SQUAT + 0.1
  return (
    <>
      <TreeShape scale={scale} base={t < PAT ? base : [TREE_X, GROUND]} sway={sway} />
      {hold && <ellipse cx={base[0]} cy={base[1] + 0.8} rx={2.2} ry={1.5} fill={PALETTE.soil} />}
    </>
  )
}

/** 手の まわりで ぽんぽん と 土が はねる */
function Puffs({ t }: SceneProps) {
  const show = during(t, SQUAT + 0.2, PAT + 1.0, 0.1)
  if (show <= 0) return null
  const p = (t * 2) % 1
  return (
    <g opacity={show * (1 - p)} fill={PALETTE.soil}>
      <circle cx={SOIL_HANDS[0] + 1 + p * 3} cy={SOIL_HANDS[1] + 1 - p * 5} r="0.9" />
      <circle cx={SOIL_HANDS[0] - 2 - p * 2} cy={SOIL_HANDS[1] + 2 - p * 4} r="0.7" />
    </g>
  )
}

/** そだった 木に 小鳥が とんできて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, GROWN + 0.3, GROWN + 1.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 73} y={4 + arrive * 7.4 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed} />
}

/** なえぎが のびる あいだ、きらきら ひかる つぶ(ぐんぐん) */
function GrowSparks({ t }: SceneProps) {
  const show = during(t, GROW, GROWN, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#fff6b0">
      {[0, 1, 2, 3].map((i) => {
        const p = (t * 1.3 + i * 0.25) % 1
        return <circle key={i} cx={TREE_X - 12 + i * 8 + Math.sin(p * 6 + i) * 2} cy={70 - p * 52} r={0.9 * (1 - p)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const k = kidPose(t)
  const head = personRig({ ...k.placement, y: GROUND, facing: 'left', build: 'child', height: KID_HEIGHT, pose: k.pose }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Soil t={t} />
        <Sapling t={t} />
        <GrowSparks t={t} />
        <Puffs t={t} />
        <Kid t={t} />
        <Hearts t={t} x={head[0] - 4} y={head[1] - 8} show={during(t, CHEER, INK - 0.1, 0.25)} />
        <Songbird t={t} />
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
    { at: 0, label: '土に あなが ある', sound: 'pop' },
    { at: WALK_START, label: '子が なえぎを かかえて くる' },
    { at: SQUAT, label: 'しゃがんで 土に うえる', sound: 'pop' },
    { at: GROW, label: 'なえぎが ぐんぐん のびる' },
    { at: CHEER, label: '大きな 木に なって 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '樹 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
