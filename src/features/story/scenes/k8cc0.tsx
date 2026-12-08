/*
 * 賀(が): おいわいの かざりに、たからの 貝を くわえて おくる。
 *
 * ほね(画と絵の対応)
 *   1画目      … かざりの ひも(はたを ならべた ガーランド)。さいごの かぎは ふさ
 *   2画目      … 天じょうから たれる 長い リボン
 *   3・4・5画目 … 「おめでとう」の ふだ(きの わく)。1・2画目と あわせて「加」
 *   6〜10画目  … たからの 貝(ほたて がい)。わく・まんなかの すじ・下の ふち
 *   11・12画目 … 貝を のせた 台の 2本の あし
 *   (字の 画は <Ink> が 書く。絵は だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   へやに かざり(ふだ・ガーランド・リボン)が つく → 台が ぽん と 出る
 *   → 女の子が ドキドキしながら 貝を かかえて あるいてくる → 友だちが 気づく
 *   → 貝を そっと 台に のせて おくる → 友だち 大よろこび、紙ふぶき
 *   → ほね が ひかって、絵が うすくなり、字「賀」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Room, walk, holdPose, type Expression } from '../sceneFigures'

const CHAR = '賀'

/** くぎり の時間(秒) */
const WALK = 1.0
const ARRIVE = 3.0
const NOTICE = 2.5
/** 貝を 台に のせる */
const PLACE = 3.3
const LET_GO = 4.0
/** 友だちが よろこぶ */
const CHEER = 4.2
const INK = 6.0
const DONE = 9.7
const DURATION = 10.3

const GROUND = 96
const HEIGHT = 44
const GIRL_X = 30
const BOY_X = 95
/** 台に のった 貝の まんなか と 大きさ(6〜10画目の あたり) */
const SHELL_AT: readonly [number, number] = [56, 73.5]
const SHELL_W = 20
const SHELL_H = 19

