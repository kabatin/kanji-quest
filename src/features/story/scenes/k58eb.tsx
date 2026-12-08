/*
 * 士(し): おおきな おのを、はを 下に むけて、どんと おく。りっぱな ひとの しるし。
 *
 * ほね(画と絵の対応)
 *   1画目(一) … おの の えの 上の よこぼう(はたの ぬの を かけた ぼう)
 *   2画目(丨) … おの の え(ながい もちて)
 *   3画目(一) … おの の は。はを 下に むけた ふちが ちょうど この線
 *
 * ながれ
 *   おのを かついだ ひとが、おもくて あせを かきながら あるいてくる
 *   → ぴたっと 止まって、おのを どんと じめんに おく(つちけむり)
 *   → ほっとして にっこり、おのの そばに りっぱに 立つ
 *   → ほね が ひかって、絵が うすくなり、字「士」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, Sweat, walk } from '../sceneFigures'

const CHAR = '士'

/** くぎり の時間(秒) */
const WALK = 0.6
const STOP = 2.9
/** おのが じめんに つく しゅんかん */
const THUD = 3.35
const PROUD = 4.0
const INK = 5.6
const DONE = 8.5
const DURATION = 9.3

const GROUND = 96
const HEIGHT = 58
/** 人(こし)の とまる x */
const STAND_X = 21
/** おのの え の x(2画目)と、人との きょり */
const HANDLE_X = 54
const HAND_GAP = HANDLE_X - STAND_X
/** かついで いる あいだ、はが じめんから うく高さ */
const CARRY = 11
/** 手で にぎる え の 高さ */
const GRIP_Y = 64

const STEEL = '#9aa7b4'
const STEEL_DARK = '#74818f'
const STEEL_LIGHT = '#e3eaf0'
const CLOTH = '#e0574f'
const CLOTH_DARK = '#b8413b'

/** おの の かたち。え(2画目)・はたの ぼう(1画目)・は(3画目)。人の 手に あわせて うごく */
function Axe({ x, lift, t }: { readonly x: number; readonly lift: number; readonly t: number }) {
  const flutter = wave(t, 1.6) * 0.8
  return (
    <Layer x={x - HANDLE_X} y={-lift}>
      {/* は: ふちが 3画目。え の さきに ひろがる */}
      <path d="M49 66 L59 66 Q60 79 72 83 Q80 85 85.4 88.4 L21.8 89.6 Q28 85 36 83 Q48 79 49 66 Z" fill={STEEL} />
      <path d="M49 66 L54 66 L54 87.6 L21.8 89.6 Q28 85 36 83 Q48 79 49 66 Z" fill={STEEL_DARK} opacity="0.4" />
      <Bone char={CHAR} n={3} color={STEEL_LIGHT} width={2.2} />
      {/* え */}
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={4.6} />
      {/* はたの ぼう と ぬの */}
      <path d={`M14 55 Q15 ${62 + flutter} 18 ${63 - flutter} L24 55 M30 55 Q31 ${60 - flutter} 34 ${61 + flutter} L40 55 M68 55 Q69 ${61 + flutter} 72 ${62 - flutter} L78 55 M86 55 Q87 ${60 - flutter} 90 ${61 + flutter} L95 55`} fill={CLOTH} stroke={CLOTH} strokeWidth="1" strokeLinejoin="round" />
      <path d="M44 55 Q46 66 54 66 Q62 66 64 55 Z" fill={CLOTH_DARK} />
      <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={3.2} />
      <circle cx="54" cy="17.3" r="2.6" fill={STEEL_LIGHT} />
    </Layer>
  )
}

/** おのの たかさ(じめん から の うき)。かついで いる あいだ は CARRY、どんと おろして 0 */
function axeLift(t: number): number {
  const down = span(t, STOP, THUD, easeIn)
  const bounce = Math.sin(span(t, THUD, THUD + 0.3) * Math.PI) * 1.6
  // あるいている あいだ は、1歩ごとに すこし ゆれる
  const bob = t < STOP ? Math.abs(wave(t, 0.62)) * 0.8 : 0
  return CARRY * (1 - down) + bounce + bob
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 3)
  const w = walk(t, { from: -34, to: STAND_X, start: WALK, end: STOP - 0.2, build: 'adult', height: HEIGHT, armSwing: 12 })
  const arrived = t >= STOP - 0.2
  const lift = axeLift(t)
  const proud = span(t, PROUD, PROUD + 0.5, easeInOut)
  const axeX = w.x + HAND_GAP
  // えを にぎる 手。あるいている あいだ は え に そえて、おいたら ほっと 力が ぬける
  const grip = { to: [axeX, GRIP_Y - lift] as [number, number] }
  const relaxed = { swing: 8, bend: 14 }
  const leftArm = t < THUD + 0.2 ? grip : mixLimb(grip, { to: [axeX + 0.5, GRIP_Y + 1.5] }, proud)
  const face = t < THUD ? 'strain' : t < PROUD ? 'closed' : 'smile'
  const bow = t >= STOP - 0.2 && t < PROUD ? Math.sin(span(t, STOP - 0.2, THUD) * Math.PI) * 10 : 0
  const pose = {
    ...w.pose,
    leftArm,
    rightArm: arrived ? mixLimb(relaxed, { swing: 24, bend: 40 }, proud) : w.pose?.rightArm,
    torso: (arrived ? bow : 8) - proud * 4,
    head: arrived ? bow * 0.4 - proud * 6 : 6,
  }
  const sweat = during(t, WALK + 0.4, STOP, 0.25)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Axe x={axeX} lift={lift} t={t} />
        <Person {...w} y={GROUND} lean={arrived ? 0 : 5} face={face} look={LOOKS.man} pose={pose} />
        <Sweat t={t} x={w.x - 8} y={GROUND - HEIGHT - 2} show={sweat} />
        <Dust x={axeX - 18} y={GROUND + 1.5} p={span(t, THUD, THUD + 0.7, easeOut)} reach={9} />
        <Dust x={axeX + 18} y={GROUND + 1.5} p={span(t, THUD, THUD + 0.7, easeOut)} reach={9} />
        <Bird x={118 - span(t, 4.4, 5.6) * 90} y={14 + Math.sin(span(t, 4.4, 5.6) * 6) * 3} t={t} flying size={0.8} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'おおきな おのを かついだ ひとが くる', sound: 'pop' },
    { at: STOP, label: 'おのの はを 下に して', sound: 'pop' },
    { at: THUD, label: 'どんと おく', sound: 'stroke' },
    { at: PROUD, label: 'りっぱな ひとの しるし' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '士 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
