/*
 * 閣(かく): おおきな 門を ひらくと、おくに りっぱな きんいろの 建物。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … 門の ひだりの はしら
 *   2〜4画目       … ひだりの 紙まどの わく(2)と、よこの さん(3・4)
 *   5〜8画目       … みぎの 紙まどの わく(5・6 の うえ)と さん(7・8)、6画目の たては みぎの はしら
 *   9〜11画目      … 建物の やね の むね(9 は ひだりの すみむね、10 は ひだりの はし、11 は くだりむね)
 *   12〜14画目(口) … 建物の 入り口(とびらの わく)
 *
 * ながれ
 *   おおきな 門が たつ → 子どもが あるいてきて、門を 見あげて「うわあ」
 *   → りょうてで ぐっと とびらを おす → とびらが ひらいて、おくから きんいろの 建物が あらわれる
 *   → 子どもは 大よろこびで ぴょんぴょん → ほね が ひかって、絵が うすくなり、字「閣」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Notice, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '閣'

/** くぎり の時間(秒) */
const GATE_UP = 0.9
const WALK = 0.9
const ARRIVE = 2.5
/** 見あげたあと、とびらを おす */
const PUSH = 3.1
/** とびらが ひらきはじめる */
const OPEN = 3.6
const OPENED = 5.0
const INK = 6.4
const DONE = 9.4
const DURATION = 10

const GROUND = 96
/** 子どもの 足もと(ひだりの とびらの まえ) */
const KID_X = 27
const KID_HEIGHT = 44
/** とびらを おす 手の 場所 */
const PUSH_HAND: readonly [number, number] = [39, 65]

/** 色 */
const VERMILION = '#c4503a'
const VERMILION_DARK = '#9c3a2a'
const GOLD = '#f2b632'
const GOLD_DARK = '#d4931f'
const GOLD_LIGHT = '#fde39a'
const PAPER = '#fdf0cf'
const DOOR = '#a85a34'
const DOOR_DARK = '#85421f'

/** とびら 1まい。hinge の がわ から ひらく(よこから 見て だんだん 細くなる) */
function DoorLeaf({ x, width, open }: { readonly x: number; readonly width: number; readonly open: number }) {
  // x は ちょうつがい の ある はし。width は 閉じた ときの はば(みぎ がわ なら マイナス)
  const planks = [0.25, 0.5, 0.75]
  const knobX = x + width * 0.9
  return (
    <Layer scaleX={Math.max(0.1, 1 - open * 0.9)} origin={[x, 70]}>
      <rect x={Math.min(x, x + width)} y="41" width={Math.abs(width)} height="56" rx="1.2" fill={DOOR} />
      {planks.map((k) => (
        <line key={k} x1={x + width * k} y1="42" x2={x + width * k} y2="96" stroke={DOOR_DARK} strokeWidth="0.7" />
      ))}
      <rect x={Math.min(x, x + width)} y="41" width={Math.abs(width)} height="3" fill={DOOR_DARK} />
      {[50, 62, 74, 86].map((y) => (
        <circle key={y} cx={x + width * 0.5} cy={y} r="0.9" fill={GOLD} />
      ))}
      <circle cx={knobX} cy="68" r="1.8" fill={GOLD} />
      <circle cx={knobX} cy="68" r="0.8" fill={GOLD_DARK} />
    </Layer>
  )
}

/** 門: ふとい はしら と 紙まど。とびらは 別に 描く */
function GateFrame() {
  return (
    <>
      <ellipse cx="55" cy="97.6" rx="40" ry="2.6" fill="#000000" opacity="0.1" />
      {/* 紙まど(ひだり・みぎ) */}
      <rect x="21" y="15.5" width="23" height="23.5" rx="1.5" fill={PAPER} />
      <rect x="64.5" y="13" width="25.5" height="23.5" rx="1.5" fill={PAPER} />
      <Bone char={CHAR} n={1} color={VERMILION} width={6} />
      <Bone char={CHAR} n={6} color={VERMILION} width={6} to={0.92} />
      {[2, 3, 4, 5, 7, 8].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={VERMILION_DARK} width={n === 2 ? 3 : 2.2} />
      ))}
      {/* はしら の ねもと の 石 */}
      <rect x="15.5" y="94" width="9.5" height="4" rx="1.4" fill="#b9b2a6" />
      <rect x="85" y="94" width="9.5" height="4" rx="1.4" fill="#b9b2a6" />
    </>
  )
}

