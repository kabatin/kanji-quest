/*
 * 任(まかせる): おもい はこを もてなくて こまっている子に、おとなが「まかせて」と にっこり。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … おとなの あたまの てっぺんから かた へ ながれる せなか の すじ(さいごに うで が のびる むき)
 *   2画目(丨)  … おとなの どう と あし(人 = 亻)
 *   3画目(ノ)  … 木の たなの ななめの ひさし
 *   4画目(一)  … 木の たなの 上の いた(おとなの むね の たかさ)。はこ を のせる ところ
 *   5画目(丨)  … 木の たなの はしら
 *   6画目(一)  … 木の たなの 下の いた。はじめ はこは ここに ある
 *
 * ながれ
 *   木の たなが できる → 子が 下の いたの おもい はこを おして、まっかに なって がんばる(うごかない)
 *   → しょんぼり → おとなが あるいてきて「まかせて」と にっこり
 *   → よいしょ と かかえて 上の いたへ のせる → 子は ぴょんぴょん よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「任」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Crate, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '任'

/** くぎり の時間(秒) */
const PUSH = 0.9
const SIGH = 2.5
/** おとなが あるきはじめる / ついて 立ちどまる */
const COME = 2.6
const ARRIVE = 4.0
/** はこを かかえる / もちあげはじめる / のせおわる */
const GRAB = 4.3
const LIFT = 4.9
const PLACED = 5.9
const INK = 6.9
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** おとなの こし の x(どう と あし が 2画目に のる) */
const ADULT_X = 28.3
const ADULT_HEIGHT = 58
/** こども の あしもと の x */
const CHILD_X = 84
const CHILD_HEIGHT = 44

/** はこ の まんなか の x と、下の いた・上の いた に のった ときの y */
const CRATE_X = 57
const CRATE_W = 14
const CRATE_LOW_Y = 79.4
const CRATE_HIGH_Y = 46.6

/** はこ の いまの y(もちあげる ときは すこし うえへ ふくらんで のせる) */
function crateY(t: number): number {
  const p = span(t, LIFT, PLACED, easeInOut)
  return mix(t, LIFT, PLACED, CRATE_LOW_Y, CRATE_HIGH_Y, easeInOut) - Math.sin(p * Math.PI) * 2
}

function Shelf({ t }: SceneProps) {
  // はしら が 下から のび、いた が ひろがり、ひさし が かかる
  const post = span(t, 0, 0.5, backOut)
  const boards = span(t, 0.25, 0.7, backOut)
  const roof = span(t, 0.45, 0.9, backOut)
  return (
    <>
      <ellipse cx="68" cy="97.6" rx={26 * post} ry="2.6" fill="#000000" opacity="0.1" />
      {/* 下の いた の あし(いた を うかせる) */}
      <Layer scaleY={post} origin={[68, 96]}>
        <rect x="48" y="86" width="3.4" height="10.4" rx="1" fill={PALETTE.barkDark} />
        <rect x="90" y="85.5" width="3.4" height="10.9" rx="1" fill={PALETTE.barkDark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5} />
      </Layer>
      <Layer scale={boards} origin={[68, 70]}>
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={3.4} />
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.4} />
      </Layer>
      <Layer scale={roof} origin={[68, 28]}>
        <Bone char={CHAR} n={3} color={PALETTE.barkDark} width={3} />
      </Layer>
    </>
  )
}

/** はこ。ふたの 上に じゅうしるし(おもい)の すじ は つけない。ようす だけで おもさを 見せる */
function HeavyCrate({ t }: SceneProps) {
  const y = crateY(t)
  // おされて ぎしぎし ゆれる(うごかない)
  const shake = during(t, PUSH, SIGH, 0.15) * wave(t, 0.25) * 0.5
  return <Crate x={CRATE_X + shake} y={y} width={CRATE_W} />
}

