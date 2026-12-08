/*
 * 収(おさめる): 秋の たんぼで、子どもが かった いねを 手で ひとまとめに して たばねる。(とって しまう「しゅうかく」)
 *
 * ほね(画と絵の対応)  ※ 人も いねも 本物の大きさ。字とは「だいたい 同じ 場所・同じ 向き」
 *   1画目(丨)  … たばねた いねの たば(まんなかの 太い くき)
 *   2画目(乚)  … たばの よこへ たれた いねの ほ(おもたい 穂)
 *   3・4画目   … たばを つかむ 子どもの 手 と からだ(又 = 手)
 *
 * ながれ
 *   かりとった いねが ばらばらに たっている → つかれた子が あるいてきて、たくさん あって こまる
 *   → りょうてで いねを かきあつめる → ぐっと ちからを 入れて、わらで ぎゅっと しばる
 *   → ひとまとまりに なって、子は 大よろこび(うしろの くらに しまう日が たのしみ)
 *   → ほね が ひかって、絵が うすくなり、字「収」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, Sweat, walk, type Expression, type Limb, type LimbAngles, type LimbTarget } from '../sceneFigures'

const CHAR = '収'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.5
/** いねを かきあつめる */
const GATHER = 3.1
const GATHER_END = 4.7
/** わらで しばる */
const TIE = 4.9
const TIED = 5.9
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 96
/** たばの まんなかの x と、子どもの 立つ x */
const SHEAF_X = 35
const KID_X = 52
/** わらで しばる 高さ */
const TIE_Y = 70
/** たばの 上(穂の はじまり) */
const EAR_Y = 42

/** 7本の いね。i = 0..6、まんなかが 3 */
const STALKS = [0, 1, 2, 3, 4, 5, 6] as const
const GOLD = '#e8b83c'
const GOLD_DARK = '#c8962a'
const GOLD_LIGHT = '#f4d36a'
const STRAW = '#a67c3d'

