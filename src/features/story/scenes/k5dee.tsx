/*
 * 差(さ): ひつじの おやこが せくらべ。たかさの ちがいが「差」。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … おやひつじ の あたまの 左右に まがった 2本の つの
 *   3〜6画目   … おやひつじ の ふわふわの 毛の だんだん(上から 肩・せ・おなか・すそ)
 *   4画目      … おやひつじ の くび から むねへ のびる ま中の すじ
 *   7画目(ノ)  … 子ひつじ の せなかから あしへ ななめに(だいたい の 場所)
 *   8画目      … 子ひつじ の 頭の たかさ(せくらべの めじるし)
 *   9画目      … 子ひつじ と おやひつじ の あいだ の すき間
 *   10画目(一) … 2ひきが 立っている 地面
 *   (絵は 現実の 形を 守り、字とは だいたい 同じ 場所・向き で 重なれば よい)
 *
 * ながれ
 *   のはらに おやひつじ が 立つ → 子ひつじ が はねながら かけてくる
 *   → おやを 見あげて びっくり → つまさきで せのび するけど ぜんぜん とどかない(あせ・ためいき)
 *   → たかさの ちがいを しめす 矢じるし が 出て、「こんなに ちがう」と わかる
 *   → 子ひつじ は にっこり、おやは やさしく 見まもる(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「差」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Hearts, PALETTE, Sigh, Sweat, Tuft } from '../sceneFigures'

const CHAR = '差'

/** くぎり の時間(秒) */
const PARENT_IN = 0.1
const LAMB_IN = 0.9
const LAMB_STOP = 2.4
const LOOK_UP = 2.6
const STRETCH = 3.2
const STRETCH_TOP = 4.1
const DROP = 4.5
const MEASURE = 5.1
const GLAD = 6.1
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
/** おやひつじ の こし の x と 大きさ(あたまの てっぺんが y=19、つのの 先が y=12 あたり) */
const PARENT_X = 56
const PARENT_SIZE = 1
/** 子ひつじ の x と 大きさ(おやの はんぶん) */
const LAMB_X = 23
const LAMB_SIZE = 0.52
/** ひつじ(大きさ 1)の あたまの てっぺん の たかさ(地面から) */
const HEAD_TOP = 77

const WOOL = '#fbf7ef'
const WOOL_SHADE = '#e3dccd'
const FACE = '#7d675b'
const FACE_DARK = '#5e4a40'
const HORN = '#d2b077'
const HORN_DARK = '#b08f55'
const LEG = '#5e4a40'
const MARK = '#e8604a'

type SheepFace = 'normal' | 'smile' | 'joy' | 'surprised' | 'strain' | 'sad'

interface SheepProps {
  readonly x: number
  readonly size: number
  readonly face: SheepFace
  /** つまさきで 立って うく 高さ(画面の 単位) */
  readonly lift?: number
  /** くびを のばす 長さ(ひつじ の 大きさ 1 の ときの 単位) */
  readonly neck?: number
  /** あたまを うつむける(+)・見あげる(-) 度 */
  readonly nod?: number
  readonly horns?: boolean
  /** よこへ ゆれる(体の まんなか が じく) */
  readonly tilt?: number
}

