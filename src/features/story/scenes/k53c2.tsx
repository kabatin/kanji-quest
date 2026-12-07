/*
 * 参(まいる・さんか): ほしが 3つ ついた かんむりで、お祭りに さんか。
 *
 * ほね(画と絵の対応)  ※ 人の 大きさは かえない ので、だいたい 同じ 場所・同じ 向き でよい
 *   1・2画目(ム) … 夜空の 上の ほう(かんむりの 3つの ほし が かがやく あたり)
 *   3画目(一)    … 「やったあ」と 左右へ ひろげた 子どもの うで
 *   4・5画目     … 子どもの 左右の あし(まんなか から ふんばる)
 *   6・7・8画目  … お祭りの ちょうちん の ひかり の すじ(左下へ ながれる 3本)
 *
 * ながれ
 *   夜、お祭りの ちょうちん が ともる
 *   → 女の子が とぼとぼ あるいてきて、まちがい ひとり。「入りたいな」と ためいき
 *   → おばあちゃんが かんむり を もって あるいてくる(女の子は「はっ」)
 *   → かんむりが ふわっと あたまに のる。ほし が 3つ きらり(にっこり)
 *   → 女の子が こちらを むいて、りょううで を ひろげて ぴょんぴょん(さんか するよ!)
 *   → ほね が ひかって、絵が うすくなり、字「参」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。かんむり・ちょうちん・たいこ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '参'

/** くぎり の時間(秒) */
const GIRL_IN = 0.5
const GIRL_STOP = 2.0
const GRAN_IN = 1.8
const GRAN_STOP = 3.3
const NOTICE = 3.2
const PUT_FROM = 3.6
const PUT_TO = 4.3
const TURN = 4.4
const CHEER = 5.0
const INK = 6.4
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
const GIRL_X = 48
const GIRL_HEIGHT = 44
const GRAN_X = 72
const GRAN_HEIGHT = 54
const CROWN_GOLD = '#ffd24a'
const CROWN_DARK = '#e8a92c'
const LANTERN_RED = '#e5463b'
const LANTERN_GLOW = '#ff9f43'

/* ───── かんむり(あたまの まんなか が 0,0、はんけい 1 の ばしょ で 描く) ───── */

/** 5つの かどの ほし。r は そと の はんけい */
function starPath(cx: number, cy: number, r: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 === 0 ? r : r * 0.45
    return `${(cx + Math.cos(a) * rr).toFixed(3)} ${(cy + Math.sin(a) * rr).toFixed(3)}`
  })
  return `M${pts.join(' L')} Z`
}

/** 横むき は ほし が 少しだけ せまく ならぶ。正面 は ひろく ならぶ */
function Crown({ side, twinkle }: { readonly side: boolean; readonly twinkle: number }) {
  const spread = side ? 0.42 : 0.62
  const shift = side ? 0.08 : 0
  const stars: readonly (readonly [number, number])[] = [
    [-spread + shift, -1.62],
    [shift, -1.86],
    [spread + shift, -1.62],
  ]
  const half = side ? 0.62 : 0.78
  return (
    <g>
      {/* ほしの ほそい ささえ */}
      {stars.map(([x, y]) => (
        <path key={x} d={`M${x} ${y + 0.2} L${x * 0.8 + shift * 0.2} -0.95`} stroke={CROWN_DARK} strokeWidth="0.1" strokeLinecap="round" fill="none" />
      ))}
      {/* わっか(おでこ の 上に のる) */}
      <path d={`M${-half + shift} -0.78 Q${shift} -1.12 ${half + shift} -0.78 L${half + shift - 0.04} -0.98 Q${shift} -1.3 ${-half + shift + 0.04} -0.98 Z`} fill={CROWN_GOLD} stroke={CROWN_DARK} strokeWidth="0.05" strokeLinejoin="round" />
      {stars.map(([x, y], i) => {
        const pulse = 1 + Math.sin(twinkle * 6 + i * 2) * 0.12 * (twinkle > 0 ? 1 : 0)
        return <path key={x} d={starPath(x, y, 0.3 * pulse)} fill={CROWN_GOLD} stroke={CROWN_DARK} strokeWidth="0.05" strokeLinejoin="round" />
      })}
    </g>
  )
}

