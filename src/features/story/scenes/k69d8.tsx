/*
 * 様(さま): 木の 下で、ひつじさまが 水を ごくごく のむ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 木の よこに のびた えだ
 *   2画目(丨)    … 木の みき
 *   3・4画目     … 左右に のびた えだ
 *   5〜14画目    … 「羊」と「水」。ひつじ(つの・わた毛の せなか)と、のんで いる 水
 *                  (ひつじ は 本ものの 形の まま 描く。字の 画とは だいたい 同じ あたり に おく)
 *
 * ながれ
 *   木が そだち、そばに 池が できる → あつくて のどが からから の ひつじ が、ふらふら あるいてくる
 *   → 池に 気づいて「はっ」→ 首を さげて、ごくごく のむ(のどが うごく、水の わ が ひろがる)
 *   → ぷはーっ と 顔を あげて、のんびり ごきげん → ほね が ひかって、絵が うすくなり、字「様」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, Notice, PALETTE, Pond, Sigh, Sweat } from '../sceneFigures'

const CHAR = '様'

/** くぎり の時間(秒) */
const COME = 1.0
const STOP = 3.0
/** 池に 気づく */
const NOTICE = 3.2
/** 首を さげる */
const LOWER = 3.9
/** のみはじめ・のみおわり */
const DRINK = 4.6
const LIFT = 7.4
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 94
/** ひつじ(とまって いる とき)の かた の 場所。ここから 首が のびる */
const SHOULDER: readonly [number, number] = [68, 70]
const NECK = 13
/** 立った ときの 池 */
const POND: readonly [number, number] = [55, 93.6]

const WOOL = '#f7eedc'
const WOOL_SHADE = '#dccfb6'
const FACE = '#f2dcc2'
const FACE_DARK = '#dcb892'
const HORN = '#c9a36a'
const HOOF = '#5a4a40'
const TONGUE = '#f06f7f'

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="30" cy="98" rx={21 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[30, 97]}>
        <path d="M22 98 Q27.5 92 26 84 L34.4 84 Q33 92 39 98 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M28 56 q1.6 5 0 11 M32.8 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[30, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
      </Layer>
      {/* えだの先の 小さな しげみ */}
      <Layer scale={leaves} origin={[30, 38]} rotate={sway * 0.6}>
        <circle cx="12.6" cy="75" r="5" fill={PALETTE.leafDark} />
        <circle cx="14.4" cy="72.4" r="3.6" fill={PALETTE.leaf} />
        <circle cx="43.4" cy="58.4" r="4.4" fill={PALETTE.leafDark} />
        <circle cx="42" cy="56" r="3.2" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={28} y={18} r={29} grow={span(t, 0.5, 1)} sway={sway} fruit />
    </>
  )
}

type Mood = 'tired' | 'alert' | 'drink' | 'happy'

/** ひつじ の 首の かくど(度。0 = まっすぐ 左、+ が 上、- が 下) */
function neckAngle(t: number): number {
  const tired = -12
  if (t < NOTICE) return tired
  if (t < LOWER) return mix(t, NOTICE, NOTICE + 0.35, tired, 36, easeOut)
  if (t < LIFT) {
    const down = mix(t, LOWER, DRINK, 36, -68, easeInOut)
    // のんでいる 間は ごくごく で 小さく うなずく
    return down + (t > DRINK ? Math.sin((t - DRINK) * 9) * 2.2 : 0)
  }
  return mix(t, LIFT, LIFT + 0.6, -68, 28, easeOut)
}

function moodAt(t: number): Mood {
  if (t < NOTICE) return 'tired'
  if (t < LOWER + 0.4) return 'alert'
  if (t < LIFT) return 'drink'
  return 'happy'
}

