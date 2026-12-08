/*
 * 燃(もえる): キャンプの よる、さむい 子が たき火に ひを つけると、ぼうぼう あかく もえあがる。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 大きな ほのおの よこから ぴょんと とびだす 小さな ほのお(火の ひだり・みぎ)
 *   3画目(ノ)  … ぼうぼう もえあがる、たかい ほのお(火の ほんたい)
 *   4画目(丶)  … ほのおから とびちる 火の粉
 *   5・6・10画目 … ほのおの うえへ たちのぼる けむり
 *   7・8・9・11・12画目 … けむりと いっしょに とぶ 火の粉
 *   13〜16画目 … ならべた まきに ひろがる、4つの ひ(れんが=ひ)
 *
 * ながれ
 *   よる。さむそうな 子が まきの そばへ あるいてくる → しゃがんで マッチで ひを つける
 *   → まきの みぎから ひだりへ、ひが つぎつぎ ひろがる → 左の まきが ぼうっと もえあがる
 *   → 子は あったかくて びっくり → ばんざい → ほね が ひかって、絵が うすくなり、字「燃」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Flame, LOOKS, mixLimb, mixPose, PALETTE, Person, posture, walk, type Expression, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '燃'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.5
/** しゃがんで、マッチを まきへ */
const CROUCH = 2.5
const REACH = 3.2
/** まきに ひが うつる(みぎの はしの まき) */
const LIGHT = 3.9
/** 左の まきが ぼうっと もえあがる */
const BLAZE = 5.5
/** 子が たちあがって よろこぶ */
const CHEER = 6.1
const INK = 7.7
const DONE = 11.2
const DURATION = 12

const GROUND = 96
/** 子の 足もと(しゃがんだ ところ)と 背 */
const KID_X = 98
const KID_HEIGHT = 42
/** マッチの さき(みぎの はしの まきの うえ) */
const MATCH_TIP: readonly [number, number] = [93, 88.5]

/** 4つの ひ(13〜16画目)。ひとつ ひとつ ひが うつる じかん。みぎから ひだりへ */
const SMALL_FLAMES = [
  { x: 39, y: 91, at: LIGHT + 1.5 },
  { x: 56, y: 91, at: LIGHT + 1.0 },
  { x: 72.5, y: 91, at: LIGHT + 0.5 },
  { x: 89.5, y: 91, at: LIGHT },
] as const

/** 3画目(高い ほのお)の しん。ねもと(した)から さき(うえ)へ */
const BIG_SPINE: readonly (readonly [number, number])[] = [
  [11.4, 88.7],
  [17.3, 80],
  [21.5, 70.3],
  [23.9, 60],
  [25.2, 49.5],
  [25.8, 38.9],
  [26, 28.3],
  [24.8, 18],
]

/** ほのお の ふとさ。ねもと は すこし すぼみ、まんなかが ふくらみ、さきへ ほそくなる */
function halfWidth(s: number, max: number): number {
  return max * Math.pow(Math.max(0, 1 - s), 0.9) * (0.6 + 0.4 * Math.min(1, s * 6))
}

/** 点の列を なめらかに つなぐ(まんなかの点を 通る 2次曲線) */
function smooth(points: readonly (readonly [number, number])[]): string {
  const f = (n: number) => Math.round(n * 100) / 100
  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2
    const my = (points[i][1] + points[i + 1][1]) / 2
    d += ` Q${f(points[i][0])} ${f(points[i][1])} ${f(mx)} ${f(my)}`
  }
  const last = points[points.length - 1]
  return `${d} L${f(last[0])} ${f(last[1])}`
}

