/*
 * 奏(かなでる): おまつりの ひ、すずの ついた ぼうを ふって、おどりながら ならす。
 *
 * ほね(画と絵の対応) ※ 字は 分けない。絵 ぜんたい が 字の 形に そろう
 *   1・2・3画目(三) … ちょうちんを つるした 3本の ひも・やぐらの よこ木 に あたる 高さ(上の ほう)
 *   4・5画目(人)    … 子どもの ひろげた りょううで と、ぼうを ふる うで
 *   6・7画目(二)    … すずの 音の はね(上) と、子どもの こし の あたり
 *   8・9画目(ノ ヽ)  … 子どもの 左右に ひらいた あし
 *   (ほんとうの 絵は 正しい形を 守り、だいたい 同じ 場所・同じ 向き に 重なれば よい)
 *
 * ながれ
 *   ちょうちんが ともる おまつりの ゆうぐれ
 *   → 女の子が すずの ついた ぼうを もって、ちょっと はずかしそうに あるいてくる
 *   → ぼうを ちょっと ふると、しゃん! と すず が なって びっくり
 *   → たのしく なって、ふりながら おどりだす(音符が ふわふわ)
 *   → ほね が ひかって、絵が うすくなり、字「奏」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。ぼうは tools(stick)、すずは ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, toolEnds, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '奏'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const TURN = 2.7
/** はじめて ぼうを ふる(しゃん!) */
const SHAKE = 3.7
/** おどりだす */
const DANCE = 4.5
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_X = 54.5
const KID_HEIGHT = 50
/** ぼうの 長さ(手 から さき まで ほぼ 同じ) */
const STAFF_LENGTH = 34

const LANTERN_RED = '#e5543b'
const LANTERN_GLOW = '#ffd98a'
const BELL = '#ffc93c'
const BELL_DARK = '#d99a14'
const RIBBON = '#e5463b'
const NOTE = '#f07f9e'

type Pt = readonly [number, number]

/** ちょうちんを つるした ひも と ちょうちん。ひもは 少し たるむ */
function Lanterns({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.8, backOut)
  const glow = 0.55 + 0.45 * span(t, 0.5, 1.4) + wave(t, 1.3) * 0.04
  const spots: readonly Pt[] = [[12, 9], [30, 13], [48, 15], [66, 15], [84, 13], [100, 9]]
  return (
    <Layer opacity={span(t, 0, 0.3)}>
      <path d="M-2 5 Q54 25 111 5" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.7" />
      {spots.map(([x, y], i) => (
        <Layer key={x} scale={Math.max(0, pop)} origin={[x, y - 3]} rotate={wave(t, 2.4, i * 0.2) * 3}>
          <circle cx={x} cy={y + 4} r={8} fill={LANTERN_GLOW} opacity={glow * 0.35} />
          <rect x={x - 1.2} y={y - 3} width="2.4" height="1.6" rx="0.5" fill={PALETTE.barkDark} />
          <ellipse cx={x} cy={y + 3.6} rx="4.4" ry="5.2" fill={LANTERN_RED} />
          <ellipse cx={x} cy={y + 3.6} rx="2.4" ry="5.0" fill="#f5775a" opacity="0.7" />
          <rect x={x - 2.4} y={y + 8} width="4.8" height="1.4" rx="0.5" fill={PALETTE.barkDark} />
          <path d={`M${x - 4.2} ${y + 1.2} Q${x} ${y} ${x + 4.2} ${y + 1.2} M${x - 4.2} ${y + 6} Q${x} ${y + 7.2} ${x + 4.2} ${y + 6}`} fill="none" stroke="#b83a26" strokeWidth="0.5" />
        </Layer>
      ))}
    </Layer>
  )
}

/** すずの ついた ぼう の さき: 3つの すず と 赤い りぼん(ふると ゆれる) */
function Bells({ at, angle, jingle }: { readonly at: Pt; readonly angle: number; readonly jingle: number }) {
  const sway = jingle
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${angle + 90})`}>
      <path d={`M0.4 1 Q${3.5 + sway} 0.4 ${6.5 + sway * 1.5} 3.2 Q${8.5 + sway * 1.5} 4.6 ${10.5 + sway} 3.4`} fill="none" stroke={RIBBON} strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M-0.4 1 Q${-3.5 + sway} 0.6 ${-6 + sway * 1.5} 3.8`} fill="none" stroke="#f5775a" strokeWidth="1.1" strokeLinecap="round" />
      {[[-1, -3.2], [0, -4.4], [1, -3.2]].map(([k, y]) => (
        <g key={k} transform={`translate(${k * 3.2 + sway * 0.3} ${y})`}>
          <circle r="2.1" fill={BELL} />
          <circle cx="-0.7" cy="-0.7" r="0.7" fill="#fff0a8" />
          <path d="M-1.6 0.4 H1.6" stroke={BELL_DARK} strokeWidth="0.4" />
        </g>
      ))}
    </g>
  )
}