/** 左むき の あたま。原点 が あたまの まんなか、つのと 耳は うしろ(右) */
function SheepHead({ mood, t }: { readonly mood: Mood; readonly t: number }) {
  const pant = mood === 'tired' ? 0.6 + 0.4 * wave(t, 0.35) : 0
  return (
    <>
      {/* つの(くるっと まいた) */}
      <path d="M2 -3.6 q5 -4.6 7.6 0 q1.6 4.4 -2.4 5" fill="none" stroke={HORN} strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="3.4" cy="0.2" rx="3.8" ry="1.9" transform="rotate(32 3.4 0.2)" fill={FACE_DARK} />
      <ellipse cx="0" cy="0" rx="6.2" ry="5.2" fill={FACE} />
      <ellipse cx="-5.2" cy="1.8" rx="3.8" ry="3.1" fill={FACE} />
      {/* あたまの わた毛 */}
      <circle cx="-0.6" cy="-4.8" r="2.4" fill={WOOL} />
      <circle cx="2" cy="-5" r="2.2" fill={WOOL} />
      <ellipse cx="-8.2" cy="1.2" rx="1.1" ry="0.8" fill="#6b4a42" />
      <circle cx="0.8" cy="2.2" r="1.3" fill={PALETTE.cheek} opacity="0.6" />
      {mood === 'tired' && (
        <>
          <path d="M-3.4 -1.4 q1.4 1.3 2.8 0 M-3.8 -3 l3 0.8" fill="none" stroke={PALETTE.eye} strokeWidth="0.8" strokeLinecap="round" />
          <path d="M-8 3.4 q3 1 6 0" fill="none" stroke="#6b4a42" strokeWidth="0.7" strokeLinecap="round" />
          {/* あつくて ベロ を だして はあはあ */}
          <ellipse cx="-5.4" cy={5.2 + pant * 0.8} rx="1.3" ry={1.8 + pant * 1.2} fill={TONGUE} />
        </>
      )}
      {mood === 'alert' && (
        <>
          <circle cx="-2" cy="-1.2" r="1.35" fill={PALETTE.eye} />
          <circle cx="-1.6" cy="-1.7" r="0.45" fill="#ffffff" />
          <path d="M-8 3.4 q3 0.6 6 0" fill="none" stroke="#6b4a42" strokeWidth="0.7" strokeLinecap="round" />
        </>
      )}
      {mood === 'drink' && (
        <>
          <path d="M-3.4 -0.8 q1.4 -1.5 2.8 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
          <ellipse cx="-6.4" cy="4" rx="2.2" ry={0.6 + Math.abs(Math.sin(t * 9)) * 0.7} fill={TONGUE} />
        </>
      )}
      {mood === 'happy' && (
        <>
          <path d="M-3.4 -0.8 q1.4 -1.5 2.8 0" fill="none" stroke={PALETTE.eye} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M-8 3 q3 2.4 6 0" fill="none" stroke="#6b4a42" strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

/** あしを 1本。つけね(こし・かた)を じくに ふる */
function Leg({ x, swing, shade }: { readonly x: number; readonly swing: number; readonly shade: boolean }) {
  return (
    <Layer rotate={swing} origin={[x, 78]}>
      <rect x={x - 2} y="78" width="4" height={GROUND - 78} rx="1.4" fill={shade ? WOOL_SHADE : WOOL} stroke={shade ? '#cfc2aa' : '#e3d9c6'} strokeWidth="0.4" />
      <rect x={x - 2} y={GROUND - 3.2} width="4" height="3.2" rx="1.2" fill={HOOF} />
    </Layer>
  )
}

/** 主役の ひつじ。左むき。つかれて 来る → 気づく → のむ → ぷはー */
function Sheep({ t }: SceneProps) {
  const walkP = span(t, COME, STOP)
  const dx = mix(t, COME, STOP, 46, 0, easeOut)
  // あるく ときだけ あしを ふる。とまる ころには まっすぐ(足が すべらない ように、道のりで ふる)
  const amp = walkP > 0 && walkP < 1 ? Math.min(1, (1 - walkP) * 3.5) * Math.min(1, walkP * 10) : 0
  const phase = dx * 0.55
  const swing = Math.sin(phase) * 24 * amp
  const bob = Math.abs(Math.sin(phase)) * 0.5 * amp
  const a = neckAngle(t)
  const rad = (a * Math.PI) / 180
  const sx = SHOULDER[0] + dx
  const sy = SHOULDER[1] - bob
  const hx = sx - Math.cos(rad) * NECK
  const hy = sy - Math.sin(rad) * NECK
  const headTurn = -15 + (a - 30) * 0.63
  const mood = moodAt(t)
  // のんでいる 間、のどの ふくらみ が 首を おりていく
  const gulp = mood === 'drink' && t > DRINK ? (t - DRINK) * 2.4 % 1 : -1
  return (
    <Layer x={dx} y={-bob}>
      <ellipse cx="80" cy={GROUND + 1.6} rx="22" ry="2.4" fill="#000000" opacity="0.1" />
      {/* むこうがわ の あし */}
      <Leg x={74} swing={-swing} shade />
      <Leg x={90} swing={swing} shade />
      {/* わた毛の からだ */}
      <ellipse cx="80" cy="73.5" rx="19" ry="11.5" fill={WOOL_SHADE} />
      <ellipse cx="80" cy="72" rx="18.5" ry="11" fill={WOOL} />
      {[67, 73.5, 80, 86.5, 92.5].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 === 0 ? 63.6 : 62.4} r={i === 2 ? 7.4 : 6.8} fill={WOOL} />
      ))}
      <circle cx="98.4" cy="68" r="3.4" fill={WOOL} />
      {/* 首と あたま */}
      <path d={`M${sx} ${sy} L${hx.toFixed(2)} ${hy.toFixed(2)}`} stroke={WOOL} strokeWidth="9" strokeLinecap="round" />
      {gulp >= 0 && <circle cx={hx + (sx - hx) * gulp} cy={hy + (sy - hy) * gulp} r={2.4 * Math.sin(gulp * Math.PI) + 0.2} fill={WOOL_SHADE} />}
      <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) rotate(${headTurn.toFixed(1)})`}>
        <SheepHead mood={mood} t={t} />
      </g>
      {/* てまえ の あし */}
      <Leg x={69} swing={swing} shade={false} />
      <Leg x={85} swing={-swing} shade={false} />
    </Layer>
  )
}

/** あたまの 場所(気持ち の しるし を 出す とき の めやす) */
function headAt(t: number): readonly [number, number] {
  const dx = mix(t, COME, STOP, 46, 0, easeOut)
  const rad = (neckAngle(t) * Math.PI) / 180
  return [SHOULDER[0] + dx - Math.cos(rad) * NECK, SHOULDER[1] - Math.sin(rad) * NECK]
}

/** のんでいる 口もと から ひろがる 水の わ と、とびちる しずく */
function Ripples({ t }: SceneProps) {
  const show = during(t, DRINK - 0.1, LIFT + 0.1, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8">
      {[0, 0.5].map((offset) => {
        const p = (((t - DRINK) * 1.6 + offset) % 1 + 1) % 1
        return <ellipse key={offset} cx="62.6" cy="91.4" rx={1.5 + p * 9} ry={0.5 + p * 2.2} opacity={1 - p} />
      })}
    </g>
  )
}

/** 顔を あげた とき、口から ぽたぽた しずくが おちる */
function Drips({ t }: SceneProps) {
  const p = span(t, LIFT + 0.1, LIFT + 0.8)
  if (p <= 0 || p >= 1) return null
  const [hx, hy] = headAt(t)
  return (
    <g fill={PALETTE.water}>
      <circle cx={hx - 6.5} cy={hy + 4 + p * p * 22} r={0.9} opacity={1 - p} />
      <circle cx={hx - 4.5} cy={hy + 5 + Math.max(0, p - 0.2) * Math.max(0, p - 0.2) * 24} r={0.7} opacity={1 - p} />
    </g>
  )
}

/** ひとやすみ の 間に、小鳥が えだに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, DRINK, DRINK + 1.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 104} y={4 + arrive * 31 - Math.sin(arrive * Math.PI) * 9 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing={landed ? 'right' : 'left'} />
}

/** 葉が 1まい ひらひら おちる */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 2.0, 5.4)
  if (p <= 0 || p >= 1) return null
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${40 + p * 6 + Math.sin(p * 9) * 4} ${22 + p * 66}) rotate(${Math.sin(p * 9) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const [hx, hy] = headAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 14]} />
        <Pond t={t} x={POND[0]} y={POND[1]} rx={13} ry={4.6} fill={span(t, 0.4, 1.1, easeOut)} ripple={t < DRINK ? 1 : 0.4} />
        <Tree t={t} />
        <Songbird t={t} />
        <FallingLeaf t={t} />
        <Sheep t={t} />
        <Ripples t={t} />
        <Drips t={t} />
        <Sweat t={t} x={hx - 1} y={hy - 9} show={during(t, COME + 0.2, NOTICE, 0.25)} />
        <Notice x={hx} y={hy} r={7} show={during(t, NOTICE, LOWER + 0.1, 0.1)} />
        <Sigh x={hx - 8} y={hy - 2} p={span(t, LIFT + 0.3, LIFT + 1.2, easeOut)} show={during(t, LIFT + 0.3, LIFT + 1.2, 0.2)} />
        <Hearts t={t} x={hx + 2} y={hy - 10} show={during(t, LIFT + 0.8, INK + 0.3, 0.3)} />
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
    { at: 0, label: '木が そだち、池が できる', sound: 'pop' },
    { at: COME, label: 'あつくて のどが からから の ひつじ が くる' },
    { at: NOTICE, label: '池に 気づく', sound: 'pop' },
    { at: DRINK, label: 'ごくごく 水を のむ' },
    { at: LIFT, label: 'ぷはー と ごきげん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '様 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
