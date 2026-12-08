/*
 * 副(ふく / わける): おかあさんが ほうちょうで ケーキを ふたつに わける。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … ケーキの うえの かざり(いちごの ならび)と、うえの だん
 *   5〜9画目   … ケーキの した の 大きな だん(田の 形の 四角と、まん中の クリームの すじ)
 *   10・11画目 … 刂(かたな): おかあさんの もつ ほうちょう と、すっと おろす うで
 *                  (字の 画と ぴったりは 重ならない。だいたい 同じ 右がわ・同じ たて向き)
 *
 * ながれ
 *   テーブルに ケーキが ぽん と 出る → おなかの すいた 子が あるいてきて、ケーキを 見て はっ
 *   → おかあさんが ほうちょうを かまえて、すっと おろして ふたつに きる
 *   → ふたつに わかれた ケーキに 子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「副」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, walk, type PersonPose } from '../sceneFigures'

const CHAR = '副'

/** くぎり の時間(秒) */
const CAKE_UP = 0.8
const KID_COME = 0.9
const KID_STOP = 2.3
const RAISE = 2.7
const CUT = 3.5
const CUT_END = 4.3
const APART = 4.4
const JOY = 4.9
const INK = 6.8
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
const TABLE_TOP = 88
/** ケーキを きる 線の x(ケーキの まんなか) */
const CUT_X = 39
const MOM_X = 70
const KID_X = 99

/** ほうちょうの 手もとから 刃の 先までの むき(まっすぐ下 = (0, 1))と 長さ */
const MOM_LOOK = { ...LOOKS.girl, hairStyle: 'bun' } as const
const BLADE = 15
const KNIFE_DIR: readonly [number, number] = [-0.62, 0.78]

function Table() {
  return (
    <>
      <ellipse cx="34" cy="97.6" rx="30" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="9" y={TABLE_TOP + 3} width="3.4" height={GROUND - TABLE_TOP - 2} rx="1" fill={PALETTE.barkDark} />
      <rect x="55.6" y={TABLE_TOP + 3} width="3.4" height={GROUND - TABLE_TOP - 2} rx="1" fill={PALETTE.barkDark} />
      <rect x="5" y={TABLE_TOP} width="58" height="4.4" rx="1.6" fill={PALETTE.bark} />
      {/* おさら */}
      <ellipse cx="38" cy={TABLE_TOP - 0.6} rx="25" ry="1.8" fill="#f4f1ec" />
    </>
  )
}

/** ケーキ ぜんたい(2だん)。きる ところで 左右に わけて 描くので、1つの 関数に する */
function CakeBody() {
  return (
    <>
      {/* した の 大きな だん */}
      <rect x="18" y="55" width="40" height="32" rx="3" fill="#f6d9a0" />
      <rect x="18" y="55" width="40" height="6" rx="3" fill="#fff6ea" />
      <rect x="18" y="68.5" width="40" height="3" fill="#fff6ea" />
      <rect x="18" y="82" width="40" height="5" rx="2" fill="#e2b980" opacity="0.55" />
      {/* うえ の 小さな だん */}
      <rect x="22" y="31" width="32" height="25" rx="3" fill="#f6d9a0" />
      <rect x="22" y="31" width="32" height="6" rx="3" fill="#fff6ea" />
      <rect x="22" y="44" width="32" height="3" fill="#fff6ea" />
      {/* いちご の かざり */}
      {[25, 33, 45, 53].map((x, i) => (
        <g key={x} transform={`translate(${x} ${27 - (i % 2 === 0 ? 0.6 : 0)})`}>
          <path d="M-3.2 -2.4 Q0 -4.6 3.2 -2.4 Q2.6 3.2 0 4 Q-2.6 3.2 -3.2 -2.4 Z" fill="#e8465a" />
          <path d="M-2 -3 L0 -5 L2 -3 Z" fill={PALETTE.leafDark} />
        </g>
      ))}
    </>
  )
}

/** ふたつに わかれる ケーキ。きりめ が 左右へ ひらく */
function Cake({ t }: SceneProps) {
  const pop = span(t, 0.1, CAKE_UP, backOut)
  const apart = span(t, APART, APART + 0.8, easeOut) * 5
  const tipY = mix(t, CUT, CUT_END, 30, TABLE_TOP - 1, easeInOut)
  const cutting = span(t, CUT, CUT_END)
  return (
    <>
      <defs>
        <clipPath id="k526f-left">
          <rect x="0" y="0" width={CUT_X} height="109" />
        </clipPath>
        <clipPath id="k526f-right">
          <rect x={CUT_X} y="0" width={109 - CUT_X} height="109" />
        </clipPath>
      </defs>
      <Layer scale={pop} origin={[38, TABLE_TOP]}>
        <g clipPath="url(#k526f-left)">
          <g transform={`translate(${-apart} 0)`}>
            <CakeBody />
          </g>
        </g>
        <g clipPath="url(#k526f-right)">
          <g transform={`translate(${apart} 0)`}>
            <CakeBody />
          </g>
        </g>
        {/* ほうちょうが とおった あと の きりめ(ひらく まえ) */}
        {cutting > 0 && apart < 0.2 && <rect x={CUT_X - 0.35} y="30" width="0.7" height={Math.max(0, tipY - 30)} fill="#c99a62" />}
      </Layer>
    </>
  )
}

