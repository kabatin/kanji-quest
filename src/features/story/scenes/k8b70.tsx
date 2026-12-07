/*
 * 議(ぎ): クラスの みんなで ことばを だしあって、はなしあう。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目)  … 左がわ。左の 男の子の ことば(ふきだし)と、こくばんの 左はんぶん
 *   義(8〜20画目) … 右がわ。まん中の 女の子の ひらめき(電球)と、右の 子 と、こくばんの 右はんぶん
 *   (絵と字は だいたい おなじ ばしょ。ぴったり は 重ねない)
 *
 * ながれ
 *   きょうしつ が できて、3人が いすに すわっている
 *   → 左の 子が ことばを だす(まん中の 女の子は こまった かお。こくばんに すじが ふえる)
 *   → 右の 子も べつの ことばを だす(女の子は もっと こまる)
 *   → 女の子が「はっ」と ひらめいて 手を あげ、じぶんの ことばを いう
 *   → みんな にっこり。ハートが ふわり。話が まとまる
 *   → ほね が ひかって、絵が うすくなり、字「議」が のこる
 *
 * 人は Person。すわりは posture('sitChair', 'front')、いすは Chair。
 * ことばの ふきだし と 電球 は 1回きり なので ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Chair, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Notice, Question, Room, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '議'

/** くぎり の時間(秒) */
const LEFT_SPEAK = [1.3, 2.4] as const
const RIGHT_SPEAK = [2.7, 3.8] as const
/** 女の子が「はっ」と ひらめく */
const AHA = 4.1
const GIRL_SPEAK = [4.6, 5.7] as const
const AGREE = 5.8
const INK = 6.6
const DONE = 9.8
const DURATION = 10.6

const FLOOR = 96
const KID_HEIGHT = 44
/** 3人の すわる ばしょ(こし の x)。まん中が 主役の 女の子 */
const LEFT_X = 24
const GIRL_X = 54.5
const RIGHT_X = 85

const SIT = posture('sitChair', 'front')

/** きまった時間に きまった 値を 通り、あいだを なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, number])[]): number {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return a + (b - a) * span(t, t0, t1, easeInOut)
  }
  return keys[keys.length - 1][1]
}

const inRange = (t: number, [from, to]: readonly [number, number]): boolean => t >= from && t < to

type Who = 'left' | 'girl' | 'right'

/** 3人の じゅんびの ぽん(きょうしつ が できたあと、左から 順に でてくる) */
const popOf = (t: number, who: Who): number => span(t, who === 'left' ? 0.55 : who === 'girl' ? 0.7 : 0.85, who === 'left' ? 0.95 : who === 'girl' ? 1.1 : 1.25, backOut)

/** 人の かっこう。口を あけて はなす あいだは face='joy' */
function kidAt(t: number, who: Who): PersonProps {
  const base = { y: FLOOR, build: 'child', height: KID_HEIGHT, facing: 'front' } as const
  const agree = t >= AGREE
  if (who === 'left') {
    const speaking = inRange(t, LEFT_SPEAK)
    return {
      ...base,
      x: LEFT_X,
      look: LOOKS.boy,
      face: speaking ? 'joy' : agree ? 'smile' : 'normal',
      gaze: speaking ? 0.2 : 0.7,
      gazeY: 0,
      pose: { ...SIT, torso: 0, head: agree ? wave(t, 0.7) * 4 : 0 },
    }
  }
  if (who === 'right') {
    const speaking = inRange(t, RIGHT_SPEAK)
    return {
      ...base,
      x: RIGHT_X,
      look: { ...LOOKS.boy, top: '#59b88a', hair: '#3e2c22' },
      face: speaking ? 'joy' : agree ? 'smile' : 'normal',
      gaze: speaking ? -0.2 : -0.7,
      gazeY: 0,
      pose: { ...SIT, torso: 0, head: agree ? wave(t, 0.7, 0.3) * 4 : 0 },
    }
  }
  // 主役の 女の子: こまった かお → 「はっ」 → ひらめいて 手を あげて はなす → にっこり
  const hand: Limb = { swing: 135, bend: 22 + wave(t, 0.5) * 8 }
  const raise = span(t, AHA, AHA + 0.35, easeOut) * (1 - span(t, GIRL_SPEAK[1] + 0.1, GIRL_SPEAK[1] + 0.5, easeInOut))
  const sitRight = SIT.rightArm ?? { swing: 4, bend: 8 }
  const face = t >= GIRL_SPEAK[0] ? 'joy' : t >= AHA ? 'surprised' : t >= 1.5 ? 'worried' : 'smile'
  return {
    ...base,
    x: GIRL_X,
    look: LOOKS.girl,
    face,
    // はなす 子の ほうを 見る → 「はっ」で まっすぐ みんなを 見る
    gaze: keyed(t, [[1.2, 0], [1.4, -0.8], [2.4, -0.8], [2.7, 0.8], [3.8, 0.8], [AHA - 0.1, 0.3], [AHA + 0.2, 0]]),
    gazeY: 0,
    hairSway: wave(t, 0.4) * 3,
    pose: { ...SIT, rightArm: mixLimb(sitRight, hand, raise), torso: 0, head: keyed(t, [[1.3, 0], [1.6, -5], [2.4, -5], [2.8, 5], [3.8, 5], [4.1, 0]]) },
  }
}

