/*
 * 初(はじめ): ふく づくりの はじめ。おかあさんが、ぬのを かたなで ざくっと 切る。
 *
 * ほね(画と絵の対応)  部位: 衤(ふく) = 1〜5画目 + 刀(かたな) = 6・7画目
 *   1画目(てん)   … 小鳥が ななめに おりてきて、ぬのを つるした さお に とまる
 *   2画目         … つるした ぬの の 上の へり と、ななめに たれた 左がわ
 *   3画目(たて)   … ぬのを 切る たての 切れめ(かたなが 通った みち)
 *   4・5画目      … 切れて とびちった ぬの の はしぎれ 2まい
 *   6画目         … おかあさんの かたな の もちて(つか)と せなか がわ の まがり
 *   7画目         … かたな の は(ななめ に のびた ひかる 刃)
 *
 * ながれ
 *   ぬのを つるした さおが 立つ → 小鳥が とまる
 *   → おかあさんと 女の子が あるいてくる(女の子は 古い ふくで しょんぼり)
 *   → おかあさんが かたなを にぎって、ぐっと 力を 入れ、ぬのを 上から したへ 切る
 *   → ぬのが ふたつに わかれ、はしぎれが とぶ。おかあさん にっこり
 *   → 女の子が 大よろこび(新しい ふくが できる!)
 *   → ほね が ひかって、絵が うすくなり、字「初」が のこる
 *
 * 人は Person。あるきは walk、しゃがみは posture('squat') を mixPose で つなぐ。
 * かたなは 場面の中の 1回きりの物なので ここで 描く(手の 場所は personRig から とる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sigh, walk, type PersonProps } from '../sceneFigures'

const CHAR = '初'

/** くぎり の時間(秒) */
const BIRD = 0.4
const MOM_WALK = 0.9
const KID_WALK = 1.3
const READY = 3.0
const CUT_FROM = 3.5
const CUT_TO = 5.5
const SPLIT = 5.5
const CHEER = 6.1
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96

/* ───── ぬの と さお ───── */
const BAR_Y = 31
const CLOTH_L = 14
const CLOTH_R = 46
const CLOTH_BOTTOM = 86
/** 切れめ の x(3画目) */
const CUT_X = 33
const CUT_TOP = 44
const CUT_END = 88
const CLOTH = '#8fc3e8'
const CLOTH_DARK = '#6fa8d4'
const CLOTH_LIGHT = '#bfe0f7'

/* ───── かたな ───── */
const BLADE_LEN = 19
/** は が ぬの へ むく 向き(よこ から したへ 何度) */
const BLADE_DOWN_DEG = 30
const STEEL = '#dfe6ee'
const STEEL_DARK = '#a9b5c2'
const GRIP = '#8c5b3c'

/* ───── 人 ───── */
const MOM_X = 62
const MOM_HEIGHT = 56
const KID_X = 92
const KID_HEIGHT = 44

/** 切りはじめ から おわりまで(0〜1) */
const cutProgress = (t: number): number => span(t, CUT_FROM, CUT_TO, easeInOut)
/** かたなの 先の y */
const bladeTipY = (t: number): number => mix(t, CUT_FROM, CUT_TO, CUT_TOP, CUT_END, easeInOut)

