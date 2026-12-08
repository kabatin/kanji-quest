/*
 * 序(じょ): がっこうの やねの 下で、よていひょうの じゅんばんに ひとりずつ はっぴょう。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)   … やねの てっぺんに 立てた はたざおの ぼう
 *   2画目(一)   … やねの むね(いちばん 上の よこ線)
 *   3画目(ノ)   … やねを ささえる 左がわの はしら(ななめに ついた つっかえぼう)
 *   4・5画目    … じゅんばんの いたの 上で ひらひら する 2本の リボン
 *   6画目(一)   … じゅんばんの いたを つるす よこぼう
 *   7画目(丨)   … じゅんばんの いたの たてぼう(あし)
 *
 * ながれ
 *   やねの ある ばしょ(はたざお と じゅんばんの いた)が できる
 *   → 女の子が あるいてきて、ゆかに こしを おろす(ドキドキ)
 *   → 先の 子が いたの まえで はっぴょう。いたの 1ばんの ランプが つく
 *   → 先の 子が かえり、女の子の 番。「はっ」と 立ちあがって、いたの まえへ
 *   → 女の子が はっぴょう。2ばんの ランプが ついて、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「序」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、すわるのは posture('sitFloor')。
 * はたざお・いた・ランプ・やね・かべ は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sweat, turnAround, walk, LOOKS, type PersonPose } from '../sceneFigures'

const CHAR = '序'

/** くぎり の時間(秒) */
const GIRL_ARRIVE = 1.8
const GIRL_SIT = 2.3
/** 先の 子 が いたの まえで はっぴょう */
const BOY_COME = 1.0
const BOY_STAND = 2.0
const BOY_POINT = 2.4
const BOY_TURN = 3.8
const BOY_LEAVE = 4.0
/** 女の子 の 番 */
const NOTICE = 4.6
const GIRL_UP = 4.9
const GIRL_WALK = 5.3
const GIRL_TURN = 6.7
const GIRL_POINT = 7.1
const INK = 8.1
const DONE = 10.7
const DURATION = 11.5

const GROUND = 96
const GIRL_SIT_X = 38
const SPEAK_X = 93
/** いたの ランプ(1ばん・2ばん・3ばん)の 場所 */
const LAMPS: readonly (readonly [number, number])[] = [
  [42, 66],
  [52, 65],
  [72, 64],
]
const LAMP_R = 3.7
const LAMP_ON = '#ffd24a'
const LAMP_OFF = '#cfc7b8'
const ROOF = '#c4583f'
const ROOF_DARK = '#9d4330'
const WALL = '#fbefd5'
const FLOOR = '#d9b98a'
const RIBBON = '#f07f9e'

/** ランプが ついた 時刻(1ばん・2ばん) */
const LAMP_TIMES: readonly number[] = [BOY_POINT + 0.2, GIRL_POINT + 0.1]

const HANG = { swing: 3, bend: 8 } as const
const SIT: PersonPose = { ...posture('sitFloor', 'right'), head: 8, torso: 4 }

/** 先に 話す 男の子。まんなかに 立って、いたを さして はっぴょう */
function boyAt(t: number) {
  const come = walk(t, { from: 122, to: SPEAK_X, start: BOY_COME, end: BOY_STAND, build: 'teen', height: 50 })
  const leave = walk(t, { from: SPEAK_X, to: 124, start: BOY_LEAVE, end: BOY_LEAVE + 1.2, build: 'teen', height: 50 })
  const turn = turnAround(t, BOY_TURN, 'left', 'right')
  const base = t < BOY_TURN ? come : { ...leave, ...turn }
  const point = span(t, BOY_STAND + 0.1, BOY_POINT) * (1 - span(t, BOY_TURN - 0.4, BOY_TURN))
  const wag = wave(t, 0.9) * 3 * point
  const basePose = t < BOY_TURN ? come.pose : leave.pose
  const pose: PersonPose = { ...basePose, rightArm: mixLimb(basePose.rightArm ?? HANG, { to: [72 + wag, 62 + wag] }, point) }
  return { ...base, y: GROUND, pose, face: point > 0.5 ? ('smile' as const) : ('normal' as const) }
}