/** しん に そって、さき が ほそい ほのお の かたち。flick で さきが ゆらゆら する */
function tonguePath(spine: readonly (readonly [number, number])[], max: number, count: number, flick: number): string {
  const n = Math.max(2, Math.min(count, spine.length))
  const left: [number, number][] = []
  const right: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1)
    const a = spine[Math.max(0, i - 1)]
    const b = spine[Math.min(spine.length - 1, i + 1)]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const h = halfWidth(s, max)
    const sway = flick * s * s * 2.6
    const px = spine[i][0] + sway
    left.push([px - (dy / len) * h, spine[i][1] + (dx / len) * h])
    right.push([px + (dy / len) * h, spine[i][1] - (dx / len) * h])
  }
  const tip: [number, number] = [spine[n - 1][0] + flick * 2.6, spine[n - 1][1]]
  return `${smooth([...left, tip, ...right.reverse()])} Z`
}

/** 高い ほのお(3画目)。3枚かさねの いろ。grow で ねもとから のびる */
function BigFlame({ t, grow }: { readonly t: number; readonly grow: number }) {
  if (grow <= 0) return null
  const flick = wave(t, 0.5)
  const flick2 = wave(t + 0.2, 0.37)
  return (
    <>
      <defs>
        <radialGradient id="k71c3-glow">
          <stop offset="0" stopColor={PALETTE.flameCore} stopOpacity="0.4" />
          <stop offset="1" stopColor={PALETTE.flameCore} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="22" cy="62" r={38 * grow} fill="url(#k71c3-glow)" />
      <Layer scaleX={0.5 + 0.5 * grow} scaleY={grow} origin={[14, 89]}>
        <path d={tonguePath(BIG_SPINE, 12, 8, flick)} fill={PALETTE.flame} />
        <path d={tonguePath(BIG_SPINE, 8, 6, flick2)} fill={PALETTE.flameMid} />
        <path d={tonguePath(BIG_SPINE, 4, 4, flick)} fill={PALETTE.flameCore} />
      </Layer>
    </>
  )
}

/** 大きな ほのおの よこから とびでる 小さな ほのお(1・2画目)。ねもとが ほのおの なか */
function Lick({ n, color, width, grow }: { readonly n: number; readonly color: string; readonly width: number; readonly grow: number }) {
  if (grow <= 0) return null
  // 画は うえから した(1画目)・みぎうえ から ひだり した(2画目)へ。ねもと(ほのおの なか)から のばす
  return <Bone char={CHAR} n={n} color={color} width={width} from={1 - grow} to={1} />
}

