/*
 * 梨(なし): 木に なった 大きな なしを もいで、しゃりっと かじる。
 *
 * ほね(画と絵の対応)
 *   8〜11画目(木) … なしの木。8画目 = 大きく よこに のびた えだ、9画目 = みき、
 *                    10・11画目 = 左右に たれた えだ
 *   1〜7画目(利) … 木の てっぺんの しげみ(葉の中)と、そこに みのる なし。
 *                    「利」は「り」の おと。かじった ときの「しゃりっ」の おとを あらわす
 *                    (絵では 画に そった 線は 作らず、字の画は <Ink> が書く)
 *
 * ながれ
 *   なしの木が そだち、大きな なしが ぽん ぽん と みのる
 *   → おなかを すかせた 子が あるいてくる(おなかが ぐう)
 *   → 見上げて「はっ」。ジャンプして 1回目は とどかず、2回目で もぎとる
 *   → 手もとへ おろして しゃりっと かじる。おいしくて にっこり(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「梨」が のこる
 */
import type { ComponentProps } from 'react'
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type Point } from '../sceneFigures'

const CHAR = '梨'

/** くぎり の時間(秒) */
const WALK_START = 1.0
const WALK_END = 2.4
/** おなかが ぐう */
const RUMBLE = 2.4
/** 見上げて「はっ」 */
const NOTICE = 3.0
/** 1回目(とどかない)・2回目(もぎとる) の ジャンプ */
const JUMP1 = 3.5
const JUMP2 = 4.1
/** 2回目の ジャンプの てっぺんで もぎとる */
const PICK = 4.4
/** 口もとへ もってくる → かじる */
const BITE = 5.5
const CHEW_END = 6.9
const INK = 7.8
const DONE = 10.7
const DURATION = 11.5

const GROUND = 96
/** 子の 場所(こし の x) */
const KID_X = 29
/** もぎとる なし の 場所(木の 左がわ に ぶらさがる) */
const PEAR: Point = [36.5, 49]
/** 手 から なし の まんなか まで(手は なしの 左下 を もつ) */
const GRIP: Point = [2, -2.5]
/** かじった あと の 場所(なし の まんなか から) */
const BITE_AT: Point = [-3.1, -0.4]

/** ぶらさがっている なし(もぎとる 1こ より ほかの もの) */
const OTHER_PEARS: readonly Point[] = [
  [61, 50],
  [75, 46],
  [46, 54],
]

const PEAR_SKIN = '#d9df6a'
const PEAR_SHADE = '#b9c24a'
const PEAR_FLESH = '#fff6cf'

