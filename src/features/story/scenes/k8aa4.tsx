/*
 * 誤(あやまる): 伝言ゲーム。ことばが だんだん まがって つたわり、さいごの子が まちがえて、みんな くびを かしげる。
 *
 * ほね(画と絵の対応)
 *   言(1〜7画目)  … 左がわ。さいしょの子 の ひそひそ話(ことばの ふきだし)と、その子の 体
 *   呉(8〜14画目) … 右がわ。さいごの子 の まちがった こたえ(ふきだし の ×)と、その子の 体
 *   (字の画に ぴったり は 重ねない。左に 「言った人」、右に 「まちがえた人」が いる 並びで 見せる)
 *
 * ながれ
 *   3人が 一列に ならぶ
 *   → 1人目が 2人目に ひそひそ(ふきだしの ことばは まっすぐ)
 *   → 2人目が 3人目に ひそひそ(ことばが くねっと まがる)
 *   → 3人目が こたえる。ふきだしには ×。 3人 そろって くびを かしげる
 *   → ほね が ひかって、絵が うすくなり、字「誤」が のこる
 *
 * 人は Person。むきを かえるのは turnAround。くびを かしげるのは 正面の head の かたむき。
 * ふきだしは ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, Person, personRig, Question, Sweat, turnAround, type PersonProps } from '../sceneFigures'

const CHAR = '誤'

/** くぎり の時間(秒) */
const WHISPER1 = 1.2
const TURN_B = 2.8
const WHISPER2 = 3.0
const ANSWER = 4.7
const TILT = 5.4
const INK = 6.4
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const HEIGHT = 44
/** 3人の こし の x */
const X_A = 20
const X_B = 52
const X_C = 84

const BUBBLE = '#ffffff'
const BUBBLE_EDGE = '#c9d6e6'
const WORD = '#4f7fb8'
const WRONG = '#e5463b'

const LOOK_A = LOOKS.girl
const LOOK_B = LOOKS.boy
const LOOK_C = { ...LOOKS.boy, top: CLOTHES.red.top }

/** 3人 ぜんいん が かしげる むき(くびの かたむき) */
const TILT_HEAD = 22

type Kid = 'a' | 'b' | 'c'

/** 1人の 場所と かっこう */
function kidProps(t: number, kid: Kid): PersonProps {
  const base = { y: GROUND, build: 'child', height: HEIGHT * mix(t, 0, 0.8, 0.6, 1, backOut) } as const
  const tilt = span(t, TILT, TILT + 0.4, easeInOut)
  const sway = wave(t - TILT, 1.6) * 2 * tilt
  if (kid === 'a') {
    const speaking = during(t, WHISPER1 - 0.2, WHISPER1 + 1.5, 0.2)
    const worried = t >= TILT
    return {
      ...base,
      x: X_A,
      look: LOOK_A,
      ...turnAround(t, TILT - 0.5, 'right', 'front'),
      face: worried ? 'worried' : speaking > 0 ? 'smile' : 'normal',
      pose: { torso: speaking * 9, head: worried ? TILT_HEAD * tilt + sway : 0 },
    }
  }
  if (kid === 'b') {
    const listening = during(t, WHISPER1 - 0.2, TURN_B - 0.1, 0.2)
    const speaking = during(t, WHISPER2 - 0.2, WHISPER2 + 1.5, 0.2)
    const worried = t >= TILT
    const turn = t < TILT - 0.3 ? turnAround(t, TURN_B, 'left', 'right') : turnAround(t, TILT - 0.3, 'right', 'front')
    return {
      ...base,
      x: X_B,
      look: LOOK_B,
      ...turn,
      face: worried ? 'worried' : speaking > 0 ? 'smile' : listening > 0 ? 'surprised' : 'normal',
      pose: { torso: listening * 6 + speaking * 9, head: worried ? -TILT_HEAD * tilt - sway : 0 },
    }
  }
  const listening = during(t, WHISPER2 - 0.2, ANSWER - 0.2, 0.2)
  const answering = during(t, ANSWER, TILT + 0.2, 0.2)
  return {
    ...base,
    x: X_C,
    look: LOOK_C,
    ...turnAround(t, ANSWER - 0.2, 'left', 'front'),
    face: t >= TILT ? 'worried' : answering > 0 ? 'joy' : 'normal',
    pose: { torso: t < ANSWER - 0.2 ? listening * 6 : 0, head: t >= TILT ? TILT_HEAD * tilt + sway : 0 },
  }
}

