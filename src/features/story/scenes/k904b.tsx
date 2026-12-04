/*
 * 運(はこぶ): 雨が くるので 荷車の にもつに カバーを かけて、道を ひいて はこぶ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(冖) … にもつに かける カバー(ほろ)
 *   3〜9画目(車) … 荷車(にもつを のせて 車輪で はしる もの)
 *   10〜12画目(⻌) … 荷車が すすむ 道(12画目の ながい 線 が 道の ひろがり)
 *   (絵の 位置は だいたい。字の 画に 合わせて 人や 荷車を ゆがめない)
 *
 * ながれ
 *   はこぶ 人が 荷車の ところへ くる → 空に 黒い 雲が でて、にもつが ぬれそうで こまる
 *   → 人が カバーを はしから ひっぱって、にもつに かけていく → ほっと して 荷車を ひき、雨の 道を すすむ
 *   → 家に ついて「やったー」 → ほね が ひかって、絵が うすくなり、字「運」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Cloud, Crate, Dust, House, mixLimb, PALETTE, Path, Person, personRig, Rain, Sweat, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '運'

/** くぎり の時間(秒) */
const ENTER = 0.5
/** 人が 荷車の よこ(うしろ)に ついて、空を 見あげる */
const LOOK = 1.6
/** カバーを かけはじめる */
const COVER = 2.9
/** カバーを かけ おわって、ひき手を もつ */
const GRIP = 5.3
const PULL = 5.9
const ARRIVE = 7.5
const INK = 8.4
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** 荷車の まえはし(ひき手の つけね)の x。とまっている とき */
const FRONT = 52
/** 荷車の ながさ と、車輪 */
const CART_LEN = 40
const WHEEL_R = 10
const WHEEL_Y = 86
/** にもつを のせる 台の うえ(y) */
const DECK = 74
/** カバーが かぶさる てっぺん と、はば(うしろの はし) */
const TARP_TOP = 51
const TARP_REAR = FRONT - CART_LEN + 2
const TARP_FULL = FRONT - 1
/** ひき手を もつ ときの 人(こし)の x。てまえの 手 は こし の すこし うしろ */
const GRIP_X = FRONT + 15
const PULL_END = 91
const HAND_BACK = 3
const HAND_Y = 71

const TARP = '#4f86c6'
const TARP_DARK = '#3d6aa3'
const WOOD = PALETTE.bark
const TIRE = '#4a4a52'

type Tip = readonly [number, number]

/** 荷車が すすんだ きょり(人が ひき手を もって すすんだ ぶん) */
const cartShift = (personX: number) => Math.max(0, personX - GRIP_X)

/** カバーの はし の x。人が あるくと いっしょに ひっぱられて、荷車の ぜんぶ を おおう */
const tarpEdge = (personX: number) => Math.min(TARP_FULL, Math.max(TARP_REAR + 12, personX + 9))