/** ひつじ の 顔: 点の目・小さな はな と 口。きもち で かえる */
function SheepFaceParts({ face }: { readonly face: SheepFace }) {
  const eyeY = -67
  const eyes =
    face === 'joy' || face === 'smile' ? (
      <path d={`M-5.2 ${eyeY} q1.6 -1.8 3.2 0 M2 ${eyeY} q1.6 -1.8 3.2 0`} fill="none" stroke="#2e2220" strokeWidth="1" strokeLinecap="round" />
    ) : face === 'strain' ? (
      <path d={`M-5.4 ${eyeY - 1.2} l3.4 1.2 l-3.4 1.2 M5.4 ${eyeY - 1.2} l-3.4 1.2 l3.4 1.2`} fill="none" stroke="#2e2220" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <>
        <circle cx="-3.6" cy={eyeY} r={face === 'surprised' ? 1.9 : 1.4} fill="#2e2220" />
        <circle cx="3.6" cy={eyeY} r={face === 'surprised' ? 1.9 : 1.4} fill="#2e2220" />
        <circle cx="-3.1" cy={eyeY - 0.5} r="0.5" fill="#ffffff" />
        <circle cx="4.1" cy={eyeY - 0.5} r="0.5" fill="#ffffff" />
      </>
    )
  const mouth =
    face === 'joy' ? (
      <path d="M-2.6 -61.4 Q0 -57 2.6 -61.4 Z" fill="#8c3f3a" />
    ) : face === 'smile' ? (
      <path d="M-2.4 -61.2 Q0 -58.6 2.4 -61.2" fill="none" stroke="#2e2220" strokeWidth="0.9" strokeLinecap="round" />
    ) : face === 'sad' ? (
      <path d="M-2.2 -59.6 Q0 -61.8 2.2 -59.6" fill="none" stroke="#2e2220" strokeWidth="0.9" strokeLinecap="round" />
    ) : face === 'surprised' ? (
      <ellipse cx="0" cy="-60" rx="1.4" ry="1.8" fill="#8c3f3a" />
    ) : face === 'strain' ? (
      <path d="M-2.6 -60.6 h5.2" stroke="#2e2220" strokeWidth="0.9" strokeLinecap="round" />
    ) : (
      <path d="M-1.6 -60.6 Q0 -59.4 1.6 -60.6" fill="none" stroke="#2e2220" strokeWidth="0.8" strokeLinecap="round" />
    )
  return (
    <>
      {/* ほっぺ */}
      <ellipse cx="-6.4" cy="-63" rx="1.8" ry="1.1" fill="#e89a8e" opacity="0.7" />
      <ellipse cx="6.4" cy="-63" rx="1.8" ry="1.1" fill="#e89a8e" opacity="0.7" />
      {eyes}
      <ellipse cx="0" cy="-63.6" rx="1.5" ry="1" fill={FACE_DARK} />
      {mouth}
    </>
  )
}

/**
 * 正面を 向いた ひつじ。足もとが (x, GROUND)。大きさ 1 で 頭の てっぺん が 地面から 77。
 * ふわふわの毛は まるい かたまり、顔と 足は 茶いろ。つのは おやだけ。
 */
function Sheep({ x, size, face, lift = 0, neck = 0, nod = 0, horns = false, tilt = 0 }: SheepProps) {
  const headLift = neck
  return (
    <g transform={`translate(${x} ${GROUND - lift}) scale(${size}) rotate(${tilt} 0 0)`}>
      <ellipse cx="0" cy={lift / size + 1.5} rx="23" ry="3.4" fill="#000000" opacity={Math.max(0, 0.12 - lift * 0.01)} />
      {/* あし(つまさきで 立つと のびる) */}
      <rect x="-12" y={-30 - lift / size} width="7" height={30 + lift / size} rx="3" fill={LEG} />
      <rect x="5" y={-30 - lift / size} width="7" height={30 + lift / size} rx="3" fill={LEG} />
      <ellipse cx="-8.5" cy="-0.4" rx="5" ry="2" fill={FACE_DARK} />
      <ellipse cx="8.5" cy="-0.4" rx="5" ry="2" fill={FACE_DARK} />
      {/* ふわふわの毛(かげ → 白 の 2だん) */}
      <g fill={WOOL_SHADE}>
        <circle cx="-17" cy="-38" r="15" />
        <circle cx="17" cy="-38" r="15" />
        <circle cx="0" cy="-34" r="16" />
      </g>
      <g fill={WOOL}>
        <circle cx="-17" cy="-41" r="14" />
        <circle cx="17" cy="-41" r="14" />
        <circle cx="0" cy="-37" r="15.5" />
        <circle cx="-9" cy="-52" r="11" />
        <circle cx="9" cy="-52" r="11" />
        <circle cx="0" cy="-55" r="10" />
      </g>
      {/* くび(のばした とき だけ みえる) */}
      {headLift > 0 && <rect x="-7" y={-60 - headLift} width="14" height={headLift + 12} rx="6" fill={FACE} />}
      <g transform={`translate(0 ${-headLift}) rotate(${nod} 0 -60)`}>
        {horns && (
          <g fill="none" strokeLinecap="round">
            <path d="M-7 -70 Q-17 -73 -18 -82 Q-18 -85 -15.5 -84.5" stroke={HORN_DARK} strokeWidth="4" />
            <path d="M7 -70 Q17 -73 18 -82 Q18 -85 15.5 -84.5" stroke={HORN_DARK} strokeWidth="4" />
            <path d="M-7 -70 Q-17 -73 -18 -82 Q-18 -85 -15.5 -84.5" stroke={HORN} strokeWidth="2.4" />
            <path d="M7 -70 Q17 -73 18 -82 Q18 -85 15.5 -84.5" stroke={HORN} strokeWidth="2.4" />
          </g>
        )}
        {/* みみ */}
        <ellipse cx="-11.5" cy="-67" rx="5.4" ry="2.8" fill={FACE} transform="rotate(20 -11.5 -67)" />
        <ellipse cx="11.5" cy="-67" rx="5.4" ry="2.8" fill={FACE} transform="rotate(-20 11.5 -67)" />
        <ellipse cx="0" cy="-65.5" rx="9.2" ry="10.6" fill={FACE} />
        {/* あたまの 毛 */}
        <circle cx="-3.5" cy="-75" r="4.6" fill={WOOL} />
        <circle cx="3.5" cy="-75" r="4.6" fill={WOOL} />
        <circle cx="0" cy="-77" r="4.2" fill={WOOL} />
        <SheepFaceParts face={face} />
      </g>
    </g>
  )
}