/** ばらばらの いね 1本。k = 0(ばらばら)→ 1(たば)。ねもとは 地面から うごかない */
function Stalk({ i, k, sway }: { readonly i: number; readonly k: number; readonly sway: number }) {
  const d = i - 3
  const baseX = SHEAF_X + d * (6 - 3.6 * k)
  // しばる まえは 外へ たおれ、たばに なると しばった ところで ぎゅっと あつまる
  const midX = baseX + (d * 1.6 + sway) * (1 - k) + d * 0.5 * k
  const tieX = SHEAF_X + d * (0.6)
  const topX = mix(k, 0, 1, SHEAF_X + d * 8 + sway * 2, SHEAF_X + d * 2.3)
  const topY = mix(k, 0, 1, EAR_Y + 14 - Math.abs(d) * 1.5, EAR_Y + Math.abs(d) * 1.2)
  const bendX = mix(k, 0, 1, midX, tieX)
  const bendY = mix(k, 0, 1, 74, TIE_Y)
  // 穂は おもくて、さきが かるく おじぎ する
  const droop = d === 0 ? 1.6 : Math.sign(d) * 2.4
  return (
    <g>
      <path d={`M${baseX} ${GROUND} Q${bendX} ${bendY} ${topX} ${topY}`} fill="none" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M${topX} ${topY} q${droop * 0.5} -3 ${droop} -5.4`} fill="none" stroke={GOLD_DARK} strokeWidth="2.3" strokeLinecap="round" />
      <path d={`M${topX + droop * 0.5} ${topY - 2.2} l${droop * 0.5} -1.2`} fill="none" stroke={GOLD_LIGHT} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** かった いね と、できた たば */
function Sheaf({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.8, backOut)
  const k = span(t, GATHER, GATHER_END, easeInOut)
  const sway = wave(t, 2.6) * 1.2 * (1 - k)
  const bind = span(t, TIE + 0.2, TIED, easeOut)
  const pop = Math.sin(span(t, TIED, TIED + 0.5) * Math.PI) * 0.05
  return (
    <Layer scale={Math.max(0, appear) * (1 + pop)} origin={[SHEAF_X, GROUND]}>
      {STALKS.map((i) => (
        <Stalk key={i} i={i} k={k} sway={sway} />
      ))}
      {/* わらの ひも: しばると ぐるっと まわって むすびめ ができる */}
      {bind > 0 && (
        <g>
          <path d={`M${SHEAF_X - 4.2} ${TIE_Y + 0.4} Q${SHEAF_X} ${TIE_Y + 2.2} ${SHEAF_X + 4.2 * bind} ${TIE_Y - 0.4}`} fill="none" stroke={STRAW} strokeWidth="2" strokeLinecap="round" />
          <circle cx={SHEAF_X + 4.2} cy={TIE_Y - 0.4} r={1.5 * bind} fill={STRAW} />
          <path d={`M${SHEAF_X + 4.2} ${TIE_Y} l2.4 3 M${SHEAF_X + 4.2} ${TIE_Y} l-0.4 3.6`} fill="none" stroke={STRAW} strokeWidth="1" strokeLinecap="round" opacity={bind} />
        </g>
      )}
    </Layer>
  )
}

/** うしろの 田んぼ: まだ かって いない いね。左の 一ぶ は かりとって 切りかぶ だけ */
function FieldBack({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const clumps: number[] = []
  for (let x = 4; x <= 106; x += 7) {
    if (x > 18 && x < 54) continue
    clumps.push(x)
  }
  return (
    <Layer scaleY={Math.max(0, grow)} origin={[54, 90]}>
      {clumps.map((x, n) => {
        const s = wave(t + n * 0.37, 2.8) * 0.9
        return (
          <g key={x}>
            <path d={`M${x - 3} 90 Q${x - 1 + s} 80 ${x - 3.4 + s * 1.5} 74 M${x} 90 Q${x + s} 79 ${x + s * 1.5} 72 M${x + 3} 90 Q${x + 1 + s} 80 ${x + 3.4 + s * 1.5} 74`} fill="none" stroke={GOLD} strokeWidth="1.5" strokeLinecap="round" />
            <path d={`M${x - 3.4 + s * 1.5} 74 q-0.4 -2 -1.6 -3 M${x + s * 1.5} 72 q0.2 -2.4 -0.8 -3.6 M${x + 3.4 + s * 1.5} 74 q0.6 -2 -0.2 -3.4`} fill="none" stroke={GOLD_DARK} strokeWidth="2.1" strokeLinecap="round" />
          </g>
        )
      })}
      {/* かりあと の きりかぶ */}
      {[24, 30, 40, 46, 50].map((x) => (
        <path key={x} d={`M${x} 91 v-2.4`} stroke={GOLD_DARK} strokeWidth="1.2" strokeLinecap="round" />
      ))}
    </Layer>
  )
}

/** みぎはしの くら(いねを しまう ところ)。ちいさく、とおくに */
function Storehouse({ t }: SceneProps) {
  const show = span(t, 0.2, 0.9, easeOut)
  const glow = during(t, TIED + 0.2, INK, 0.3) * 0.5
  return (
    <Layer opacity={show}>
      <rect x="90" y="66" width="18" height="22" rx="0.8" fill="#f1e6d0" />
      <path d="M88 67 L99 56 L110 67 Z" fill="#7a5a48" />
      <rect x="95.5" y="75" width="7" height="13" rx="0.8" fill="#8c5b3c" />
      <path d="M99 75 v13" stroke="#6a4430" strokeWidth="0.6" />
      <rect x="95.5" y="75" width="7" height="13" rx="0.8" fill="#ffd24a" opacity={glow} />
    </Layer>
  )
}

/** 子どもの うで。「たらす → かきあつめる → しばる → よろこぶ」 */
function kidArms(t: number): { readonly leftArm: Limb; readonly rightArm: Limb } {
  const hang: LimbAngles = { swing: 3, bend: 8 }
  // よこむき(左むき)では 右手が てまえ。ひだり手が おくがわ
  const sweepNear = span(t, GATHER - 0.4, GATHER, easeOut)
  const gather = span(t, GATHER, GATHER_END, easeInOut)
  const wob = wave(t, 0.5)
  const nearLow: LimbTarget = { to: [41, 88 - 14 * gather + wob * 1.5 * (1 - gather)] }
  const farMid: LimbTarget = { to: [40, 60 + 8 * gather - wob * 1.5 * (1 - gather)] }
  // しばる: りょうてで わらを 引いて むすぶ。こまかく うごく
  const tie = span(t, TIE, TIE + 0.3)
  const pull = wave(t - TIE, 0.34) * 1.6 * during(t, TIE, TIED, 0.1)
  const nearTie: LimbTarget = { to: [SHEAF_X + 3.5 + pull, TIE_Y + 3] }
  const farTie: LimbTarget = { to: [SHEAF_X + 2 - pull, TIE_Y - 1] }
  // しばりおわり: うでを うしろへ ふって ぴょんぴょん
  const cheer = span(t, TIED + 0.1, TIED + 0.7, backOut)
  const up: LimbAngles = { swing: -34, bend: 22 }
  const nearUp: LimbAngles = { ...up, swing: -34 + wave(t, 0.5) * 8 }
  const farUp: LimbAngles = { ...up, swing: -42 - wave(t, 0.5) * 8 }
  const nearA = mixLimb(mixLimb(hang, nearLow, sweepNear), nearTie, tie)
  const farA = mixLimb(mixLimb(hang, farMid, sweepNear), farTie, tie)
  return { rightArm: mixLimb(nearA, nearUp, cheer), leftArm: mixLimb(farA, farUp, cheer) }
}

/** 主役の 子ども */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 128, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: 44, armSwing: 16 })
  const arrived = t >= ARRIVE
  const arms = kidArms(t)
  const cheering = t >= TIED + 0.1
  const hop = cheering ? Math.abs(wave(t - TIED - 0.3, 0.6)) * 3 * during(t, TIED + 0.3, INK - 0.2, 0.15) : 0
  const face: Expression = t < ARRIVE ? 'normal' : t < GATHER - 0.3 ? 'surprised' : t < TIE ? 'worried' : t < TIED ? 'strain' : 'joy'
  const lean = arrived && t < TIED ? 5 * span(t, GATHER - 0.4, GATHER) * (1 - span(t, TIE, TIE + 0.3)) : 0
  const pose = arrived ? { ...w.pose, ...arms, torso: 6 * (t < TIED ? 1 : 0), head: t < TIE ? 6 : 0 } : w.pose
  return <Person {...w} y={GROUND} lean={-lean} lift={hop} look={{ ...LOOKS.boy, top: '#e0613c' }} face={face} gaze={0} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // あきの そら を とぶ 小鳥(にぎやかし)
  const fly = span(t, 0.5, 4.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={1} sun={[96, 30]} />
        <FieldBack t={t} />
        <Storehouse t={t} />
        <Sheaf t={t} />
        <Kid t={t} />
        <Sweat t={t} x={KID_X - 8} y={56} show={during(t, GATHER, TIE - 0.1, 0.2)} dir={-1} />
        <Bird x={118 - fly * 140} y={14 + Math.sin(fly * 6) * 3} t={t} flying facing="left" />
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
    { at: 0, label: '秋の たんぼ。かった いねが ばらばら', sound: 'pop' },
    { at: WALK, label: '子どもが あるいてくる' },
    { at: GATHER, label: 'りょうてで いねを かきあつめる' },
    { at: TIE, label: 'わらで ぎゅっと しばる', sound: 'pop' },
    { at: TIED + 0.1, label: 'ひとまとまりに なって 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '収 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
