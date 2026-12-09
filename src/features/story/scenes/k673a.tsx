/*
 * 机(つくえ): 木で 作った 足の ある 台。ここで 勉強。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木) … 左の 大きな 木。1画目 = よこへ のびた えだ、2画目 = みき、3・4画目 = 左右に おちる えだ
 *   5・6画目(几) … 右の 木の つくえ。6画目 = 天板 と 右の 足、5画目 = 左の 足
 *                   (絵の つくえ は 現実の 高さ。字の 几 より ひくいが、だいたい 右がわ の 同じ むき)
 *
 * ながれ
 *   木が そだつ → 女の子が ランドセルで やってきて 「書く ところが ない」と こまる(?)
 *   → 大工さんが 木で 作った つくえ を はこんでくる → 女の子の まえに とん と おく
 *   → 女の子は 「はっ」と 気づき、いすに すわって にっこり 書きはじめる
 *   → できた! と よろこぶ → ほね が ひかって、絵が うすくなり、字「机」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、すわりは posture('sitChair')。
 * つくえ は Desk(正面から見た形)。大工さんが はこぶ ときは holdPose で 両手に もたせる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Chair, deskHeight, Desk, Dust, holdPose, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, posture, Question, turnAround, walk, type Expression, type Limb } from '../sceneFigures'

const CHAR = '机'

/** くぎり の時間(秒) */
const KID_IN = 0.5
const KID_STOP = 1.9
const WORRY = 2.1
const CARPENTER_IN = 2.5
const SET_FROM = 4.1
const SET_TO = 4.7
const SIT = 5.0
const WRITE = 5.6
const CHEER = 7.0
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** 女の子(こし)の x。つくえ は その まえ */
const KID_X = 68
const KID_HEIGHT = 44
const CARP_HEIGHT = 58
const CARP_STOP = 102

/** つくえ(正面)。上の 面 の 高さ は 女の子に 合わせる */
const DESK_W = 26
const DESK_TOP = 3
const DESK_H = deskHeight('child', KID_HEIGHT)
const DESK_SURFACE = GROUND - DESK_H
/** 紙(つくえの 上の 面 の まんなか) */
const PAPER_X = KID_X - 1
const PAPER_Y = DESK_SURFACE - DESK_TOP * 0.5

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

function Tree({ t }: SceneProps) {
  // みき が のびて、えだ が ひろがり、さいごに 葉が しげる
  const trunk = span(t, 0, 0.5, backOut)
  const boughs = span(t, 0.25, 0.7, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="32" cy="97.4" rx={16 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[32.4, 96]}>
        <path d="M24 97 Q30 92 29 84 L35.6 84 Q35 92 41 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.4} />
        <path d="M31 58 q1.4 5 0 10 M34 72 q-1.2 4 0.2 9" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[32, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5 : 4.6} />
        ))}
      </Layer>
      <Canopy x={30} y={-4} r={30} grow={span(t, 0.4, 0.95)} sway={sway} />
    </>
  )
}

/** 紙 と えんぴつ の あと。あと は 書いた ぶん だけ のびる */
function Notes({ t }: SceneProps) {
  const p = span(t, WRITE + 0.1, CHEER - 0.2)
  if (p <= 0) return null
  const line = (y: number, from: number, to: number) => {
    const k = span(p, from, to)
    return k > 0 ? <path d={`M${PAPER_X - 5} ${y}h${10 * k}`} stroke="#4a4a4a" strokeWidth="0.55" strokeLinecap="round" /> : null
  }
  return (
    <>
      <rect x={PAPER_X - 6.5} y={PAPER_Y - 1.4} width="13" height="2.4" rx="0.5" fill="#ffffff" />
      {line(PAPER_Y - 0.4, 0, 0.5)}
      {line(PAPER_Y + 0.3, 0.5, 1)}
    </>
  )
}

