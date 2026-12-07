/*
 * 害(がい): いえの なかへ、ありが おかしを はこんでいく。(いえ に ありが 入って おかしを もっていく)
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … いえの えんとつ
 *   2・3画目   … やね(のき の ひろがり)
 *   4〜7画目   … いえの かべ(まど の あたり)。よこ に ならぶ 線
 *   5画目(丨)  … いえの まんなか
 *   8〜10画目  … いりぐち(口)。ありが 入っていく とびら の まわり
 *   (字の 画は <Ink> が 書く。絵の ほとんどは「だいたい 同じ 場所」に おく)
 *
 * ながれ
 *   いえが たつ → 女の子が おかしを 地面に おいて にっこり
 *   → ありが ぞろぞろ。おかしの かけらを もって いえの 入りぐち へ はこんでいく
 *   → 女の子は びっくり → こまった顔 → でも ありの ぎょうれつに 見とれて わらう
 *   → ほね が ひかって、絵が うすくなり、字「害」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, posture, shade, Notice, Sweat, type Expression } from '../sceneFigures'

const CHAR = '害'

/** くぎり の時間(秒) */
const GIRL = 0.7
const PLACE = 1.3
const ANTS = 2.3
const SURPRISE = 2.6
const WORRY = 3.9
const SMILE = 5.2
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** いえ の 入りぐち(まんなか の x と はば) */
const DOOR_X = 54
const DOOR_W = 18
/** おかしの おいてある 場所 */
const COOKIE: readonly [number, number] = [82, 93.2]
const GIRL_X = 98

/** やね・かべ・えんとつ・入りぐち。字の 画の まわり に だいたい そろえる */
function Home({ t }: SceneProps) {
  const pop = span(t, 0, 0.8, backOut)
  const smoke = span(t, 0.9, 3.4)
  return (
    <Layer scale={Math.max(0, pop)} origin={[54, GROUND]}>
      <ellipse cx="55" cy="97.6" rx="36" ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ */}
      <rect x="31" y="27" width="49" height="70" rx="1.5" fill={PALETTE.wall} />
      <rect x="31" y="27" width="49" height="5" fill={shade(PALETTE.wall, 0.08)} />
      {/* えんとつ(1画目) */}
      <rect x="49" y="8" width="9" height="12" rx="1" fill="#b66a4c" />
      <rect x="48" y="6.6" width="11" height="3" rx="1" fill="#8e4f38" />
      {/* やね(2・3画目) */}
      <path d="M22 29 L39 15 L69 15 L88 29 Z" fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M22 29 H88" stroke={shade(PALETTE.roof, 0.2)} strokeWidth="1.4" strokeLinecap="round" />
      {/* まど */}
      {[36, 62].map((x) => (
        <g key={x}>
          <rect x={x} y="38" width="12" height="13" rx="0.8" fill="#cfe6f5" />
          <path d={`M${x + 6} 38 v13 M${x} 44.5 h12`} stroke={shade(PALETTE.wall, 0.25)} strokeWidth="0.7" />
        </g>
      ))}
      {/* 入りぐち: ありが くぐる あなぐら(くらい 入りぐち) */}
      <rect x={DOOR_X - DOOR_W / 2 - 1.4} y="71.6" width={DOOR_W + 2.8} height="26" rx="2" fill={PALETTE.wood} />
      <rect x={DOOR_X - DOOR_W / 2} y="73" width={DOOR_W} height="24" rx="1.4" fill="#4a3426" />
      <rect x={DOOR_X - DOOR_W / 2 - 4} y="96" width={DOOR_W + 8} height="1.8" rx="0.8" fill="#9c8a76" />
      {/* えんとつの けむり */}
      {smoke > 0 && smoke < 1 && (
        <g fill="#ffffff" opacity={0.75 * Math.sin(smoke * Math.PI)}>
          <circle cx={54 + smoke * 4} cy={5 - smoke * 3} r={1.8 + smoke * 1.6} />
        </g>
      )}
    </Layer>
  )
}

