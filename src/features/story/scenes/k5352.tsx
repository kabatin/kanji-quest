/*
 * 卒(そつ): おかあさんが、さいごの ひとはりを ぬって、ふくが できあがり。
 *
 * ほね(画と絵の対応) ※ 分けない字。絵ぜんたいで 1つの字に なる
 *   1・2画目 … 出来上がった ふくを かかげた 手の あたり(うえの ほう)
 *   3〜6画目 … ふくの 左右の そで と すそ、うで
 *   7画目   … おかあさんの ひざの うえ(ぬっていた ところ)
 *   8画目   … おかあさんの からだと いすの あし
 *   (字の 形と ぴったり 重ならなくても、だいたい 同じ 場所・向き なら よい)
 *
 * ながれ
 *   へやが できて、おかあさんが いすで ふくを ぬう
 *   → 男の子が まちきれず そばへ やってきて、じっと 見ている
 *   → ぬっても ぬっても おわらず、おかあさんは ねむそうに。それでも ぐっと 糸を ひいて さいごの ひとはり
 *   → できあがり! ふくを かかげると、男の子は とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「卒」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Basket, Chair, Hearts, holdPose, LOOKS, mixLimb, Person, posture, Room, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '卒'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STAND = 2.3
/** ねむそうに なる */
const SLEEPY = 3.4
/** さいごの ひとはり を ぬいおわる */
const LAST = 5.0
/** ふくを かかげる */
const SHOW = 5.5
const INK = 6.9
const DONE = 9.7
const DURATION = 10.5

const FLOOR = 96
const MOM_X = 44
const KID_X = 88
const KID_HEIGHT = 44
/** ふく(男の子の ふく)の 大きさ */
const SHIRT_W = 20
/** ふくの すそを ぬう ぬいめ の かず */
const STITCHES = 8

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const THREAD = '#e5463b'
const SHIRT = '#5aa9e6'
const SHIRT_DARK = '#4089c8'

const MOM = { x: MOM_X, y: FLOOR, facing: 'front', build: 'adult', height: 58, pose: posture('sitChair', 'front') } as const satisfies PersonProps
const CHEST = holdPose(MOM, 'chest', SHIRT_W)
const OVER = holdPose(MOM, 'overhead', SHIRT_W)