/** 女の子の 場所と かっこう。あるいてきて、まえを むき、こまる → 気づく → すわって 書く → よろこぶ */
function kidAt(t: number) {
  const walking = walk(t, { from: 128, to: KID_X, start: KID_IN, end: KID_STOP, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, KID_STOP, 'left', 'front')
  const sitK = span(t, SIT, SIT + 0.5, easeInOut)
  const sit = mixPose(posture('stand', 'front'), posture('sitChair', 'front'), sitK)
  // 書く: 右手(画面の 左)が 紙の上で ちいさく うごく
  const scribble = wave(t, 0.5) * 2.2
  const penTip: Pt = [PAPER_X + scribble, PAPER_Y - 0.5]
  const writing: Limb = { to: [penTip[0] - 0.6, penTip[1] - 4.2], depth: 7 }
  const sitRight = sit.rightArm ?? { swing: 4, bend: 8 }
  const cheer: Limb = { swing: 150, bend: 14 }
  const rightArm = t < WRITE ? mixLimb(sitRight, writing, span(t, SIT + 0.4, WRITE, easeInOut)) : mixLimb(writing, cheer, span(t, CHEER, CHEER + 0.3, easeOut))
  const leftArm = mixLimb(sit.leftArm ?? { swing: 4, bend: 8 }, cheer, span(t, CHEER, CHEER + 0.3, easeOut))
  const writingNow = t >= WRITE && t < CHEER
  const face: Expression = t >= CHEER ? 'joy' : t >= SIT ? 'smile' : t >= CARPENTER_IN + 1.9 ? 'surprised' : t >= WORRY ? 'worried' : 'normal'
  const looking = t < CARPENTER_IN + 1.5 ? wave(t, 1.6) * 0.8 * during(t, WORRY, CARPENTER_IN + 1.3, 0.2) : t < SIT ? 0.9 : 0
  const jump = span(t, CHEER, CHEER + 0.5)
  const place = { ...walking, ...turn, y: GROUND, lift: Math.sin(jump * Math.PI) * 2.5 }
  const pose = t < KID_STOP ? walking.pose : { ...sit, rightArm, leftArm, head: writingNow ? 8 : 0 }
  return { ...place, look: LOOKS.girl, pack: 'randoseru' as const, face, gaze: looking, gazeY: writingNow ? 1 : 0, pose }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05

  // 大工さん: 右から つくえ を かかえて あるいてくる。ついたら つくえ を おろして にっこり
  const w = walk(t, { from: 136, to: CARP_STOP, start: CARPENTER_IN, end: SET_FROM - 0.1, build: 'adult', height: CARP_HEIGHT, armSwing: 6 })
  const carpPlace = { ...w, y: GROUND, build: 'adult' as const, height: CARP_HEIGHT }
  const hold = holdPose(carpPlace, 'chest', 22)
  const setK = span(t, SET_FROM, SET_TO, easeInOut)
  const carrying = t < SET_FROM
  const releaseArm = (limb: Limb | undefined): Limb => mixLimb(limb ?? { swing: 20, bend: 10 }, { swing: 4, bend: 8 }, span(t, SET_TO - 0.2, SET_TO + 0.2))
  const carpPose = t < SET_FROM ? { ...w.pose, ...hold.pose } : { ...w.pose, leftArm: releaseArm(hold.pose.leftArm), rightArm: releaseArm(hold.pose.rightArm) }
  const carpIn = span(t, CARPENTER_IN - 0.1, CARPENTER_IN + 0.1)
  const wave2 = t >= SET_TO + 0.3 && t < SIT + 0.6
  const carpArms = wave2 ? { ...carpPose, rightArm: { swing: 150, bend: 20 + wave(t, 0.5) * 10 } as Limb } : carpPose
  const faceCarp = t >= SET_TO ? 'smile' : 'normal'

  // はこぶ つくえ の 場所: かかえた 場所 → 女の子の まえ(ふわっと もちあげて、とん と おく)
  const carriedAt: Pt = [hold.at[0], hold.at[1] + 5]
  const deskX = lerp(carriedAt[0], KID_X, setK)
  const deskY = lerp(carriedAt[1], GROUND, setK) - Math.sin(setK * Math.PI) * 4
  const placed = t >= SET_TO
  const deskPop = placed ? 1 : 0
  const chairPop = span(t, SET_TO, SET_TO + 0.3, backOut)

  const desk = <Desk x={KID_X} y={GROUND} width={DESK_W} height={DESK_H} top={DESK_TOP} />
  const questionShow = during(t, WORRY, CARPENTER_IN + 1.8, 0.2)
  const noticeShow = during(t, CARPENTER_IN + 1.9, SET_FROM + 0.6, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[4, 100]} clouds={[[88, 14, 0.7]]} />
        <Tree t={t} />
        <Layer scale={chairPop} origin={[KID_X, GROUND]} opacity={Math.min(1, chairPop)}>
          <Chair {...kid} />
        </Layer>
        <Person {...kid} held={deskPop ? <><Layer scale={1}>{desk}</Layer><Notes t={t} /></> : undefined} />
        <Chair {...kid} layer="front" />
        <Layer opacity={carpIn}>
          <Person {...carpPlace} pose={carpArms} look={{ ...LOOKS.man, hat: 'cap' }} face={faceCarp} />
        </Layer>
        {carrying && carpIn > 0 && <Desk x={deskX} y={deskY} width={20} height={9} top={0} />}
        {!carrying && !placed && <Desk x={deskX} y={deskY} width={lerp(20, DESK_W, setK)} height={lerp(9, DESK_H, setK)} top={DESK_TOP * setK} />}
        <Dust x={KID_X + 2} y={GROUND} p={span(t, SET_TO - 0.05, SET_TO + 0.5)} reach={10} />
        <Question x={KID_X + 9} y={GROUND - KID_HEIGHT - 6} show={questionShow} t={t} />
        <Notice x={KID_X} y={GROUND - KID_HEIGHT - 4} r={5} show={noticeShow} dir={-1} />
        <Birdie t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** えだ に とまる 小鳥(にぎやかし) */
function Birdie({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={lerp(70, 41, arrive)} y={lerp(6, 38, arrive) - Math.sin(arrive * Math.PI) * 7 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: KID_IN, label: '女の子が やってくる' },
    { at: WORRY, label: '書く ところが なくて こまる' },
    { at: CARPENTER_IN, label: '大工さんが 木の つくえ を はこんでくる' },
    { at: SET_TO, label: 'つくえ を おく', sound: 'pop' },
    { at: WRITE, label: 'すわって、にっこり 書く' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '机 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