/** おかし(クッキー)。かけらを とられるたび ちいさくなる */
function Cookie({ t }: SceneProps) {
  const appear = span(t, PLACE, PLACE + 0.35, backOut)
  if (appear <= 0) return null
  const taken = ANT_STARTS.filter((s) => t >= s + 0.25).length
  const size = Math.max(0.25, 1 - taken * 0.15)
  return (
    <Layer scale={Math.max(0, appear) * size} origin={[COOKIE[0], COOKIE[1] + 2.4]}>
      <ellipse cx={COOKIE[0]} cy={COOKIE[1] + 2.4} rx="4.6" ry="0.9" fill="#000000" opacity="0.12" />
      <ellipse cx={COOKIE[0]} cy={COOKIE[1]} rx="4.4" ry="3" fill="#e0a85c" />
      <ellipse cx={COOKIE[0] - 0.6} cy={COOKIE[1] - 0.6} rx="3.2" ry="1.9" fill="#edbd78" />
      {[[-1.8, 0.2], [0.8, -0.8], [1.8, 0.7], [-0.4, 1.2]].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={COOKIE[0] + dx} cy={COOKIE[1] + dy} r="0.5" fill="#6b3f26" />
      ))}
    </Layer>
  )
}

/** 1ぴき め から じゅんに かけらを もって 出ていく */
const ANT_STARTS = [ANTS, ANTS + 0.6, ANTS + 1.2, ANTS + 1.8, ANTS + 2.4] as const
const ANT_TRIP = 2.3

/** ありの 1ぴき。左むき。ほそい 足は 3本ずつ こうごに ふれる(ありは 歩き が この形) */
function Ant({ x, y, phase, crumb, opacity }: { readonly x: number; readonly y: number; readonly phase: number; readonly crumb: boolean; readonly opacity: number }) {
  const a = Math.sin(phase)
  const b = -a
  const leg = (lx: number, swing: number, back: number) => `M${lx} ${-1.8} L${lx + swing * 1.1 + back} ${-0.4} L${lx + swing * 1.4 + back} 0`
  const lift = (v: number) => Math.max(0, v) * 0.5
  return (
    <g transform={`translate(${x} ${y}) scale(1.5)`} opacity={opacity}>
      <g fill="none" stroke="#2c1d17" strokeWidth="0.45" strokeLinecap="round" strokeLinejoin="round">
        <path d={leg(-0.2, a, 0)} transform={`translate(0 ${-lift(a)})`} />
        <path d={leg(1.2, b, 0)} transform={`translate(0 ${-lift(b)})`} />
        <path d={leg(2.6, a, 0)} transform={`translate(0 ${-lift(a)})`} />
        {/* むこうがわの 足(うすく) */}
        <path d={leg(0.5, b, 0)} opacity="0.5" transform={`translate(0 ${-lift(b)})`} />
        <path d={leg(1.9, a, 0)} opacity="0.5" transform={`translate(0 ${-lift(a)})`} />
      </g>
      {/* おなか・むね・あたま */}
      <ellipse cx="3.7" cy="-2.6" rx="2.2" ry="1.6" fill="#3a2720" />
      <ellipse cx="0.9" cy="-2.7" rx="1.2" ry="1" fill="#4a3228" />
      <circle cx="-1.1" cy="-3" r="1.1" fill="#3a2720" />
      <path d="M-1.6 -3.9 Q-2.6 -5.2 -3.4 -4.9" fill="none" stroke="#2c1d17" strokeWidth="0.35" strokeLinecap="round" />
      <circle cx="-1.5" cy="-3.2" r="0.22" fill="#ffffff" />
      {crumb && (
        <g>
          <ellipse cx="-2.9" cy="-4.1" rx="1.5" ry="1.1" fill="#e0a85c" />
          <circle cx="-3.1" cy="-4.2" r="0.3" fill="#6b3f26" />
        </g>
      )}
    </g>
  )
}