/** 「しゃん」の 音: すず の まわりに ひろがる 小さな 線 */
function RingMarks({ at, show, t }: { readonly at: Pt; readonly show: number; readonly t: number }) {
  if (show <= 0) return null
  const grow = 0.6 + 0.4 * Math.abs(wave(t, 0.5))
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round" fill="none">
      {[-150, -110, -70, -30].map((deg) => {
        const r = (deg * Math.PI) / 180
        const p0: Pt = [at[0] + Math.cos(r) * 6 * grow, at[1] + Math.sin(r) * 6 * grow]
        const p1: Pt = [at[0] + Math.cos(r) * 9.5 * grow, at[1] + Math.sin(r) * 9.5 * grow]
        return <path key={deg} d={`M${p0[0].toFixed(2)} ${p0[1].toFixed(2)} L${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`} />
      })}
    </g>
  )
}

/** おどりの 間、音符が ふわふわ のぼる */
function Notes({ t }: SceneProps) {
  return (
    <>
      {[0, 0.9, 1.8].map((offset, i) => {
        const p = ((t - DANCE + offset) % 2.7) / 2.7
        if (t < DANCE || t > INK - 0.2 || p < 0) return null
        const x = (i === 1 ? 82 : i === 2 ? 22 : 74) + Math.sin(p * 6 + i) * 3
        const y = 62 - p * 30
        return (
          <g key={offset} opacity={Math.sin(p * Math.PI)} fill={NOTE} stroke={NOTE} strokeWidth="0.8">
            <path d={`M${x} ${y} v-5.4 l2.8 -0.9 v4.6`} fill="none" />
            <ellipse cx={x - 0.9} cy={y} rx="1.4" ry="1" stroke="none" />
            <ellipse cx={x + 1.9} cy={y - 0.9} rx="1.4" ry="1" stroke="none" />
          </g>
        )
      })}
    </>
  )
}

/** 子どもの 場所・かっこう・ぼうの むき */
function kidAt(t: number): PersonProps & { readonly staffAngle: number; readonly jingle: number; readonly shaking: number } {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: TURN - 0.05, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  // ぼうを ふる つよさ: しゃん! の ところで ぱっと あがり、おどりの あいだは ずっと
  const shaking = Math.max(span(t, SHAKE - 0.25, SHAKE + 0.1, easeOut) * (1 - span(t, SHAKE + 0.4, DANCE - 0.1)), span(t, DANCE - 0.1, DANCE + 0.3))
  const dancing = span(t, DANCE, DANCE + 0.3)
  const beat = wave(t, 0.5)
  const hold: Limb = { swing: 14, bend: 12 }
  const raised: Limb = { swing: 118 + beat * 22 * shaking, bend: 26 }
  const staffArm = mixLimb(hold, raised, span(t, SHAKE - 0.4, SHAKE - 0.1, easeInOut))
  const otherArm: Limb = { swing: 6 + 66 * dancing + wave(t, 0.5, 0.25) * 18 * dancing, bend: 10 + 12 * dancing }
  const shy = t < SHAKE - 0.4
  const bounce = Math.abs(wave(t, 0.5)) * 2.6 * dancing
  const face = t >= DANCE ? 'joy' : t >= SHAKE - 0.05 ? 'surprised' : 'worried'
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.girl,
    lift: bounce,
    face,
    // さいしょ は ぼうを 見つめる。しゃん! の あとは まえを 見る
    gazeY: shy ? 0.8 : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + wave(t, 0.5, 0.2) * 16 * dancing,
    pose:
      t < TURN
        ? { ...walking.pose, rightArm: { swing: 14, bend: 12 } }
        : {
            rightArm: staffArm,
            leftArm: otherArm,
            // あしは ステップ: 左右に すこし ひらく
            leftLeg: { swing: 6 + 9 * dancing * Math.max(0, beat), bend: 4 + 10 * dancing * Math.max(0, -beat) },
            rightLeg: { swing: 6 + 9 * dancing * Math.max(0, -beat), bend: 4 + 10 * dancing * Math.max(0, beat) },
            torso: beat * 5 * dancing,
            head: (shy ? 6 : 0) + beat * 4 * dancing,
          },
    staffAngle: -90 + (t < TURN ? 0 : beat * 26 * shaking),
    jingle: beat * 2.2 * shaking,
    shaking,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const { staffAngle, jingle, shaking, ...kid } = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const staff = toolEnds({ kind: 'stick', angle: staffAngle, length: STAFF_LENGTH }, hand, rig.scale)
  const ring = Math.max(shaking, 0) * span(t, SHAKE - 0.2, SHAKE - 0.05)
  const opacity = span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const sparkleHint = during(t, SHAKE - 0.1, SHAKE + 0.5, 0.15)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 1.6, 0.6, 1)} sun={[92, 76]} clouds={[[30, 30, 0.6]]} />
        <Lanterns t={t} />
        <Layer opacity={opacity}>
          <Person {...kid} tools={{ right: { kind: 'stick', angle: staffAngle, length: STAFF_LENGTH } }} />
          <Bells at={staff.tip} angle={staffAngle} jingle={jingle} />
          <RingMarks at={staff.tip} show={Math.max(ring, sparkleHint * 0.8)} t={t} />
        </Layer>
        <Notes t={t} />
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
    { at: 0, label: 'おまつりの ゆうぐれ。ちょうちんが ともる', sound: 'pop' },
    { at: WALK_FROM, label: 'すずの ついた ぼうを もって、女の子が やってくる' },
    { at: SHAKE, label: 'ぼうを ふると、しゃん! と すずが なる', sound: 'pop' },
    { at: DANCE, label: 'たのしくなって、ふりながら おどる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '奏 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
