/*
 * 英(ひときわ すぐれた はな): くさはらの まんなかに、ひとつだけ きれいな 花。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … せの たかい くさはらの うえの ふち(くさの さきが ならぶ ライン)
 *   2・3画目     … くさはらから ぴょんと のびた 2ほんの くさの ほ(艹の たて 2画)
 *   4・5画目     … 花の 大きな かんむり(花びらの かたまり)の 左がわ と うえ・右がわ
 *   6画目(一)    … 花の したから 左右に ひろがる 2まいの は
 *   7画目(ノ)    … 花を ささえる くき(ねもとから 右うえへ そって のびる)
 *   8画目(\)     … くきから ななめに たれる 長い は
 *
 * ながれ
 *   せの たかい くさはらが のびる → 子どもが あるいてきて、どこを みても おなじ みどりで たいくつ(ためいき)
 *   → くさはらの まんなかに、ぽん と 1りん だけ 花が ひらく → 子どもは はっと して、びっくり
 *   → にっこり。ちょうちょも 花に とまる → ほね が ひかって、絵が うすくなり、字「英」が のこる
 *
 * 人は Person(あるきは walk)。くさはら・花・ちょうちょ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '英'

/** くぎり の時間(秒) */
const GRASS_UP = 0.9
const WALK = 0.9
const STOP = 2.7
const BLOOM = 3.4
const NOTICE = 4.1
const SMILE = 4.8
const INK = 6.2
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
/** 子ども(こし)の x。花の ねもと(7画目の 下)より 右に */
const KID_X = 94
const KID_HEIGHT = 44

/** 花の かんむり の まんなか */
const BLOOM_C: readonly [number, number] = [54.5, 53]
/** くき が 7画目の どこ(0〜1)から 見えるか。それより 上は 花の したに かくれる */
const STEM_FROM = 0.3
/** くき の 上で、左右の は が 出る ところ(6画目の 線の うえで くき と まじわる 位置) */
const LEAF_AT = 0.43

const GRASS_DARK = '#3b8a52'
const GRASS_MID = '#4a9c60'
const PETAL = '#f58fb0'
const PETAL_LIGHT = '#ffc7d8'
const POLLEN = '#ffd24a'
const POLLEN_DARK = '#f0a830'

/** せの たかい くさはら。どこも おなじ みどり。上の ふちに 1画目、ぴょんと のびた ほ に 2・3画目 */
function Thicket({ t }: SceneProps) {
  const up = span(t, 0, GRASS_UP, backOut)
  const sway = wave(t, 3.2) * 0.9
  const blades = Array.from({ length: 23 }, (_, i) => i)
  const top = 27
  // はの さき: 場所ごとに すこし ちがう たかさ(かならず 同じ 計算)
  const tipY = (i: number) => top - 3 - ((i * 37) % 7)
  const edge = blades.map((i) => `L${i * 5 - 2} ${top} L${i * 5 + 0.5 + sway * (0.4 + (i % 3) * 0.2)} ${tipY(i)} L${i * 5 + 3} ${top}`).join(' ')
  return (
    <Layer scaleY={up} origin={[54.5, 93]}>
      <path d={`M-4 94 L-4 ${top} ${edge} L112 ${top} L112 94 Z`} fill={GRASS_DARK} />
      {/* てまえの すこし 明るい はの すじ */}
      <path d="M-4 94 L-4 52 Q12 44 28 54 Q40 46 54 56 Q70 46 84 54 Q98 46 112 52 L112 94 Z" fill={GRASS_MID} />
      <path d="M6 94 q1 -12 -1 -24 M22 94 q2 -14 0 -26 M46 94 q-1 -10 1 -22 M64 94 q2 -12 0 -24 M84 94 q-1 -14 1 -26 M102 94 q1 -10 -1 -22" fill="none" stroke={GRASS_DARK} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
      {/* 1画目: 上の ふち */}
      <Bone char={CHAR} n={1} color={GRASS_MID} width={2.6} />
      {/* 2・3画目: くさの ほ */}
      <Bone char={CHAR} n={2} color={GRASS_MID} width={2.4} />
      <Bone char={CHAR} n={3} color={GRASS_MID} width={2.4} />
      <ellipse cx="37.9" cy="14.5" rx="1.8" ry="3" fill="#c9b36b" transform="rotate(-8 37.9 14.5)" />
      <ellipse cx="67.5" cy="12" rx="1.8" ry="3" fill="#c9b36b" transform="rotate(4 67.5 12)" />
    </Layer>
  )
}