/** ありの ぎょうれつ。おかしの そばで かけらを もち、いえの 入りぐち へ */
function AntLine({ t }: SceneProps) {
  return (
    <>
      {ANT_STARTS.map((start, i) => {
        if (t < start) return null
        const p = span(t, start + 0.25, start + 0.25 + ANT_TRIP)
        // かけらを ひろう まで は おかしの そば で ちょこっと 動く
        const x = mix(t, start + 0.25, start + 0.25 + ANT_TRIP, COOKIE[0] - 3, DOOR_X + 3)
        const arrive = span(t, start + ANT_TRIP - 0.3, start + ANT_TRIP + 0.3)
        const from = span(t, start, start + 0.25)
        const opacity = from * (1 - arrive)
        const xx = p <= 0 ? mix(t, start, start + 0.25, COOKIE[0] + 6, COOKIE[0] - 3) : x
        return <Ant key={i} x={xx} y={GROUND + 0.8 + (i % 2) * 0.3} phase={t * 24 + i * 1.7} crumb={t > start + 0.2} opacity={opacity} />
      })}
    </>
  )
}

/** 主役の 女の子。おかしを おいて にっこり → びっくり → こまった → わらう */
function Girl({ t }: SceneProps) {
  const pop = span(t, 0.3, GIRL + 0.2, backOut)
  if (pop <= 0) return null
  const face: Expression = t < SURPRISE ? 'smile' : t < WORRY ? 'surprised' : t < SMILE ? 'worried' : 'joy'
  const squat = posture('squat', 'left')
  // おかしを 地面に おく: うで を 地面へ のばして、おいたら ひざ へ もどす
  const reach = span(t, 0.9, PLACE, easeInOut) * (1 - span(t, PLACE + 0.2, PLACE + 0.7, easeInOut))
  const rightArm = mixLimb(squat.rightArm ?? { swing: 4, bend: 88 }, { to: [COOKIE[0] + 1.2, COOKIE[1] - 0.5] }, reach)
  const follow = during(t, SURPRISE, SMILE + 1.5, 0.2)
  // ありを 目で おう: 頭を うつむけ ぎみ に、ときどき ゆれる
  const head = mix(t, SURPRISE - 0.2, SURPRISE + 0.4, squat.head ?? -20, -8) + wave(t, 1.8) * 2 * follow
  return (
    <Layer scale={pop} origin={[GIRL_X, GROUND]}>
      <Person x={GIRL_X} y={GROUND} facing="left" height={44} look={LOOKS.girl} face={face} gazeY={0.7} pose={{ ...squat, rightArm, head }} />
    </Layer>
  )
}

/** ありを 見つけた しるし(「はっ」)と、こまった ときの あせ */
function Feelings({ t }: SceneProps) {
  // しゃがんだ 女の子の あたまの あたり
  return (
    <>
      <Notice x={93} y={62} r={3.6} show={during(t, SURPRISE, SURPRISE + 0.9, 0.15)} dir={-1} />
      <Sweat t={t} x={89} y={66} show={during(t, WORRY, SMILE, 0.2)} dir={-1} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flyX = 125 - span(t, 4.4, 6.2, easeOut) * 40
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Home t={t} />
        <Cookie t={t} />
        <AntLine t={t} />
        <Girl t={t} />
        <Feelings t={t} />
        {t > 4.4 && <Bird x={flyX} y={12 + Math.sin(t * 2) * 1.2} t={t} flying facing="left" size={0.8} />}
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
    { at: 0, label: 'いえが たつ', sound: 'pop' },
    { at: PLACE, label: '女の子が おかしを おく', sound: 'pop' },
    { at: ANTS, label: 'ありが おかしを もって いえへ' },
    { at: SURPRISE, label: 'びっくり!', sound: 'pop' },
    { at: SMILE, label: 'ありの ぎょうれつ を わらって 見る' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '害 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