/** 子ひつじ の ぴょん ぴょん(はしる とき に 弾む 高さ) */
function hop(t: number, from: number, to: number): number {
  if (t < from || t >= to) return 0
  return Math.abs(Math.sin(((t - from) / 0.34) * Math.PI)) * 2.6
}

/** 子ひつじ が いる 場所 と かっこう */
function lambAt(t: number) {
  const run = span(t, LAMB_IN, LAMB_STOP, easeOut)
  const x = mix(t, LAMB_IN, LAMB_STOP, -16, LAMB_X, easeOut)
  // せのび: つまさきで うきあがり、くび も のびる。おわると すとんと もどる
  const up = span(t, STRETCH, STRETCH_TOP, easeInOut) * (1 - span(t, DROP, DROP + 0.35, easeOut))
  const shake = t > STRETCH + 0.4 && t < DROP ? wave(t, 0.22) * 1.2 * up : 0
  const glad = span(t, GLAD, GLAD + 0.3)
  const gladHop = t >= GLAD && t < INK - 0.6 ? Math.abs(Math.sin(((t - GLAD) / 0.5) * Math.PI)) * 3 : 0
  const face: SheepFace =
    t < LOOK_UP ? 'smile' : t < STRETCH ? 'surprised' : t < DROP ? 'strain' : t < GLAD ? 'sad' : t < GLAD + 1.9 ? 'joy' : 'smile'
  return {
    x: run < 1 ? x : LAMB_X + shake * 0.3,
    lift: up * 5 + (run < 1 ? hop(t, LAMB_IN, LAMB_STOP) : 0) + gladHop * glad,
    neck: up * 11,
    nod: t < LOOK_UP ? 0 : t < DROP ? -mix(t, LOOK_UP, LOOK_UP + 0.4, 0, 12) : mix(t, DROP, DROP + 0.4, -12, 8) * (1 - span(t, GLAD - 0.2, GLAD + 0.2)),
    tilt: shake,
    face,
  }
}

