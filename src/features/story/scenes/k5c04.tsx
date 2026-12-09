/*
 * 射(いる): きゅうどうの おねえさんが、からだを まっすぐに して、てで 矢を はなつ。
 *
 * ほね(画と絵の対応)
 *   身(み)  1〜7画目 … おねえさんの からだ(あたま・むね・こし・あし)。まっすぐ たつ
 *   寸(て)  8画目(一) … はなたれた 矢(まとに ささって、おしりが のこる)
 *           9画目(亅) … まとを のせた 高い たて(まとの 台)
 *           10画目(丶) … ひらひら ちる 花びら(ねらいが きまって、風に ゆれる)
 *
 * ながれ
 *   まとが 立つ → おねえさんが ゆみを もって あるいてくる(ちょっと きんちょう)
 *   → ふーっと いきを はいて、からだを まっすぐに する
 *   → ゆみを かまえ、矢を ひく(ぐっと ちからを いれる) → ぱっと はなつ
 *   → 矢が とんで まとの まんなかに ささる → おおよろこび
 *   → ほね が ひかって、絵が うすくなり、字「射」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '射'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.6
/** いきを はいて、からだを まっすぐに する */
const STRAIGHT = 3.0
/** ゆみを あげる → 矢を ひく → ひとつ ま を おく → はなつ */
const RAISE = 3.7
const DRAW = 4.5
const HOLD = 5.7
const LOOSE = 6.1
const HIT = LOOSE + 0.28
const INK = 7.7
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const HEIGHT = 56
/** こし の x(からだが 身の 画に のる あたり) */
const STAND_X = 30
/** ゆみの にぎり(左手)の 場所 */
const GRIP: readonly [number, number] = [58, 45]
/** 矢の たかさ(ひくとき) と 長さ */
const ARROW_Y = 45
const ARROW_LEN = 26
/** 矢の おしりの 場所(ひいた とき / はじめ) */
const TAIL_DRAWN = 36
const TAIL_START = 50
/** まと(おしりの たて が 9画目) */
const TARGET_X = 85.6
const TARGET_Y = 43

/** 矢の おしりの x。ひくと うしろへ、はなつと まとへ とぶ */
function tailX(t: number): number {
  if (t < LOOSE) return mix(t, DRAW - 0.9, HOLD - 0.4, TAIL_START, TAIL_DRAWN, easeInOut)
  return mix(t, LOOSE, HIT, TAIL_DRAWN, TARGET_X - 24.5, easeIn)
}

/** まとの 台 と まと */
function Target({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  // 矢が あたった しゅんかん、まと が ぷるっと ゆれる
  const hit = span(t, HIT, HIT + 0.9)
  const shake = Math.sin(hit * Math.PI * 7) * (1 - hit) * 1.6
  return (
    <>
      <ellipse cx={TARGET_X - 2} cy="97.6" rx={11 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0, grow)} origin={[TARGET_X, 96]}>
        {/* 台: 9画目 の たて の ぼう */}
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.6} />
        {/* てっぺん の 小さな はた */}
        <path d="M85.8 14.4 L94 16.8 L85.8 19.4 Z" fill="#e8647a" />
      </Layer>
      <Layer rotate={shake} origin={[TARGET_X, TARGET_Y + 10]} opacity={grow}>
        <circle cx={TARGET_X} cy={TARGET_Y} r="12" fill="#f4f1ea" />
        <circle cx={TARGET_X} cy={TARGET_Y} r="12" fill="none" stroke="#5a3b2a" strokeWidth="0.9" />
        <circle cx={TARGET_X} cy={TARGET_Y} r="8.2" fill="#2f3f5a" />
        <circle cx={TARGET_X} cy={TARGET_Y} r="5.2" fill="#f4f1ea" />
        <circle cx={TARGET_X} cy={TARGET_Y} r="2.4" fill="#e8484f" />
      </Layer>
    </>
  )
}

/** 矢: おしりの 羽 と 軸 と やじり。まとに ささると、おしりが まとの てまえに のこる */
function Arrow({ t }: SceneProps) {
  const show = span(t, DRAW - 0.9, DRAW - 0.7)
  if (show <= 0) return null
  const tx = tailX(t)
  // とんだ あと の ささった ふるえ
  const wobble = t > HIT ? Math.sin((t - HIT) * 38) * Math.max(0, 1 - (t - HIT) * 2.4) * 0.8 : 0
  const y = mix(t, LOOSE, HIT, ARROW_Y, TARGET_Y + 0.4, easeIn)
  const tip = tx + ARROW_LEN
  return (
    <Layer rotate={wobble} origin={[tip - 4, y]} opacity={show}>
      <line x1={tx} y1={y} x2={tip} y2={y} stroke="#c99a5b" strokeWidth="1.1" strokeLinecap="round" />
      {/* おしりの 羽 */}
      <path d={`M${tx - 0.6} ${y} L${tx + 4.6} ${y - 2.6} L${tx + 6} ${y - 2.6} L${tx + 3.6} ${y} L${tx + 6} ${y + 2.6} L${tx + 4.6} ${y + 2.6} Z`} fill="#e8647a" />
      <path d={`M${tip - 0.6} ${y - 1.5} L${tip + 2.2} ${y} L${tip - 0.6} ${y + 1.5} Z`} fill="#9aa3ad" />
    </Layer>
  )
}