/** まき: 4つの ひが のる よこ ならびの まき と、左の ほのおの したの 三角に くんだ まき */
function Logs({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  const logs = [
    { x: 32, w: 22 },
    { x: 52, w: 22 },
    { x: 72, w: 22 },
    { x: 91, w: 8 },
  ]
  return (
    <Layer scaleX={0.5 + 0.5 * grow} scaleY={grow} origin={[60, 96]} opacity={Math.min(1, grow * 2)}>
      <ellipse cx="55" cy="97" rx="48" ry="2.6" fill="#000000" opacity="0.18" />
      {/* 左の ほのおの したの まき(三角に くむ) */}
      <g stroke={PALETTE.bark} strokeWidth="3.6" strokeLinecap="round">
        <path d="M5 95 L15 85" />
        <path d="M27 95 L17 85" />
        <path d="M16 96 L16 86" stroke={PALETTE.barkDark} />
      </g>
      {/* ならべた まき。ひが のる うえの めん は y = 91 */}
      {logs.map((log) => (
        <g key={log.x}>
          <rect x={log.x - log.w / 2 + 3} y="91" width={log.w} height="5.6" rx="2.8" fill={PALETTE.bark} />
          <rect x={log.x - log.w / 2 + 5} y="92" width={log.w - 4} height="1.2" rx="0.6" fill={PALETTE.barkDark} opacity="0.7" />
        </g>
      ))}
      <ellipse cx="14.5" cy="93.4" rx="1.4" ry="2.4" fill="#d9a56b" />
      {/* まわりの 石 */}
      {[2, 31, 60, 88, 97].map((x, i) => (
        <ellipse key={x} cx={x + 3} cy="97.6" rx="3" ry="1.8" fill={i % 2 === 0 ? PALETTE.rock : PALETTE.rockDark} />
      ))}
    </Layer>
  )
}

/** けむり(5・6・10画目)。したから うえへ のぼる。ひが もえるほど こくなる */
function Smoke({ t }: SceneProps) {
  const rise = (from: number) => span(t, from, from + 1.6, easeOut)
  const drift = wave(t, 2.6) * 0.8
  return (
    <Layer x={drift}>
      {[
        { n: 5, at: SMALL_FLAMES[1].at + 0.3, w: 4.6 },
        { n: 6, at: SMALL_FLAMES[0].at + 0.5, w: 5.4 },
        { n: 10, at: BLAZE - 0.4, w: 5.4 },
      ].map(({ n, at, w }) => {
        const p = rise(at)
        return p > 0 ? <Bone key={n} char={CHAR} n={n} color="#c5ccdb" width={w} opacity={0.55 * Math.min(1, p * 2)} from={1 - p} to={1} /> : null
      })}
    </Layer>
  )
}

/** 火の粉(4・7・8・9・11・12画目)。とびちって ぴかぴか する */
function Embers({ t }: SceneProps) {
  const list = [
    { n: 4, at: BLAZE + 0.2 },
    { n: 7, at: SMALL_FLAMES[1].at + 0.9 },
    { n: 8, at: SMALL_FLAMES[0].at + 0.9 },
    { n: 9, at: BLAZE + 0.5 },
    { n: 11, at: BLAZE + 0.7 },
    { n: 12, at: SMALL_FLAMES[3].at + 1.6 },
  ]
  return (
    <>
      {list.map(({ n, at }) => {
        const p = span(t, at, at + 0.8, easeOut)
        if (p <= 0) return null
        const glint = 0.8 + 0.2 * wave(t + n, 0.3)
        return <Bone key={n} char={CHAR} n={n} color={n === 4 ? '#ffc15a' : PALETTE.ember} width={n === 4 ? 2.4 : 2.2} opacity={glint * Math.min(1, p * 2)} from={0} to={p} />
      })}
    </>
  )
}

/** 気持ちに あわせた 子の 見た目。さむい → びっくり → よろこぶ */
function kidFace(t: number): Expression {
  if (t < LIGHT) return 'worried'
  if (t < CHEER + 0.2) return 'surprised'
  return 'joy'
}

/** 主役の 子。さむい → しゃがんで ひを つける → ひがついて あったかい → ばんざい */
function Kid({ t }: SceneProps) {
  const walking = walk(t, { from: 130, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const crouch = span(t, CROUCH, CROUCH + 0.55, easeInOut)
  const stand = span(t, LIGHT + 1.1, LIGHT + 1.8, easeInOut)
  const shiver = t >= WALK_END - 0.3 && t < LIGHT ? wave(t, 0.14) * 0.9 : 0
  const reach = span(t, REACH, REACH + 0.5, easeOut) * (1 - span(t, LIGHT + 0.5, LIGHT + 1.0))
  const cheer = span(t, CHEER + 0.2, CHEER + 0.7, backOut)
  const hop = Math.abs(wave(t - CHEER, 0.6)) * 3.2 * during(t, CHEER + 0.5, INK + 0.3, 0.2)

  const squat = posture('squat', 'left')
  const base: PersonPose = t < CROUCH ? walking.pose : mixPose(walking.pose, squat, crouch)
  // マッチを もつ うで(この子の みぎうで)。ひが ついたら おろす
  const holding: PersonPose = { ...base, rightArm: mixLimbTo(base, reach) }
  const upright = stand > 0 ? mixPose(holding, { leftArm: { swing: 150 + wave(t, 0.6) * 8, bend: 12 }, rightArm: { swing: 126 - wave(t, 0.6) * 8, bend: 10 }, torso: -4 }, Math.max(stand, cheer)) : holding
  const pose: PersonPose = { ...upright, torso: (upright.torso ?? 0) + shiver * 3 }
  const matchOn = reach > 0.05 && t < LIGHT + 0.9
  return (
    <>
      <Person
        {...walking}
        y={GROUND}
        pose={pose}
        face={kidFace(t)}
        look={{ ...LOOKS.boy, hat: 'knit' }}
        lift={hop}
        tools={matchOn ? { right: { kind: 'stick', tip: MATCH_TIP } } : undefined}
        lean={t < WALK_END ? 4 : 0}
      />
      {matchOn && <Flame t={t} x={MATCH_TIP[0] - 0.5} y={MATCH_TIP[1] - 0.6} size={0.2 * (1 - span(t, LIGHT + 0.5, LIGHT + 0.9))} glow={false} />}
    </>
  )
}

/** うで を マッチの さきへ のばす。reach 0 で いまの うで のまま */
function mixLimbTo(base: PersonPose, reach: number): Limb {
  const from = base.rightArm ?? { swing: 4, bend: 8 }
  if (reach <= 0) return from
  return mixLimb(from, { to: [MATCH_TIP[0] + 1.5, MATCH_TIP[1] - 0.4] }, reach)
}

/** さむい とき の「ぶるぶる」。ひが つく まえ、子の あたまの よこで ふるえる */
function Shiver({ t }: SceneProps) {
  const show = during(t, WALK_END - 0.2, LIGHT, 0.2)
  if (show <= 0) return null
  const dx = wave(t, 0.14) * 0.7
  return (
    <g opacity={show} fill="none" stroke="#9fc6ff" strokeWidth="0.9" strokeLinecap="round">
      <path d={`M${KID_X - 12 + dx} 58 l-1.6 2 l2 1.6 l-1.6 2`} />
      <path d={`M${KID_X + 10 - dx} 56 l1.6 2 l-2 1.6 l1.6 2`} />
    </g>
  )
}

/** ほのおの うえへ のぼる 火の粉の つぶ(ほんの すこし。ひが もえている あいだ) */
function Sparks({ t }: SceneProps) {
  const show = span(t, BLAZE, BLAZE + 0.6)
  if (show <= 0) return null
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (((t * 0.45 + i * 0.21) % 1) + 1) % 1
        const x = 18 + i * 17 + Math.sin(p * 8 + i * 2) * 3
        return <circle key={i} cx={x} cy={70 - p * 56 - i * 2} r={0.7 + (1 - p) * 0.5} fill={PALETTE.ember} opacity={(1 - p) * show} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const logs = span(t, 0.1, 0.8, backOut)
  const blaze = span(t, BLAZE, BLAZE + 0.9, backOut)
  // 火の ひかりで、まわりが ほんのり あかるく なる
  const warm = Math.min(1, span(t, LIGHT, BLAZE + 1)) * 0.16
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={[100, 10]} moonPhase="crescent" tufts={[12, 44, 66, 96]} />
        <Logs grow={logs} />
        <Layer opacity={warm}>
          <ellipse cx="55" cy="80" rx="62" ry="30" fill={PALETTE.flame} />
        </Layer>
        <Smoke t={t} />
        <BigFlame t={t} grow={blaze} />
        <Lick n={1} color={PALETTE.flame} width={4.6} grow={span(t, BLAZE + 0.5, BLAZE + 0.9, backOut)} />
        <Lick n={2} color={PALETTE.flame} width={4.6} grow={span(t, BLAZE + 0.7, BLAZE + 1.1, backOut)} />
        {SMALL_FLAMES.map((f) => (
          <Flame key={f.x} t={t + f.x} x={f.x} y={f.y} size={0.95 * span(t, f.at, f.at + 0.5, backOut)} glow={false} />
        ))}
        <Embers t={t} />
        <Sparks t={t} />
        <Kid t={t} />
        <Shiver t={t} />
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
    { at: 0, label: 'よる。まきを ならべる', sound: 'pop' },
    { at: WALK_START, label: 'さむそうな 子が あるいてくる' },
    { at: REACH, label: 'しゃがんで マッチを まきへ', sound: 'pop' },
    { at: LIGHT, label: 'ひが ついて、つぎつぎ ひろがる', sound: 'pop' },
    { at: BLAZE, label: 'ぼうぼう もえあがる' },
    { at: CHEER, label: 'あったかくて ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '燃 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
