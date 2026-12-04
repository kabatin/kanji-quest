/*
 * 宮(みや): あめの 日、大きな やねの 下に へやが ずらり。あかりが ともる かみさまの すむ ところ。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やねの てっぺんに たつ、金いろの かざり
 *   2画目(ノ)    … やねの すみを おりる くだりむね(かわらの すじ)
 *   3画目(一)    … やねの いちばん上の むね(大むね)
 *   4・5・6画目  … 上の へやの わく(かべ・てんじょう・ゆか)。まどから あかりが もれる
 *   7画目(ノ)    … 上の へやと 下の へやを つなぐ、すずの ひも
 *   8・9・10画目 … 下の へやの わく。大きな とびら の ある へや
 *
 * ながれ
 *   あめの 夕がた、立派な たてものが たつ → ずぶぬれの 子が 走ってきて、やねの 下に とびこむ
 *   → ほっと して 見上げる → 上の へやに あかりが ぽっ、下の へやにも ぽっ → 子は うれしくて 手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「宮」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Rain, Sigh, shade, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '宮'

/** くぎり の時間(秒) */
const COME = 1.2
const ARRIVE = 3.3
const LOOK_UP = 3.9
const LAMP_UP = 4.6
const LAMP_DOWN = 5.5
const WAVE = 6.2
const INK = 7.3
const DONE = 10.6
const DURATION = 11.2

const GROUND = 97
/** 子が やねの 下で 立つ ところ(こし の x) */
const KID_X = 87
const KID_HEIGHT = 44

/** たてもの の 色 */
const TILE = '#6f7fa0'
const TILE_DARK = '#4f5d7c'
const GOLD = '#f2b632'
const FRAME = '#7a4a30'
const DARK_ROOM = '#4a4350'
const LAMP_LIGHT = '#ffe49a'

/** たてもの。やね → かべ の じゅんに できる。やね の 下は へや が ずらり */
function Shrine({ t }: SceneProps) {
  const wall = span(t, 0, 0.7, backOut)
  const roof = span(t, 0.35, 1.1, backOut)
  const lampUp = span(t, LAMP_UP, LAMP_UP + 0.5, easeOut)
  const lampDown = span(t, LAMP_DOWN, LAMP_DOWN + 0.5, easeOut)
  return (
    <>
      <ellipse cx="53" cy="98.4" rx={36 * wall} ry="2.6" fill="#000000" opacity="0.12" />
      {/* かべ: 下から せりあがる */}
      <Layer scaleY={wall} origin={[53, GROUND]}>
        <rect x="29" y="36" width="49" height="61" rx="1.4" fill={PALETTE.wall} />
        <rect x="29" y="36" width="49" height="3.4" fill={shade(PALETTE.wall, 0.1)} />
        {/* 上の へや: くらい → あかりで あかるく */}
        <rect x="36" y="39.5" width="33" height="16.5" fill={mixColor(DARK_ROOM, LAMP_LIGHT, lampUp)} />
        {/* 下の へや */}
        <rect x="34" y="71" width="41" height="22.5" fill={mixColor(DARK_ROOM, LAMP_LIGHT, lampDown)} />
        <rect x="29" y="95" width="49" height="2.4" fill={shade(PALETTE.wall, 0.16)} />
      </Layer>
      {/* へやの あかり(ほのお) */}
      <Layer opacity={lampUp}>
        <Flame t={t} x={52.5} y={55} size={0.5 + 0.2 * lampUp} />
      </Layer>
      <Layer opacity={lampDown}>
        <Flame t={t} x={54.5} y={93} size={0.7 + 0.25 * lampDown} />
      </Layer>
      <Layer opacity={wall}>
        {/* へやの わく: まっすぐな はしら と はり(字の 4〜6画・8〜10画 の あたり) */}
        <rect x="35.4" y="39.4" width="34.6" height="17.4" rx="1" fill="none" stroke={FRAME} strokeWidth="2.6" />
        <rect x="33.4" y="70.8" width="42.4" height="24.2" rx="1" fill="none" stroke={FRAME} strokeWidth="3" />
        {/* すずの ひも: 上の へやの ゆかから まっすぐ さがる(字の 7画目の あたり) */}
        <path d="M50 58 V68.4" stroke="#d9654b" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="50" cy="69.6" r="2.1" fill={GOLD} />
        <circle cx="49.4" cy="69" r="0.7" fill="#fff3b0" />
      </Layer>
      {/* やね: ぽん と かぶさる。のき が かべ より 大きく 出る */}
      <Layer scale={roof} origin={[53, 22]}>
        <path d="M27 22 L80 22 L97 38 L12 38 Z" fill={TILE} strokeLinejoin="round" stroke={TILE} strokeWidth="1.6" />
        <path d="M12 38 L97 38 L97 40.6 L12 40.6 Z" fill={TILE_DARK} />
        <Bone char={CHAR} n={2} color={TILE_DARK} width={1.5} />
        <Bone char={CHAR} n={3} color={TILE_DARK} width={3.2} />
        <path d="M24 30 H86 M19 34.5 H91" stroke={TILE_DARK} strokeWidth="0.6" opacity="0.55" fill="none" />
        {/* てっぺんの かざり */}
        <Bone char={CHAR} n={1} color={GOLD} width={2.4} />
        <circle cx="52.4" cy="10.6" r="2" fill={GOLD} />
      </Layer>
    </>
  )
}