/** ふきだし の 中の もよう */
type BubbleKind = 'lines' | 'dots' | 'idea'

/** ことばの ふきだし。しっぽ の さきが あたまの 上に とどく。show は 0〜1(あらわれる・きえる) */
function Bubble({ t, cx, tipY, show, kind }: { readonly t: number; readonly cx: number; readonly tipY: number; readonly show: number; readonly kind: BubbleKind }) {
  if (show <= 0) return null
  const w = kind === 'idea' ? 32 : 28
  const h = kind === 'idea' ? 19 : 15
  const cy = tipY - 4.5 - h / 2
  const k = 0.6 + 0.4 * Math.min(1, show)
  return (
    <Layer scale={k} opacity={Math.min(1, show)} origin={[cx, tipY]}>
      <rect x={cx - w / 2} y={cy - h / 2 + 0.9} width={w} height={h} rx="6" fill="#000000" opacity="0.1" />
      <path d={`M${cx - 2.6} ${cy + h / 2 - 0.6} L${cx} ${tipY} L${cx + 2.8} ${cy + h / 2 - 0.6} Z`} fill="#ffffff" />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx="6" fill="#ffffff" />
      <Layer scale={1.35} origin={[cx, cy]}>
      {kind === 'lines' && (
        <g fill="none" strokeLinecap="round" strokeWidth="1.5">
          <path d={`M${cx - 7} ${cy - 2} q3.5 -2 7 0 t7 0`} stroke="#f2709f" />
          <path d={`M${cx - 7} ${cy + 2.2} q3 -1.6 6 0 t6 0`} stroke="#56aae6" />
        </g>
      )}
      {kind === 'dots' && (
        <g>
          <circle cx={cx - 5.5} cy={cy} r="2" fill="#f2b632" />
          <circle cx={cx} cy={cy - wave(t, 0.5) * 0.6} r="2" fill="#59b88a" />
          <circle cx={cx + 5.5} cy={cy} r="2" fill="#8a6cc7" />
        </g>
      )}
      {kind === 'idea' && <Bulb x={cx} y={cy - 0.4} t={t} />}
      </Layer>
    </Layer>
  )
}

