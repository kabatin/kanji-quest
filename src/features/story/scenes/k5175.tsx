/*
 * 兵(へいたい): おもちゃの 兵隊が、りょうてで おのを もって ぴしっと たつ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(斤の おの の は) … おのの 大きな は(うえの かどから、ざっくり きれる ふち)
 *   3画目(一)               … おのの うしろの ぶぶん(てっぺんに よこへ のびた つの)
 *   4画目(丨)               … おのの え(てに もつ ぼう)
 *   5画目(一)               … おのを にぎる りょうてと うで
 *   6・7画目(丿 乀)         … 兵隊の りょうあし(「丌」= りょうて で ささえる ところ)
 *   (絵は げんじつ の かたち を まもる。字の画とは「だいたい 同じ ばしょ・同じ むき」で かさなる)
 *
 * ながれ
 *   おもちゃ の へやで、兵隊は ぼんやり たっている(おのは かべに たてかけて ある)
 *   → ねずみが きて、おもちゃの つみ木を かじる → 兵隊は はっと きづく
 *   → おのを りょうてで つかんで、ぐいっと もちあげ、ぴしっと たつ
 *   → ねずみは びっくりして にげる → 兵隊は ほこらしく えがお
 *   → ほね が ひかって、絵が うすくなり、字「兵」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Room, turnAround, Window, Sweat, type PersonPose } from '../sceneFigures'

const CHAR = '兵'

/** くぎり の時間(秒) */
const MOUSE_IN = 1.0
const MOUSE_STOP = 2.3
const NOTICE = 1.3
const REACH = 2.7
const LIFT = 3.3
const LIFT_END = 4.2
const SCARE = 4.3
const SMILE = 5.4
const INK = 7.2
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const SOLDIER_X = 80
const SOLDIER_HEIGHT = 51

/** おのを もちあげた とき の え の した の 点(字の 4画目の すぐ した) */
const AXE_FOOT_X = 61
const AXE_HELD_FOOT_Y = 80
/** もちあげる ぶん(おの の した が ゆか に ついて いる ところ から) */
const AXE_LIFT = GROUND - AXE_HELD_FOOT_Y
/** かべに たてかけた とき の かたむき(度。あたまが 左へ) */
const AXE_LEAN = -5
/** え の した から、上の手・下の手 までの 長さ */
const GRIP_UPPER = 17
const GRIP_LOWER = 11
const HANDLE_LENGTH = 66

const MOUSE_HOME = 30
/** ねずみ が はしる ゆか の y(兵隊 より てまえ) */
const MOUSE_Y = 101
const MOUSE_GREY = '#b9b4c4'
const MOUSE_PINK = '#f2a1ae'
const STEEL = '#aebdcc'
const STEEL_DARK = '#8a9bb0'
const STEEL_LIGHT = '#d6e0ea'

const SOLDIER_LOOK = { ...LOOKS.boy, top: CLOTHES.red.top, bottom: '#3e4f86', hat: 'cap', hatColor: '#3a4f9a' } as const

/** おの の 場所: した の 点・かたむき・もちあがった ぶん */
function axeAt(t: number) {
  const up = span(t, LIFT, LIFT_END, easeOut)
  const angle = mix(t, LIFT, LIFT_END, AXE_LEAN, 0, easeOut)
  const footX = AXE_FOOT_X
  const footY = GROUND - AXE_LIFT * up
  const rad = (angle * Math.PI) / 180
  const grip = (len: number): readonly [number, number] => [footX + len * Math.sin(rad), footY - len * Math.cos(rad)]
  return { angle, footX, footY, upper: grip(GRIP_UPPER), lower: grip(GRIP_LOWER) }
}

/** おの。した の 点が 0,0、え は 上へ のびる。まる みの ある おもちゃ の おの */
function Axe({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <Layer x={x} y={y} rotate={angle} origin={[0, 0]}>
      <rect x="-2.3" y={-HANDLE_LENGTH} width="4.6" height={HANDLE_LENGTH} rx="2.2" fill={PALETTE.bark} />
      <rect x="-0.6" y={-HANDLE_LENGTH + 2} width="1.2" height={HANDLE_LENGTH - 4} rx="0.6" fill={PALETTE.barkDark} opacity="0.35" />
      {/* うしろの つの(3画目): は の うしろ に でっぱる */}
      <rect x="1.5" y="-46" width="9" height="7.5" rx="2.2" fill={STEEL_DARK} />
      {/* は(1・2画目): うえ の かどから、ふち が まるく きれる */}
      <path d="M-2 -64 Q-12 -61 -24 -50 Q-27.5 -38 -24 -25 Q-12 -29 -2 -33 Z" fill={STEEL} />
      <path d="M-2 -64 Q-12 -61 -24 -50 L-20 -47 Q-10 -54 -2 -56 Z" fill={STEEL_LIGHT} />
      <path d="M-24 -50 Q-27.5 -38 -24 -25" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      <circle cx="-8" cy="-42" r="1.5" fill={STEEL_DARK} />
    </Layer>
  )
}

/** ねずみ の x: みぎから はしって きて、つみ木 の まえで とまり、びっくり したら みぎへ にげる */
function mouseX(t: number): number {
  const come = span(t, MOUSE_IN, MOUSE_STOP, easeOut)
  const flee = span(t, SCARE + 0.25, SCARE + 1.4)
  return flee > 0 ? MOUSE_HOME + flee * flee * 110 : MOUSE_HOME + (1 - come) * 100
}