/** 子の いちばん 大事な うごき。あめの 中を 走って きて、やねの 下で ほっと 見上げる */
function kidAt(t: number): Placement & { readonly face: Expression; readonly gaze: number } {
  const w = walk(t, { from: 130, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: KID_HEIGHT * 0.42 })
  const arrived = t >= ARRIVE
  const look = span(t, LOOK_UP, LOOK_UP + 0.5, easeInOut)
  const wavy = span(t, WAVE, WAVE + 0.4, easeOut)
  // とどいた あと は、うで を たらして 上を 見る。さいごに 手を ふる(てまえ の うで)
  const hang = { swing: 5, bend: 8 }
  const waving = { swing: 125, bend: 24 + wave(t, 0.5) * 16 }
  const pose = arrived
    ? { rightArm: mixLimb(hang, waving, wavy), leftArm: hang, torso: 4 * (1 - look), head: -14 * look }
    : { ...w.pose, torso: 6, head: 6 }
  const face: Expression = t < ARRIVE ? 'worried' : t < LAMP_UP - 0.3 ? 'surprised' : t < WAVE ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - WAVE, 0.55)) * 2 * during(t, WAVE, WAVE + 2, 0.2)
  return { ...w, y: GROUND, pose, face, lift: hop, gaze: 0 }
}

/** やねの 下で ほっと する「ふぅ」 */
function Relief({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  return <Sigh x={x} y={y} p={span(t, ARRIVE, ARRIVE + 0.7, easeOut)} show={during(t, ARRIVE, ARRIVE + 0.7, 0.2)} dir={1} />
}

/** あめ は たてもの の 外がわ だけ ふる(やね の 下は ぬれない)。ともしびが ついた あと やむ */
function Showers({ t }: SceneProps) {
  const amount = 1 - span(t, LAMP_DOWN + 0.4, LAMP_DOWN + 1.4)
  return (
    <>
      <Rain t={t} amount={amount} left={-2} right={14} />
      <Rain t={t} amount={amount} left={96} right={111} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const overcast = mix(t, 0, 1.2, 0, 1) * (1 - span(t, LAMP_DOWN + 0.4, LAMP_DOWN + 1.6) * 0.7)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop
          t={t}
          clouds={[
            [6, 10, 0.9],
            [98, 12, 0.8],
          ]}
          overcast={overcast}
        />
        <Showers t={t} />
        <Shrine t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Person {...kid} look={LOOKS.girl} />
          <Relief t={t} x={head[0] + 7} y={head[1] + 4} />
        </Layer>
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
    { at: 0, label: 'あめの 夕がた、大きな たてものが たつ', sound: 'pop' },
    { at: COME, label: 'ぬれた 子が 走ってくる' },
    { at: ARRIVE, label: 'やねの 下で ほっと する', sound: 'pop' },
    { at: LAMP_UP, label: '上の へやに あかりが ぽっ', sound: 'pop' },
    { at: LAMP_DOWN, label: '下の へやにも あかりが ぽっ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
