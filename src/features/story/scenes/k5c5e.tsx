/*
 * 属(ぞく): あめの 日、いもむしが やねの 下の なかまの ところへ 入って なかま入り。
 *
 * ほね(画と絵の対応)
 *   1画目(尸の やね)    … やねの いた(ひさし)。右はしは 少し 下へ たれる
 *   2画目               … やねの 下の はり(よこ木)
 *   3画目(ノ)           … やねを ささえる ななめの はしら
 *   4画目               … はりから ぶらさがる ひもの よこ木(つり ぼう)
 *   5画目               … 左の ひも
 *   6画目 / 7画目       … つるした 2まいの いた(だん)。うえの だん と 下の だん
 *   8・9画目            … (いたの かげ) 下の だんの 下を かこむ ささえ。ここは 字の ほねだけ
 *   10画目(丨)          … 2まいの いたを つなぐ、まんなかの つる
 *   11・12画目          … つるの 下の はっぱ
 *   (8・9画目 は 絵の ふちどり。字の ほね が ひかる ときに 白く 出る)
 *
 * ながれ
 *   やねの ある 小さな おうちが できて、なかま の いもむし たち が 顔を 出す
 *   → あめが ふりだす。ひとりぼっちの いもむしが ぬれながら あるいてくる(かなしい顔)
 *   → やねの 下の なかまに 気づく → なかまが「おいでよ」と 手(あたま)を ふる
 *   → やねの 下へ 入ると あめが あたらない。にっこり、なかま入り
 *   → あめが やんで、みんなで ぴょんと はずむ → ほね が ひかって、絵が うすくなり、字「属」が のこる
 *
 * いもむしは 部品が ないので、この ファイルの 中の 小さな 関数 Caterpillar で 描く(ほしい部品 として 報告)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE, Rain, shade } from '../sceneFigures'

const CHAR = '属'

/** くぎり の時間(秒) */
const RAIN = 0.9
const ENTER = 1.2
const STOP = 3.4
const CALL = 3.5
const MOVE = 4.4
const INSIDE = 5.6
const CLEAR = 6.2
const HOP = 7.0
const INK = 7.9
const DONE = 11.0
const DURATION = 11.8

const GROUND = 97
/** やねの ひさし の はば(この x の 間は、あめが あたらない) */
const ROOF_LEFT = 26
const ROOF_RIGHT = 82
const ROOF_Y = 14

const BODY = { hero: '#8bd69a', friendA: '#ffd36b', friendB: '#ffb08a', friendC: '#b7a6f0' } as const

type Face = 'normal' | 'smile' | 'joy' | 'sad' | 'surprised'

type CaterpillarProps = {
  readonly x: number // あたま の x
  readonly y: number // 足もと(いたの 上、地面)
  readonly dir: 1 | -1 // あたま の むき(1 = 右)
  readonly phase: number // はう ときの なみ(進んだ きょりに 合わせる)
  readonly size: number
  readonly color: string
  readonly face: Face
  readonly hop?: number // はずむ 高さ
  readonly raise?: number // あたまを もちあげて ふる(0〜1)
}

