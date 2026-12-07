/*
 * 争(あらそう): 二人の子が、1ぽんの ぼうを ぐいぐい ひっぱりあう。
 *
 * ほね(画と絵の対応)
 *   1・2画目 … うえの ほうの 手(左の子の あたまの 上あたり)
 *   3・5画目 … したの ほうの 手(かさなった 手)
 *   4画目   … 二人が ひっぱりあう 1ぽんの ぼう(よこに ながい 線)
 *   6画目   … ぼうの まんなかに 立つ しん(二人の 力が つり合う ところ)
 *   (字の画に ぴったり は 重ならないが、ぼう は 4画目と だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   男の子が いい ぼうを 見つけて、うれしそうに もって あるいてくる
 *   → 女の子が とんできて、ぼうの はしを つかむ(男の子は びっくり)
 *   → 「ぼくの!」「わたしが さきに 見つけた!」 二人とも おこって ぐいぐい ひっぱる(あせ・ふんばり)
 *   → どちらも ゆずらない まま ひっぱりあい、ほね が ひかって 絵が うすくなり、字「争」が のこる
 *
 * 人は Person。あるきは walk。手は { to } で ぼうの 上に おく(うで の 長さは かえない)。
 * ぼうは 場面で 描く(1回きりの 物)。
 */
