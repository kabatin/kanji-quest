/*
 * 順(じゅんばん): かもの おやこが 川を 1れつに ならんで すすむ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(川)  … 空から 見た 川の 3本の ながれ。まん中の 2画目が、かもが ならぶ みち
 *   4〜12画目(頁)    … 1れつに ならんだ かもの あたま(おやがもが 先頭、あとから 子がも)。
 *                      絵では 右の 土手(くさはら)に なる。字の 画は さいごに <Ink> で ぜんぶ 書く
 *
 * ながれ
 *   川の ながれが できる → おやがもと 3羽の 子がもが、じゅんばんに ならんで およいでくる
 *   → いちばん 後ろの 子がもが トンボに ひかれて 列から はずれる → トンボが にげて、ひとりぼっち(「?」)
 *   → おやがもが ふりむいて 気づく → 子がもが いそいで もどり、また 1れつ。にっこり
 *   → ほね が ひかって、絵が うすくなり、字「順」が のこる
 */
import { during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flower, Hearts, Notice, PALETTE, Question, Sweat, Tuft } from '../sceneFigures'

const CHAR = '順'

/** くぎり の時間(秒) */
const COME = 0.9 // かもが 入ってくる
const SETTLED = 3.6 // 1れつに ならんだ
const INK = 7.4
const DONE = 10.2
const DURATION = 11

/** かもの みち(2画目の x)。川の まんなか */
const LANE = 34
/** 子がも どうしの すきま(おやとの すきま も おなじ) */
const GAP = 16
/** 子がも の 数 */
const KIDS = 3

/** 川の きし の x(y ごとに すこし くねる) */
const bankLeft = (y: number) => 9 + 1.4 * Math.sin(y / 17)
const bankRight = (y: number) => 57 + 1.4 * Math.sin(y / 13 + 1)

/** (時刻, 値) の 点を つないで、なめらかに うごく値 を返す */
function track(t: number, keys: readonly (readonly [number, number])[]): number {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t1, v1] = keys[i]
    if (t <= t1) {
      const [t0, v0] = keys[i - 1]
      return mix(t, t0, t1, v0, v1, easeInOut)
    }
  }
  return keys[keys.length - 1][1]
}

/** 先頭(おやがも)の y。入ってきて ならび、そのあと すこし すすむ */
function leaderY(t: number): number {
  return mix(t, COME, SETTLED, -8, 74, easeOut) + mix(t, 3.7, 5.0, 0, 8, easeInOut)
}