/* ───── 人の ばしょ ───── */

type Girl = Placement & { readonly face: 'worried' | 'surprised' | 'joy' | 'smile'; readonly build: 'child'; readonly height: number }

function girlAt(t: number): Girl {
  const walking = walk(t, { from: -22, to: GIRL_X, start: GIRL_IN, end: GIRL_STOP, build: 'child', height: GIRL_HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const cheer = span(t, CHEER, CHEER + 0.5, easeOut)
  // ぴょんぴょん(2かい)
  const hops = span(t, CHEER + 0.3, CHEER + 1.5)
  const lift = hops > 0 && hops < 1 ? Math.abs(Math.sin(hops * Math.PI * 2)) * 4 : 0
  const down: PersonPose = { leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 }, torso: 4, head: 8 }
  const wide = { swing: 128, bend: 0 }
  const raised: PersonPose = { leftArm: mixLimb({ swing: 4, bend: 8 }, wide, cheer), rightArm: mixLimb({ swing: 4, bend: 8 }, wide, cheer) }
  const pose: PersonPose = t < GIRL_STOP ? { ...walking.pose, torso: 5, head: 8 } : t < CHEER ? down : raised
  const face: Girl['face'] = t < NOTICE ? 'worried' : t < PUT_FROM ? 'surprised' : t < PUT_TO ? 'smile' : 'joy'
  return { ...walking, ...(t < TURN ? {} : turn), y: GROUND, lift, pose, face, build: 'child', height: GIRL_HEIGHT }
}

type Gran = Placement & { readonly build: 'elder'; readonly height: number }

function granAt(t: number): Gran {
  const w = walk(t, { from: 130, to: GRAN_X, start: GRAN_IN, end: GRAN_STOP, build: 'elder', height: GRAN_HEIGHT, armSwing: 8 })
  // かんむり を もつ 手(まえへ。だした あと は おろす)
  const give = span(t, PUT_FROM, PUT_TO + 0.2, easeInOut)
  const hold: readonly [number, number] = [w.x - 9, 70]
  const relax: PersonPose = { leftArm: { swing: 6, bend: 10 }, rightArm: { swing: 6, bend: 10 } }
  const arms = give >= 1 ? relax : { leftArm: mixLimb({ to: [hold[0] - 1, hold[1] + 1] }, { swing: 6, bend: 10 }, give), rightArm: mixLimb({ to: [hold[0] + 1, hold[1] + 1] }, { swing: 6, bend: 10 }, give) }
  return { ...w, y: GROUND - 1, pose: { ...w.pose, ...arms }, build: 'elder', height: GRAN_HEIGHT }
}

/* ───── まわりの もの ───── */

/** ちょうちん ひとつ。x, y は つりひも の 先 */
function Lantern({ x, y, glow, sway }: { readonly x: number; readonly y: number; readonly glow: number; readonly sway: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${sway})`}>
      <circle cx="0" cy="4.2" r={6.6 * glow} fill={LANTERN_GLOW} opacity={0.18 * glow} />
      <rect x="-1.8" y="0" width="3.6" height="1.2" rx="0.5" fill="#4b3a2e" />
      <ellipse cx="0" cy="4.2" rx="3.6" ry="3.4" fill={LANTERN_RED} />
      <path d="M-3.4 3 Q0 4.4 3.4 3 M-3.5 5 Q0 6.4 3.5 5" fill="none" stroke="#b9322a" strokeWidth="0.5" />
      <rect x="-1.7" y="7.3" width="3.4" height="1" rx="0.5" fill="#4b3a2e" />
    </g>
  )
}

/** ちょうちんの なわ。左の はしら から 右の はしら へ ゆるく たれる。ひとつずつ ともる */
function Festival({ t }: SceneProps) {
  const poles = span(t, 0, 0.45, backOut)
  const lamps: readonly (readonly [number, number])[] = [
    [30, 19],
    [54, 21],
    [78, 19],
    [100, 17],
  ]
  return (
    <>
      <Layer scaleY={poles} origin={[0, GROUND]}>
        <rect x="6" y="14" width="2.4" height="84" rx="1" fill={PALETTE.bark} />
        <rect x="103" y="14" width="2.4" height="84" rx="1" fill={PALETTE.bark} />
      </Layer>
      <path d="M7 15 Q55 30 104 15" fill="none" stroke="#4b3a2e" strokeWidth="0.7" opacity={span(t, 0.2, 0.5)} />
      {lamps.map(([x, y], i) => {
        const lit = span(t, 0.3 + i * 0.12, 0.6 + i * 0.12, backOut)
        return <Lantern key={x} x={x} y={y} glow={lit} sway={wave(t + i, 3.2) * 2.5 * lit} />
      })}
    </>
  )
}

/** たいこ。お祭りの めじるし。ばち が とん とん と うごく */
function Drum({ t }: SceneProps) {
  const appear = span(t, 0.6, 1.2, backOut)
  const beat = Math.max(0, wave(t, 0.5)) * 2.5
  return (
    <Layer scale={appear} origin={[96, GROUND]}>
      <ellipse cx="96" cy="97.5" rx="9" ry="2" fill="#000000" opacity="0.12" />
      <rect x="88" y="84" width="16" height="12" rx="2" fill={LANTERN_RED} />
      <ellipse cx="96" cy="84" rx="8" ry="2.4" fill="#f6e2b3" />
      <path d="M88.4 88 H103.6 M88.4 92 H103.6" stroke="#b9322a" strokeWidth="0.6" />
      <g transform={`rotate(${-beat * 6} 91 80)`}>
        <rect x="90" y="77" width="1.2" height="9" rx="0.5" fill={PALETTE.bark} transform="rotate(-25 90 77)" />
      </g>
    </Layer>
  )
}

/** かんむり が おばあちゃんの 手 から あたま へ ふわっと とぶ */
function FlyingCrown({ t, from, to, r }: { readonly t: number; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly r: number }) {
  const k = span(t, PUT_FROM, PUT_TO, easeInOut)
  const x = from[0] + (to[0] - from[0]) * k
  const y = from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 6
  return (
    <g transform={`translate(${x} ${y}) scale(${r * (0.8 + 0.2 * k)})`}>
      <Crown side twinkle={0} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const gran = granAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const granRig = personRig(gran)
  const granHand = granRig.world.arms.right.end
  const crownOn = t >= PUT_TO
  const front = t >= TURN + 0.15
  const twinkle = Math.max(0, t - PUT_TO)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={[88, 36]} moonPhase="crescent" clouds={[]} />
        <Festival t={t} />
        <Drum t={t} />
        {/* 女の子: おばあちゃん より 左 に いる ので、おばあちゃんが てまえ の ときは あとで 描く */}
        <Person
          {...girl}
          look={LOOKS.girl}
          headwear={crownOn ? <Crown side={!front} twinkle={twinkle} /> : undefined}
        />
        <Person {...gran} look={LOOKS.grandma} face="smile" />
        <Sigh x={head[0] - 4} y={head[1] + 4} p={span(t, GIRL_STOP + 0.1, GIRL_STOP + 0.9, easeOut)} show={during(t, GIRL_STOP + 0.1, NOTICE - 0.2, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.4, 0.1)} />
        {t >= GRAN_IN + 0.1 && t < PUT_FROM && (
          <g transform={`translate(${granHand[0] - 0.5} ${granHand[1] - 3.2}) scale(${headR * 0.8})`}>
            <Crown side twinkle={0} />
          </g>
        )}
        {t >= PUT_FROM && t < PUT_TO && <FlyingCrown t={t} from={[granHand[0] - 0.5, granHand[1] - 3.2]} to={[head[0], head[1]]} r={headR} />}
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
    { at: 0, label: 'お祭りの ちょうちん が ともる', sound: 'pop' },
    { at: GIRL_IN, label: '女の子が ひとり あるいてくる' },
    { at: GRAN_IN, label: 'おばあちゃんが かんむり を もってくる' },
    { at: PUT_FROM, label: 'ほし 3つの かんむり を かぶる', sound: 'pop' },
    { at: CHEER, label: 'お祭りに さんか! りょううで を ひろげて ぴょんぴょん' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '参 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