/** たかさの ちがい を しめす 矢じるし(右はし)。あたまの てっぺん 2つ の あいだ */
function HeightGap({ show, t }: { readonly show: number; readonly t: number }) {
  if (show <= 0) return null
  const top = GROUND - HEAD_TOP * PARENT_SIZE
  const low = GROUND - HEAD_TOP * LAMB_SIZE
  const x = 98
  const pulse = 1 + wave(t, 0.9) * 0.04
  const grow = show
  const mid = (top + low) / 2
  const half = ((low - top) / 2) * grow
  return (
    <g opacity={Math.min(1, show * 1.5)} stroke={MARK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${x} ${mid}) scale(${pulse}) translate(${-x} ${-mid})`}>
      <path d={`M${x} ${mid - half} V${mid + half}`} />
      <path d={`M${x - 2.6} ${mid - half + 3.6} L${x} ${mid - half} L${x + 2.6} ${mid - half + 3.6}`} />
      <path d={`M${x - 2.6} ${mid + half - 3.6} L${x} ${mid + half} L${x + 2.6} ${mid + half - 3.6}`} />
      <path d={`M${x - 3.6} ${top} H${x + 3.6}`} opacity={grow} />
      <path d={`M${x - 3.6} ${low} H${x + 3.6}`} opacity={grow} />
    </g>
  )
}

/** はなの まわりを ちょうちょ が ひらひら(にぎやかし) */
function Flutter({ t }: SceneProps) {
  const p = span(t, 1.6, INK - 0.4)
  if (p <= 0) return null
  return <Butterfly x={104 - p * 26 + Math.sin(p * 11) * 4} y={84 - Math.sin(p * Math.PI) * 8 + Math.cos(p * 9) * 3} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const lamb = lambAt(t)
  // おやは さいしょ ぽん と あらわれ、子を やさしく 見おろす
  const enter = span(t, PARENT_IN, PARENT_IN + 0.6, backOut)
  const parentFace: SheepFace = t < MEASURE ? 'normal' : 'smile'
  const parentNod = mix(t, LOOK_UP, LOOK_UP + 0.5, 0, 7) * (t < GLAD + 2 ? 1 : 0.6)
  const lambTop = GROUND - HEAD_TOP * LAMB_SIZE - lamb.lift - lamb.neck * LAMB_SIZE
  const lambHeadX = lamb.x
  // おやの 頭の たかさ も おなじ 計算
  const parentHeadY = GROUND - 62 * PARENT_SIZE
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[96, 14, 0.7]]} sun={[14, 13]} tufts={[10, 48, 88]} />
        <Tuft x={78} y={96.5} color={PALETTE.leafDark} size={0.9} />
        <Flutter t={t} />
        <Layer opacity={Math.min(1, enter * 1.6)} scaleY={0.92 + 0.08 * Math.min(1, enter)} origin={[PARENT_X, GROUND]}>
          <Sheep x={PARENT_X} size={PARENT_SIZE} face={parentFace} horns nod={parentNod} tilt={wave(t, 4) * 0.6} />
        </Layer>
        {t > LAMB_IN - 0.1 && <Sheep x={lamb.x} size={LAMB_SIZE} face={lamb.face} lift={lamb.lift} neck={lamb.neck} nod={lamb.nod} tilt={lamb.tilt} />}
        <Sweat t={t} x={lambHeadX + 8} y={lambTop + 6} show={during(t, STRETCH + 0.5, DROP + 0.1, 0.2)} dir={1} />
        <Sigh x={lambHeadX + 6} y={GROUND - 28} p={span(t, DROP + 0.1, MEASURE, easeOut)} show={during(t, DROP + 0.1, MEASURE, 0.2)} dir={1} />
        <HeightGap show={span(t, MEASURE, MEASURE + 0.7, easeOut) * (1 - span(t, INK - 0.5, INK, easeOut))} t={t} />
        <Hearts t={t} x={PARENT_X - 22} y={parentHeadY - 16} show={during(t, GLAD + 0.2, INK - 0.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'のはらに おやひつじ が 立つ', sound: 'pop' },
    { at: LAMB_IN, label: '子ひつじ が はねて かけてくる' },
    { at: STRETCH, label: 'つまさきで せのび。でも とどかない' },
    { at: MEASURE, label: 'たかさの ちがい が 「差」', sound: 'pop' },
    { at: GLAD, label: '子ひつじ は にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '差 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
