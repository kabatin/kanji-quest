/*
 * 羊(ひつじ): くさを たべていた ひつじが 顔を あげると、くるんと まいた つのが 2本。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … ひつじの あたまの 上で くるんと まいた、左右の つの
 *   3画目      … あたまの 上の 毛(わた毛)の ならび
 *   4画目      … 左右の 耳 と 目の ならび
 *   5画目      … からだの わた毛の 上の ふち(かた)
 *   6画目      … 顔の まんなか(はなすじ)
 *
 * ながれ
 *   のはら。ひつじが 顔を 下げて 草を たべている(せなかの わた毛 だけ 目立つ)
 *   → 女の子が あるいてきて「あれ なんだろう?」と 足を とめる
 *   → 足音に 気づいて、ひつじが ぴくっと 耳を うごかし、顔を あげる(女の子は びっくり)
 *   → くるんと まいた つのが 見えて、女の子は 指さして にっこり
 *   → ほね が ひかって、絵が うすくなり、字「羊」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Tuft, walk, type PersonPose } from '../sceneFigures'

const CHAR = '羊'

/** くぎり の時間(秒) */
const WALK_START = 0.7
const WALK_END = 2.7
/** 足音に 気づいて、耳が ぴくっと うごく */
const EAR = 3.5
/** 顔を あげる */
const LIFT = 3.8
const LIFTED = 4.7
/** 女の子が 指さす */
const POINT = 5.3
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const GIRL_X = 11
const GIRL_HEIGHT = 42

/** ひつじの 色 */
const WOOL = '#f4f1e6'
const WOOL_SHADE = '#d6d0bd'
const FACE = '#f1dcc2'
const FACE_SHADE = '#e2c4a0'
const EAR_IN = '#f2a9a0'
const HORN = '#dcb36a'
const HORN_DARK = '#b98c45'
const HOOF = '#5b4a40'
const NOSE = '#6b4a45'

/** 女の子の ゆびさき(ひつじの つのの ほう) */
const POINT_TO: readonly [number, number] = [32, 42]

/** 草を たべる ふり(顔を 下げた ところ) */
const HEAD_DOWN = 17

/** 左右の つの。ほね(1・2画目)に のせて、先は 外へ くるんと まく */
function Horns() {
  return (
    <>
      <Bone char={CHAR} n={1} color={HORN} width={4.2} />
      <Bone char={CHAR} n={2} color={HORN} width={4.2} />
      {/* つのの 先の くるん */}
      <path d="M33.9 11.7 q-3.8 -3 -6 0.6 q-1.4 3 1.4 4" fill="none" stroke={HORN} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M69.9 10.6 q3.4 -3 6 0.4 q1.6 3 -1.2 4.2" fill="none" stroke={HORN} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* つのの ふし */}
      <path d="M39.4 17.6 l2.4 -2 M41.6 20.8 l2.6 -1.6 M66.6 16.8 l2.8 1.4 M63.8 20.6 l2.8 1.2" stroke={HORN_DARK} strokeWidth="1" strokeLinecap="round" />
    </>
  )
}

/** あたまの 上の わた毛(3画目の ならび) */
function WoolCap() {
  return (
    <>
      {[36, 44.5, 54.5, 64.5, 73].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 === 0 ? 30.5 : 28.5} r={i === 2 ? 8.2 : 7.2} fill={WOOL} />
      ))}
      {/* ひたいに かかる わた毛(顔の 上に かさなる) */}
      {[46, 54.5, 63].map((x) => (
        <circle key={x} cx={x} cy="35" r="4.6" fill={WOOL} />
      ))}
    </>
  )
}

/** 耳(4画目の 左右)。さきが 下に たれる。twitch で ぴくっと 上がる */
function Ears({ twitch }: { readonly twitch: number }) {
  return (
    <>
      <g transform={`rotate(${-16 + twitch * 20} 40 48)`}>
        <ellipse cx="32.5" cy="49" rx="9" ry="3.9" fill={FACE} />
        <ellipse cx="32.5" cy="49.2" rx="5.4" ry="1.9" fill={EAR_IN} />
      </g>
      <g transform={`rotate(${16 - twitch * 20} 69 48)`}>
        <ellipse cx="76.5" cy="49" rx="9" ry="3.9" fill={FACE} />
        <ellipse cx="76.5" cy="49.2" rx="5.4" ry="1.9" fill={EAR_IN} />
      </g>
    </>
  )
}

type FaceLook = { readonly eyes: 'open' | 'closed'; readonly gaze: number; readonly chew: number; readonly smile: number }

/** 顔(6画目は はなすじ)。目は ほね の 4画目の 高さ */
function SheepFace({ eyes, gaze, chew, smile }: FaceLook) {
  const mouthOpen = chew * 1.6 + smile * 0.8
  return (
    <>
      <path d="M54.5 32 C70 32 73 50 68 65 C65 75 60 81 54.5 81 C49 81 44 75 41 65 C36 50 39 32 54.5 32 Z" fill={FACE} />
      <path d="M54.5 81 C60 81 65 75 68 65 C65 72 60 77 54.5 77 Z" fill={FACE_SHADE} opacity="0.7" />
      {/* くちもと(明るい ところ) */}
      <ellipse cx="54.5" cy="71.5" rx="8.4" ry="6.6" fill="#f8ead6" />
      <ellipse cx="54.5" cy="68" rx="3.2" ry="2.1" fill={NOSE} />
      <path d={`M54.5 70 v2.2 M54.5 72.2 q-3 ${1.6 + mouthOpen} -5 -0.6 M54.5 72.2 q3 ${1.6 + mouthOpen} 5 -0.6`} fill="none" stroke={NOSE} strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="43.6" cy="60" r="2.8" fill="#ff9d9d" opacity="0.55" />
      <circle cx="65.4" cy="60" r="2.8" fill="#ff9d9d" opacity="0.55" />
      {eyes === 'open' ? (
        [47.2, 61.8].map((x) => (
          <g key={x}>
            <circle cx={x + gaze * 0.9} cy="49.6" r="2.5" fill={PALETTE.eye} />
            <circle cx={x + gaze * 0.9 + 0.8} cy="48.8" r="0.8" fill="#ffffff" />
          </g>
        ))
      ) : (
        <path d="M44.8 50 q2.4 2 4.8 0 M59.4 50 q2.4 2 4.8 0" fill="none" stroke={PALETTE.eye} strokeWidth="1.2" strokeLinecap="round" />
      )}
    </>
  )
}

