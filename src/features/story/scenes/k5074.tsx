/*
 * 側(がわ): ベンチで、ともだちの すぐ よこに すわる。ぼくは 右がわ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … ベンチの 左がわ に すわって まっている ともだち(2画目 は その 体)
 *   3〜9画目(貝)  … 「ここに おいで」と たたいた ベンチの あき の ところ。ぼくが すわる(だいたい)
 *   10画目(丨)    … ベンチの 右がわ に ある 若い 木の みき
 *   11画目(亅)    … そのまた 右の 街灯(上の ランプ から 下の ねもと まで)
 *
 * ながれ
 *   ベンチと 木と 街灯が できる。ともだち が ひとり すわっている
 *   → ぼくが 右から さびしそうに あるいてくる(ひとりで つまらない)
 *   → ともだち が 気づいて、ベンチの となり を ぽんぽん と たたく
 *   → ぼくは びっくり、うれしくて かけよって、くるっと むいて、すぐ よこに ぽすん と すわる
 *   → ふたりで にっこり。ぼくは 右がわ で 手を ふる
 *   → ほね が ひかって、絵が うすくなり、字「側」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、すわりは posture('sitChair')。
 * ベンチは この 場面 だけの 物 なので ここで 描く(上の 面 は、すわった ひざ の 高さ に 合わせる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, CLOTHES, Hearts, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, seatHeight, shade, Sigh, turnAround, walk } from '../sceneFigures'

const CHAR = '側'

/** くぎり の時間(秒) */
const COME = 0.9
const NOTICE = 2.3
const ARRIVE = 3.5
const SIT = 3.85
const SAT = 4.5
const WAVE = 5.3
const INK = 6.5
const DONE = 9.7
const DURATION = 10.4

const GROUND = 96
const KID = 44
const SEAT_Y = GROUND - seatHeight('child', KID)
/** ベンチ の はば(左 と 右 の はし) */
const BENCH_LEFT = 11
const BENCH_RIGHT = 61
/** ふたり の すわる 場所(こし の x)。すぐ よこ に ならぶ */
const FRIEND_X = 25.5
const BOY_X = 45

const BENCH_WOOD = '#c98a4b'
const BENCH_DARK = '#8f5d34'

/** ベンチ(正面)。ざめん の おく と てまえ の へり、せもたれ、あし */
function Bench({ grow }: { readonly grow: number }) {
  const w = BENCH_RIGHT - BENCH_LEFT
  const far = SEAT_Y - 3
  const near = SEAT_Y + 2.4
  return (
    <Layer scaleY={grow} origin={[(BENCH_LEFT + BENCH_RIGHT) / 2, GROUND]} opacity={grow}>
      <ellipse cx={(BENCH_LEFT + BENCH_RIGHT) / 2} cy={GROUND + 0.8} rx={w / 2 + 3} ry="2.4" fill="#000000" opacity="0.1" />
      {/* せもたれ(ふたりの せなか の うしろ) */}
      <rect x={BENCH_LEFT + 1} y={SEAT_Y - 17} width={w - 2} height="4.2" rx="1.2" fill={BENCH_WOOD} />
      <rect x={BENCH_LEFT + 1} y={SEAT_Y - 11.4} width={w - 2} height="4.2" rx="1.2" fill={BENCH_WOOD} />
      <rect x={BENCH_LEFT + 2.4} y={SEAT_Y - 17} width="2.6" height="15" fill={BENCH_DARK} />
      <rect x={BENCH_RIGHT - 5} y={SEAT_Y - 17} width="2.6" height="15" fill={BENCH_DARK} />
      {/* おく の あし → ざめん の 上の 面 → てまえ の へり → てまえ の あし */}
      <rect x={BENCH_LEFT + 2.4} y={far} width="2.6" height={GROUND - far - 3} fill={shade(BENCH_DARK, 0.2)} />
      <rect x={BENCH_RIGHT - 5} y={far} width="2.6" height={GROUND - far - 3} fill={shade(BENCH_DARK, 0.2)} />
      <path d={`M${BENCH_LEFT + 1.5} ${far} H${BENCH_RIGHT - 1.5} L${BENCH_RIGHT} ${near} H${BENCH_LEFT} Z`} fill="#dda568" />
      <rect x={BENCH_LEFT} y={near} width={w} height="3" rx="0.9" fill={BENCH_WOOD} />
      <rect x={BENCH_LEFT + 1.6} y={near + 3} width="3" height={GROUND - near - 3} fill={BENCH_DARK} />
      <rect x={BENCH_RIGHT - 4.6} y={near + 3} width="3" height={GROUND - near - 3} fill={BENCH_DARK} />
    </Layer>
  )
}

/** 若い 木(10画目 が みき)。みき が のびて、葉が しげる */
function YoungTree({ t }: SceneProps) {
  const trunk = span(t, 0.1, 0.65, backOut)
  const leaves = span(t, 0.45, 1.05, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="78.3" cy="97.4" rx={9 * trunk} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={trunk} origin={[78.3, 96]}>
        <path d="M74.8 97 Q77.6 93 77.2 86 L79.6 86 Q79.2 93 82 97 Z" fill={PALETTE.bark} />
        <rect x="75.8" y="60" width="5" height="28" fill={PALETTE.bark} />
        <Bone char={CHAR} n={10} color={PALETTE.bark} width={5} />
      </Layer>
      <Canopy x={78.3} y={16} r={19} grow={leaves} sway={sway} />
    </>
  )
}

