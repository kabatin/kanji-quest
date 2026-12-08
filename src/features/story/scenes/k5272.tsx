/*
 * 割(わる): なつやすみ、しまもようの すいかを ほうちょうで ぱかっと ふたつに わる。
 *
 * ほね(画と絵の対応)
 *   1〜10画目(害) … 左がわの 大きな すいか(うえの 画 は へた と しま、まんなかの 画 は わる すじ、
 *                    したの 画 は ふたつに わかれた すいかの 下の ふち)
 *   11・12画目(刂) … 右がわの ほうちょう(おろした ほうちょう の むき が たて線に あたる)
 *
 * ながれ
 *   あつい なつの日 → すいかが ごろんと おかれる → あつくて ぐったりした 子が あるいてくる
 *   → すいかを見つけて「わあ!」(げんきが出る)→ ほうちょうを 高く あげて、ぐっと 力を入れる
 *   → ぱかっ! と ふたつに わる(あかい みと たね)→ 子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「割」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '割'

/** くぎり の時間(秒) */
const MELON = 0.5
const WALK = 0.9
const ARRIVE = 2.5
/** ほうちょうを とって あげはじめる */
const RAISE = 3.2
/** あげおわり。ぐっと 力を入れる */
const READY = 4.3
/** ふりおろす */
const CHOP = 4.9
const SPLIT = 5.15
const INK = 7.2
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** すいか の まんなか と 大きさ */
const MELON_X = 35
const MELON_Y = 74
const MELON_RX = 18
const MELON_RY = 17.5
/** 子 の こし の x と 背 */
const KID_X = 63
const KID_HEIGHT = 44

const RIND_DARK = '#2f8a4c'
const RIND_LIGHT = '#5cbd6f'
const RIND_WHITE = '#e9f5d2'
const FLESH = '#ee4f5e'
const FLESH_LIGHT = '#f7808a'
const SEED = '#3a2a2a'