/** こども の ようす。はこ を おして がんばる → しょんぼり → みまもる → よろこぶ */
function Child({ t }: SceneProps) {
  const pushing = during(t, PUSH, GRAB + 0.2, 0.15)
  const hands: readonly [number, number] = [CRATE_X + CRATE_W / 2 + 0.5, CRATE_LOW_Y + 1]
  const grip = span(t, PUSH - 0.1, PUSH + 0.3) * (1 - span(t, GRAB + 0.1, GRAB + 0.6))
  const hang = { swing: 6, bend: 6 }
  const reach = { to: hands }
  const strain = during(t, PUSH, SIGH - 0.2, 0.1)
  const cheer = span(t, PLACED, PLACED + 0.3)
  const hop = Math.abs(wave(t - PLACED, 0.55)) * 3 * during(t, PLACED, INK - 0.2, 0.15)
  const face: Expression = t < SIGH - 0.2 ? 'strain' : t < ARRIVE + 0.2 ? 'sad' : t < PLACED ? 'surprised' : 'joy'
  const wave2 = wave(t, 0.4) * 10 * cheer
  const arm = mixLimb(mixLimb(hang, reach, grip), { swing: 128 + wave2, bend: 14 }, cheer)
  const pose: PersonPose = {
    rightArm: arm,
    leftArm: mixLimb(mixLimb(hang, { to: [hands[0], hands[1] - 1.5] }, grip), { swing: 128 - wave2, bend: 14 }, cheer),
    torso: 18 * pushing * grip + (t >= SIGH - 0.2 && t < GRAB ? 8 : 0),
    head: 6 * strain,
  }
  return <Person x={CHILD_X} y={GROUND} build="child" height={CHILD_HEIGHT} facing="left" look={LOOKS.little} face={face} lift={hop} pose={pose} />
}

function Adult({ t }: SceneProps) {
  const walking = walk(t, { from: ADULT_X - 52, to: ADULT_X, start: COME, end: ARRIVE, build: 'adult', height: ADULT_HEIGHT })
  const cy = crateY(t)
  const near: readonly [number, number] = [CRATE_X - CRATE_W / 2 - 0.3, cy + 1.6]
  const far: readonly [number, number] = [CRATE_X - CRATE_W / 2 + 0.2, cy - 1.2]
  const hold = span(t, GRAB, GRAB + 0.5, easeOut)
  const hang = { swing: 4, bend: 8 }
  // こしを まげて はこ に 手を かけ、もちあげる ときに おき上がる
  const bend = 24 * span(t, GRAB - 0.1, GRAB + 0.5, easeOut) * (1 - span(t, LIFT, PLACED - 0.2, easeInOut))
  const pose: PersonPose =
    t < ARRIVE
      ? { ...walking.pose, torso: 2 }
      : { leftArm: mixLimb(hang, { to: near }, hold), rightArm: mixLimb(hang, { to: far }, hold), torso: bend, head: -bend * 0.4 }
  const face: Expression = t < ARRIVE - 0.8 ? 'normal' : t < LIFT ? 'smile' : t < PLACED - 0.3 ? 'strain' : 'joy'
  return <Person {...walking} {...(t < ARRIVE ? {} : turnAround(t, ARRIVE, 'right', 'right'))} y={GROUND} look={LOOKS.man} face={face} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const childRig = personRig({ x: CHILD_X, y: GROUND, build: 'child', height: CHILD_HEIGHT, facing: 'left' })
  const [hx, hy] = childRig.world.head
  const bump = Math.sin(span(t, DONE - 1.1, DONE - 0.55) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shelf t={t} />
        <HeavyCrate t={t} />
        <Child t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.2)}>
          <Adult t={t} />
        </Layer>
        <Sweat t={t} x={hx - 6} y={hy - 6} show={during(t, PUSH + 0.3, SIGH, 0.2)} dir={-1} />
        <Sigh x={hx - 6} y={hy + 3} p={span(t, SIGH, SIGH + 0.8, easeOut)} show={during(t, SIGH, SIGH + 0.8, 0.2)} dir={-1} />
        <Notice x={hx - 3} y={hy - 11} r={3.4} show={during(t, ARRIVE - 0.2, ARRIVE + 0.7, 0.15)} />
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
    { at: 0, label: '木の たなが できる', sound: 'pop' },
    { at: PUSH, label: '子が おもい はこを おして がんばる' },
    { at: COME, label: 'おとなが あるいてくる' },
    { at: ARRIVE, label: '「まかせて」と にっこり', sound: 'pop' },
    { at: LIFT, label: 'よいしょと もちあげて、上の たなへ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '任 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