import { during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Notice, Person, Sweat, walk, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '争'

/** くぎり の時間(秒) */
const ARRIVE = 0.3
const SETTLE = 2.1
/** 女の子が とんでくる → ぼうを つかむ */
const RIVAL_FROM = 1.7
const GRAB = 3.1
/** ひっぱりあい */
const TUG = 3.5
const INK = 6.3
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const HANG: Limb = { swing: 3, bend: 8 }
const KID = 44
/** 男の子の 立つ はしの x(ぼうを もって あるいてきて 止まる) */
const BOY_X = 24
const GIRL_X = 88
/** ぼうの たかさ(二人の むね の まえ) */
const STICK_Y = 67
/** ぼうの 左はし(男の子の てまえ の 手より 少し 左) と 長さ */
const STICK_LEFT = 28
const STICK_LENGTH = 54

/** ひっぱりあいの ゆれ。ぎゅっと 右へ、ぎゅっと 左へ */
function tugShift(t: number): number {
  const power = span(t, TUG - 0.2, TUG + 0.4)
  return wave(t - TUG, 1.1) * 3.2 * power
}

/** 男の子の 場所と かっこう */
function boyAt(t: number): Placement & { readonly face: 'smile' | 'surprised' | 'angry' | 'strain'; readonly pose: PersonPose } {
  const walking = walk(t, { from: BOY_X - 56, to: BOY_X, start: ARRIVE, end: SETTLE, build: 'child', height: KID, armSwing: 6 })
  const shift = tugShift(t)
  const pull = span(t, GRAB, TUG + 0.3, easeInOut)
  const x = walking.x + shift - pull * 2
  const lean = -pull * 11
  const stick = stickAt(t)
  // 両手 は ぼうの 上。はじめ は ぼうを 下から もつ
  const near: [number, number] = [stick.left + 5, STICK_Y + 0.5]
  const far: [number, number] = [stick.left + 11, STICK_Y - 0.4]
  const pose: PersonPose = { leftArm: { to: near }, rightArm: { to: far }, head: pull * -4 }
  const face = t < GRAB - 0.2 ? 'smile' : t < GRAB + 0.5 ? 'surprised' : t < TUG ? 'angry' : 'strain'
  return { ...walking, x, y: GROUND, lean, pose, face }
}

/** 女の子の 場所と かっこう(右から とんでくる) */
function girlAt(t: number): Placement & { readonly face: 'normal' | 'angry' | 'strain'; readonly pose: PersonPose } {
  const walking = walk(t, { from: GIRL_X + 50, to: GIRL_X, start: RIVAL_FROM, end: GRAB, build: 'child', height: KID, step: KID * 0.42, armSwing: 28 })
  const shift = tugShift(t)
  const pull = span(t, GRAB, TUG + 0.3, easeInOut)
  const x = walking.x + shift + pull * 2
  const stick = stickAt(t)
  const reach = span(t, GRAB - 0.5, GRAB, easeInOut)
  const swing: PersonPose = walking.pose
  const near: [number, number] = [stick.right - 4, STICK_Y + 0.5]
  const far: [number, number] = [stick.right - 10, STICK_Y - 0.4]
  const pose: PersonPose = {
    ...swing,
    rightArm: reach > 0 ? mixLimb(swing.rightArm ?? HANG, { to: near }, reach) : swing.rightArm,
    leftArm: reach > 0 ? mixLimb(swing.leftArm ?? HANG, { to: far }, reach) : swing.leftArm,
    head: pull * -4,
  }
  return { ...walking, x, y: GROUND, lean: pull * 11, pose, face: t < GRAB + 0.3 ? 'normal' : t < TUG ? 'angry' : 'strain' }
}

/** ぼう(左はし・右はし)。男の子が もって あるき、ひっぱりあいで ゆれる */
function stickAt(t: number): { readonly left: number; readonly right: number } {
  const carry = walk(t, { from: STICK_LEFT - 56, to: STICK_LEFT, start: ARRIVE, end: SETTLE, build: 'child', height: KID }).x
  const left = carry + tugShift(t) - span(t, GRAB, TUG + 0.3, easeInOut) * 2
  return { left, right: left + STICK_LENGTH }
}

/** 1ぽん の ぼう(えだ。ふしが 1つ、はしは 丸い) */
function Stick({ t }: SceneProps) {
  const { left, right } = stickAt(t)
  const tilt = wave(t, 0.55) * 0.35 * span(t, TUG, TUG + 0.4)
  return (
    <g>
      <line x1={left} y1={STICK_Y + tilt} x2={right} y2={STICK_Y - tilt} stroke={PALETTE.barkDark} strokeWidth="3.6" strokeLinecap="round" />
      <line x1={left} y1={STICK_Y - 0.5 + tilt} x2={right} y2={STICK_Y - 0.5 - tilt} stroke={PALETTE.bark} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={left + 24} cy={STICK_Y - 1.9} r="1.1" fill={PALETTE.barkDark} />
      <circle cx={left} cy={STICK_Y} r="1.2" fill="#d9b37f" />
      <circle cx={right} cy={STICK_Y} r="1.2" fill="#d9b37f" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const boy = boyAt(t)
  const girl = girlAt(t)
  const boyHead = headOf(boy)
  const girlHead = headOf(girl)
  const fly = span(t, 0, 3.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={120 - fly * 70} y={14 + Math.sin(fly * 6) * 3} t={t} flying facing="left" />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.2)}>
          <Stick t={t} />
          <Person {...boy} build="child" height={KID} look={LOOKS.boy} />
        </Layer>
        <Layer opacity={span(t, RIVAL_FROM - 0.1, RIVAL_FROM + 0.2)}>
          <Person {...girl} build="child" height={KID} look={LOOKS.girl} />
        </Layer>
        <Notice x={boyHead[0] + 4} y={boyHead[1] - 9} r={3} show={during(t, GRAB - 0.1, GRAB + 0.7, 0.15)} dir={1} />
        <Sweat t={t} x={boyHead[0] - 7} y={boyHead[1] - 4} show={during(t, TUG + 0.2, INK, 0.3)} dir={-1} />
        <Sweat t={t} x={girlHead[0] + 7} y={girlHead[1] - 4} show={during(t, TUG + 0.4, INK, 0.3)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** あたまの 場所(あせ・しるし の 目じるし)。からだ の かたむき の ぶん は だいたい で よい */
function headOf(p: Placement): readonly [number, number] {
  const lean = ((p.lean ?? 0) * Math.PI) / 180
  return [p.x - Math.sin(lean) * KID * 0.85, GROUND - Math.cos(lean) * KID * 0.88]
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '男の子が ぼうを もって あるいてくる', sound: 'pop' },
    { at: RIVAL_FROM, label: '女の子が とんでくる' },
    { at: GRAB, label: 'ぼうを つかんだ!', sound: 'pop' },
    { at: TUG, label: 'ぐいぐい ひっぱりあう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '争 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