/** 女の子。あるく → すわる(ドキドキ) → 立つ → あるく → はっぴょう */
function girlAt(t: number) {
  const walkA = walk(t, { from: -10, to: GIRL_SIT_X, start: 0.5, end: GIRL_ARRIVE, build: 'child', height: 44 })
  const walkB = walk(t, { from: GIRL_SIT_X, to: SPEAK_X - 1, start: GIRL_WALK, end: GIRL_TURN, build: 'child', height: 44, step: 15 })
  const turn = turnAround(t, GIRL_TURN, 'right', 'left')
  const sitK = span(t, GIRL_ARRIVE, GIRL_SIT, easeInOut)
  const standK = span(t, GIRL_UP, GIRL_WALK, easeInOut)
  const fidget = wave(t, 0.8) * 1.5
  const sitting: PersonPose = { ...SIT, head: SIT.head! + fidget }
  const pose =
    t < GIRL_ARRIVE ? walkA.pose : t < GIRL_UP ? mixPose(walkA.pose, sitting, sitK) : t < GIRL_WALK ? mixPose(sitting, walkB.pose, standK) : walkB.pose
  const point = span(t, GIRL_POINT - 0.3, GIRL_POINT)
  const wag = wave(t, 0.8) * 3 * point
  const pointing = t >= GIRL_TURN ? { ...pose, rightArm: mixLimb(HANG, { to: [102 - 28 + wag, 62 + wag] }, point) } : pose
  const place = t < GIRL_UP ? walkA : walkB
  const face = t < NOTICE ? 'worried' : t < GIRL_WALK ? 'surprised' : t < GIRL_POINT - 0.3 ? 'worried' : 'joy'
  return { ...place, ...(t >= GIRL_TURN ? turn : {}), y: GROUND, pose: pointing, face } as const
}

/** やね・かべ・ゆか・はしら(ここは がっこうの やねの 下) */
function Shelter({ t }: SceneProps) {
  const drop = mix(t, 0.1, 0.7, -22, 0, backOut)
  const roofFade = span(t, 0.1, 0.3)
  const pillar = span(t, 0.3, 0.8, backOut)
  const wall = span(t, 0.2, 0.6)
  return (
    <>
      <Layer opacity={wall}>
        <rect x="16" y="24" width="82" height="73" fill={WALL} />
        <rect x="14" y="94.5" width="86" height="5" rx="1.5" fill={FLOOR} />
        {/* うしろの かべに ならぶ まど(おくの きょうしつ) */}
        <rect x="74" y="34" width="16" height="14" rx="1.5" fill="#bfe3f7" />
        <rect x="74" y="34" width="16" height="14" rx="1.5" fill="none" stroke="#d6c9ae" strokeWidth="1.2" />
      </Layer>
      <Layer y={drop} opacity={roofFade}>
        <path d="M13 26 L22 17.5 L90 17.5 L99 26 Z" fill={ROOF_DARK} opacity="0.0" />
        <Bone char={CHAR} n={2} color={ROOF_DARK} width={7.4} />
        <Bone char={CHAR} n={2} color={ROOF} width={5.6} />
      </Layer>
      <Layer scaleY={pillar} origin={[12, 92]} opacity={span(t, 0.3, 0.45)}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.4} />
      </Layer>
    </>
  )
}

/** やねの てっぺんの はたざお。はたが ひらひら */
function Flagpole({ t }: SceneProps) {
  const rise = span(t, 0.5, 1.0, backOut)
  const f = wave(t, 0.8)
  return (
    <Layer scaleY={rise} origin={[55, 20]} opacity={span(t, 0.5, 0.65)}>
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={1.9} />
      <path d={`M55.2 8.8 Q${60 + f} ${7.6 + f * 0.8} ${66} ${9.6 + f} Q${60 + f} ${12 + f * 0.8} 55.2 13.2 Z`} fill={RIBBON} />
      <circle cx="54.6" cy="7.6" r="1.4" fill={PALETTE.sun} />
    </Layer>
  )
}