/** なし 1こ。x, y は まんなか。bites が 1 いじょうで、かじった あと が のぞく */
function Pear({ x, y, size = 1, bites = 0, hang = false, id = 'pear' }: { readonly x: number; readonly y: number; readonly size?: number; readonly bites?: number; readonly hang?: boolean; readonly id?: string }) {
  const shape = 'M0 -3.8 C1.4 -3.8 1.7 -2 2.4 -0.8 C4 0.4 4 3.8 0 3.8 C-4 3.8 -4 0.4 -2.4 -0.8 C-1.7 -2 -1.4 -3.8 0 -3.8 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {hang && <path d="M0 -3.6 Q0.5 -6 0.2 -8" fill="none" stroke={PALETTE.bark} strokeWidth="0.8" strokeLinecap="round" />}
      {!hang && <path d="M0 -3.6 Q0.5 -5 1 -5.8" fill="none" stroke={PALETTE.bark} strokeWidth="0.8" strokeLinecap="round" />}
      <clipPath id={id}>
        <path d={shape} />
      </clipPath>
      <path d={shape} fill={PEAR_SKIN} />
      <path d="M2.2 0 C3.6 1 3.4 3.4 0.6 3.8 C2.6 3 3 1.4 2.2 0 Z" fill={PEAR_SHADE} />
      <circle cx="-1.5" cy="1.4" r="0.7" fill="#fbffc0" opacity="0.8" />
      {bites > 0 && (
        <g clipPath={`url(#${id})`}>
          <circle cx={BITE_AT[0] - 0.6} cy={BITE_AT[1]} r="2.5" fill={PEAR_FLESH} />
          <circle cx={BITE_AT[0] - 1.2} cy={BITE_AT[1] + 0.1} r="1.2" fill={PEAR_FLESH} />
        </g>
      )}
      {hang && <ellipse cx="2" cy="-7.4" rx="2" ry="0.9" transform="rotate(-20 2 -7.4)" fill={PALETTE.leaf} />}
    </g>
  )
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  // もぎとった ときに ゆれる
  const kick = Math.sin(span(t, PICK, PICK + 1.1) * Math.PI * 3) * (1 - span(t, PICK, PICK + 1.1)) * 3.2
  const sway = wave(t, 3.4) * 1.3 + kick
  return (
    <>
      <ellipse cx="54.5" cy="97.6" rx={20 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54.5, 96]}>
        <path d="M44.5 97 Q50.5 91 49.6 83 L58.4 83 Q58 91 64 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={9.5} />
        {/* みき の てっぺん は しげみ の 中まで のびる */}
        <rect x="49.6" y="36" width="9.4" height="22" rx="3" fill={PALETTE.bark} />
        <path d="M51.6 72 q1.6 5 0 9 M56.4 84 q-1.4 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54.5, 60]}>
        {[8, 10, 11].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 8 ? 6.2 : 5.6} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[54.5, 60]} rotate={sway * 0.6}>
        <circle cx="19" cy="68" r="5" fill={PALETTE.leafDark} />
        <circle cx="20.6" cy="65.6" r="3.6" fill={PALETTE.leaf} />
        <circle cx="88" cy="64.4" r="5" fill={PALETTE.leafDark} />
        <circle cx="86.6" cy="62" r="3.6" fill={PALETTE.leaf} />
        <circle cx="90" cy="90" r="4.6" fill={PALETTE.leafDark} />
        <circle cx="88.6" cy="87.8" r="3.3" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={54.5} y={27} r={34} grow={span(t, 0.5, 1)} sway={sway} />
      {/* ぶらさがる なし: しげみの 中から ぽん ぽん と みのる */}
      <Layer rotate={sway} origin={[54.5, 44]}>
        {OTHER_PEARS.map(([x, y], i) => {
          const grow = Math.max(0, span(t, 1.0 + i * 0.18, 1.7 + i * 0.18, backOut))
          return grow > 0 ? (
            <Layer key={x} scale={grow} origin={[x, y - 7]}>
              <Pear x={x} y={y} size={1.1} hang id={`pear-o${i}`} />
            </Layer>
          ) : null
        })}
      </Layer>
      <Layer rotate={sway * 0.4} origin={[54.5, 44]}>
        {t < PICK ? (
          <Layer scale={Math.max(0, span(t, 0.9, 1.6, backOut))} origin={[PEAR[0], PEAR[1] - 7]}>
            <Pear x={PEAR[0]} y={PEAR[1]} size={1.1} hang id="pear-t" />
          </Layer>
        ) : (
          <path d={`M${PEAR[0]} ${PEAR[1] - 5} q0.6 -2 0.2 -4`} fill="none" stroke={PALETTE.bark} strokeWidth="0.9" strokeLinecap="round" />
        )}
      </Layer>
    </>
  )
}

/** ジャンプ の たかさ: 1回目は ひくく、2回目は たかく(てっぺん で もぎとる) */
function jumpHeight(t: number): number {
  const first = Math.sin(span(t, JUMP1, JUMP1 + 0.55) * Math.PI) * 3.2
  const second = Math.sin(span(t, JUMP2, JUMP2 + 0.6) * Math.PI) * 6
  return Math.max(first, second)
}

/** 主役の 子。横むき。「あるく → おなか ぐう → はっ → ジャンプ → もぐ → かじる → にっこり」 */
function kidProps(t: number, arm: ComponentProps<typeof Person>['pose'], head: number): ComponentProps<typeof Person> {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: 44, armSwing: 14 })
  const walking = t < WALK_END
  const face = t < NOTICE ? 'sad' : t < BITE - 0.6 ? (t < PICK ? 'surprised' : 'joy') : t < BITE + 0.3 ? 'normal' : t < CHEW_END ? 'closed' : 'joy'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: jumpHeight(t),
    hairSway: wave(t, 0.5) * 6 * (t >= WALK_START && walking ? 1 : 0),
    pose: walking ? { ...w.pose, torso: 4, head: 6 } : { ...arm, head },
  }
}

/** おなかの「ぐう」: おなかの まわりに ふるえる 小さな すじ */
function Rumble({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, RUMBLE, NOTICE + 0.1, 0.12)
  if (show <= 0) return null
  const shake = wave(t, 0.16) * 0.8
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1" strokeLinecap="round">
      {[-1, 1].map((s) => (
        <path key={s} d={`M${x + s * 7 + shake} ${y - 3} q${s * 1.8} 3 0 6 M${x + s * 10 - shake} ${y - 4.4} q${s * 2.2} 4.4 0 8.8`} />
      ))}
    </g>
  )
}