/** まるごとの すいか: みどりの ち に こい しま。しま は たて に 通る 経線 */
function WholeMelon({ x, y, rx, ry }: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number }) {
  const stripes = [-0.82, -0.56, -0.28, 0.28, 0.56, 0.82]
  return (
    <>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={RIND_LIGHT} />
      {stripes.map((s) => (
        <path key={s} d={`M${x} ${y - ry} Q${x + 2 * rx * s} ${y} ${x} ${y + ry}`} fill="none" stroke={RIND_DARK} strokeWidth="3.1" opacity="0.9" />
      ))}
      {/* つやの ハイライト */}
      <path d={`M${x - rx * 0.62} ${y - ry * 0.45} Q${x - rx * 0.5} ${y - ry * 0.7} ${x - rx * 0.28} ${y - ry * 0.8}`} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
      {/* へた */}
      <path d={`M${x - 1} ${y - ry + 0.6} q0.2 -3.2 2.4 -4.4`} fill="none" stroke="#6b5a2e" strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

/** わった すいか の 半分。side = -1 で ひだり、+1 で みぎ。切り口(あかい み)が 見える */
function HalfMelon({ x, y, rx, ry, side }: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number; readonly side: -1 | 1 }) {
  const sweep = side === 1 ? 1 : 0
  const half = (k: number) => `M${x} ${y - ry * k} A${rx * k} ${ry * k} 0 0 ${sweep} ${x} ${y + ry * k} Z`
  const seeds: ReadonlyArray<readonly [number, number, number]> = [
    [0.3, -0.5, 20],
    [0.55, -0.15, -10],
    [0.32, 0.12, 12],
    [0.58, 0.4, -20],
    [0.28, 0.55, 8],
  ]
  return (
    <>
      <path d={half(1)} fill={RIND_LIGHT} />
      <path d={half(0.9)} fill={RIND_WHITE} />
      <path d={half(0.8)} fill={FLESH} />
      <path d={half(0.42)} fill={FLESH_LIGHT} opacity="0.55" />
      {seeds.map(([dx, dy, rot]) => (
        <ellipse key={`${dx}-${dy}`} cx={x + side * rx * dx} cy={y + ry * dy} rx="0.9" ry="1.7" fill={SEED} transform={`rotate(${rot} ${x + side * rx * dx} ${y + ry * dy})`} />
      ))}
    </>
  )
}

/** すいか。わる しゅんかん まで は まるごと、そのあと ふたつに ひらく */
function Melon({ t }: SceneProps) {
  const pop = span(t, MELON, MELON + 0.6, backOut)
  if (pop <= 0) return null
  const open = span(t, SPLIT, SPLIT + 0.55, backOut)
  // ほうちょう が 入る ときに 少し へこむ
  const squash = Math.sin(span(t, CHOP + 0.1, SPLIT) * Math.PI) * 0.03
  const base = { x: MELON_X, y: MELON_Y, rx: MELON_RX, ry: MELON_RY }
  return (
    <>
      <ellipse cx={MELON_X} cy={97.6} rx={(MELON_RX + 2 + open * 8) * pop} ry="2.6" fill="#000000" opacity="0.12" />
      <Layer scale={pop} origin={[MELON_X, GROUND]}>
        {t < SPLIT ? (
          <Layer scaleY={1 - squash} origin={[MELON_X, GROUND]}>
            <WholeMelon {...base} />
          </Layer>
        ) : (
          <>
            {/* ふたつの 半分 は、そとがわ の 下を じくに ひらく */}
            <Layer x={-4.5 * open} rotate={-7 * open} origin={[MELON_X - MELON_RX * 0.6, GROUND]}>
              <HalfMelon {...base} side={-1} />
            </Layer>
            <Layer x={4.5 * open} rotate={7 * open} origin={[MELON_X + MELON_RX * 0.6, GROUND]}>
              <HalfMelon {...base} side={1} />
            </Layer>
          </>
        )}
      </Layer>
    </>
  )
}

/** わった とき に とびちる 水しぶき(あかい つぶ) */
function Juice({ t }: { readonly t: number }) {
  const p = span(t, SPLIT, SPLIT + 0.8)
  if (p <= 0 || p >= 1) return null
  const drops = [-1, -0.6, -0.2, 0.2, 0.6, 1]
  return (
    <g fill={FLESH} opacity={1 - p * p}>
      {drops.map((d, i) => {
        const x = MELON_X + d * (6 + 12 * easeOut(p))
        const y = MELON_Y - 12 - (12 + i * 1.5) * Math.sin(p * Math.PI * 0.9) + 20 * p * p
        return <circle key={d} cx={x} cy={y} r={1.5 - p * 0.6 + (i % 2) * 0.4} />
      })}
    </g>
  )
}

/** ほうちょう。手の 位置が 柄の まんなか。右(+x)へ 刃が のびる。angle は 画面の 角度(0 = 右、90 = 下) */
function Knife({ x, y, angle, scale }: { readonly x: number; readonly y: number; readonly angle: number; readonly scale: number }) {
  if (scale <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      {/* 柄 */}
      <rect x="-5.5" y="-1.9" width="9.5" height="3.8" rx="1.6" fill="#8a5632" />
      <rect x="-5.5" y="-1.9" width="9.5" height="1.3" rx="0.65" fill="#a8704a" />
      {/* つば */}
      <rect x="3.4" y="-2.6" width="1.4" height="5.4" rx="0.6" fill="#b8bdc4" />
      {/* 刃 (むね が うえ、は が した) */}
      <path d="M4.6 -2.4 L24.5 -2.4 Q27 -1.8 26.6 0.4 Q25 3.2 21 3.2 L4.6 3.2 Z" fill="#dfe6ee" />
      <path d="M4.6 -2.4 L24.5 -2.4 Q25.6 -2.2 26 -1.2 L4.6 -0.4 Z" fill="#f6fafd" />
      <path d="M5 2.4 L21.5 2.4" stroke="#aab4c0" strokeWidth="0.6" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** 子の いる ばしょ と かっこう。ほうちょうを もつ 右うで の うごき も ここで きめる */
function kidAt(t: number) {
  const walking = walk(t, { from: 135, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const arrived = t >= ARRIVE
  // 立ちどまる と 左を むく ままに する(walk が 左むき)
  const raise = span(t, RAISE, READY, easeInOut)
  const chop = span(t, CHOP, CHOP + 0.28, easeIn)
  const shake = Math.max(0, span(t, READY, CHOP)) * (1 - chop) * wave(t, 0.14)
  // うで: ぶらり → ほうちょうを あげる(ふりかぶる)→ ふりおろす
  const hang = { swing: 6, bend: 10 }
  const up = { swing: 150, bend: 30 }
  const down = { swing: 106, bend: 8 }
  const armRaised = mixLimb(hang, up, raise)
  const rightArm = mixLimb(armRaised, down, chop)
  const happy = span(t, SPLIT + 0.3, SPLIT + 0.9)
  const jump = Math.abs(wave(t - SPLIT - 0.3, 0.5)) * 2.6 * during(t, SPLIT + 0.4, INK - 0.2, 0.15)
  const lean = mix(t, READY, CHOP, 0, -4, easeOut) + 8 * chop + shake * 1.2 - 8 * chop * happy
  const standing: PersonPose = {
    rightArm,
    // もうひとつの うでは、あげる ときは 力んで 下に ひく。わったら ばんざい
    leftArm: mixLimb(mixLimb(hang, { swing: 20, bend: 40 }, raise), { swing: 150, bend: 15 }, happy),
    torso: 0,
    head: 2,
  }
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, head: 6 } : standing
  const face: Expression = t < ARRIVE - 0.4 ? 'sleepy' : t < RAISE ? 'joy' : t < CHOP ? 'strain' : t < SPLIT + 0.2 ? 'strain' : 'joy'
  return { ...walking, facing: 'left' as const, y: GROUND, lean: arrived ? lean : 0, lift: arrived ? jump : 0, pose, face, raise, chop }
}

/** ほうちょうの あげさげ に 合わせた ほうちょうの かたむき(画面の 角度) */
function knifeAngle(raise: number, chop: number): number {
  // ふりかぶり: うしろ上(285度)へ → ふりおろし: まえ下(110度)。うえを 通って まわる
  const back = mix(raise, 0, 1, 245, 290)
  return back - (back - 96) * chop
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const knifePop = span(t, RAISE - 0.15, RAISE + 0.2, backOut)
  const knifeGone = span(t, SPLIT + 1.2, SPLIT + 1.5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flash = during(t, SPLIT - 0.02, SPLIT + 0.3, 0.12)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 14]} />
        <Melon t={t} />
        <Juice t={t} />
        {/* なつの ぎらぎら: 空を とぶ 小鳥 */}
        <Bird x={mix(t, 0, 4, 120, 20)} y={22 + Math.sin(t * 2) * 2} t={t} flying facing="left" size={0.8} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.1)}>
          <Person {...kid} look={{ ...LOOKS.boy, hat: 'straw' }} />
          <Sweat t={t} x={head[0] + 6} y={head[1] - 6} show={during(t, WALK + 0.2, ARRIVE - 0.2, 0.2)} />
        </Layer>
        <Layer opacity={1 - knifeGone}>
          <Knife x={hand[0]} y={hand[1]} angle={knifeAngle(kid.raise, kid.chop)} scale={knifePop} />
        </Layer>
        {/* ぱかっ! の 白い ひらめき */}
        <circle cx={MELON_X} cy={MELON_Y} r={26 * easeOut(span(t, SPLIT - 0.02, SPLIT + 0.3))} fill="#ffffff" opacity={flash * 0.55} />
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
    { at: 0, label: 'なつの あつい日', sound: 'pop' },
    { at: MELON, label: 'しまもようの すいかが ごろん', sound: 'pop' },
    { at: WALK, label: 'あつくて ぐったりした 子が あるいてくる' },
    { at: ARRIVE, label: 'すいかを 見つけて、げんきが出る' },
    { at: RAISE, label: 'ほうちょうを 高く あげて、ぐっと 力を入れる' },
    { at: SPLIT, label: 'ぱかっ! と ふたつに わる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '割 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