/** ひらめきの 電球。ぴかぴか ひかる */
function Bulb({ x, y, t }: { readonly x: number; readonly y: number; readonly t: number }) {
  const glow = 0.75 + wave(t, 0.4) * 0.25
  return (
    <g>
      <circle cx={x} cy={y - 0.8} r="5.6" fill="#fff1b8" opacity={glow} />
      <circle cx={x} cy={y - 1.2} r="3.6" fill={PALETTE.sun} />
      <path d={`M${x - 1.4} ${y + 2} h2.8 v1.8 h-2.8 Z`} fill="#8b97a8" />
      <path d={`M${x - 1.2} ${y - 1.4} q1.2 -1.2 2.4 0`} fill="none" stroke="#fff6cc" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** きょうしつ の かべの とけい。はりが ゆっくり まわる */
function Clock({ t }: SceneProps) {
  const a = (t * 0.6 * Math.PI) / 3
  return (
    <g transform="translate(94 20)">
      <circle r="6" fill="#ffffff" />
      <circle r="6" fill="none" stroke={PALETTE.furnitureDark} strokeWidth="1.2" />
      <path d={`M0 0 L${Math.sin(a) * 4.2} ${-Math.cos(a) * 4.2}`} stroke="#2b2b2b" strokeWidth="0.8" strokeLinecap="round" />
      <path d={`M0 0 L${Math.sin(a / 12) * 3} ${-Math.cos(a / 12) * 3}`} stroke="#2b2b2b" strokeWidth="1" strokeLinecap="round" />
    </g>
  )
}

/** チョークの こな: こくばんに すじが ふえた しゅんかん、ぱっと ちる */
function ChalkPuff({ t, at }: { readonly t: number; readonly at: number }) {
  const p = span(t, at, at + 0.5)
  if (p <= 0 || p >= 1) return null
  return (
    <g fill="#ffffff" opacity={0.8 * (1 - p)}>
      {[-1, 0, 1].map((d) => (
        <circle key={d} cx={78 + d * 3 + p * d * 3} cy={30 - p * 3} r={0.9 + p * 0.5} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 20)
  const kids: readonly Who[] = ['left', 'girl', 'right']
  const board = (t >= 2.1 ? 1 : 0) + (t >= 3.4 ? 1 : 0) + (t >= 5.4 ? 1 : 0)
  const props = kids.map((who) => ({ who, props: kidAt(t, who) }))
  const headOf = (who: Who): { readonly top: number; readonly x: number; readonly y: number; readonly r: number } => {
    const rig = personRig(props.find((p) => p.who === who)?.props ?? kidAt(t, who))
    const [x, y] = rig.world.head
    const r = rig.body.headR * rig.scale
    return { top: y - r, x, y, r }
  }
  const girl = headOf('girl')
  const left = headOf('left')
  const right = headOf('right')
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.04
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Blackboard x={28} y={10} width={52} height={25} lines={board} />
        <Clock t={t} />
        <ChalkPuff t={t} at={5.4} />
        {props.map(({ who, props: p }) => {
          const pop = popOf(t, who)
          return (
            <Layer key={who} scale={pop} opacity={Math.min(1, pop * 2)} origin={[p.x ?? 0, FLOOR]}>
              <Chair {...p} />
              <Person {...p} />
              <Chair {...p} layer="front" />
            </Layer>
          )
        })}
        <Bubble t={t} cx={left.x} tipY={left.top - 1.2} show={during(t, LEFT_SPEAK[0], LEFT_SPEAK[1] + 0.2, 0.2)} kind="lines" />
        <Bubble t={t} cx={right.x} tipY={right.top - 1.2} show={during(t, RIGHT_SPEAK[0], RIGHT_SPEAK[1] + 0.2, 0.2)} kind="dots" />
        <Bubble t={t} cx={girl.x} tipY={girl.top - 1.2} show={during(t, GIRL_SPEAK[0], GIRL_SPEAK[1] + 0.2, 0.2)} kind="idea" />
        <Question x={girl.x + 9} y={girl.top - 4} t={t} show={during(t, 1.6, AHA - 0.1, 0.2)} size={8} />
        <Notice x={girl.x} y={girl.y} r={girl.r} show={during(t, AHA, AHA + 0.45, 0.1)} dir={-1} />
        <Notice x={girl.x} y={girl.y} r={girl.r} show={during(t, AHA, AHA + 0.45, 0.1)} dir={1} />
        <Hearts t={t} x={GIRL_X - 9} y={girl.top - 4} show={during(t, AGREE, INK - 0.1, 0.25)} />
        <Hearts t={t + 0.3} x={LEFT_X + 4} y={left.top - 6} show={during(t, AGREE + 0.1, INK - 0.1, 0.25)} />
        <Hearts t={t + 0.6} x={RIGHT_X - 6} y={right.top - 6} show={during(t, AGREE + 0.2, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'きょうしつ に 3人が すわる', sound: 'pop' },
    { at: LEFT_SPEAK[0], label: '左の 子が ことばを だす' },
    { at: RIGHT_SPEAK[0], label: '右の 子も べつの ことばを だす', sound: 'pop' },
    { at: AHA, label: '女の子が「はっ」と ひらめく', sound: 'pop' },
    { at: GIRL_SPEAK[0], label: '手を あげて じぶんの ことばを いう' },
    { at: AGREE, label: 'みんな にっこり。話が まとまる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '議 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
