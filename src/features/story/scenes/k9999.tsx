/*
 * 香(かおり): お米を なべで たくと、ふわっと いい かおり。
 *
 * ほね(画と絵の対応)
 *   禾(いね)
 *   1画目(ノ)  … みのって おもく たれた、いねの ほ(つぶが ならぶ)
 *   2画目(一)  … よこに のびた いねの 大きな は
 *   3画目(丨)  … いねの くき
 *   4・5画目   … 左右に たれた は
 *   日(ひ)  … 火に かけた かまどの なべ
 *   6・7画目   … なべの 木ぶた の 左と、上・右の ふち
 *   8画目(一)  … なべと ふた の さかい(つば)
 *   9画目(一)  … なべの そこ
 *
 * ながれ
 *   とおくの 田んぼで いねが みのる → おなかを すかせた 子が あるいてくる
 *   → なべが ふつふつ、ふた から ゆげ → いい かおり が ふわっと 子の ほうへ
 *   → 子が はっと して、めを とじて すーっと すいこみ、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「香」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Flame, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '香'

/** くぎり の時間(秒) */
const KID = 0.9
const ARRIVE = 2.6
/** なべが ふつふつ いいはじめる */
const BOIL = 3.0
/** かおり が 子に とどく */
const SMELL = 4.3
const SNIFF = 4.9
const HAPPY = 6.5
const INK = 7.6
const DONE = 10.5
const DURATION = 11.2

const GROUND = 98
/** 子(こし)の x。かまどの 左がわ */
const KID_X = 16
/** なべ(日)の 左右・うえ・した */
const POT_L = 34
const POT_R = 76
const POT_CX = 55

const GRAIN = '#f2c14e'
const EAR = '#d9a93a'
const IRON = '#6b6d7b'
const IRON_DARK = '#4e505d'
const WOOD = '#cf9d68'

/** 1画目の 線の 点(ほ の 上を つぶ が ならぶ ばしょ) */
const EAR_POINTS: readonly (readonly [number, number])[] = [
  [61.3, 14],
  [56.3, 16],
  [51.2, 17.8],
  [46, 19.3],
  [40.8, 20.7],
  [35.6, 21.8],
  [31, 22.8],
]

/** とおくの 田んぼ(いねの ねもと)。いね は この うえに 立つ */
function PaddyBank() {
  return (
    <>
      <rect x="-2" y="57.5" width="113" height="7" fill="#9bcf6f" />
      <rect x="-2" y="58" width="113" height="2.6" fill="#7cc4f2" opacity="0.7" />
      <path d="M-2 64.5 H111" stroke="#7fb556" strokeWidth="0.8" />
      {[6, 14, 22, 90, 98, 105].map((x) => (
        <path key={x} d={`M${x} 60 l-1 -3 M${x} 60 l1 -3`} stroke="#3f9c59" strokeWidth="0.9" strokeLinecap="round" />
      ))}
    </>
  )
}