/** ことばの ふきだし。なかの ことばの 線は amp が 大きい ほど くねくね */
function WordBubble({ x, y, show, amp, tailX, wrong = 0 }: { readonly x: number; readonly y: number; readonly show: number; readonly amp: number; readonly tailX: number; readonly wrong?: number }) {
  if (show <= 0) return null
  const w = 26
  const h = 14
  const pop = Math.max(0, 0.6 + 0.4 * backOut(Math.min(1, show)))
  const points = Array.from({ length: 15 }, (_, i) => {
    const u = i / 14
    // くねり: ゆるい なみ に、とちゅう の かくっ(amp が 大きい ほど めだつ)
    const kink = Math.sin(u * 23) * 0.5 + Math.sin(u * 9 + 1) * 0.5
    return `${(-10 + u * 20).toFixed(2)},${(amp * (Math.sin(u * Math.PI * 4) * 0.7 + kink * 0.6)).toFixed(2)}`
  }).join(' ')
  const tail = Math.max(-w / 2 + 4, Math.min(w / 2 - 4, tailX - x))
  return (
    <g opacity={Math.min(1, show)} transform={`translate(${x} ${y}) scale(${pop.toFixed(3)})`} data-part="word-bubble">
      <path d={`M${-w / 2 + 3} ${-h / 2} H${w / 2 - 3} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 3} V${h / 2 - 3} Q${w / 2} ${h / 2} ${w / 2 - 3} ${h / 2} H${tail + 2.5} L${tail} ${h / 2 + 5} L${tail - 2.5} ${h / 2} H${-w / 2 + 3} Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 3} V${-h / 2 + 3} Q${-w / 2} ${-h / 2} ${-w / 2 + 3} ${-h / 2} Z`} fill={BUBBLE} stroke={BUBBLE_EDGE} strokeWidth="0.6" strokeLinejoin="round" />
      {wrong < 1 && <polyline points={points} fill="none" stroke={WORD} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity={1 - wrong} />}
      {wrong > 0 && (
        <path d="M-3.4 -3.4 L3.4 3.4 M3.4 -3.4 L-3.4 3.4" stroke={WRONG} strokeWidth="2.2" strokeLinecap="round" opacity={wrong} />
      )}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const a = kidProps(t, 'a')
  const b = kidProps(t, 'b')
  const c = kidProps(t, 'c')
  const headA = personRig(a).world.head
  const headB = personRig(b).world.head
  const headC = personRig(c).world.head
  const qShow = (from: number) => during(t, from, INK - 0.1, 0.25)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const birdP = span(t, 0.3, 4.5)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {birdP > 0 && birdP < 1 && <Bird x={118 - birdP * 130} y={16 + Math.sin(birdP * 6) * 3} t={t} flying facing="left" size={0.9} />}
        {/* 3人: x の ならび どおり に 描く(まえ うしろ は ない) */}
        <Layer opacity={span(t, 0, 0.3)}>
          <Person {...a} />
        </Layer>
        <Layer opacity={span(t, 0.2, 0.5)}>
          <Person {...b} />
        </Layer>
        <Layer opacity={span(t, 0.4, 0.7)}>
          <Person {...c} />
        </Layer>
        <WordBubble x={36} y={30} show={during(t, WHISPER1, TURN_B + 0.2, 0.3)} amp={0.7} tailX={X_A + 8} />
        <WordBubble x={66} y={30} show={during(t, WHISPER2, ANSWER, 0.3)} amp={2.6} tailX={X_B + 8} />
        <WordBubble x={84} y={26} show={during(t, ANSWER, INK - 0.1, 0.3)} amp={1.8} tailX={X_C} wrong={span(t, ANSWER + 0.4, ANSWER + 0.7)} />
        <Question x={headA[0] + 1} y={headA[1] - 13} show={qShow(TILT)} t={t} />
        <Question x={headB[0] + 1} y={headB[1] - 13} show={qShow(TILT + 0.15)} t={t} />
        <Question x={headC[0] + 1} y={headC[1] - 13} show={qShow(TILT + 0.3)} t={t} />
        <Sweat t={t} x={headC[0] + 7} y={headC[1] - 4} show={during(t, TILT + 0.2, INK - 0.1, 0.2)} />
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
    { at: 0, label: '3人が ならぶ', sound: 'pop' },
    { at: WHISPER1, label: '1人目が ひそひそ。ことばは まっすぐ' },
    { at: WHISPER2, label: '2人目から 3人目へ。ことばが くねっと まがる', sound: 'pop' },
    { at: ANSWER, label: '3人目の こたえは まちがい ×' },
    { at: TILT, label: 'みんな くびを かしげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '誤 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