/** さお と ぬの。切れると ふたつに わかれて ひらく */
function ClothFrame({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const tip = bladeTipY(t)
  const cutting = t >= CUT_FROM
  const open = span(t, CUT_FROM + 0.3, SPLIT + 0.5, easeOut)
  const sway = wave(t, 3) * 0.6 * (cutting ? 0.5 : 1)
  const sheet = (
    <>
      <path d={`M${CLOTH_L} ${BAR_Y} H${CLOTH_R} V${CLOTH_BOTTOM} Q${CLOTH_R - 8} ${CLOTH_BOTTOM + 3} ${CLOTH_R - 16} ${CLOTH_BOTTOM} T${CLOTH_L} ${CLOTH_BOTTOM} Z`} fill={CLOTH} />
      <path d={`M${CLOTH_L} ${BAR_Y} H${CLOTH_R} V${BAR_Y + 4} H${CLOTH_L} Z`} fill={CLOTH_DARK} />
      <path d="M16 46 H44 M16 58 H44 M16 70 H44" stroke={CLOTH_LIGHT} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
    </>
  )
  return (
    <Layer scaleY={grow} origin={[30, GROUND]}>
      {/* うしろの ささえ と ぬの */}
      <Layer rotate={sway} origin={[30, BAR_Y]}>
        {cutting ? (
          <>
            {/* 切れた ところ より 上 は 左右 に わかれ、下は まだ つながって いる */}
            <clipPath id="k521d-below">
              <rect x="0" y={tip} width="109" height="109" />
            </clipPath>
            <clipPath id="k521d-left">
              <rect x="0" y="0" width={CUT_X} height={tip} />
            </clipPath>
            <clipPath id="k521d-right">
              <rect x={CUT_X} y="0" width="109" height={tip} />
            </clipPath>
            <g clipPath="url(#k521d-below)">{sheet}</g>
            <Layer rotate={open * 8} origin={[CLOTH_L, BAR_Y]}>
              <g clipPath="url(#k521d-left)">{sheet}</g>
            </Layer>
            <Layer rotate={-open * 12} origin={[CLOTH_R, BAR_Y]}>
              <g clipPath="url(#k521d-right)">{sheet}</g>
            </Layer>
          </>
        ) : (
          sheet
        )}
      </Layer>
      {/* さお(はしら 2本 と よこぼう) */}
      <rect x="9.5" y="27" width="3" height="70" rx="1.2" fill={PALETTE.bark} />
      <rect x="47.5" y="27" width="3" height="70" rx="1.2" fill={PALETTE.bark} />
      <rect x="8" y="28.5" width="44" height="3" rx="1.4" fill={PALETTE.barkDark} />
    </Layer>
  )
}

/** おかあさんの 場所・かっこう・かたなの 先 を きめる */
function momAt(t: number): PersonProps & { readonly bladeAngle: number } {
  const w = walk(t, { from: 125, to: MOM_X, start: MOM_WALK, end: 2.6, build: 'adult', height: MOM_HEIGHT })
  const c = cutProgress(t)
  // 下のほうを 切る ときは しゃがんで、うでが とどく ように する
  const squat = span(t, CUT_FROM + 0.7, CUT_TO - 0.3, easeInOut) * (1 - span(t, SPLIT + 0.1, SPLIT + 0.7))
  const tip = bladeTipY(t)
  const rad = (BLADE_DOWN_DEG * Math.PI) / 180
  const aim: readonly [number, number] = [CUT_X + BLADE_LEN * Math.cos(rad), tip - BLADE_LEN * Math.sin(rad)]
  const idle = { ...w.pose }
  const ready = { ...posture('stand', 'left'), leftArm: { swing: 28, bend: 40 }, torso: 3 }
  const base = mixPose(posture('stand', 'left'), posture('squat', 'left'), squat * 0.62)
  const holding = t >= READY - 0.2 && t < SPLIT + 0.6
  const pose: PersonProps['pose'] = t < 2.6 ? idle : holding ? { ...base, ...(t < CUT_FROM ? ready : {}), rightArm: { to: mixCorner(t, aim) }, leftArm: { swing: 30 + c * 20, bend: 45 } } : posture('stand', 'left')
  const face: PersonProps['face'] = t < 2.7 ? 'normal' : t < READY + 0.2 ? 'smile' : t < SPLIT ? 'strain' : 'smile'
  return { ...w, y: GROUND, pose, face, bladeAngle: BLADE_DOWN_DEG }
}

/** はじめは かたなを 立てて かまえ、切りはじめで 先へ のばす */
function mixCorner(t: number, aim: readonly [number, number]): readonly [number, number] {
  const k = span(t, READY - 0.2, CUT_FROM, easeInOut)
  const raised: readonly [number, number] = [MOM_X - 12, 38]
  return [raised[0] + (aim[0] - raised[0]) * k, raised[1] + (aim[1] - raised[1]) * k]
}

/** かたな(手から 先へ、刃) */
function Knife({ x, y, angle, show }: { readonly x: number; readonly y: number; readonly angle: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} transform={`translate(${x} ${y}) rotate(${180 - angle})`}>
      <rect x="-7" y="-1.6" width="7.5" height="3.2" rx="1.4" fill={GRIP} />
      <rect x="-0.4" y="-2.6" width="1.6" height="5.2" rx="0.6" fill={STEEL_DARK} />
      <path d={`M1.2 -2 H${BLADE_LEN - 4} L${BLADE_LEN} 1.2 H1.2 Z`} fill={STEEL} />
      <path d={`M1.2 0.6 H${BLADE_LEN - 1.5} L${BLADE_LEN} 1.2 H1.2 Z`} fill={STEEL_DARK} />
    </g>
  )
}