/** おかあさんの 手の 場所と、ほうちょうの むき。かまえる前と きったあとは 手を 体の そばへ */
const REST_HAND: readonly [number, number] = [MOM_X - 9, 78]
function momKnife(t: number) {
  const raise = span(t, RAISE, CUT, easeInOut)
  const cut = span(t, CUT, CUT_END, easeInOut)
  const away = span(t, CUT_END + 0.3, JOY, easeInOut)
  // 刃の 先 が ケーキの きる 線 の 上を おりる
  const tipY = mix(t, RAISE, CUT, 44, 28, easeInOut) + cut * (TABLE_TOP - 1 - 28)
  const cutHand: readonly [number, number] = [CUT_X + 1 - KNIFE_DIR[0] * BLADE, tipY - KNIFE_DIR[1] * BLADE]
  // かまえる: 体の そば → ケーキの うえ。きったあと: ケーキの うえ から 体の そば へ
  const from = mixPt(REST_HAND, cutHand, raise)
  const hand = mixPt(from, REST_HAND, away)
  // 刃の むき: きる ときは ななめ、おろした あとは まっすぐ 下
  const slant = raise * (1 - away)
  const dx = KNIFE_DIR[0] * slant
  const dy = KNIFE_DIR[1] * slant + (1 - slant)
  const len = Math.hypot(dx, dy)
  const tip: readonly [number, number] = [hand[0] + (dx / len) * BLADE, hand[1] + (dy / len) * BLADE]
  return { hand, tip, raise, away }
}

function mixPt(a: readonly [number, number], b: readonly [number, number], k: number): readonly [number, number] {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

function Knife({ hand, tip, visible }: { readonly hand: readonly [number, number]; readonly tip: readonly [number, number]; readonly visible: number }) {
  if (visible <= 0) return null
  const angle = (Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180) / Math.PI - 90
  return (
    <g opacity={visible} transform={`translate(${hand[0]} ${hand[1]}) rotate(${angle})`}>
      {/* え(持つ ところ) */}
      <rect x="-1.5" y="-4.2" width="3" height="6.2" rx="1.2" fill="#6b4a33" />
      {/* 刃 */}
      <path d={`M-1.4 1.6 L1.4 1.6 L1.4 ${BLADE - 3} Q1.4 ${BLADE - 1} 0 ${BLADE} Q-1.4 ${BLADE - 1} -1.4 ${BLADE - 3} Z`} fill="#e6edf2" />
      <path d={`M0.4 2.4 L0.4 ${BLADE - 3}`} stroke="#ffffff" strokeWidth="0.6" strokeLinecap="round" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { hand, tip, raise, away } = momKnife(t)

  // おかあさん: ほうちょう を もって、きったあと は うで を おろす
  const idle: PersonPose = { rightArm: { swing: 6, bend: 18 }, leftArm: { swing: 4, bend: 20 } }
  const rightArm = { to: hand }
  const momPose: PersonPose = { ...idle, rightArm, torso: 5 * raise * (1 - away) }
  const mom = { x: MOM_X, y: GROUND, facing: 'left', build: 'adult', height: 58 } as const

  // 子: あるいてきて、ケーキを 見て はっ → ほうちょうを 見つめて → 大よろこび
  const w = walk(t, { from: 128, to: KID_X, start: KID_COME, end: KID_STOP, build: 'child', height: 44, armSwing: 14 })
  const joy = span(t, JOY, JOY + 0.4)
  const hop = Math.max(0, wave(t - JOY, 0.5)) * 2.4 * joy
  const kidFace = t < KID_COME + 0.1 ? 'sad' : t < KID_STOP + 0.15 ? 'sad' : t < CUT ? 'surprised' : t < JOY ? 'normal' : 'joy'
  const cheer: PersonPose = { leftArm: { swing: 128 - 8 * wave(t, 0.5), bend: 15 }, rightArm: { swing: 128 + 8 * wave(t, 0.5), bend: 15 } }
  const kidPose = t < KID_STOP ? w.pose : mixPoseSimple(joy, cheer)
  const kidHead = personRig({ ...w, y: GROUND, pose: kidPose, facing: 'left', build: 'child', height: 44 }).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={82} />
        <Table />
        <Cake t={t} />
        <Person {...mom} pose={momPose} face={t < JOY ? 'normal' : 'smile'} look={MOM_LOOK} />
        <Knife hand={hand} tip={tip} visible={1} />
        <Person {...w} y={GROUND} facing="left" lift={hop} pose={kidPose} face={kidFace} look={LOOKS.boy} />
        <Notice x={kidHead[0] + 1} y={kidHead[1] - 9} r={3.2} show={during(t, KID_STOP, CUT, 0.15)} />
        <Hearts t={t} x={kidHead[0]} y={kidHead[1] - 8} show={during(t, JOY + 0.2, INK - 0.2, 0.25)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** すとんと 下ろした うでから、ばんざい へ(joy: 0〜1) */
function mixPoseSimple(joy: number, cheer: PersonPose): PersonPose {
  const down = { swing: 4, bend: 12 }
  return {
    leftArm: mixLimb(down, cheer.leftArm as { swing: number; bend: number }, joy),
    rightArm: mixLimb(down, cheer.rightArm as { swing: number; bend: number }, joy),
  }
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'テーブルに ケーキが ぽん', sound: 'pop' },
    { at: KID_COME, label: 'おなかの すいた 子が あるいてくる' },
    { at: RAISE, label: 'おかあさんが ほうちょうを かまえる' },
    { at: CUT, label: 'すっと おろして ふたつに きる', sound: 'pop' },
    { at: JOY, label: 'ふたつに わかれた！ 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '副 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