/** いね。くき が のびて、は が ひらき、さいごに ほ が みのって たれる */
function Rice({ t }: SceneProps) {
  const stalk = span(t, 0.05, 0.75, backOut)
  const leaves = span(t, 0.4, 1.0, backOut)
  const ear = span(t, 0.8, 1.5, easeOut)
  const sway = wave(t, 3.2) * 0.8
  return (
    <>
      <Layer scaleX={0.6 + 0.4 * stalk} scaleY={stalk} origin={[54, 58]} rotate={sway * 0.3}>
        <Bone char={CHAR} n={3} color={PALETTE.leafDark} width={2.4} />
      </Layer>
      <Layer scale={leaves} origin={[54, 36]} rotate={sway}>
        <Bone char={CHAR} n={2} color={PALETTE.leaf} width={2.4} />
        <Bone char={CHAR} n={4} color={PALETTE.leaf} width={2.4} />
        <Bone char={CHAR} n={5} color={PALETTE.leaf} width={2.4} />
      </Layer>
      <Layer scale={ear} origin={[53, 21]} rotate={sway * 0.6} opacity={ear}>
        <Bone char={CHAR} n={1} color={EAR} width={1.6} />
        <path d="M53.6 26 Q53.4 20 52 17.9" fill="none" stroke={EAR} strokeWidth="1.6" strokeLinecap="round" />
        {EAR_POINTS.map(([x, y], i) => (
          <g key={x}>
            <ellipse cx={x} cy={y + 2.2} rx="1.1" ry="2" fill={GRAIN} transform={`rotate(${-18 + i * 3} ${x} ${y + 2.2})`} />
            <ellipse cx={x + 1.4} cy={y - 1.6} rx="1" ry="1.8" fill={GRAIN} transform={`rotate(${-12 + i * 3} ${x + 1.4} ${y - 1.6})`} />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** かまど の 火。なべの そこの したで、石の あいだ から ちらちら */
function Fire({ t }: SceneProps) {
  const size = span(t, KID + 0.4, KID + 1.1, backOut)
  return (
    <>
      <Flame t={t} x={POT_CX - 7} y={GROUND} size={0.62 * size} glow={false} />
      <Flame t={t + 0.17} x={POT_CX + 8} y={GROUND} size={0.52 * size} glow={false} />
    </>
  )
}

/** かまどの 石(なべの あし に なる) */
function Stones() {
  return (
    <>
      <ellipse cx={POT_L + 4} cy={GROUND - 2.2} rx="5.2" ry="3.4" fill={PALETTE.rockDark} />
      <ellipse cx={POT_R - 4} cy={GROUND - 2.2} rx="5.2" ry="3.4" fill={PALETTE.rockDark} />
      <ellipse cx={POT_L + 3} cy={GROUND - 3.4} rx="3" ry="1.6" fill="#8b8e99" />
      <ellipse cx={POT_R - 5} cy={GROUND - 3.4} rx="3" ry="1.6" fill="#8b8e99" />
    </>
  )
}

/** 木ぶた つきの なべ(はがま)。ふた は ぐつぐつ して、すこし はねる */
function Pot({ t }: SceneProps) {
  const rattle = during(t, BOIL, HAPPY + 1.2, 0.3)
  const hop = Math.max(0, wave(t, 0.5)) * 0.9 * rattle
  return (
    <>
      {/* なべの からだ(8画目の つば の した、9画目 が そこ) */}
      <path d="M35.6 81 H74.4 Q77 90 74 93.4 Q73 95.6 70 95.6 H40 Q37 95.6 36 93.4 Q33 90 35.6 81 Z" fill={IRON} />
      <path d="M37 83 Q35.4 89 37.4 93" fill="none" stroke="#8d90a0" strokeWidth="1.2" strokeLinecap="round" />
      {/* つば */}
      <rect x={POT_L - 2} y="77.4" width={POT_R - POT_L + 4} height="3.8" rx="1.6" fill={IRON_DARK} />
      {/* 木ぶた */}
      <Layer y={-hop} rotate={wave(t, 0.5) * 0.6 * rattle} origin={[POT_CX, 77]}>
        <path d="M36 77.4 L36.6 68 Q36.6 64 41 64 H70 Q74.4 64 74.4 68 L75 77.4 Z" fill={WOOD} />
        <path d="M45.6 64.4 V77 M55 64.4 V77 M64.4 64.4 V77" stroke="#b5834f" strokeWidth="0.8" />
        <rect x={POT_CX - 5.6} y="60" width="11.2" height="4.6" rx="2.2" fill="#a9763f" />
      </Layer>
    </>
  )
}

/** なべの ふた から のぼる ゆげ(ふんわり した 丸) */
function Steam({ t }: SceneProps) {
  const show = span(t, BOIL, BOIL + 0.5)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 1, 2].map((vent) =>
        [0, 0.5].map((offset) => {
          const p = (((t - BOIL) / 1.5 + offset + vent * 0.27) % 1 + 1) % 1
          const x = POT_CX + (vent - 1) * 8 + Math.sin(p * 6 + vent) * 1.6
          return <circle key={`${vent}-${offset}`} cx={x} cy={59 - p * 11} r={1.6 + p * 2.6} fill="#ffffff" stroke="#b9c8dc" strokeWidth="0.5" opacity={Math.sin(p * Math.PI) * 0.9} />
        }),
      )}
    </g>
  )
}

/** いい かおり。なべ の ひだりうえ から 子の はなの ほうへ ながれる 3本の ゆれる すじ */
function Aroma({ t, nose }: { readonly t: number; readonly nose: readonly [number, number] }) {
  const show = during(t, SMELL, HAPPY + 0.4, 0.3)
  if (show <= 0) return null
  const [nx, ny] = nose
  const sx = POT_L - 1
  const sy = 70
  return (
    <g opacity={show} fill="none" stroke="#f3a847" strokeWidth="1.3" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        // はじめ と おわり を 子の はなの まえに そろえ、まんなか を ゆらす
        const endY = ny - 2 + i * 3
        const ph = t * 4 + i * 2
        const mx = (sx + nx) / 2
        const my = (sy + endY) / 2
        const a = Math.sin(ph) * 2.2
        return <path key={i} d={`M${sx} ${sy - i * 2.5} Q${mx - 3} ${my - 4 - a + i * 2} ${mx} ${my} T${nx + 3} ${endY}`} strokeDasharray="3 2.4" strokeDashoffset={(t * 6) % 5.4} />
      })}
    </g>
  )
}