/** 花: くき と は が のびて、さいごに 大きな かんむり が ぽん と ひらく */
function Flower({ t }: SceneProps) {
  const stem = span(t, BLOOM, BLOOM + 0.7, easeOut)
  const leaves = span(t, BLOOM + 0.3, BLOOM + 1.0, easeOut)
  const open = Math.max(0, span(t, BLOOM + 0.6, BLOOM + 1.4, backOut))
  if (stem <= 0) return null
  const sway = wave(t, 3.6) * 1.2
  return (
    <g>
      {/* 7画目: くき(ねもとから のびる)。上の ほうは 花の したに かくれる */}
      <Bone char={CHAR} n={7} color={PALETTE.leaf} width={4.2} from={1 - stem * (1 - STEM_FROM)} to={1} />
      {/* 6画目: 左右の は */}
      <Bone char={CHAR} n={6} color={PALETTE.leaf} width={4} from={LEAF_AT - LEAF_AT * leaves} to={LEAF_AT} />
      <Bone char={CHAR} n={6} color={PALETTE.leaf} width={4} from={LEAF_AT} to={LEAF_AT + (1 - LEAF_AT) * leaves} />
      <Bone char={CHAR} n={6} color={PALETTE.leafLight} width={0.9} from={LEAF_AT - LEAF_AT * leaves} to={LEAF_AT + (1 - LEAF_AT) * leaves} />
      {/* 8画目: ななめに たれる 長い は */}
      <Bone char={CHAR} n={8} color={PALETTE.leafDark} width={5.2} to={leaves} />
      <Bone char={CHAR} n={8} color={PALETTE.leaf} width={3.2} to={leaves} />
      {/* 4・5画目: 花びら の かんむり(よこに ひらたく 見える) */}
      <Layer scale={open} origin={[BLOOM_C[0], 64]} rotate={sway * 0.5}>
        <g transform={`translate(${BLOOM_C[0]} ${BLOOM_C[1]}) scale(1 0.62)`}>
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx="14" cy="0" rx="9" ry="5.6" fill={i % 2 === 0 ? PETAL : '#f27ca2'} transform={`rotate(${i * 45})`} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx="15" cy="-1" rx="5.2" ry="2.4" fill={PETAL_LIGHT} transform={`rotate(${i * 45})`} />
          ))}
          <circle r="7.4" fill={POLLEN_DARK} />
          <circle cx="-0.8" cy="-0.8" r="6" fill={POLLEN} />
        </g>
      </Layer>
    </g>
  )
}

/** 花に ちょうちょ が とんできて とまる */
function Visitor({ t }: SceneProps) {
  const from = SMILE + 0.2
  const go = span(t, from, from + 1.1, easeInOut)
  if (go <= 0) return null
  const landed = go >= 1
  const x = mix(t, from, from + 1.1, 116, 61, easeOut)
  const y = mix(t, from, from + 1.1, 14, 43.5, easeInOut) + (landed ? 0 : Math.sin(go * Math.PI * 3) * 3)
  return <Butterfly x={x} y={y} t={t} perched={landed} size={0.9} />
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'sad' | 'surprised' | 'joy' | 'smile'; readonly lift: number } {
  const walking = walk(t, { from: 134, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hang = { swing: 5, bend: 8 }
  const bored: PersonPose = { rightArm: hang, leftArm: { swing: 3, bend: 8 }, torso: 3, head: 7 }
  // はっと して 見上げ、花の ほうへ うで を のばす
  const look = span(t, NOTICE, NOTICE + 0.35, easeOut)
  const point = span(t, SMILE, SMILE + 0.6, easeInOut)
  const excited: PersonPose = {
    rightArm: mixLimb(hang, { to: [77, 55] }, point),
    leftArm: mixLimb({ swing: 3, bend: 8 }, { swing: 18, bend: 20 }, look),
    torso: -look * 4,
    head: mix(t, NOTICE, NOTICE + 0.35, 7, -8, easeOut),
  }
  const pose = t < STOP ? { ...walking.pose, torso: 4, head: 7 } : t < NOTICE ? bored : excited
  const face = t < NOTICE ? 'sad' : t < SMILE ? 'surprised' : 'joy'
  const hop = Math.sin(span(t, SMILE - 0.1, SMILE + 0.4) * Math.PI) * 3
  return { ...walking, y: GROUND, pose, face, lift: hop }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop
          t={t}
          clouds={[
            [-4, 12, 0.7],
            [92, 9, 0.62],
          ]}
        />
        <Thicket t={t} />
        <Flower t={t} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
          <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, STOP + 0.1, STOP + 0.9, easeOut)} show={during(t, STOP + 0.1, STOP + 0.9, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] - 2} y={head[1] - headR - 3} show={during(t, SMILE + 0.4, INK, 0.3)} />
        </Layer>
        <Visitor t={t} />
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
    { at: 0, label: 'せの たかい くさはらが のびる', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる。どこも おなじ みどり' },
    { at: BLOOM, label: 'まんなかに、1りん だけ 花が ひらく', sound: 'pop' },
    { at: NOTICE, label: 'はっ! ひときわ きれいな 花' },
    { at: SMILE, label: 'にっこり。ちょうちょも やってくる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '英 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
