/*
 * 密(ひみつ): 山の おくに、ひっそり ひみつきちを たてた。
 *
 * ほね(画と絵の対応)
 *   宀(1〜4画目)  … きちの やね。1画目 = やねの てっぺんの はた の さお、
 *                    2画目 = ひだりの のき、3画目 = やね の よこ の ふち、4画目 = はたの はためき
 *   必(5〜8画目)  … やねの したに かくれる ひみつの なか(まっくらな いりぐち と、そこで まもる 子たち)
 *   山(9〜11画目) … きちの うしろ と まえ の 山(まんなかの みね と、りょうがわ の 山はだ)
 *
 * ながれ
 *   山が せりあがる → 子が 2人、はこを かかえて 山の おくへ あるいてくる(「どこに つくろう?」)
 *   → はこを おろして、みんなで 木を くむと、きちが ぽん と たつ → 子たちは 大よろこび
 *   → でも だれかに みつかったら…と きょろきょろ → 「しー」 と ゆびを くちに あてて、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「密」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Crate, holdPose, LOOKS, CLOTHES, Mountain, mixLimb, PALETTE, Person, personRig, shade, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '密'

/** くぎり の時間(秒) */
const WALK = 0.9
const PUT = 3.0
const TURN = 2.9
const BUILD = 3.3
const BUILT = 5.2
const LOOK = 5.9
const HUSH = 7.0
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID = 44
/** 子たちの 立つ 場所(いりぐち の りょうわき) */
const GIRL_X = 35
const BOY_X = 75

/** うしろの 山(きちの うしろに せりあがる) */
const PEAK = { top: [55, 40] as const, foot: 96, half: 66 }

/** きち の かべ・やね の 場所 */
const WALL = { left: 28, right: 82, top: 32 }
const DOOR = { left: 44, right: 66, top: 50 }

/** 山 が せりあがり、きちは かべ → やね の じゅんに たつ */
function Base({ t }: SceneProps) {
  const wall = span(t, BUILD, BUILD + 1.4, easeOut)
  const roof = span(t, BUILD + 1.0, BUILT, backOut)
  const flag = span(t, BUILT - 0.2, BUILT + 0.5, backOut)
  const wave1 = wave(t, 0.9)
  if (wall <= 0) return null
  const lantern = span(t, BUILT, BUILT + 0.6)
  return (
    <>
      <ellipse cx="55" cy="97.6" rx={34 * wall} ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ(した から つみあがる) */}
      <Layer scaleY={wall} origin={[55, GROUND]}>
        <rect x={WALL.left} y={WALL.top} width={WALL.right - WALL.left} height={GROUND - WALL.top} rx="1.2" fill="#c98f5a" />
        {[40, 48, 56, 64, 72, 80, 88].map((y) => (
          <path key={y} d={`M${WALL.left} ${y} H${WALL.right}`} stroke="#a8713f" strokeWidth="0.8" />
        ))}
        {/* まっくら な いりぐち */}
        <rect x={DOOR.left} y={DOOR.top} width={DOOR.right - DOOR.left} height={GROUND - DOOR.top} rx="1.6" fill="#2f2630" />
        <rect x={DOOR.left - 1.2} y={DOOR.top - 1.4} width={DOOR.right - DOOR.left + 2.4} height="2" rx="0.8" fill="#8c5b3c" />
        <circle cx="50" cy="80" r="1" fill="#ffe28a" opacity={lantern} />
        <circle cx="60" cy="86" r="0.9" fill="#ffe28a" opacity={lantern * 0.8} />
      </Layer>
      {/* やね(うえ から ぽん と おちて のる) */}
      <Layer y={-(1 - roof) * 26} opacity={Math.min(1, roof * 3)}>
        <path d="M19 33.5 L54 20 L91 33.5 Z" fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M19 33.5 L54 20 L54 33.5 Z" fill={shade(PALETTE.roof, 0.12)} />
      </Layer>
      {/* てっぺんの はた */}
      <Layer scale={flag} origin={[54, 22]}>
        <path d="M54 22 V9.5" stroke="#8c5b3c" strokeWidth="1.2" strokeLinecap="round" />
        <path d={`M54.4 10 Q${58 + wave1 * 1.2} ${9.4 + wave1 * 0.6} ${61 + wave1 * 1.6} ${11.6} Q${58} ${13.4 - wave1 * 0.6} 54.4 14 Z`} fill="#f0a43c" />
      </Layer>
    </>
  )
}

/** いりぐち の よこの くさむら(きちを ひっそり かくす) */
function Bushes({ t }: SceneProps) {
  const p = span(t, 0.5, 1.4, backOut)
  const sway = wave(t, 3) * 0.8
  return (
    <Layer scale={p} origin={[55, GROUND]} rotate={sway * 0.3}>
      <circle cx="14" cy="88" r="8" fill={PALETTE.leafDark} />
      <circle cx="17" cy="85" r="5.4" fill={PALETTE.leaf} />
      <circle cx="96" cy="88" r="8.4" fill={PALETTE.leafDark} />
      <circle cx="93" cy="85" r="5.6" fill={PALETTE.leaf} />
    </Layer>
  )
}

type Kid = {
  readonly x: number
  readonly start: number
  readonly end: number
  readonly look: typeof LOOKS.boy
}