/** ちいさな ねずみ。ゆか の 点 が 0,0。かお は 左むき(にげる ときは はんてん) */
function Mouse({ t }: SceneProps) {
  const come = span(t, MOUSE_IN, MOUSE_STOP, easeOut)
  const flee = span(t, SCARE + 0.25, SCARE + 1.4)
  if (t < MOUSE_IN || flee >= 1) return null
  const running = come < 1 || flee > 0
  const x = mouseX(t)
  // かじる: あたまを こきざみに さげる。びっくり: ぴょんと とぶ
  const nibble = come >= 1 && t < SCARE ? Math.max(0, wave(t, 0.32)) : 0
  const hop = Math.sin(span(t, SCARE, SCARE + 0.3) * Math.PI) * 6
  const dash = running ? Math.abs(wave(t, 0.16)) * 1.1 : 0
  const scared = t >= SCARE
  const dir = flee > 0 ? -1 : 1
  return (
    <Layer x={x} y={MOUSE_Y - hop - dash} scaleX={1.4 * dir} scaleY={1.4} origin={[0, 0]}>
      <ellipse cx="0" cy={1 + hop + dash} rx="5" ry="1" fill="#000000" opacity="0.12" />
      <path d="M4 -2.6 Q9 -2 8.6 -7" fill="none" stroke={MOUSE_PINK} strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx="0.4" cy="-3.2" rx="4.4" ry="3.1" fill={MOUSE_GREY} />
      <ellipse cx="-0.4" cy="-1.8" rx="2.6" ry="1.4" fill="#e3e0ea" />
      <Layer rotate={nibble * 14} origin={[-1.8, -3]}>
        <ellipse cx="-4.2" cy="-3.7" rx="2.7" ry="2.3" fill={MOUSE_GREY} />
        <circle cx="-3" cy="-6.3" r="1.7" fill={MOUSE_GREY} />
        <circle cx="-3" cy="-6.3" r="0.95" fill={MOUSE_PINK} />
        <circle cx="-6.6" cy="-3.6" r="0.65" fill="#e07a8a" />
        <circle cx="-4.8" cy="-4.3" r={scared ? 0.8 : 0.5} fill="#3b3040" />
      </Layer>
      <ellipse cx="-2" cy="-0.5" rx="1.3" ry="0.9" fill="#a39eb3" />
      <ellipse cx="2.6" cy="-0.5" rx="1.3" ry="0.9" fill="#a39eb3" />
    </Layer>
  )
}

/** おもちゃ の つみ木 */
function Blocks() {
  return (
    <>
      <rect x="8" y="86" width="12" height="11" rx="1.6" fill="#e8534a" />
      <rect x="8" y="86" width="12" height="2.6" rx="1.2" fill="#ef7f78" />
      <g transform="rotate(-6 13 86)">
        <rect x="9" y="76" width="9" height="10" rx="1.6" fill="#f4c542" />
        <rect x="9" y="76" width="9" height="2.4" rx="1.2" fill="#f8d97a" />
      </g>
      <circle cx="24.5" cy="94.6" r="3.6" fill="#59b88a" />
      <path d="M22 93.6 Q24.5 92 27 93.6" fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

function soldierFace(t: number) {
  if (t < NOTICE) return 'normal' as const
  if (t < REACH) return 'surprised' as const
  if (t < LIFT) return 'worried' as const
  if (t < SCARE + 0.3) return 'strain' as const
  if (t < SMILE) return 'normal' as const
  if (t < SMILE + 1) return 'smile' as const
  return 'joy' as const
}

/** 兵隊。おのに りょうてを のばして、もちあげ、ぴしっと たつ */
function soldierAt(t: number) {
  const axe = axeAt(t)
  const reach = span(t, REACH, LIFT, easeInOut)
  const hang = { swing: 8, bend: 6 }
  const pose: PersonPose = {
    rightArm: mixLimb(hang, { to: axe.upper, depth: 0 }, reach),
    leftArm: mixLimb(hang, { to: axe.lower, depth: 0 }, reach),
    torso: 0,
    head: 0,
  }
  // めせん: ねずみ を おって みぎへ、にげたら まえに もどる
  return { axe, pose, face: soldierFace(t) }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const soldier = soldierAt(t)
  const props = {
    x: SOLDIER_X,
    y: GROUND,
    build: 'child',
    height: SOLDIER_HEIGHT,
    look: SOLDIER_LOOK,
    face: soldier.face,
    ...turnAround(t, 1.5, 'right', 'left'),
    pose: soldier.pose,
  } as const
  const rig = personRig(props)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const appear = span(t, 0.1, 0.6, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} window={null} />
        <Window x={84} y={14} width={22} height={20} />
        <Blocks />
        <Mouse t={t} />
        <Layer scale={Math.max(0.01, appear)} origin={[SOLDIER_X, GROUND]}>
          <Person {...props} held={<Axe x={soldier.axe.footX} y={soldier.axe.footY} angle={soldier.axe.angle} />} />
        </Layer>
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, REACH, LIFT + 0.4, 0.2)} />
        <Notice x={MOUSE_HOME - 2} y={MOUSE_Y - 9} r={3} show={during(t, SCARE, SCARE + 0.5, 0.1)} dir={-1} />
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
    { at: 0, label: 'おもちゃの へやに 兵隊が たっている', sound: 'pop' },
    { at: MOUSE_IN, label: 'ねずみが つみ木に やってくる' },
    { at: NOTICE, label: '兵隊は はっと きづく' },
    { at: LIFT, label: 'りょうてで おのを もちあげる', sound: 'pop' },
    { at: SCARE, label: 'ねずみは びっくり。にげていく' },
    { at: SMILE, label: 'ぴしっと たって、ほこらしい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '兵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