/** 門の おくの 建物(金閣)。やね の むね が 9〜11画目、入り口が 12〜14画目 */
function Pavilion({ t }: SceneProps) {
  const shine = wave(t, 1.6) * 0.5
  return (
    <>
      {/* 石だたみ の 道 */}
      <path d="M44 98 L66 98 L61.5 93 L48.5 93 Z" fill="#d8d0c0" />
      {/* 建物の かべ と 入り口 の おく */}
      <rect x="42" y="76" width="24" height="17.5" rx="1" fill={GOLD_LIGHT} />
      <rect x="45" y="77.5" width="18" height="14" fill="#7a4a2a" />
      <rect x="49" y="82" width="10" height="9.5" fill="#ffd77a" opacity="0.8" />
      {/* やね: 平らな てっぺん から ひろがる */}
      <path d="M50 45.5 L63 45.5 Q68 60 80 76.5 Q55 79.5 29 77 Q41 62 50 45.5 Z" fill={GOLD} />
      <path d="M32 73.5 Q55 76.5 77 73.5 L80 76.5 Q55 79.5 29 77 Z" fill={GOLD_LIGHT} />
      <path d="M52 43.4 L56.5 39.6 L61 43.4 Z" fill={GOLD_DARK} />
      <circle cx="56.5" cy="39.4" r="1.4" fill={GOLD_LIGHT} />
      {[9, 10, 11].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={GOLD_DARK} width={2.4} />
      ))}
      {[12, 13, 14].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={VERMILION_DARK} width={2.4} />
      ))}
      {/* きんいろ の かがやき */}
      <circle cx="46" cy="58" r="1.1" fill="#ffffff" opacity={0.6 + shine * 0.3} />
    </>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: -12, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const hang = { swing: 4, bend: 8 }
  const press = span(t, PUSH, PUSH + 0.35, easeOut) * (1 - span(t, OPEN + 0.5, OPEN + 1.1))
  const cheer = span(t, OPENED - 0.4, OPENED + 0.2, easeOut) * (1 - span(t, INK - 0.5, INK - 0.1))
  const pushArm = mixLimb(hang, { to: PUSH_HAND }, press)
  const upArm = mixLimb(pushArm, { swing: 150, bend: 14 }, cheer)
  const gaze = span(t, ARRIVE + 0.1, ARRIVE + 0.5) * (1 - span(t, PUSH - 0.2, PUSH))
  const pose: PersonPose = {
    rightArm: upArm,
    leftArm: mixLimb(mixLimb(hang, { to: [PUSH_HAND[0] - 1, PUSH_HAND[1] + 2] }, press), { swing: 150, bend: 14 }, cheer),
    torso: 7 * press,
    head: -14 * gaze + 3 * press - 10 * cheer,
  }
  const hop = Math.abs(wave(t - OPENED, 0.55)) * 2.4 * during(t, OPENED, INK - 0.3, 0.15)
  const face: Expression = t < ARRIVE ? 'normal' : t < PUSH ? 'surprised' : t < OPEN + 0.6 ? 'strain' : 'joy'
  return { ...walking, y: GROUND, lift: hop, pose: t < ARRIVE ? walking.pose : pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const rise = span(t, 0, GATE_UP, easeOut)
  const open = span(t, OPEN, OPENED, easeInOut)
  const openRight = span(t, OPEN + 0.25, OPENED + 0.25, easeInOut)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const glow = span(t, OPEN + 0.5, OPENED, easeOut)
  const flight = span(t, 0.4, 3.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} />
        {/* 空を とぶ 小鳥 */}
        {flight > 0 && flight < 1 && <Bird x={120 - flight * 135} y={9 + Math.sin(flight * 6) * 1.6} t={t} flying />}
        {/* とびらが ひらくと あふれる 金色の ひかり */}
        <circle cx="55" cy="64" r="34" fill={GOLD_LIGHT} opacity={glow * 0.35} />
        <circle cx="55" cy="64" r="24" fill={GOLD_LIGHT} opacity={glow * 0.35} />
        <Layer opacity={span(t, 0.3, 0.6)}>
          <Pavilion t={t} />
        </Layer>
        <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[55, 97]}>
          <DoorLeaf x={22.5} width={32.5} open={open} />
          <DoorLeaf x={87.5} width={-32.5} open={openRight} />
          <GateFrame />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} look={LOOKS.girl} />
          <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, ARRIVE + 0.1, PUSH - 0.15, 0.15)} dir={-1} />
          <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, OPENED - 0.2, OPENED + 0.9, 0.2)} dir={-1} />
        </Layer>
        <Sparkles cx={55} cy={58} progress={span(t, OPEN + 0.9, OPENED + 0.9)} reach={mix(t, 0, 1, 14, 16)} count={6} />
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
    { at: 0, label: 'おおきな 門が たつ', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: ARRIVE, label: '門を 見あげて「うわあ」', sound: 'pop' },
    { at: PUSH, label: 'ぐっと とびらを おす' },
    { at: OPEN, label: 'とびらが ひらいて きんいろの 建物', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '閣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
