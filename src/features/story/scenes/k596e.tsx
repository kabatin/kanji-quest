/*
 * 奮(ふるう): たんぼに おりた とりが、つばさを ひろげて ばさっと とびたつ。見ていた 子は わくわく(こうふん)。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … ひろげた つばさの 上の ふち
 *   2・3画目     … 左右の つばさの はし(たれた はねの さき)
 *   4〜11画目    … とりの からだ(むな・おなか・はね の すじ)
 *   12〜16画目   … たんぼ(田)。あぜ道 で 4つに 分かれた 田んぼ
 *
 * ながれ
 *   とりが たんぼへ おりて、はねを たたむ → 子が そっと あるいてくる(ぬき足)
 *   → とりは 水を つついている → 子が 気づいて どきどき、とりも 子に 気づく
 *   → とりが ばさっと つばさを ひろげて とびたつ(水が はねる)→ 子は びっくり、そして わくわく ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「奮」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '奮'

/** くぎり の時間(秒) */
const LAND = 1.45
const FOLD_END = 1.9
const WALK_START = 1.2
const WALK_END = 3.1
const NOTICE = 3.4
const TAKEOFF = 3.9
const FLAP_START = 4.4
const FLAP_PERIOD = 0.55
/** 羽ばたき 2回 おわり(つばさが ふり下ろされた ところ = 字の形) */
const FLAP_END = FLAP_START + FLAP_PERIOD * 2
const INK = 7.0
const DONE = 10.4
const DURATION = 11

const GROUND = 98
/** 子の 足もと。つばさの 下、たんぼの 左 */
const KID_X = 17
const KID_HEIGHT = 42
/** 止まって 立っている とき の とりの 沈み(たんぼに 立つ ぶん) */
const WADE = 10

const EGRET = '#fbfbf6'
const EGRET_SHADE = '#a9bacb'
const FEET = '#4a4038'
const BEAK = '#f0a43c'
/** あぜ道(草の はえた つちの もり) */
const RIDGE = '#9fcf70'