/** ひつじ の からだ(わた毛の かたまり と 足)。5画目は かたの 上の ふち */
function SheepBody() {
  return (
    <>
      <ellipse cx="54.5" cy="97.4" rx="30" ry="2.6" fill="#000000" opacity="0.1" />
      {/* 足(わた毛の 下から 2本) */}
      <rect x="42" y="88" width="5.4" height="9.4" rx="2" fill={HOOF} />
      <rect x="62" y="88" width="5.4" height="9.4" rx="2" fill={HOOF} />
      <ellipse cx="54.5" cy="83" rx="37" ry="14" fill={WOOL_SHADE} />
      <ellipse cx="54.5" cy="81" rx="36" ry="13" fill={WOOL} />
      <ellipse cx="54.5" cy="90.4" rx="31" ry="5.2" fill={WOOL_SHADE} />
      {[22, 32, 43, 54.5, 66, 77, 87].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 === 0 ? 70.4 : 68.2} r={i === 3 ? 8.6 : 8} fill={WOOL} />
      ))}
    </>
  )
}

function Sheep({ t }: SceneProps) {
  const up = span(t, LIFT, LIFTED, backOut)
  // 草を たべている間は 顔が 小さく ゆれる(かんで いる)
  const grazing = t < LIFT ? 1 : 0
  const chew = grazing * (0.5 + 0.5 * wave(t, 0.5))
  const dip = (HEAD_DOWN + grazing * wave(t, 0.5) * 1.3) * (1 - Math.min(1, up))
  // 顔を あげたら 女の子の ほうへ 首を かしげ、字になる まえに もとへ もどす
  const tilt = -6 * easeOut(span(t, LIFTED - 0.2, LIFTED + 0.5)) * (1 - span(t, INK - 1.1, INK - 0.2))
  const twitch = during(t, EAR, EAR + 0.5, 0.1) * Math.abs(wave(t, 0.25))
  const looking = t >= LIFTED
  const smile = span(t, POINT + 0.6, POINT + 1.2)
  return (
    <>
      <SheepBody />
      <Layer y={dip} rotate={tilt} origin={[54.5, 70]}>
        <Horns />
        <Ears twitch={twitch} />
        <SheepFace eyes={t < LIFT - 0.1 || (t > POINT + 0.4 && t < POINT + 0.6) ? 'closed' : 'open'} gaze={looking ? -1.2 : 0} chew={chew} smile={smile} />
        <WoolCap />
      </Layer>
    </>
  )
}

/** 女の子の 場所と かっこう */
function girlAt(t: number) {
  const w = walk(t, { from: GIRL_X - 28, to: GIRL_X, start: WALK_START, end: WALK_END, build: 'child', height: GIRL_HEIGHT })
  const look = span(t, LIFT, LIFT + 0.4)
  const point = span(t, POINT, POINT + 0.7, easeInOut)
  const hang = { swing: 3, bend: 8 }
  const standing: PersonPose = {
    leftArm: mixLimb(hang, { to: POINT_TO }, point),
    rightArm: hang,
    // ひつじを 見上げる(あたま -)。おどろくと すこし のけぞる
    head: -4 * look - 5 * point,
    torso: -3 * look,
  }
  const face = t < LIFT ? 'normal' : t < POINT ? 'surprised' : 'joy'
  return { ...w, y: GROUND, look: LOOKS.girl, pose: t < WALK_END ? w.pose : standing, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const girl = girlAt(t)
  const head = personRig(girl).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const reveal = span(t, 0, 0.6, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scale={reveal} origin={[54.5, 96]}>
          <Sheep t={t} />
        </Layer>
        {/* 草を たべている間は、口もとが 草に かくれる */}
        <Layer opacity={1 - span(t, LIFT, LIFT + 0.4)}>
          {[40, 46, 52.5, 58, 64, 70].map((x, i) => (
            <Tuft key={x} x={x} y={97 + (i % 2) * 0.6} color={i % 2 === 0 ? PALETTE.leaf : PALETTE.leafDark} size={1.5} />
          ))}
        </Layer>
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...girl} />
          <Question x={head[0] + 5} y={head[1] - 9} show={during(t, WALK_END + 0.1, LIFT - 0.1, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, LIFT + 0.1, LIFT + 1.1, 0.15)} dir={-1} />
          <Hearts t={t} x={head[0] + 5} y={head[1] - 8} show={during(t, POINT + 0.8, INK - 0.1, 0.3)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '草を たべる ひつじ', sound: 'pop' },
    { at: WALK_START, label: '女の子が あるいてくる' },
    { at: LIFT, label: 'ひつじが 顔を あげる', sound: 'pop' },
    { at: POINT, label: 'くるんと まいた つのが 2本' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '羊 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