/** 人の 場所と かっこう。はいってくる → 空を 見る → カバーを かける → ひき手を もって すすむ */
function driverAt(t: number) {
  const first = walk(t, { from: -12, to: 5, start: ENTER, end: LOOK, build: 'adult', height: HEIGHT })
  const cover = walk(t, { from: 5, to: GRIP_X, start: COVER, end: GRIP, build: 'adult', height: HEIGHT, step: HEIGHT * 0.4 })
  const pull = walk(t, { from: GRIP_X, to: PULL_END, start: PULL, end: ARRIVE, build: 'adult', height: HEIGHT, step: HEIGHT * 0.3, armSwing: 10 })
  const w = t < COVER ? first : t < PULL ? cover : pull
  const px = w.x
  const shift = cartShift(px)
  const grip = span(t, GRIP, GRIP + 0.5) * (1 - span(t, ARRIVE, ARRIVE + 0.3))
  const hand: Tip = [px - HAND_BACK, HAND_Y]
  const walkLeft: LimbAngles = w.pose.leftArm && 'swing' in w.pose.leftArm ? w.pose.leftArm : { swing: 3, bend: 8 }
  const walkRight: LimbAngles = w.pose.rightArm && 'swing' in w.pose.rightArm ? w.pose.rightArm : { swing: 3, bend: 8 }

  // てまえの うで(左): カバーの はし を つかんで ひっぱる → ひき手を にぎる → 家で 手を ふる
  const tarpHold = span(t, COVER - 0.2, COVER + 0.1) * (1 - span(px, TARP_FULL - 12, TARP_FULL - 6))
  const edge: Tip = [tarpEdge(px) - 1, TARP_TOP + 1.5]
  const holding = t < GRIP ? mixLimb(walkLeft, { to: edge }, tarpHold) : mixLimb(walkLeft, { to: hand }, grip)
  const cheer = span(t, ARRIVE + 0.1, ARRIVE + 0.4)
  const left = mixLimb(holding, { swing: 150, bend: 20 + wave(t, 0.45) * 14 }, cheer)
  const right = t < GRIP ? walkRight : mixLimb(walkRight, { to: [hand[0] + 1, hand[1] - 1] }, grip)

  const lookUp = during(t, LOOK, COVER + 0.1, 0.2)
  const coverDone = span(px, TARP_FULL - 12, TARP_FULL - 6)
  const face: Expression = t >= ARRIVE + 0.1 ? 'joy' : t >= COVER ? (coverDone > 0.5 ? 'smile' : 'normal') : t >= LOOK ? 'worried' : 'normal'
  const hop = Math.abs(wave(t - ARRIVE, 0.55)) * 2.4 * during(t, ARRIVE + 0.1, INK, 0.1)
  const pose = { ...w.pose, leftArm: left, rightArm: right, head: lookUp * -9, torso: grip * (1 - cheer) * 5 }
  return { placement: { ...w, y: GROUND, pose, lift: hop, face, gazeY: lookUp > 0.4 ? -1 : 0 }, px, shift, hand, grip }
}