/** たんぼ(田)。あぜ道が 12〜16画目。4つの 区画に 水が はってある */
function Paddy({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, easeOut)
  const sprouts = [
    [41, 83],
    [48, 82],
    [62, 82],
    [70, 83],
    [43, 93],
    [49, 92],
    [63, 92],
    [70, 93],
  ] as const
  return (
    <Layer scaleY={grow} origin={[55, 99]}>
      <rect x="30" y="77" width="50" height="22" rx="2" fill={PALETTE.paddyWater} />
      {[12, 13, 14, 15, 16].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={RIDGE} width={3.2} />
      ))}
      {sprouts.map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x - 1.2} ${y - 2.8} L${x} ${y} L${x + 1.2} ${y - 2.8} M${x} ${y} V${y - 3.2}`} stroke={PALETTE.rice} strokeWidth="0.7" strokeLinecap="round" fill="none" />
      ))}
    </Layer>
  )
}

/** とりの つばさ の 上げ下げ。1 = 高く あげた、0 = ふり下ろした(字の形)、-1 = たたんだ */
function flapAmount(t: number): number {
  if (t < LAND) return 0.5 + 0.5 * Math.cos((2 * Math.PI * t) / 0.45)
  const landed = 0.5 + 0.5 * Math.cos((2 * Math.PI * LAND) / 0.45)
  if (t < TAKEOFF) return mix(t, LAND, FOLD_END, landed, -0.95, easeInOut)
  if (t < FLAP_START) return mix(t, TAKEOFF, FLAP_START, -0.95, 1, easeOut)
  if (t < FLAP_END) return 0.5 + 0.5 * Math.cos((2 * Math.PI * (t - FLAP_START)) / FLAP_PERIOD)
  return 0
}

/** つばさ の のび(たたむと みじかい) */
function wingLength(a: number): number {
  return a >= 0 ? 1 : 1 + a * 0.58
}

/** とりの からだ(まえむき の しらさぎ)。字に なった とき の 形で 描き、うごきは 回して あらわす */
function Bird({ t }: SceneProps) {
  const land = span(t, 0.15, LAND, easeOut)
  const rise = span(t, FLAP_START - 0.1, FLAP_END, easeInOut)
  const dy = t < LAND ? -70 * (1 - land) + WADE * land : WADE * (1 - rise)
  const dx = 14 * (1 - land)
  const a = flapAmount(t)
  const len = wingLength(a)
  // たんぼで エサを つつく:あたまが 下がる。気づくと 首を のばして 見る
  const peck = during(t, FOLD_END + 0.1, NOTICE, 0.1) > 0 ? Math.max(0, Math.sin((t - FOLD_END) * 7)) * 7 : 0
  const look = during(t, NOTICE, TAKEOFF + 0.1, 0.1)
  // 立っている あいだは 首が のびている。とぶと ちぢめる
  const stretch = (t < LAND ? 0 : 1 - span(t, TAKEOFF, FLAP_START, easeOut)) * 7
  const headY = -stretch * (1 - peck / 7) + peck * (1 - look) - look * 2
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <Wing side="left" a={a} len={len} />
      <Wing side="right" a={a} len={len} />
      {/* あし: 長くて 黒い。立っている ときは 水の 中、とんだら うしろへ のばして ぶらさがる */}
      <g stroke={FEET} strokeWidth="1.5" strokeLinecap="round" fill="none">
        <path d="M51 68 L50 84 M50 84 l-2.6 1.4 M50 84 l0.2 2 M50 84 l2.6 1.2" />
        <path d="M59 68 L60 84 M60 84 l-2.6 1.2 M60 84 l-0.2 2 M60 84 l2.6 1.4" />
      </g>
      <ellipse cx="55" cy="51" rx="12.5" ry="19.5" fill={EGRET_SHADE} />
      <ellipse cx="54.2" cy="50" rx="11.5" ry="18.5" fill={EGRET} />
      <path d={`M54.6 36 Q56.6 ${(30 + headY / 2).toFixed(1)} 54.6 ${(25 + headY).toFixed(1)}`} fill="none" stroke={EGRET} strokeWidth="5" strokeLinecap="round" />
      <g transform={`translate(0 ${headY})`}>
        <ellipse cx="54.6" cy="24" rx="5.6" ry="5.2" fill={EGRET} />
        <circle cx="52.4" cy="23.4" r="0.9" fill="#3e2c22" />
        <circle cx="56.8" cy="23.4" r="0.9" fill="#3e2c22" />
        <path d="M52.6 25.4 L56.6 25.4 L54.6 31.4 Z" fill={BEAK} />
      </g>
    </g>
  )
}

/** つばさ 1まい。つけね(かた)を じくに 回す。字に なった 形(左右に ひろげた)で 描く */
function Wing({ side, a, len }: { readonly side: 'left' | 'right'; readonly a: number; readonly len: number }) {
  const left = side === 'left'
  const shoulder = left ? [49, 30] : [60, 30]
  const rot = (left ? 65 : -65) * a
  const outer = left
    ? 'M49 24 Q36 20 22 24 Q12 31 9.5 49 Q16 45 20 47 Q24 43 31 44 Q35 40 42 41 Q47 38 50 35 Z'
    : 'M60 24 Q73 20 89 22 Q95 30 95.5 45 Q90 43 86 45 Q82 41 76 42 Q71 39 66 39 Q62 37 59 35 Z'
  const inner = left
    ? 'M49 28 Q36 25 24 29 Q18 34 15 44 Q22 41 30 40 Q40 38 50 34 Z'
    : 'M60 28 Q73 25 86 27 Q90 33 91 43 Q82 40 74 39 Q66 38 59 34 Z'
  return (
    <g transform={`translate(${shoulder[0]} ${shoulder[1]}) rotate(${rot}) scale(${len} ${a >= 0 ? 1 : 1 + a * 0.5}) translate(${-shoulder[0]} ${-shoulder[1]})`}>
      <path d={outer} fill={EGRET_SHADE} />
      <path d={inner} fill={EGRET} />
    </g>
  )
}

/** はばたきで 水が はねる(しぶき) */
function Splash({ t }: SceneProps) {
  const p = span(t, TAKEOFF + 0.1, TAKEOFF + 1.0)
  if (p <= 0 || p >= 1) return null
  const drops = [
    [-8, -16],
    [-4, -22],
    [2, -26],
    [8, -21],
    [12, -15],
    [-12, -10],
  ] as const
  return (
    <g fill={PALETTE.paddyWater} opacity={1 - p}>
      {drops.map(([vx, vy]) => (
        <circle key={vx} cx={56 + vx * p * 1.6} cy={84 + vy * p + 30 * p * p} r={1.3 - p * 0.5} />
      ))}
    </g>
  )
}

/** おりる とき と つついている とき の 水の わ */
function Ripple({ t }: SceneProps) {
  const p = ((t - LAND) % 0.9) / 0.9
  const show = during(t, LAND, NOTICE, 0.1)
  if (show <= 0) return null
  return <ellipse cx={55} cy={90} rx={6 + p * 12} ry={1.2 + p * 2.4} fill="none" stroke="#ffffff" strokeWidth="0.8" opacity={(1 - p) * 0.8 * show} />
}

/** ばさばさ で ぬけた はね が 2まい ひらひら おちる */
function Feathers({ t }: SceneProps) {
  return (
    <>
      {[0, 1].map((i) => {
        const p = span(t, FLAP_START + 0.2 + i * 0.5, FLAP_END + 1.6 + i * 0.4)
        if (p <= 0 || p >= 1) return null
        const x = (i === 0 ? 24 : 86) + Math.sin(p * 8 + i * 2) * 5
        return <ellipse key={i} cx={0} cy={0} rx="3" ry="1.1" fill={EGRET_SHADE} transform={`translate(${x} ${34 + p * 48}) rotate(${Math.sin(p * 8 + i) * 60 + 30})`} opacity={1 - p * p} />
      })}
    </>
  )
}

/** 主役の 子。そっと あるく → 見つける → びっくり → わくわく ばんざい */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, step: 8, armSwing: 8 })
  const walking = t < WALK_END
  const notice = span(t, WALK_END, WALK_END + 0.3, easeOut)
  const scared = during(t, TAKEOFF, FLAP_START + 0.5, 0.15)
  const cheer = span(t, FLAP_START + 0.6, FLAP_START + 1.2, backOut)
  const hang: LimbAngles = { swing: 4, bend: 8 }
  const armsUp: LimbAngles = { swing: 125, bend: 12 + wave(t, 0.5) * 8 }
  const scaredArm: LimbAngles = { swing: 55, bend: 35 }
  const waiting = mixLimb(hang, { swing: 18, bend: 30 }, notice)
  const armPose = mixLimb(mixLimb(waiting, scaredArm, scared), armsUp, Math.min(1, cheer))
  const lean = notice * 7 * (1 - scared) - scared * 9 - cheer * 4
  const hop = Math.abs(wave(t - FLAP_START - 0.8, 0.6)) * 3.4 * cheer * during(t, FLAP_START + 0.8, INK + 0.4, 0.2)
  const face: Expression = walking ? 'normal' : t < TAKEOFF ? 'smile' : t < FLAP_START + 0.6 ? 'surprised' : 'joy'
  const head = walking ? 4 : t < TAKEOFF ? -8 : -14
  const kid = { ...w, y: GROUND, build: 'child', height: KID_HEIGHT, lean, lift: hop, pose: walking ? { ...w.pose, torso: 4, head } : { rightArm: armPose, leftArm: armPose, torso: 0, head } } as const
  const headAt = personRig(kid).world.head
  return (
    <>
      <Person {...kid} look={LOOKS.girl} face={face} />
      <Notice x={headAt[0] + 8} y={headAt[1] - 6} r={4.5} show={during(t, NOTICE - 0.1, NOTICE + 0.5, 0.15)} dir={1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 11]} clouds={[[10, 9, 0.8]]} />
        <Paddy t={t} />
        <Ripple t={t} />
        <Kid t={t} />
        <Bird t={t} />
        <Splash t={t} />
        <Feathers t={t} />
        <Notice x={63} y={20 + 10 * (1 - span(t, TAKEOFF - 0.2, TAKEOFF))} r={4.5} show={during(t, NOTICE, TAKEOFF + 0.1, 0.1)} dir={1} />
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
    { at: 0, label: 'とりが たんぼへ おりる', sound: 'pop' },
    { at: WALK_START, label: '子が そっと あるいてくる' },
    { at: NOTICE, label: 'おたがい 気づく', sound: 'pop' },
    { at: TAKEOFF, label: 'ばさっと つばさを ひろげて とびたつ' },
    { at: FLAP_START + 0.6, label: '子は わくわく ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '奮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