/** ゆみ と つる。ひくと つるが 手の ほうへ ひかれ、はなつと ぶるぶる もどる */
function Bow({ t, hand, grip }: { readonly t: number; readonly hand: readonly [number, number]; readonly grip: readonly [number, number] }) {
  // ゆみは あるいている ときから 左手に もっている(にぎりが 左手に ついてくる)
  const show = span(t, WALK - 0.1, WALK + 0.15)
  if (show <= 0) return null
  const pull = t < LOOSE ? span(t, DRAW - 0.9, HOLD - 0.4, easeInOut) : Math.max(0, 1 - span(t, LOOSE, LOOSE + 0.15))
  const buzz = t >= LOOSE ? Math.sin((t - LOOSE) * 46) * Math.max(0, 1 - (t - LOOSE) * 2.2) * 1.4 : 0
  const [gx, gy] = grip
  const endX = gx - 5 - pull * 3.4
  const top: readonly [number, number] = [endX, gy - 17.5]
  const bottom: readonly [number, number] = [endX, gy + 17.5]
  const ctrlX = 2 * gx + 1 - endX
  const stringMid: readonly [number, number] = pull > 0.02 ? hand : [endX + buzz, gy]
  return (
    <g opacity={show}>
      <path d={`M${top[0]} ${top[1]} L${stringMid[0]} ${stringMid[1]} L${bottom[0]} ${bottom[1]}`} fill="none" stroke="#f4f1ea" strokeWidth="0.6" strokeLinejoin="round" />
      <path d={`M${top[0]} ${top[1]} Q${ctrlX} ${gy} ${bottom[0]} ${bottom[1]}`} fill="none" stroke="#7a4a2c" strokeWidth="1.9" strokeLinecap="round" />
      <rect x={gx - 0.5} y={gy - 3.2} width="2.4" height="6.4" rx="1" fill="#e8647a" />
    </g>
  )
}

/** おねえさんの 場所と かっこう */
function archer(t: number): Placement & { readonly face: Expression; readonly pose: PersonPose } {
  const w = walk(t, { from: STAND_X - 46, to: STAND_X, start: WALK, end: ARRIVE, build: 'teen', height: HEIGHT, armSwing: 12 })
  const raise = span(t, STRAIGHT + 0.2, RAISE + 0.5, easeInOut)
  const draw = span(t, DRAW - 0.9, HOLD - 0.4, easeInOut)
  const release = span(t, LOOSE, LOOSE + 0.25, easeOut)
  // せすじ: ついた ときは すこし まるい → ふーっと まっすぐ
  const slouch = 1 - span(t, ARRIVE + 0.1, STRAIGHT + 0.4, easeInOut)
  const hang = { swing: 3, bend: 8 }
  const bowHand = mixLimb(hang, { to: [GRIP[0] - 1, GRIP[1]] }, raise)
  // 右手は 矢の おしり(あごの よこ)へ。はなつと、うしろへ ぱっと ひらく
  const pullHand = mixLimb(hang, { to: [tailX(t) + 1, ARROW_Y + 1.4] }, span(t, RAISE - 0.2, RAISE + 0.5))
  const open = mixLimb(pullHand, { swing: -62, bend: 18 }, release)
  const pose: PersonPose = {
    leftArm: bowHand,
    rightArm: t < LOOSE ? (draw > 0 ? { to: [tailX(t) + 1, ARROW_Y + 1.4] } : pullHand) : open,
    torso: t < ARRIVE ? 6 : 8 * slouch,
    head: t < ARRIVE ? 8 : 6 * slouch,
  }
  const face: Expression = t < STRAIGHT ? 'worried' : t < RAISE ? 'normal' : t < HIT ? 'strain' : 'joy'
  return { ...w, y: GROUND, pose: t < ARRIVE ? { ...w.pose, torso: 6, head: 8 } : pose, face }
}

/** ねらいが きまった ときに ひらひら ちる 花びら(10画目の 点の あたり) */
function Petal({ t }: SceneProps) {
  const p = span(t, HIT, INK - 0.1, easeInOut)
  if (p <= 0) return null
  const x = mix(t, HIT, INK - 0.1, 60, 72, easeInOut) + Math.sin(p * 9) * 3.5
  const y = mix(t, HIT, INK - 0.1, 52, 72, easeInOut)
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill="#f7b6c8" stroke="#e8809f" strokeWidth="0.4" transform={`translate(${x} ${y}) rotate(${Math.sin(p * 9) * 50 + 30})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const person = archer(t)
  const rig = personRig(person)
  const head = rig.world.head
  const bowHand = rig.world.arms.left.end
  const drawHand = rig.world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Target t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={{ ...LOOKS.studentGirl, hairStyle: 'ponytail' }} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.4, ARRIVE + 0.2, 0.2)} />
          <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, ARRIVE + 0.2, STRAIGHT + 0.3, easeOut)} show={during(t, ARRIVE + 0.2, STRAIGHT + 0.3, 0.15)} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 12} show={during(t, HIT + 0.3, INK - 0.2, 0.3)} />
        </Layer>
        <Bow t={t} hand={drawHand} grip={bowHand} />
        <Arrow t={t} />
        {t >= WALK ? <circle cx={bowHand[0]} cy={bowHand[1]} r="1.9" fill={PALETTE.skin} /> : null}
        <Dust x={TARGET_X - 12} y={TARGET_Y + 14} p={span(t, HIT, HIT + 0.6)} reach={6} />
        <Petal t={t} />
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
    { at: 0, label: 'まとが 立つ', sound: 'pop' },
    { at: WALK, label: 'おねえさんが ゆみを もって あるいてくる' },
    { at: STRAIGHT, label: 'ふーっと いきを はいて、からだを まっすぐに', sound: 'pop' },
    { at: DRAW, label: '矢を ぐっと ひく' },
    { at: LOOSE, label: 'ぱっと 手を はなつ', sound: 'stroke' },
    { at: HIT + 0.2, label: '矢が まとに ささって おおよろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '射 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