/** ランプ 1つ。ついた しゅんかん ぽん と 大きく なって、ひかる */
function Lamp({ t, n }: { readonly t: number; readonly n: number }) {
  const [x, y] = LAMPS[n]
  const at = LAMP_TIMES[n] ?? Infinity
  const on = span(t, at, at + 0.2)
  const pop = 1 + Math.max(0, Math.sin(span(t, at, at + 0.4) * Math.PI)) * 0.35
  return (
    <>
      <path d={`M${x} ${y - LAMP_R} V${y - 8}`} stroke={PALETTE.bark} strokeWidth="0.8" fill="none" />
      <Layer scale={pop} origin={[x, y]}>
        {on > 0 && <circle cx={x} cy={y} r={LAMP_R + 3.2 * on} fill={LAMP_ON} opacity={0.35 * on} />}
        <circle cx={x} cy={y} r={LAMP_R} fill={on > 0.5 ? LAMP_ON : LAMP_OFF} />
        {Array.from({ length: n + 1 }, (_, i) => (
          <circle key={i} cx={x + (i - n / 2) * 2.2} cy={y} r="0.8" fill="#6b5a45" />
        ))}
      </Layer>
    </>
  )
}

/** じゅんばんの いた: たてぼう(7画目)・よこぼう(6画目)・リボン(4・5画目)・ランプ */
function OrderBoard({ t }: SceneProps) {
  const grow = span(t, 0.25, 0.9, backOut)
  const ribbon = span(t, 0.7, 1.2, easeOut)
  const sway = wave(t, 0.9) * 3
  return (
    <>
      <ellipse cx="61.5" cy="97.4" rx={6 * grow} ry="1.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} origin={[61.5, 96]}>
        {/* たてぼう は ほんの 少し 上へ のびて、リボンを むすぶ */}
        <path d="M61.7 56 L60.6 46.5" stroke={PALETTE.bark} strokeWidth="3" strokeLinecap="round" />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={4} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={3.4} />
      </Layer>
      <Layer opacity={span(t, 0.8, 1.1)}>
        {LAMPS.map((_, n) => (
          <Lamp key={n} t={t} n={n} />
        ))}
      </Layer>
      <Layer origin={[60.6, 46.5]} rotate={sway * 0.6}>
        <Bone char={CHAR} n={4} color={RIBBON} width={2.4} to={ribbon} />
        <Bone char={CHAR} n={5} color={RIBBON} width={2.2} to={ribbon} />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const boy = boyAt(t)
  const girl = girlAt(t)
  const girlRig = personRig({ ...girl, build: 'child', height: 44 })
  const girlHead = girlRig.world.head
  const girlR = girlRig.body.headR * girlRig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shelter t={t} />
        <OrderBoard t={t} />
        <Flagpole t={t} />
        <Bird x={31} y={21} t={t} flying={false} />
        <Layer opacity={span(t, BOY_COME - 0.1, BOY_COME + 0.15) * (1 - span(t, BOY_LEAVE + 0.9, BOY_LEAVE + 1.2))}>
          <Person {...boy} build="teen" height={50} look={LOOKS.boy} />
        </Layer>
        <Layer opacity={span(t, 0.45, 0.65)}>
          <Person {...girl} build="child" height={44} look={LOOKS.girl} />
        </Layer>
        <Sweat t={t} x={girlHead[0] - girlR - 1} y={girlHead[1] - 2} show={during(t, GIRL_SIT + 0.2, NOTICE, 0.25)} dir={-1} />
        <Notice x={girlHead[0]} y={girlHead[1]} r={girlR} show={during(t, NOTICE, GIRL_UP + 0.3, 0.1)} />
        <Hearts t={t} x={girlHead[0] - 4} y={girlHead[1] - 6} show={during(t, GIRL_POINT + 0.3, INK, 0.2)} />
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
    { at: 0, label: 'やねと じゅんばんの いたが できる', sound: 'pop' },
    { at: GIRL_ARRIVE, label: '女の子が こしを おろす。ドキドキ' },
    { at: BOY_POINT, label: '先の 子が はっぴょう。1ばんの ランプ', sound: 'pop' },
    { at: NOTICE, label: '女の子の 番。はっ!' },
    { at: GIRL_POINT, label: 'はっぴょう。2ばんの ランプ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '序 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