/** 主役の 子。おなかを すかせて あるいてくる → かおり に はっと → すーっ → にっこり */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -16, to: KID_X, start: KID, end: ARRIVE, build: 'child', height: 44, armSwing: 14 })
  const arrived = t >= ARRIVE
  const sniff = span(t, SNIFF, SNIFF + 0.4, easeInOut) * (1 - span(t, HAPPY - 0.2, HAPPY + 0.2))
  const breath = sniff > 0 ? Math.max(0, wave(t - SNIFF, 0.9)) : 0
  // おなか を さする(てまえ の 左うで を おなか へ)
  const belly = span(t, ARRIVE + 0.1, ARRIVE + 0.5) * (1 - span(t, SMELL, SMELL + 0.3))
  const hang = { swing: 6, bend: 8 }
  const rub = { swing: 18 + wave(t, 0.7) * 4, bend: 100 }
  const leftArm = arrived ? mixLimb(hang, rub, belly) : (w.pose.leftArm ?? hang)
  const joyJump = Math.abs(wave(t - HAPPY, 0.5)) * 1.6 * during(t, HAPPY, DONE - 1.2, 0.15)
  const face: Expression = t < SMELL ? (t < ARRIVE ? 'worried' : 'sad') : t < SNIFF ? 'surprised' : t < HAPPY ? 'closed' : 'joy'
  const pose = arrived
    ? { leftArm, rightArm: hang, torso: -3 * sniff - breath * 1.2, head: -(6 * sniff + breath * 3) }
    : { ...w.pose, head: 3 }
  return <Person {...w} y={GROUND} look={LOOKS.girl} face={face} lift={joyJump} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kidPlace = walk(t, { from: -16, to: KID_X, start: KID, end: ARRIVE, build: 'child', height: 44 })
  const head = personRig({ ...kidPlace, y: GROUND, build: 'child', height: 44 }).world.head
  const nose: readonly [number, number] = [head[0] + 7, head[1] + 1]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <PaddyBank />
        <Rice t={t} />
        <Layer opacity={span(t, KID - 0.2, KID + 0.3)}>
          <Basket x={91} y={94.5} width={13} items={['#fffdf4', '#fffdf4', '#fffdf4', '#fffdf4']} handle={false} />
        </Layer>
        <Layer opacity={span(t, KID + 0.2, KID + 0.7)}>
          <Fire t={t} />
          <Stones />
          <Pot t={t} />
        </Layer>
        <Steam t={t} />
        <Aroma t={t} nose={nose} />
        <Layer opacity={span(t, KID - 0.1, KID + 0.2)}>
          <Kid t={t} />
          <Notice x={head[0] + 1} y={head[1] - 6} r={4} show={during(t, SMELL + 0.1, SNIFF, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 8} show={during(t, HAPPY, DONE - 1, 0.3)} />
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
    { at: 0, label: 'とおくの 田んぼで いねが みのる', sound: 'pop' },
    { at: KID, label: 'おなかを すかせた 子が あるいてくる' },
    { at: BOIL, label: 'なべが ふつふつ。ゆげが のぼる', sound: 'pop' },
    { at: SMELL, label: 'いい かおり が ふわっと ながれてくる' },
    { at: SNIFF, label: 'すーっと すいこむ' },
    { at: HAPPY, label: 'にっこり!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '香 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