/** ぬっている ふく。すその ぬいめが 少しずつ ふえる。(0,0) が ふくの まんなか */
function Shirt({ at, scale, done, shine }: { readonly at: Pt; readonly scale: number; readonly done: number; readonly shine: number }) {
  const seam = Array.from({ length: STITCHES }, (_, i) => {
    const x0 = -5 + (i * 10) / STITCHES
    const k = Math.min(1, Math.max(0, done - i))
    return k > 0 ? <path key={i} d={`M${x0} 7.2 h${(10 / STITCHES) * 0.62 * k}`} stroke={THREAD} strokeWidth="0.7" strokeLinecap="round" /> : null
  })
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${scale})`}>
      <path d="M-5 -8 L-9.5 -4 L-8 1.6 L-5 -0.6 L-5 8 L5 8 L5 -0.6 L8 1.6 L9.5 -4 L5 -8 Q0 -5.4 -5 -8 Z" fill={SHIRT} stroke={SHIRT_DARK} strokeWidth="0.5" strokeLinejoin="round" />
      <path d="M-5 -8 Q0 -4.6 5 -8" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
      <circle cx="0" cy="-2" r="0.7" fill="#ffffff" />
      <circle cx="0" cy="2.4" r="0.7" fill="#ffffff" />
      <path d="M-5 7.2 H5" stroke={SHIRT_DARK} strokeWidth="0.3" strokeDasharray="0.8 0.8" opacity="0.6" />
      {seam}
      {shine > 0 && <path d="M-3 -5 L-1 -3 M5 4 L7 2" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity={shine} />}
    </g>
  )
}

/** はり と 糸。はりは すそを 上から 下へ 通り、糸は はりの うしろへ ながれる */
function Needle({ t, at, scale, done }: { readonly t: number; readonly at: Pt; readonly scale: number; readonly done: number }) {
  const k = Math.min(done, STITCHES - 0.4)
  const nx = at[0] + (-5 + (k * 10) / STITCHES + 0.4) * scale
  const dip = Math.abs(wave(t, 0.5)) * 1.4
  const ny = at[1] + 7.2 * scale - 3.4 + dip
  return (
    <>
      <path d={`M${nx + 7} ${ny - 7} Q${nx + 3} ${ny - 5 + wave(t, 0.8)} ${nx + 0.4} ${ny - 1.6}`} fill="none" stroke={THREAD} strokeWidth="0.45" strokeLinecap="round" />
      <path d={`M${nx} ${ny} L${nx - 1} ${ny + 4.2}`} stroke="#d8dde3" strokeWidth="0.7" strokeLinecap="round" />
    </>
  )
}

/** お母さんの 場所と かっこう */
function momAt(t: number): PersonProps {
  const sewing = t < SHOW
  const lift = span(t, SHOW, SHOW + 0.55, easeOut)
  // ぬう あいだ: 手は むねの まえで ふくを もち、ぬうたび ほんの 少し ゆれる
  const bob = sewing ? wave(t, 0.5) * 1.2 : 0
  // さいごの ひとはりを ぐっと ひく: 右うでを よこへ ひく
  const pull = span(t, LAST - 0.5, LAST - 0.1, easeInOut) * (1 - span(t, LAST - 0.1, LAST + 0.15))
  const rightHold: Limb = (CHEST.pose.rightArm ?? { swing: 20, bend: 40 }) as Limb
  const rightPull: Limb = { swing: 62, bend: 40 }
  const rightChest = mixLimb(rightHold, rightPull, pull)
  const left = mixLimb((CHEST.pose.leftArm ?? { swing: 20, bend: 40 }) as Limb, (OVER.pose.leftArm ?? { swing: 150, bend: 20 }) as Limb, lift)
  const right = mixLimb(rightChest, (OVER.pose.rightArm ?? { swing: 150, bend: 20 }) as Limb, lift)
  const sleepy = during(t, SLEEPY, SHOW - 1.0, 0.2)
  const face = t >= SHOW ? 'joy' : t >= LAST - 0.1 ? 'smile' : t >= LAST - 0.9 ? 'strain' : sleepy > 0 ? 'sleepy' : 'normal'
  return {
    ...MOM,
    face,
    look: LOOKS.woman,
    gazeY: sewing ? 1 : 0,
    pose: { ...MOM.pose, leftArm: left, rightArm: right, torso: sewing ? 3 + bob * 0.4 : -2, head: sewing ? 6 + sleepy * 5 : -6 },
  }
}

/** 男の子の 場所と かっこう。そばへ あるいてきて、じっと 見て、できあがりに とびあがる */
function kidAt(t: number): PersonProps {
  const w = walk(t, { from: 130, to: KID_X, start: ARRIVE, end: STAND, build: 'child', height: KID_HEIGHT })
  const cheer = span(t, SHOW, SHOW + 0.3, easeOut)
  const hop = Math.max(0, Math.sin(span(t, SHOW + 0.15, SHOW + 0.75) * Math.PI)) * 4
  const wait = t < SHOW ? during(t, STAND, SHOW, 0.2) : 0
  const up: Limb = { swing: 150, bend: 12 }
  const arm = (a?: Limb): Limb => mixLimb(a ?? { swing: 4, bend: 8 }, up, cheer)
  const face = t >= SHOW ? 'joy' : t >= STAND && t < SLEEPY ? 'normal' : t >= SLEEPY ? 'worried' : 'smile'
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    lift: hop,
    gazeY: 0,
    opacity: span(t, ARRIVE - 0.1, ARRIVE + 0.1),
    pose: { ...w.pose, leftArm: arm(w.pose.leftArm as Limb | undefined), rightArm: arm(w.pose.rightArm as Limb | undefined), head: wait * (-3 + wave(t, 1.6) * 2) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const mom = momAt(t)
  const kid = kidAt(t)
  const lift = span(t, SHOW, SHOW + 0.55, easeOut)
  const at: Pt = [lerp(CHEST.at[0], OVER.at[0], lift), lerp(CHEST.at[1], OVER.at[1], lift) + (t < SHOW ? wave(t, 0.5) * 0.4 : 0)]
  const done = STITCHES * span(t, 1.0, LAST, easeInOut)
  const needle = t < LAST + 0.1 ? span(t, 0.9, 1.0) : 0
  const momPop = span(t, 0.3, 0.7, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const basketY = 96
  const head = [MOM_X + 2, 50] as const
  const shirt = <Shirt at={at} scale={1} done={done} shine={during(t, SHOW + 0.3, SHOW + 1.4, 0.25)} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.4)}>
          <Room floor={76} window={[10, 18, 24, 22]} />
        </Layer>
        <Layer scale={span(t, 0.4, 0.8, backOut)} origin={[72, basketY]}>
          <Basket x={72} y={basketY - 4} width={12} />
        </Layer>
        <Layer scale={momPop} opacity={span(t, 0.3, 0.45)} origin={[MOM_X, FLOOR]}>
          <Chair {...mom} />
          <Person {...mom} held={<>{shirt}{needle > 0 && <Needle t={t} at={at} scale={1} done={done} />}</>} />
          <Chair {...mom} layer="front" />
        </Layer>
        <Sweat t={t} x={head[0] + 9} y={head[1] - 8} show={during(t, SLEEPY + 0.2, LAST - 0.9, 0.2)} />
        <Person {...kid} {...turnAround(t, SHOW - 0.1, 'left', 'front')} />
        <Hearts t={t} x={KID_X - 4} y={42} show={during(t, SHOW + 0.2, INK, 0.3)} />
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
    { at: 0, label: 'へやで、おかあさんが ふくを ぬう', sound: 'pop' },
    { at: ARRIVE, label: '男の子が まちきれず やってくる' },
    { at: SLEEPY, label: 'ねむそうでも ぬいつづける' },
    { at: LAST - 0.9, label: 'さいごの ひとはり。ぐっと 糸を ひく', sound: 'pop' },
    { at: SHOW, label: 'できあがり! 男の子は とびあがる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '卒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