/** 小さな いもむし: 4つの ふし と あたま。ふしが なみのように もちあがって すすむ */
function Caterpillar({ x, y, dir, phase, size, color, face, hop = 0, raise = 0 }: CaterpillarProps) {
  const r = 3.3 * size
  const hr = 3.9 * size
  const dark = shade(color, 0.22)
  const light = shade(color, -0.0)
  const segments = [4, 3, 2, 1].map((i) => {
    const w = Math.sin(phase - i * 1.1)
    const cx = x - dir * (i * 3.3 * size + 0.7 * size * w)
    const cy = y - r - Math.max(0, w) * 1.3 * size - hop - raise * (i === 1 ? 1.6 : 0) * size
    return { i, cx, cy }
  })
  const headLift = Math.max(0, Math.sin(phase)) * 1.3 * size + raise * 3.2 * size
  const hx = x
  const hy = y - hr - headLift - hop
  const eyeX = hx + dir * 1.6 * size
  const eyeY = hy - 0.7 * size
  const mx = hx + dir * 2.3 * size
  const my = hy + 1.7 * size
  return (
    <g>
      <ellipse cx={(x + segments[0].cx) / 2} cy={y + 0.4} rx={Math.abs(x - segments[0].cx) / 2 + 3} ry={1.3} fill="#000000" opacity={0.12 * (1 - Math.min(1, hop / 8))} />
      {segments.map(({ i, cx, cy }) => (
        <g key={i}>
          {/* あし: ふしの 下に ちょこんと */}
          <circle cx={cx + dir * 0.6 * size} cy={y - 0.5} r={0.9 * size} fill={dark} />
          <circle cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? color : light} />
          <ellipse cx={cx} cy={cy + r * 0.45} rx={r * 0.85} ry={r * 0.4} fill={dark} opacity={0.25} />
          <circle cx={cx - 0.8 * size} cy={cy - r * 0.5} r={0.7 * size} fill="#ffffff" opacity={0.45} />
        </g>
      ))}
      {/* しょっかく */}
      <g stroke={dark} strokeWidth={0.6 * size} strokeLinecap="round" fill="none">
        <path d={`M${hx + dir * 0.3 * size} ${hy - hr + 0.6} Q${hx + dir * 0.4 * size} ${hy - hr - 2.2 * size} ${hx - dir * 0.9 * size} ${hy - hr - 3 * size}`} />
        <path d={`M${hx + dir * 1.5 * size} ${hy - hr + 0.8} Q${hx + dir * 2.6 * size} ${hy - hr - 1.8 * size} ${hx + dir * 3.6 * size} ${hy - hr - 2.4 * size}`} />
      </g>
      <circle cx={hx - dir * 0.9 * size} cy={hy - hr - 3 * size} r={0.7 * size} fill={dark} />
      <circle cx={hx + dir * 3.6 * size} cy={hy - hr - 2.4 * size} r={0.7 * size} fill={dark} />
      <circle cx={hx} cy={hy} r={hr} fill={color} />
      <circle cx={hx - dir * 1.4 * size} cy={hy - hr * 0.45} r={0.8 * size} fill="#ffffff" opacity={0.45} />
      <circle cx={hx + dir * 0.2 * size} cy={hy + 1.4 * size} r={0.95 * size} fill={PALETTE.cheek} opacity={0.75} />
      {/* 目 */}
      {face === 'surprised' ? (
        <circle cx={eyeX} cy={eyeY} r={1.15 * size} fill="#ffffff" stroke={PALETTE.eye} strokeWidth={0.4 * size} />
      ) : null}
      <circle cx={eyeX} cy={face === 'sad' ? eyeY + 0.3 * size : eyeY} r={(face === 'surprised' ? 0.55 : 0.9) * size} fill={PALETTE.eye} />
      {face !== 'surprised' ? <circle cx={eyeX + dir * 0.3 * size} cy={eyeY - 0.3 * size} r={0.3 * size} fill="#ffffff" /> : null}
      {face === 'sad' ? <path d={`M${eyeX - dir * 1.3 * size} ${eyeY - 1.5 * size} L${eyeX + dir * 1.1 * size} ${eyeY - 2.1 * size}`} stroke={PALETTE.eye} strokeWidth={0.5 * size} strokeLinecap="round" /> : null}
      {/* 口 */}
      {face === 'smile' || face === 'normal' ? (
        <path d={`M${mx - 0.9 * size} ${my} Q${mx} ${my + (face === 'smile' ? 1.3 : 0.4) * size} ${mx + 0.9 * size} ${my}`} fill="none" stroke={PALETTE.mouth} strokeWidth={0.5 * size} strokeLinecap="round" />
      ) : null}
      {face === 'joy' ? <path d={`M${mx - 1.1 * size} ${my - 0.2} Q${mx} ${my + 2.2 * size} ${mx + 1.1 * size} ${my - 0.2} Z`} fill={PALETTE.mouth} /> : null}
      {face === 'sad' ? <path d={`M${mx - 0.9 * size} ${my + 0.6} Q${mx} ${my - 0.7 * size} ${mx + 0.9 * size} ${my + 0.6}`} fill="none" stroke={PALETTE.mouth} strokeWidth={0.5 * size} strokeLinecap="round" /> : null}
      {face === 'surprised' ? <ellipse cx={mx} cy={my + 0.3} rx={0.6 * size} ry={0.8 * size} fill={PALETTE.mouth} /> : null}
    </g>
  )
}