/** 空から 見た 川(くさはら の 土手 と 水) */
function River({ t }: SceneProps) {
  const ys = Array.from({ length: 21 }, (_, i) => -4 + i * 6)
  const edge = (pad: number) =>
    `M${bankLeft(ys[0]) - pad} ${ys[0]} ` + ys.map((y) => `L${bankLeft(y) - pad} ${y}`).join(' ') + ' ' + [...ys].reverse().map((y) => `L${bankRight(y) + pad} ${y}`).join(' ') + ' Z'
  const show = span(t, 0, 0.6, easeOut)
  return (
    <Layer opacity={show}>
      {/* 土手の ふち、水 */}
      <path d={edge(2.2)} fill="#b6dc92" />
      <path d={edge(0)} fill={PALETTE.water} />
      {/* ゆっくり ながれる さざなみ と ういた葉 */}
      {Array.from({ length: 6 }, (_, k) => {
        const x = 15 + ((k * 13) % 38)
        const y = ((t * 5 + k * 21) % 125) - 8
        return <path key={k} d={`M${x - 3} ${y} q3 -1.3 6 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
      })}
      {[26, 42].map((x, i) => {
        const y = ((t * 8 + i * 47 + 10) % 120) - 6
        return <ellipse key={x} cx={x + Math.sin(t * 2 + i) * 1.2} cy={y} rx="2.2" ry="1.3" fill={PALETTE.leaf} transform={`rotate(${20 + i * 40} ${x} ${y})`} />
      })}
      {/* 川の ながれ(1・2・3画目)。上から 下へ のびる */}
      {[1, 2, 3].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.waterLight} width={2.4} opacity={0.85} to={span(t, 0.1 + n * 0.12, 0.9 + n * 0.12, easeOut)} />
      ))}
    </Layer>
  )
}

/** 右の 土手の 草と 花 */
function Bank() {
  return (
    <>
      <Tuft x={4} y={30} />
      <Tuft x={4} y={78} />
      <Tuft x={70} y={96} />
      <Tuft x={101} y={12} />
      <Tuft x={103} y={64} />
      <Flower x={73} y={11} color="#ffd24a" />
      <Flower x={100} y={36} color="#ff9fc2" />
      <Flower x={96} y={99} color="#ffffff" />
      <Flower x={76} y={64} color="#ff9fc2" />
      <Flower x={5} y={54} color="#ffd24a" />
    </>
  )
}

type DuckProps = {
  readonly x: number
  readonly y: number
  /** おおきさ(おやが 1.25) */
  readonly size: number
  /** 体の むき(度)。0 = 下(まえ)、+ で 左まわり に 左へ */
  readonly angle: number
  /** あたまの ひねり(度)。体に たいして */
  readonly look: number
  readonly body: string
  readonly wing: string
  readonly beak: string
  readonly t: number
  readonly phase: number
}

/** 空から 見た かも(下むき が まえ)。うしろに 水の すじ。あたまは くびの ところで 回る */
function Duck({ x, y, size, angle, look, body, wing, beak, t, phase }: DuckProps) {
  const sway = wave(t, 0.9, phase) * 3
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(${angle + sway})`}>
      {/* およぐと できる 水の わ */}
      <ellipse cx="0" cy="-0.5" rx="7.6" ry="9.2" fill="none" stroke={PALETTE.waterLight} strokeWidth="0.9" opacity="0.85" />
      <path d="M-2.2 -5 L0 -9 L2.2 -5 Z" fill={wing} />
      <ellipse cx="0" cy="0" rx="4.8" ry="6.4" fill={body} />
      {/* たたんだ はね(からだの 上) */}
      <ellipse cx="-2.3" cy="-0.6" rx="1.9" ry="4.2" fill={wing} />
      <ellipse cx="2.3" cy="-0.6" rx="1.9" ry="4.2" fill={wing} />
      {/* あたま(くび を じく に まわる) */}
      <g transform={`translate(0 4.6) rotate(${look})`}>
        <ellipse cx="0" cy="1.2" rx="2.1" ry="2.6" fill={body} />
        <circle cx="0" cy="3.2" r="3" fill={body} />
        <ellipse cx="0" cy="6.2" rx="1.9" ry="1.4" fill={beak} />
        <circle cx="-1.5" cy="2.6" r="0.55" fill={PALETTE.eye} />
        <circle cx="1.5" cy="2.6" r="0.55" fill={PALETTE.eye} />
      </g>
    </g>
  )
}

/** トンボ(子がもを さそう)。空から 見た すがた */
function Dragonfly({ t }: SceneProps) {
  const arrive = span(t, 3.4, 4.0, easeOut)
  const leave = span(t, 4.8, 5.3, easeIn)
  if (arrive <= 0 || leave >= 1) return null
  const x = mix(arrive, 0, 1, -6, 10) + 20 * leave + wave(t, 0.9) * 1.2
  const y = mix(arrive, 0, 1, 10, 22) - 30 * leave + wave(t, 0.7) * 1.2
  const flap = 0.45 + 0.55 * Math.abs(wave(t, 0.14))
  return (
    <g transform={`translate(${x} ${y}) rotate(${-35 - leave * 20})`}>
      <g transform={`scale(1 ${flap})`} fill="#ffffff" opacity="0.85" stroke="#9ec8e8" strokeWidth="0.3">
        <ellipse cx="-1.6" cy="-3.4" rx="3.4" ry="1.1" />
        <ellipse cx="1.6" cy="-3.4" rx="3.4" ry="1.1" />
        <ellipse cx="-1.6" cy="3.4" rx="3.4" ry="1.1" />
        <ellipse cx="1.6" cy="3.4" rx="3.4" ry="1.1" />
      </g>
      <path d="M-6.5 0 L4 0" stroke="#e8534a" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="4.6" cy="0" r="1.5" fill="#d9654b" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const lead = leaderY(t)

  // おやがも: 先頭。後ろで「ぴぃ」と きこえると ふりむく
  const momLook = 135 * (span(t, 5.3, 5.7, easeOut) - span(t, 6.3, 6.8, easeInOut))
  // 2羽目: おやの ふりむきを 見て 後ろを 気にする
  const kid2Look = 95 * (span(t, 5.6, 6.0, easeOut) - span(t, 6.4, 6.9, easeInOut))

  // 3羽目(いちばん後ろ): トンボに ひかれて 左へ はずれ、もどってくる
  const gap = track(t, [[3.6, 0], [4.3, 12], [5.7, 12], [6.5, 0]])
  const kid3 = {
    x: track(t, [[3.6, LANE], [4.3, 17], [5.7, 17], [6.5, LANE]]),
    y: lead - GAP * KIDS - gap,
    angle: track(t, [[3.6, 0], [3.9, 90], [4.4, 125], [4.9, 125], [5.2, -10], [5.7, -10], [5.8, -45], [6.2, -45], [6.6, 0]]),
    look: wave(t, 0.8) * 30 * during(t, 5.1, 5.8, 0.15),
  }

  // もどって ならんだ ときの よろこびの はずみ
  const hop = 1 + Math.sin(span(t, 6.6, 7.0) * Math.PI) * 0.18

  const kid = (i: number) => ({ x: LANE, y: lead - GAP * (i + 1), angle: 0 })

  return (
    <>
      <Layer opacity={ink.picture}>
        <rect x="0" y="0" width="109" height="109" fill={PALETTE.grass} />
        <Bank />
        <River t={t} />
        <Dragonfly t={t} />
        {/* ならぶ じゅん: おや → 子 → 子 → 子 */}
        <Duck x={LANE} y={lead} size={1.25} angle={0} look={momLook} body="#b98b5e" wing="#8f6642" beak={PALETTE.beak} t={t} phase={0} />
        <Duck {...kid(0)} size={0.8} look={0} body="#ffd95a" wing="#f2b632" beak={PALETTE.bird} t={t} phase={0.2} />
        <Duck {...kid(1)} size={0.8} look={kid2Look} body="#ffd95a" wing="#f2b632" beak={PALETTE.bird} t={t} phase={0.5} />
        <Layer scale={hop} origin={[kid3.x, kid3.y]}>
          <Duck {...kid3} size={0.8} body="#ffd95a" wing="#f2b632" beak={PALETTE.bird} t={t} phase={0.8} />
        </Layer>
        {/* きもち */}
        <Question x={kid3.x + 8} y={kid3.y - 2} show={during(t, 5.0, 5.8, 0.2)} t={t} size={7} />
        <Sweat t={t} x={kid3.x + 3} y={kid3.y + 1} show={during(t, 5.1, 5.7, 0.15)} dir={1} />
        <Notice x={LANE + 9} y={lead + 8} r={5} show={during(t, 5.3, 5.9, 0.15)} dir={1} />
        <Hearts t={t} x={LANE + 5} y={kid3.y} show={during(t, 6.9, INK - 0.1, 0.2)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '川の ながれ が できる', sound: 'pop' },
    { at: COME, label: 'かもの おやこが じゅんばんに およいでくる' },
    { at: 3.8, label: 'いちばん後ろの 子がもが トンボに ひかれて はずれる' },
    { at: 5.3, label: 'おやが ふりむく。子がもは いそいで もどる', sound: 'pop' },
    { at: 6.6, label: 'また 1れつ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '順 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