const BOY: Kid = { x: BOY_X, start: WALK, end: WALK + 1.7, look: { ...LOOKS.boy, top: CLOTHES.blue.top } }
const GIRL: Kid = { x: GIRL_X, start: WALK + 0.3, end: WALK + 2.0, look: LOOKS.girl }

/** 子の 気持ち: あるく(こまった)→ きち が たつ(びっくり → 大よろこび)→ きょろきょろ → にっこり */
function faceOf(t: number, isGirl: boolean): Expression {
  if (t < TURN) return isGirl ? 'worried' : 'normal'
  if (t < BUILD + 1.3) return 'normal'
  if (t < BUILT) return 'surprised'
  if (t < LOOK) return 'joy'
  if (t < HUSH) return isGirl ? 'worried' : 'normal'
  return 'smile'
}

function Kids({ t }: SceneProps) {
  const cheer = during(t, BUILT, LOOK, 0.15)
  const hop = Math.abs(wave(t - BUILT, 0.55)) * 2.2 * cheer
  const hush = span(t, HUSH - 0.3, HUSH + 0.3, easeInOut)

  const boyWalk = walk(t, { from: -14, to: BOY.x, start: BOY.start, end: BOY.end, build: 'child', height: KID, step: KID * 0.34 })
  const girlWalk = walk(t, { from: -14, to: GIRL.x, start: GIRL.start, end: GIRL.end, build: 'child', height: KID, step: KID * 0.34 })

  const turn = (w: { readonly x: number }) => turnAround(t, TURN + (w.x > 50 ? 0 : 0.3), 'right', 'front')

  // 男の子: はこを むねに かかえてくる → つくと おろす
  const boyPlace = { ...boyWalk, y: GROUND }
  const carry = holdPose(boyPlace, 'chest', 12)
  const carrying = t < PUT
  const boyArms = carrying ? { ...boyWalk.pose, ...carry.pose } : boyWalk.pose
  const boyPose = t >= PUT + 0.6 ? { ...boyArms, rightArm: mixLimb({ swing: 3, bend: 8 }, { swing: 150, bend: 20 }, cheer), leftArm: mixLimb({ swing: 3, bend: 8 }, { swing: 150, bend: 20 }, cheer) } : boyArms

  // 女の子: 「しー」 ゆびを くちに あてる
  const girlFront = { ...girlWalk, y: GROUND, facing: 'front' as const, height: KID, build: 'child' as const }
  const rig = personRig({ ...girlFront, pose: {} })
  const head = rig.world.head
  const mouth: readonly [number, number] = [head[0] - 0.4, head[1] + rig.body.headR * rig.scale * 0.55]
  const rest = { swing: 4, bend: 6 }
  const girlRight = mixLimb(mixLimb(rest, { swing: 150, bend: 20 }, cheer), { to: mouth }, hush)
  const girlLeft = mixLimb(mixLimb(rest, { swing: 150, bend: 20 }, cheer), { swing: 40, bend: 70 }, hush)
  const look = t > LOOK && t < HUSH - 0.3 ? Math.sin((t - LOOK) * 3.4) : 0
  const walking = t < TURN + 0.3
  const girlPose = walking ? girlWalk.pose : { rightArm: girlRight, leftArm: girlLeft }

  return (
    <>
      {t >= PUT && <Crate x={BOY_X + 12} y={GROUND - 3} width={11} />}
      {t >= BOY.start && (
        <Person {...boyWalk} {...(t < TURN ? {} : turn(boyWalk))} y={GROUND} look={BOY.look} face={faceOf(t, false)} lift={t > PUT + 0.6 ? hop : 0} gaze={look} gazeY={t > BUILD && t < BUILT ? -1 : 0} pose={boyPose} held={carrying ? <Crate x={carry.at[0]} y={carry.at[1]} width={12} /> : undefined} />
      )}
      {t >= GIRL.start && (
        <Person {...girlWalk} {...(t < TURN ? {} : turn(girlWalk))} y={GROUND} look={GIRL.look} face={faceOf(t, true)} lift={t > BUILT ? hop : 0} gaze={look} gazeY={t > BUILD && t < BUILT ? -1 : 0} pose={girlPose} />
      )}
    </>
  )
}

/** ひっそり した 山 の ちょうちょ(にぎやかし) */
function Quiet({ t }: SceneProps) {
  const show = span(t, 5.4, 6.0)
  if (show <= 0) return null
  return <Butterfly x={100 - mix(t, 5.4, 9, 0, 6)} y={44 + Math.sin(t * 3) * 3 - mix(t, 5.4, 9, 0, 8)} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const rise = span(t, 0, 0.9, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} />
        <Mountain shape={{ top: [PEAK.top[0], PEAK.top[1]], foot: PEAK.foot, half: PEAK.half }} rise={rise} far />
        <Bushes t={t} />
        <Base t={t} />
        <Kids t={t} />
        <Quiet t={t} />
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
    { at: 0, label: '山が せりあがる', sound: 'pop' },
    { at: WALK, label: '子たちが はこを かかえて 山の おくへ' },
    { at: BUILD, label: 'みんなで ひみつきちを たてる', sound: 'pop' },
    { at: LOOK, label: 'だれかに みつかったら…', sound: 'pop' },
    { at: HUSH, label: '「しー」ひみつだよ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '密 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