/** 小さな おうち(やね・はしら・はり・つる・いた) が そだつ */
function Shelter({ t }: SceneProps) {
  const roof = span(t, 0, 0.5, backOut)
  const post = span(t, 0.15, 0.6, easeOut)
  const inner = span(t, 0.3, 0.8, easeOut)
  return (
    <>
      {/* おくの かべ: やねの 下は ほんのり あかるい */}
      <path d="M29 18 L82 18 L82 97 L11 97 Z" fill={PALETTE.wall} opacity={0.85 * post} />
      <Layer opacity={post} scaleY={post} origin={[22, 18]}>
        <Bone char={CHAR} n={3} color={PALETTE.wood} width={4.2} />
      </Layer>
      <Layer opacity={inner} scale={0.8 + 0.2 * inner} origin={[60, 30]}>
        <Bone char={CHAR} n={2} color={PALETTE.barkDark} width={2.8} />
        {/* はりから つるす ひも と つる */}
        <path d="M58.2 29 L58.2 40" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
        <Bone char={CHAR} n={10} color={PALETTE.leafDark} width={1.6} />
        {/* 2まいの いた(だん) */}
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.8} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={2.8} />
        {/* つるの 先の はっぱ */}
        <Bone char={CHAR} n={11} color={PALETTE.leaf} width={3.4} />
        <Bone char={CHAR} n={12} color={PALETTE.leafDark} width={2.6} />
      </Layer>
      {/* やね */}
      <Layer opacity={roof} y={-14 * (1 - roof)}>
        <Bone char={CHAR} n={1} color={PALETTE.roof} width={5.6} />
        <path d="M27 20.5 L80 16.5" stroke={shade(PALETTE.roof, 0.25)} strokeWidth="1.2" strokeLinecap="round" opacity={0.6} />
      </Layer>
    </>
  )
}

/** あめ: やねの 下には ふらない(やねの はんいを くりぬいた 形で きりとる) */
function RainOutside({ t, amount }: { readonly t: number; readonly amount: number }) {
  if (amount <= 0) return null
  return (
    <>
      <clipPath id="k5c5e-dry">
        <path clipRule="evenodd" d={`M-6 -6 H116 V106 H-6 Z M${ROOF_LEFT - 8} ${ROOF_Y - 1} H${ROOF_RIGHT + 1} V106 H${ROOF_LEFT - 8} Z`} />
      </clipPath>
      <g clipPath="url(#k5c5e-dry)">
        <Rain t={t} amount={amount} ground={GROUND} />
      </g>
    </>
  )
}

const HERO_FROM = 126
const HERO_STOP = 90
const HERO_END = 54

function heroX(t: number): number {
  return HERO_FROM + (HERO_STOP - HERO_FROM) * span(t, ENTER, STOP, easeInOut) + (HERO_END - HERO_STOP) * span(t, MOVE, INSIDE, easeInOut)
}

