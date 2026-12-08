/*
 * 努(つとめる・がんばる): おんなの子が おもい はこを、てを ぐっと にぎって ちからいっぱい もちあげる。
 *
 * ほね(画と絵の対応)
 *   奴 = 女(1〜3画目) + 又(4・5画目)  … 上の ほう。女の子 と、はこを つかむ 手
 *   力 = 6・7画目                      … 下の ほう。ふんばる 足 と、ちからいっぱい の ようす
 *   (字の 画に ぴったり は 重ならない。女の子が はこを あたまの 上へ もちあげた しゅんかんが だいたい 同じ場所)
 *
 * ながれ
 *   おもそうな はこが ある → 女の子が あるいてきて しゃがみ、はこを つかむ
 *   → ぐっ…! でも もちあがらない(あせ・ためいき) → もういちど、てを ぎゅっと にぎって ちからいっぱい
 *   → ぐぐっと もちあがって あたまの 上へ。にっこり → ほね が ひかって、絵が うすくなり、字「努」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Crate, Dust, LOOKS, mixPose, Person, personRig, posture, Sigh, Sweat, walk, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '努'

/** くぎり の時間(秒) */
const WALK = 0.7
const GRAB = 2.0
const TRY1 = 2.5
const TRY2 = 3.7
const UP = 4.3
const OVER = 5.0
const INK = 5.9
const DONE = 8.8
const DURATION = 9.6

const GROUND = 96
const GIRL_X = 30
const HEIGHT = 44
const CRATE_W = 15

const base: Placement = { x: GIRL_X, y: GROUND, build: 'child', height: HEIGHT, facing: 'right' }

/** はこの まんなか: 0 = 地面、1 = むねの たかさ、2 = あたまの 上 */
function crateCenter(lift: number): Point {
  const chest = holdAt('chest')
  const over = holdAt('overhead')
  const ground: Point = [chest[0], GROUND - CRATE_W * 0.35]
  if (lift <= 1) return [mix(lift, 0, 1, ground[0], chest[0]), mix(lift, 0, 1, ground[1], chest[1])]
  return [mix(lift, 1, 2, chest[0], over[0]), mix(lift, 1, 2, chest[1], over[1])]
}

function holdAt(place: 'chest' | 'overhead'): Point {
  const stand: Placement = { ...base, pose: posture('stand', 'right') }
  const rig = personRig(stand)
  const shoulder = rig.world.arms.left.root
  const arm = (rig.body.upperArm + rig.body.foreArm) * rig.scale
  if (place === 'overhead') return [shoulder[0] + 3, shoulder[1] - arm * 1.0 - CRATE_W * 0.3]
  return [shoulder[0] + arm * 0.5 + CRATE_W * 0.3, shoulder[1] + arm * 0.36 + 3]
}

/** 女の子の いまの すがた: 場所・かっこう・顔・はこの もちあげ具合 */
function girlAt(t: number) {
  const walking = walk(t, { from: -14, to: GIRL_X, start: WALK, end: GRAB - 0.3, build: 'child', height: HEIGHT, armSwing: 20 })
  // 1回目は ほんの すこし うく だけ。2回目 は ぐぐっと もちあがる
  const first = Math.sin(span(t, TRY1, TRY2 - 0.4) * Math.PI) * 0.22
  const lift = t < TRY2 ? first : t < OVER ? span(t, UP, OVER - 0.1, easeInOut) * 1 : 1 + span(t, OVER, OVER + 0.8, backOut)
  const lifted = Math.min(lift, 1)
  const shake = t >= TRY1 && t < TRY2 - 0.2 ? wave(t, 0.14) * 0.5 : t >= TRY2 && t < UP ? wave(t, 0.12) * 0.7 : 0
  const crouch = t < GRAB - 0.3 ? 0 : 1 - span(t, UP - 0.1, OVER - 0.5, easeInOut)
  const crouched: PersonPose = mixPose(posture('stand', 'right'), posture('squat', 'right'), crouch)
  const [cx, cy] = crateCenter(lift)
  const crateY = cy + shake
  const grabbing = t >= GRAB - 0.3
  // てまえ の 手(左)は はこの てまえ がわ、むこう の 手(右)は はこの むこう がわ
  const under = 2.2 + 2.6 * Math.min(1, Math.max(0, lift - 1))
  const arms: PersonPose = { leftArm: { to: [cx - 1.2, crateY + under] }, rightArm: { to: [cx + 1.6, crateY + under - 1] } }
  const pose: PersonPose = t < GRAB - 0.3 ? { ...walking.pose } : { ...crouched, ...arms, torso: crouched.torso, head: crouched.head }
  const face = t < GRAB - 0.3 ? 'normal' : t < TRY1 ? 'worried' : t < TRY2 - 0.3 ? 'strain' : t < TRY2 ? 'sad' : t < OVER ? 'strain' : t < OVER + 0.4 ? 'strain' : 'joy'
  return { place: { ...walking, y: GROUND, pose, face } as const, crate: [cx, crateY] as Point, grabbing, lifted }
}

/** ためいき・あせ・つちけむり など に つかう あたま の 場所 */
function Girl({ t }: SceneProps) {
  const g = girlAt(t)
  const rig = personRig(g.place)
  const head = rig.world.head
  const hold = (
    <Layer origin={g.crate}>
      <Crate x={g.crate[0]} y={g.crate[1]} width={CRATE_W} />
      {/* おもそうな しるし: 「石」 と 書いた はこ は つかわず、あつい よこ たすき */}
      <path d={`M${g.crate[0] - CRATE_W / 2 + 1} ${g.crate[1] + CRATE_W * 0.18} H${g.crate[0] + CRATE_W / 2 - 1}`} stroke="#b9854a" strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
  return (
    <>
      {/* はこは まだ もたない あいだ は 地面に おく(人の うしろ ではなく 前に ある) */}
      <Person {...g.place} look={LOOKS.girl} held={g.grabbing ? hold : undefined} />
      {!g.grabbing && hold}
      <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, TRY1 + 0.3, TRY2 + 0.2, 0.2)} />
      <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, TRY2 - 0.5, TRY2 + 0.1, easeOut)} show={during(t, TRY2 - 0.5, TRY2 + 0.1, 0.15)} />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, UP, OVER, 0.2)} />
      <Dust x={g.crate[0] + 5} y={GROUND} p={span(t, TRY2 - 0.4, TRY2 + 0.4)} />
    </>
  )
}

/** はこの ある ばしょに うっすら かげ */
function CrateShadow({ t }: SceneProps) {
  const [cx] = crateCenter(0)
  const apart = 1 - Math.min(1, crateCenter(Math.min(2, girlAt(t).lifted + (t >= OVER ? 1 : 0)))[1] < 80 ? 0.4 : 0)
  return <ellipse cx={cx} cy={GROUND + 1.6} rx={CRATE_W * 0.55 * apart} ry="2" fill="#000000" opacity="0.12" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const appear = span(t, 0, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <CrateShadow t={t} />
        <Layer scale={Math.max(0, appear)} origin={[crateCenter(0)[0], GROUND]}>
          <Girl t={t} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おもそうな はこ', sound: 'pop' },
    { at: GRAB, label: '女の子が はこを つかむ' },
    { at: TRY1, label: 'ぐっ…! でも もちあがらない' },
    { at: TRY2, label: 'てを ぎゅっと にぎって ちからいっぱい', sound: 'pop' },
    { at: OVER, label: 'ぐぐっと あたまの 上へ!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '努 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