/** 街灯(11画目)。ポールと、てっぺんの ランプ */
function Lamp({ t }: SceneProps) {
  const rise = span(t, 0.3, 0.85, backOut)
  const lit = span(t, SAT, SAT + 0.6)
  const glow = 0.45 + wave(t, 1.6) * 0.05
  return (
    <>
      <ellipse cx="90" cy="97.6" rx={7 * rise} ry="2" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[90, 96]}>
        <Bone char={CHAR} n={11} color="#5b6470" width={2.6} />
        <rect x="90.2" y="14" width="7.6" height="2" rx="1" fill="#5b6470" opacity="0" />
      </Layer>
      <Layer opacity={rise}>
        <circle cx="92.3" cy="14.8" r={8 + lit * 2} fill="#fff3b0" opacity={lit * glow} />
        <path d="M88.4 13 Q92.3 8 96.2 13 L95 18.4 L89.6 18.4 Z" fill={lit > 0.5 ? '#ffe27a' : '#cdd5dc'} stroke="#5b6470" strokeWidth="0.9" strokeLinejoin="round" />
        <rect x="88" y="18" width="8.6" height="2" rx="1" fill="#5b6470" />
      </Layer>
    </>
  )
}

/** ともだち(左がわ)。ずっと すわって まつ。気づいて、となり を ぽんぽん と たたく */
function Friend({ t }: SceneProps) {
  const base = { x: FRIEND_X, y: GROUND, build: 'child', height: KID, facing: 'front', look: { ...LOOKS.girl, top: CLOTHES.green.top } } as const
  const noticed = span(t, NOTICE, NOTICE + 0.3)
  const pat = t >= NOTICE + 0.25 && t < ARRIVE + 0.3
  const tap = pat ? Math.abs(wave(t - NOTICE, 0.55)) : 0
  const sit = posture('sitChair', 'front')
  // ひとり で まっている あいだ は 手を ひざ に。気づいたら となり の ざめん を たたく
  const toSeat = mixPose(sit, { ...sit, leftArm: { to: [FRIEND_X + 13, SEAT_Y - 3 - tap * 3] } }, noticed)
  const lean = noticed * 3 - span(t, SAT, SAT + 0.4) * 3
  const face = t < NOTICE ? 'normal' : t < SAT ? 'joy' : 'smile'
  const gaze = t < NOTICE ? 0.4 + wave(t, 2.4) * 0.4 : 1
  return <Person {...base} pose={toSeat} lean={lean} face={face} gaze={gaze} />
}

/** ぼく(右がわ)。右から あるいてきて、ともだち の よこ に すわる */
function boyAt(t: number) {
  const w = walk(t, { from: 128, to: BOY_X, start: COME, end: ARRIVE, build: 'child', height: KID, armSwing: t < NOTICE ? 12 : 26, step: t < NOTICE ? 9 : 12 })
  const turn = turnAround(t, ARRIVE + 0.1, 'left', 'front')
  const k = span(t, SIT, SAT, easeInOut)
  const cheer = during(t, WAVE, INK + 0.4, 0.3)
  const sit = posture('sitChair', 'front')
  const wave1 = { swing: 128 + wave(t, 0.5) * 10, bend: 18 + wave(t, 0.5) * 16 }
  const seated = { ...sit, leftArm: cheer > 0.5 ? wave1 : sit.leftArm }
  const pose = t < ARRIVE + 0.1 ? w.pose : mixPose({}, seated, k)
  const face = t < NOTICE ? 'sad' : t < NOTICE + 0.5 ? 'surprised' : t < SAT ? 'smile' : 'joy'
  return { ...w, ...(t < ARRIVE + 0.1 ? {} : turn), y: GROUND, pose, face, gaze: -1, look: { ...LOOKS.boy, top: CLOTHES.red.top } } as const
}

/** 木の えだ に とまって、ふたり を 見まもる 小鳥 */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, SAT, SAT + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 30} y={8 + arrive * 20 - Math.sin(arrive * Math.PI) * 9 - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const boy = boyAt(t)
  const friendHead = personRig({ x: FRIEND_X, y: GROUND, build: 'child', height: KID, facing: 'front', pose: posture('sitChair', 'front') }).world.head
  const boyHead = personRig({ x: BOY_X, y: GROUND, build: 'child', height: KID, facing: 'front', pose: posture('sitChair', 'front') }).world.head
  const walkHead = personRig(boy).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const benchGrow = span(t, 0, 0.6, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <YoungTree t={t} />
        <Lamp t={t} />
        <Bench grow={benchGrow} />
        <Layer opacity={span(t, 0.4, 0.7)}>
          <Friend t={t} />
          <Notice x={friendHead[0] + 9} y={friendHead[1] - 5} r={5} show={during(t, NOTICE + 0.05, NOTICE + 0.7, 0.15)} />
        </Layer>
        <Layer opacity={span(t, COME - 0.1, COME + 0.15)}>
          <Person {...boy} />
          <Sigh x={walkHead[0] + 5} y={walkHead[1] + 5} p={span(t, COME + 0.5, NOTICE, easeOut)} show={during(t, COME + 0.5, NOTICE, 0.25)} dir={1} />
        </Layer>
        <Hearts t={t} x={(FRIEND_X + BOY_X) / 2} y={Math.min(friendHead[1], boyHead[1]) - 6} show={during(t, SAT + 0.1, WAVE + 0.6, 0.3)} />
        <Songbird t={t} />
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
    { at: 0, label: 'ベンチと 木と 街灯 が できる', sound: 'pop' },
    { at: COME, label: 'ぼくが ひとりで あるいてくる' },
    { at: NOTICE, label: 'ともだち が 気づいて、となり を たたく', sound: 'pop' },
    { at: SIT, label: 'すぐ よこ に すわる' },
    { at: WAVE, label: 'ぼくは 右がわ。にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '側 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