/** かじった ときの「しゃりっ」: かどから ひろがる すじ と、とびちる しる */
function Crunch({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const p = span(t, BITE + 0.05, BITE + 0.55, easeOut)
  if (p <= 0 || p >= 1) return null
  const rays = [-50, -10, 30]
  return (
    <g opacity={1 - p * 0.7} strokeLinecap="round">
      {rays.map((deg) => {
        const a = (deg * Math.PI) / 180
        return <path key={deg} d={`M${x + Math.cos(a) * (3 + p * 2)} ${y + Math.sin(a) * (3 + p * 2)} L${x + Math.cos(a) * (6 + p * 5)} ${y + Math.sin(a) * (6 + p * 5)}`} stroke="#ffffff" strokeWidth="1.1" fill="none" />
      })}
      {[-30, 10].map((deg, i) => {
        const a = (deg * Math.PI) / 180
        return <circle key={deg} cx={x + Math.cos(a) * (4 + p * 7)} cy={y + Math.sin(a) * (4 + p * 7) + p * p * 5} r={0.9 - i * 0.2} fill="#bfe6ff" />
      })}
    </g>
  )
}

/** もぎとった とき、葉が 1まい ひらひら おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, PICK + 0.05, PICK + 1.6)
  if (p <= 0 || p >= 1) return null
  const x = 44 - p * 10 + Math.sin(p * 9) * 4
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${46 + p * 46}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)

  // 1) 頭の 位置を 知るため、うで を たらした かっこうで 1回 つくる
  const hang = { swing: 4, bend: 8 }
  const upward = -10 * span(t, NOTICE, NOTICE + 0.3)
  const reachIn = span(t, JUMP1 - 0.2, JUMP1 + 0.1, easeOut)
  const base = kidProps(t, { leftArm: hang, rightArm: hang, torso: -3 * reachIn }, upward)
  const rig0 = personRig(base)
  const headR = rig0.body.headR * rig0.scale
  const [hx, hy] = rig0.world.head

  // 2) 手の 行き先: もぎとる なし → 口もと → (かじった あと)むねの まえ で もぐもぐ
  const grab: Point = [PEAR[0] - GRIP[0], PEAR[1] - GRIP[1]]
  const mouthPear: Point = [hx + headR * 1.0 + 3, hy + headR * 0.5]
  const chewPear: Point = [mouthPear[0] + 1.5, mouthPear[1] + 6]
  const toMouth = span(t, PICK + 0.25, BITE - 0.15, easeInOut)
  const away = span(t, BITE + 0.15, BITE + 0.6, easeInOut)
  const pearAt: Point = [mix(t, PICK + 0.25, BITE - 0.15, PEAR[0], mouthPear[0], easeInOut), mix(t, PICK + 0.25, BITE - 0.15, PEAR[1], mouthPear[1], easeInOut)]
  const holdAt: Point = [mouthPear[0] + (chewPear[0] - mouthPear[0]) * away, mouthPear[1] + (chewPear[1] - mouthPear[1]) * away]
  const target: Point = t < BITE ? pearAt : holdAt
  const handGoal: Point = [target[0] - GRIP[0], target[1] - GRIP[1]]
  // かじる とき、あたまが ちょっと まえへ
  const nibble = Math.sin(span(t, BITE - 0.15, BITE + 0.3) * Math.PI) * 7
  const chew = t > BITE + 0.5 && t < CHEW_END ? Math.abs(wave(t, 0.45)) * 2.4 : 0
  const headTilt = upward * (1 - toMouth) + nibble + chew

  const picked = t >= PICK
  const arm = picked ? (t < PICK + 0.25 ? mixLimb({ to: grab }, { to: grab }, 0) : { to: handGoal }) : mixLimb(hang, { to: grab }, reachIn)
  const kid = kidProps(t, { leftArm: arm, rightArm: hang, torso: picked ? 0 : -3 * reachIn }, headTilt)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const heldPear: Point = picked ? [hand[0] + GRIP[0], hand[1] + GRIP[1]] : PEAR
  const bellyY = GROUND - 44 * 0.42

  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...kid} />
          <Rumble t={t} x={KID_X} y={bellyY} />
          <Notice x={hx - 2} y={hy - headR - 5} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.12)} />
          <Hearts t={t} x={hx + 6} y={hy - headR - 3} show={during(t, CHEW_END - 0.5, INK - 0.1, 0.25)} />
        </Layer>
        {picked && <Pear x={heldPear[0]} y={heldPear[1]} size={1.1} bites={t >= BITE + 0.15 ? 1 : 0} id="pear-held" />}
        <Crunch t={t} x={mouthPear[0] - 4.5} y={mouthPear[1]} />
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
    { at: 0, label: 'なしの木が そだつ', sound: 'pop' },
    { at: WALK_START, label: 'おなかを すかせた 子が あるいてくる' },
    { at: NOTICE, label: '大きな なしを 見つけた', sound: 'pop' },
    { at: PICK, label: 'ジャンプして もぎとる', sound: 'pop' },
    { at: BITE, label: 'しゃりっと かじる', sound: 'stroke' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '梨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