/** とびちる はしぎれ 2まい(4・5画目の あたり) */
function Scraps({ t }: SceneProps) {
  const items = [
    { from: CUT_FROM + 0.55, x0: 35, y0: 47, dx: 12, dy: 34, spin: 60 },
    { from: CUT_FROM + 1.05, x0: 36, y0: 57, dx: 11, dy: 30, spin: -50 },
  ]
  return (
    <>
      {items.map((s) => {
        const p = span(t, s.from, INK - 0.1)
        if (p <= 0) return null
        const x = s.x0 + p * s.dx + Math.sin(p * 9) * 2.2
        const y = s.y0 + p * s.dy
        return <path key={s.from} d="M-2.6 -1.6 L2.6 -1.9 L2.2 1.8 L-2.4 1.5 Z" fill={CLOTH} stroke={CLOTH_DARK} strokeWidth="0.4" transform={`translate(${x} ${y}) rotate(${p * s.spin})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const mom = momAt(t)
  const rig = personRig(mom)
  const hand = rig.world.arms.right.end
  const knifeShow = span(t, READY - 0.3, READY) * (1 - span(t, SPLIT + 0.2, SPLIT + 0.6))
  const walkKid = walk(t, { from: 135, to: KID_X, start: KID_WALK, end: 2.9, build: 'child', height: KID_HEIGHT })
  const happy = span(t, CHEER, CHEER + 0.3)
  const kidFace = t < SPLIT - 0.3 ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  const kidHop = happy > 0 && t < INK ? Math.abs(wave(t, 0.5)) * 3 * happy : 0
  const kidPose = t < 2.9 ? walkKid.pose : happy > 0 ? { rightArm: { swing: 150 + wave(t, 0.5) * 12, bend: 15 }, leftArm: { swing: 140 - wave(t, 0.5) * 12, bend: 25 } } : undefined
  const kidHead = personRig({ ...walkKid, y: GROUND, build: 'child', height: KID_HEIGHT }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 小鳥: ななめに おりて、さおに とまる(1画目)
  const arrive = span(t, BIRD, BIRD + 0.9, easeOut)
  const birdLanded = arrive >= 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ClothFrame t={t} />
        <Layer opacity={span(t, BIRD - 0.1, BIRD + 0.1)}>
          <Bird x={22 + arrive * 14} y={4 + arrive * 25.5 - (birdLanded ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!birdLanded} facing="right" />
        </Layer>
        <Scraps t={t} />
        <Layer opacity={span(t, MOM_WALK - 0.1, MOM_WALK + 0.15)}>
          <Person {...mom} look={LOOKS.woman} />
          <Knife x={hand[0]} y={hand[1]} angle={mom.bladeAngle} show={knifeShow} />
        </Layer>
        <Layer opacity={span(t, KID_WALK - 0.1, KID_WALK + 0.15)}>
          <Person {...walkKid} y={GROUND} look={LOOKS.girl} face={kidFace} pose={kidPose} lift={kidHop} />
          <Sigh x={kidHead[0] - 7} y={kidHead[1] + 4} p={span(t, 3.0, 3.9, easeOut)} show={during(t, 3.0, 3.9, 0.2)} />
          <Hearts t={t} x={kidHead[0] + 2} y={kidHead[1] - 8} show={during(t, CHEER + 0.3, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'ぬのを つるした さおが 立つ', sound: 'pop' },
    { at: MOM_WALK, label: 'おかあさんと 女の子が やってくる' },
    { at: READY, label: 'かたなを にぎって かまえる', sound: 'pop' },
    { at: CUT_FROM, label: 'ぬのを ざくっと 切る', sound: 'stroke' },
    { at: CHEER, label: 'ふくづくりの はじまり! 女の子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '初 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