function heroFace(t: number): Face {
  if (t < CALL - 0.2) return 'sad'
  if (t < MOVE) return 'surprised'
  if (t < HOP) return t < 5.0 ? 'normal' : 'smile'
  return 'joy'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const rainAmount = mix(t, RAIN, RAIN + 1, 0, 1) * (1 - span(t, CLEAR, CLEAR + 0.9))
  const overcast = mix(t, RAIN - 0.6, RAIN + 0.8, 0, 1) * (1 - span(t, CLEAR, CLEAR + 1.2))

  const hx = heroX(t)
  const crawling = (t >= ENTER && t < STOP) || (t >= MOVE && t < INSIDE)
  const heroPhase = (HERO_FROM - hx) * 0.8
  const hopWave = (k: number) => (t >= HOP + k && t < HOP + k + 1.4 ? Math.abs(Math.sin(((t - HOP - k) / 0.7) * Math.PI)) * 4.5 : 0)
  const heroHop = hopWave(0.1)
  // ふるえ: あめに ぬれて ぶるっと
  const shiver = t >= ENTER && t < CALL && rainAmount > 0.2 ? wave(t, 0.18) * 0.35 : 0
  const call = during(t, CALL, MOVE + 0.2, 0.2)
  const wag = wave(t, 0.55) * 0.5 + 0.5
  const pop = (a: number) => Math.max(0, span(t, a, a + 0.5, backOut))

  const friendA = pop(0.6)
  const friendB = pop(0.8)
  const friendC = pop(1.0)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} sun={[100, 12]} clouds={[[-4, 30, 1], [86, 38, 0.8]]} />
        <Shelter t={t} />
        {/* なかまの いもむし(やねの 下): 地面・下の いた・上の いた */}
        <Layer opacity={Math.min(1, friendA * 2)} scale={0.6 + 0.4 * Math.min(1, friendA)} origin={[34, GROUND]}>
          <Caterpillar x={32} y={GROUND} dir={1} phase={0} size={1.35} color={BODY.friendA} face={t < INSIDE ? 'smile' : 'joy'} raise={call * wag} hop={hopWave(0.3)} />
        </Layer>
        <Layer opacity={Math.min(1, friendB * 2)} scale={0.6 + 0.4 * Math.min(1, friendB)} origin={[58, 56]}>
          <Caterpillar x={58} y={56.6} dir={-1} phase={0} size={1.05} color={BODY.friendB} face={t < INSIDE ? 'smile' : 'joy'} raise={call * (1 - wag)} hop={hopWave(0.5)} />
        </Layer>
        <Layer opacity={Math.min(1, friendC * 2)} scale={0.6 + 0.4 * Math.min(1, friendC)} origin={[70, 43]}>
          <Caterpillar x={74} y={43.6} dir={-1} phase={0} size={1.05} color={BODY.friendC} face={t < INSIDE ? 'normal' : 'joy'} raise={call * wag} hop={hopWave(0.7)} />
        </Layer>
        {/* 主役: ひとりぼっちの いもむし */}
        {t >= ENTER - 0.4 ? (
          <Caterpillar x={hx + shiver} y={GROUND} dir={-1} phase={crawling ? heroPhase : 0} size={1.5} color={BODY.hero} face={heroFace(t)} hop={heroHop} raise={during(t, STOP, CALL + 0.2, 0.1) * 0.3} />
        ) : null}
        <Notice x={hx - 4} y={GROUND - 12} r={2.6} show={during(t, STOP - 0.1, CALL + 0.3, 0.2)} dir={-1} />
        <Hearts t={t} x={hx + 6} y={GROUND - 8} show={during(t, INSIDE, HOP + 1.8, 0.3)} />
        <RainOutside t={t} amount={rainAmount} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'やねの ある おうちが できる', sound: 'pop' },
    { at: RAIN, label: 'あめが ふってきて、ひとりぼっちの いもむしが あるいてくる' },
    { at: CALL, label: 'やねの 下の なかまに 気づく。「おいでよ」', sound: 'pop' },
    { at: INSIDE, label: 'やねの 下に 入って、なかま入り', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '属 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