/** カバー。はしを ひっぱられた ぶんだけ、にもつの うえを おおっていく */
function Tarp({ edge }: { readonly edge: number }) {
  const x0 = TARP_REAR
  const hang = 1.5
  return (
    <g>
      <path d={`M${x0} ${DECK + 2} V62 Q${x0} ${TARP_TOP} ${x0 + 7} ${TARP_TOP} H${edge - 7} Q${edge} ${TARP_TOP} ${edge - 1} 60 L${edge - hang} ${DECK + 2} Z`} fill={TARP} />
      {/* ひだ と ひも */}
      <path d={`M${x0 + 6} ${TARP_TOP + 4} V${DECK} M${(x0 + edge) / 2} ${TARP_TOP + 2} V${DECK} `} fill="none" stroke={TARP_DARK} strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
      <path d={`M${x0} ${DECK - 2} H${edge - hang - 0.5}`} stroke={TARP_DARK} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/** 車輪。すすんだ ぶんだけ まわる(ころがる) */
function Wheel({ cx, shift }: { readonly cx: number; readonly shift: number }) {
  const spin = (shift / WHEEL_R) * (180 / Math.PI)
  return (
    <g>
      <circle cx={cx} cy={WHEEL_Y} r={WHEEL_R} fill={TIRE} />
      <circle cx={cx} cy={WHEEL_Y} r={WHEEL_R - 2.2} fill="#d9dde3" />
      <Layer rotate={spin} origin={[cx, WHEEL_Y]}>
        {[0, 60, 120].map((deg) => (
          <path key={deg} d={`M${cx - WHEEL_R + 2.6} ${WHEEL_Y} H${cx + WHEEL_R - 2.6}`} stroke="#9aa0aa" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${deg} ${cx} ${WHEEL_Y})`} />
        ))}
      </Layer>
      <circle cx={cx} cy={WHEEL_Y} r="2" fill="#7b818c" />
    </g>
  )
}

/** にもつ(はこ)。カバーの 下に かくれる */
function Load() {
  const x = FRONT - CART_LEN
  return (
    <>
      {[x + 8, x + 20, x + 32].map((cx) => (
        <Crate key={cx} x={cx} y={DECK - 4.4} width={11.5} />
      ))}
      {[x + 14, x + 26].map((cx) => (
        <Crate key={cx} x={cx} y={DECK - 13.6} width={11.5} />
      ))}
    </>
  )
}

/** 荷車ぜんたい(ひき手 いがい)。はじめ は にもつが むきだし */
function Cart({ t, shift, edge }: { readonly t: number; readonly shift: number; readonly edge: number }) {
  const pop = span(t, 0, 0.45, backOut)
  const rear = FRONT - CART_LEN
  return (
    <Layer x={shift} opacity={Math.min(1, pop * 3)} scale={Math.max(0.01, pop)} origin={[FRONT - CART_LEN / 2, GROUND]}>
      <ellipse cx={FRONT - 20} cy="97.6" rx="23" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x={rear} y={DECK} width={CART_LEN} height="3.6" rx="1.2" fill={WOOD} />
      <rect x={rear + 1.5} y={DECK + 3.6} width={CART_LEN - 3} height="1.6" rx="0.8" fill={PALETTE.barkDark} />
      <Load />
      <Tarp edge={edge} />
      <Wheel cx={FRONT - 22} shift={shift} />
    </Layer>
  )
}

/** ひき手。ふだんは 地面に おちていて、人が にぎると もちあがる */
function Handle({ shift, hand, grip }: { readonly shift: number; readonly hand: Tip; readonly grip: number }) {
  const base: Tip = [FRONT + shift - 1, DECK + 1]
  const rest: Tip = [FRONT + shift + 11, GROUND - 1.5]
  const tip: Tip = [rest[0] + (hand[0] - rest[0]) * grip, rest[1] + (hand[1] - rest[1]) * grip]
  return <path d={`M${base[0]} ${base[1]} L${tip[0]} ${tip[1]}`} stroke={WOOD} strokeWidth="2.2" strokeLinecap="round" />
}

/** 空の 黒い 雲。左から はいってきて、雨を ふらせ、おわると 右へ きえる */
function StormCloud({ t }: SceneProps) {
  const x = mix(t, 0.9, 2.0, -26, 32, easeOut) + span(t, 6.6, 8.2) * 80
  if (x < -25 || x > 140) return null
  return (
    <>
      <Cloud x={x} y={17} size={2.1} color="#7f8ca3" opacity={0.95} />
      <Cloud x={x + 14} y={19} size={1.5} color="#6c7a92" opacity={0.95} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const { placement, px, shift, hand, grip } = driverAt(t)
  const { face, gazeY, ...person } = placement
  const head = personRig(person).world.head
  const rain = 0.8 * during(t, 2.2, 6.9, 0.5)
  const wetCrate = during(t, 1.9, 2.8, 0.15)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} ground={98} overcast={0.85 * during(t, 1.3, 6.9, 0.7)} tufts={[6, 40, 66, 100]} />
        <House x={101} y={91} width={11} grow={span(t, 0.3, 0.9)} />
        <Path near={[-6, 95, 4]} far={[116, 95, 4]} />
        <StormCloud t={t} />
        <Cart t={t} shift={shift} edge={t < COVER ? TARP_REAR + 12 : tarpEdge(px)} />
        {t > 0.45 && <Handle shift={shift} hand={hand} grip={grip} />}
        {/* ぬれそうな にもつ に ぽつん と しずく */}
        {wetCrate > 0 && <ellipse cx="30" cy={56 + (t - 1.9) * 9} rx="0.9" ry="1.5" fill={PALETTE.rain} opacity={wetCrate} />}
        <Person {...person} face={face} gazeY={gazeY} />
        <Sweat t={t} x={head[0] + 7} y={head[1] - 4} show={during(t, LOOK + 0.2, COVER, 0.2)} />
        {[0, 0.5].map((k) => {
          const p = ((t * 1.5 + k) % 1 + 1) % 1
          const pulling = during(t, PULL + 0.2, ARRIVE - 0.1, 0.2)
          return pulling > 0 ? <Dust key={k} x={FRONT - 22 + shift - 6} y={GROUND} p={p} reach={4} /> : null
        })}
        <Rain t={t} amount={rain} ground={GROUND + 1} left={0} right={109} />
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
    { at: 0, label: '荷車に にもつを のせた', sound: 'pop' },
    { at: LOOK, label: '黒い 雲。にもつが ぬれそうで こまる' },
    { at: COVER, label: 'カバーを かけていく', sound: 'pop' },
    { at: GRIP, label: 'ほっと して 荷車を ひく' },
    { at: ARRIVE, label: '雨の 道を すすんで 家に ついた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '運 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