/** 貝(ほたて): したの かなめ から ひろがる すじ */
function Shell({ x, y }: { readonly x: number; readonly y: number }) {
  const w = SHELL_W
  const h = SHELL_H
  const rib = [-0.36, -0.18, 0, 0.18, 0.36]
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-0.13 * w} ${0.5 * h} Q${-0.58 * w} ${0.05 * h} ${-0.46 * w} ${-0.17 * h} Q${-0.3 * w} ${-0.52 * h} 0 ${-0.52 * h} Q${0.3 * w} ${-0.52 * h} ${0.46 * w} ${-0.17 * h} Q${0.58 * w} ${0.05 * h} ${0.13 * w} ${0.5 * h} Z`} fill="#f5b3a3" />
      <path d={`M${-0.13 * w} ${0.5 * h} Q${-0.58 * w} ${0.05 * h} ${-0.46 * w} ${-0.17 * h} Q${-0.3 * w} ${-0.52 * h} 0 ${-0.52 * h} Q${-0.2 * w} ${-0.2 * h} ${-0.13 * w} ${0.5 * h} Z`} fill="#fbd3c7" opacity="0.7" />
      {rib.map((r) => (
        <path key={r} d={`M${r * 0.18 * w} ${0.46 * h} Q${r * 0.9 * w} ${0.1 * h} ${r * 1.2 * w} ${-0.4 * h + Math.abs(r) * 0.35 * h}`} fill="none" stroke="#dd8577" strokeWidth="0.9" strokeLinecap="round" />
      ))}
      <path d={`M${-0.15 * w} ${0.5 * h} h${0.3 * w} l${-0.05 * w} ${0.1 * h} h${-0.2 * w} Z`} fill="#dd8577" />
    </g>
  )
}

/** 貝を のせる 台。てんばんと、ななめに ひらいた 2本の あし */
function Stand({ t }: SceneProps) {
  const pop = span(t, 0.4, 1.0, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[56, 97]}>
      <path d="M47 87 L40 97.5 M66 87 L73 97.5" stroke={PALETTE.furnitureDark} strokeWidth="2.6" strokeLinecap="round" />
      <rect x="43" y="83" width="26" height="4.2" rx="1.6" fill={PALETTE.furniture} />
      <rect x="43" y="83" width="26" height="1.5" rx="0.7" fill="#ffffff" opacity="0.25" />
      <ellipse cx="56" cy="99" rx="21" ry="2" fill="#000000" opacity="0.09" />
    </Layer>
  )
}

/** かざり: ふだ(口)・ガーランド(力の 1画目)・リボン(力の 2画目) が 上から ついていく */
function Decor({ t }: SceneProps) {
  const board = span(t, 0.05, 0.7, backOut)
  const garland = span(t, 0.3, 0.9, easeOut) * 0.999
  const ribbon = span(t, 0.45, 1.0, easeOut)
  const sway = wave(t, 2.6) * 1.2
  const flags = [
    { x: 21.5, y: 21.6, c: '#ef6a6a', at: 0.3 },
    { x: 27.5, y: 21.3, c: '#ffd24a', at: 0.45 },
    { x: 41, y: 19.6, c: '#5db0e8', at: 0.6 },
    { x: 46.5, y: 19.2, c: '#7fd08a', at: 0.75 },
  ]
  return (
    <>
      {/* 1画目: ひも と はた。さいごの まがりは ふさ */}
      {garland > 0.03 && <path d="M16.4 21.14c1.12 0.42 3.14 0.6 4.33 0.49c7.14-0.64 22.07-2.87 27.02-3.41c2.92-0.32 4.14 0.58 3.85 3.54c-0.43 4.44-1.9 11.18-6.18 17.54c-3.01 4.47-5.17 0.7-5.97 0.14" fill="none" stroke="#8a6a4a" strokeWidth="1" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - garland} />}
      {flags.map((f) => {
        const k = span(garland, f.at, f.at + 0.2, backOut)
        return k > 0 ? <path key={f.x} d={`M${f.x - 3} ${f.y} h6 l-3 6.4 Z`} fill={f.c} transform={`rotate(${sway} ${f.x} ${f.y}) translate(0 0)`} opacity={Math.min(1, k)} /> : null
      })}
      {garland >= 0.99 && <circle cx="39.5" cy="39.4" r="2" fill="#ffd24a" />}
      {/* 2画目: 天じょうから ながく たれる リボン */}
      {ribbon > 0.03 && <path d="M34.36 8.93c0.79 0.79 0.88 2.31 0.79 3.09c-1.28 11.11-5.4 25.48-18.03 35.25" fill="none" stroke="#e8647a" strokeWidth="3" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - ribbon} />}
      {ribbon > 0.03 && <path d="M34.36 8.93c0.79 0.79 0.88 2.31 0.79 3.09c-1.28 11.11-5.4 25.48-18.03 35.25" fill="none" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.4" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - ribbon} />}
      {/* ふだ: 2本の ひもで つるす。おめでとう の 目じるしに ハート */}
      <Layer y={-(1 - board) * 30} rotate={sway * 0.4} origin={[75, 16]}>
        <path d="M66 17 L75 -4 L85 17" fill="none" stroke="#8a6a4a" strokeWidth="0.8" strokeLinejoin="round" />
        <rect x="61.5" y="15.5" width="27.5" height="22" rx="2.2" fill={PALETTE.furnitureDark} />
        <rect x="63.8" y="17.8" width="23" height="17.4" rx="1.2" fill="#fff6e0" />
        <path d="M75.3 32 C68 27 69 20.4 73 20.4 C74.4 20.4 75.3 21.4 75.3 22.4 C75.3 21.4 76.2 20.4 77.6 20.4 C81.6 20.4 82.6 27 75.3 32 Z" fill="#ef6a8a" />
      </Layer>
    </>
  )
}

/** 紙ふぶき: 友だちが よろこんだ ときに ふだの あたりから ふってくる */
const CONFETTI = [
  { x: 52, c: '#ef6a6a', s: 0.0 },
  { x: 63, c: '#ffd24a', s: 0.12 },
  { x: 71, c: '#5db0e8', s: 0.05 },
  { x: 80, c: '#7fd08a', s: 0.2 },
  { x: 88, c: '#ef6a8a', s: 0.1 },
  { x: 58, c: '#7fd08a', s: 0.28 },
  { x: 76, c: '#ef6a6a', s: 0.33 },
  { x: 45, c: '#ffd24a', s: 0.22 },
] as const

function Confetti({ t }: SceneProps) {
  const show = during(t, CHEER, INK - 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {CONFETTI.map((p, i) => {
        const q = span(t, CHEER + p.s, CHEER + p.s + 1.7)
        return <rect key={i} x={-1.2} y={-0.8} width="2.4" height="1.6" rx="0.4" fill={p.c} transform={`translate(${p.x + Math.sin(q * 8 + i) * 4} ${14 + q * 62}) rotate(${q * 400 + i * 40})`} opacity={1 - q * 0.4} />
      })}
    </g>
  )
}

/** 主役の 女の子。貝を かかえて あるき、台に のせて、よろこぶ */
function girlAt(t: number) {
  const w = walk(t, { from: -14, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 8 })
  const place = { ...w, y: GROUND }
  const hold = holdPose(place, 'chest', SHELL_W * 0.9)
  const k = span(t, PLACE, PLACE + 0.6, easeInOut)
  const shell: readonly [number, number] = [mix(k, 0, 1, hold.at[0], SHELL_AT[0]), mix(k, 0, 1, hold.at[1], SHELL_AT[1]) - Math.sin(k * Math.PI) * 3]
  const grip = (dx: number, dy: number): { readonly to: readonly [number, number] } => ({ to: [shell[0] - SHELL_W * dx, shell[1] + SHELL_W * dy] })
  const gripping = t < LET_GO
  const hang = { swing: 4, bend: 8 }
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const free = mixLimb(hang, { swing: 38, bend: 34 + wave(t, 0.45) * 8 }, cheer)
  const release = span(t, LET_GO, LET_GO + 0.4, easeInOut)
  const gripPose = { leftArm: grip(0.12, 0.08), rightArm: grip(0.1, 0.05) }
  const after = { leftArm: mixLimb(gripPose.leftArm, free, release), rightArm: mixLimb(gripPose.rightArm, free, release) }
  const pose = t < PLACE ? { ...w.pose, ...hold.pose } : { ...w.pose, ...(gripping ? gripPose : after) }
  const face: Expression = t < NOTICE + 0.5 ? 'worried' : t < CHEER ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.2 * during(t, CHEER + 0.2, INK - 0.3, 0.15)
  return { place, pose, face, shell, hop, held: t < LET_GO }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const girlHead = personRig({ ...girl.place, pose: girl.pose }).world.head
  const boyFace: Expression = t < NOTICE ? 'normal' : t < NOTICE + 0.9 ? 'surprised' : t < CHEER ? 'smile' : 'joy'
  const boyUp = mixLimb({ swing: 4, bend: 8 }, { swing: 145, bend: 20 + wave(t, 0.5) * 10 }, span(t, CHEER, CHEER + 0.4, easeOut))
  const boyHop = Math.abs(wave(t - CHEER - 0.15, 0.55)) * 2.6 * during(t, CHEER + 0.2, INK - 0.3, 0.15)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const shellNode = <Shell x={girl.shell[0]} y={girl.shell[1]} />
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room window={null} />
        <Decor t={t} />
        <Stand t={t} />
        {!girl.held && t >= LET_GO && shellNode}
        {t >= WALK - 0.1 && (
          <Person {...girl.place} pose={girl.pose} face={girl.face} look={LOOKS.girl} lift={girl.hop} held={girl.held ? shellNode : undefined} />
        )}
        <Person x={BOY_X} y={GROUND} build="child" height={HEIGHT} facing="left" look={{ ...LOOKS.boy, top: CLOTHES.green.top }} face={boyFace} lift={boyHop} pose={{ leftArm: boyUp, rightArm: boyUp, head: t < NOTICE ? 0 : -4 }} />
        <Notice x={BOY_X} y={GROUND - HEIGHT + 4} r={5.2} show={during(t, NOTICE, NOTICE + 0.8, 0.1)} />
        <Hearts t={t} x={BOY_X - 4} y={GROUND - HEIGHT - 2} show={during(t, CHEER + 0.2, INK - 0.2, 0.25)} />
        <Hearts t={t + 0.4} x={girlHead[0] + 4} y={girlHead[1] - 6} show={during(t, CHEER + 0.4, INK - 0.2, 0.25)} />
        <Confetti t={t} />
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
    { at: 0, label: 'おいわいの かざりが つく', sound: 'pop' },
    { at: WALK, label: '貝を かかえて あるいてくる' },
    { at: NOTICE, label: '友だちが 気づく', sound: 'pop' },
    { at: PLACE, label: 'たからの 貝を 台に のせて おくる' },
    { at: CHEER, label: '大よろこび。おめでとう', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '賀 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
