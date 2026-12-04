/*
 * 湖(みずうみ): ひろい 水の うえを、ボートが すいすい すすむ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)  … 水(ひだりの 水の わ)。ボートの うしろに ひろがる 波
 *   4・5画目(十)  … ボートの ほばしら(5画目・たて)と、ほを はる よこの はしら(4画目)
 *   6〜8画目(口)  … ボートの 船ばら(はこの かたち)
 *   9〜12画目(月) … みぎがわ の たかい 山(月 の かたち の おかと、2本の すじ)
 *
 * ながれ
 *   ひろい みずうみ → 風が ない ので、ボートの 子は こまった かお(あせ)
 *   → 風が ふいてきて、子が ほを ひっぱって あげる → ほが ふくらんで、ボートが すいすい
 *   → 子は 大よろこび(鳥も とんでくる)→ ほね が ひかって、絵が うすくなり、字「湖」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, mixLimb, PALETTE, Mountain, Person, posture, Sun, Sweat, Wind, type Expression } from '../sceneFigures'

const CHAR = '湖'

/** くぎり の時間(秒) */
const WORRY = 1.2
/** 風が ふいてくる */
const BREEZE = 2.8
/** ほを ひっぱりあげる */
const HOIST = 3.3
const HOISTED = 4.5
/** ボートが すべりだす・とまる */
const GLIDE = 4.3
const ARRIVE = 6.6
const INK = 7.0
const DONE = 10.2
const DURATION = 11

/** 水面の たかさ(うしろの 山の ふもと) */
const LAKE_TOP = 54
/** 船の まんなかの x と、すべりだす まえの ずれ */
const START_SHIFT = -20
/** 船ばら: ふち(上)の y と、そこ(下)の y */
const RIM = 66
const KEEL = 80
const WATERLINE = 74

/** 水 の わ(ほね ではなく、ただの 絵): 左右に ゆれる 波の すじ */
function Lake({ t }: SceneProps) {
  const fill = span(t, 0, 0.7, easeOut)
  const lines = [
    [14, 60], [58, 58.5], [86, 62], [30, 68], [96, 70], [8, 78], [78, 79], [20, 90], [62, 92], [98, 88],
  ] as const
  return (
    <>
      <Layer scaleY={fill} origin={[0, 99]}>
        <rect x="-2" y={LAKE_TOP} width="113" height="50" fill={PALETTE.water} />
        <rect x="-2" y={LAKE_TOP} width="113" height="3" fill={PALETTE.waterLight} opacity="0.7" />
        {lines.map(([x, y], i) => (
          <path key={`${x}-${y}`} d={`M${x} ${y} q3 -1.6 6 0 q3 1.6 6 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" transform={`translate(${wave(t, 3.2, i * 0.37) * 1.6} 0)`} />
        ))}
      </Layer>
    </>
  )
}

/** ボートの うしろに のこる 波(すすんだ あと) */
function Wake({ t, x }: { readonly t: number; readonly x: number }) {
  const go = span(t, GLIDE, ARRIVE)
  if (go <= 0) return null
  return (
    <g fill="none" stroke={PALETTE.waterLight} strokeLinecap="round">
      {[0, 0.3, 0.6].map((offset, i) => {
        const p = (((t - GLIDE) * 0.55 + offset) % 1 + 1) % 1
        return <path key={offset} d={`M${x - 4 - p * 16} ${WATERLINE + 1 + i * 2.2} q-3 1 -6 0`} strokeWidth="1" opacity={(1 - p) * 0.9} />
      })}
    </g>
  )
}

/** 船ばら の うしろ がわ(中の かべ)。子は この 手前に すわる */
function HullBack() {
  return <path d={`M24 ${RIM} L75 ${RIM} L68 ${KEEL} L31 ${KEEL} Z`} fill="#a86a43" />
}

/** 船ばら の てまえ がわ。ふちの 白い すじ つき(6〜8画目の 口の かたち) */
function HullFront() {
  return (
    <>
      <path d={`M22 ${RIM - 1} L77 ${RIM - 1} Q76 ${RIM + 1.4} 74 ${RIM + 3} L68.5 ${KEEL - 1} Q67.5 ${KEEL + 1} 65 ${KEEL} L34 ${KEEL} Q31.4 ${KEEL + 1} 30.5 ${KEEL - 1} L25 ${RIM + 3} Q23 ${RIM + 1.4} 22 ${RIM - 1} Z`} fill="#d9654b" />
      <path d={`M22 ${RIM - 1} L77 ${RIM - 1} L76.4 ${RIM + 1.6} L22.6 ${RIM + 1.6} Z`} fill="#fff1d6" />
    </>
  )
}

/** 船ばら の 水に つかった ぶぶん(水が 手前から かぶさる) */
function WaterFront({ t }: SceneProps) {
  const sway = wave(t, 1.6) * 0.8
  return (
    <path d={`M20 ${WATERLINE + 1} q4 ${-2 + sway} 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 L76 ${KEEL + 3} L20 ${KEEL + 3} Z`} fill={PALETTE.water} opacity="0.92" />
  )
}

/** ほ と ほばしら。hoist 0 → 1 で ほが あがる。fill は 風で ふくらむ ぐあい */
function Sail({ hoist, fill, t }: { readonly hoist: number; readonly fill: number; readonly t: number }) {
  const belly = 3 + fill * 9 + wave(t, 0.8) * fill * 0.9
  return (
    <>
      {/* ほばしら(5画目) */}
      <rect x="49.2" y="17" width="1.8" height="49.5" rx="0.9" fill={PALETTE.bark} />
      {/* ほを ひらく よこの はしら(4画目)。ほを たたんだ ときは ここに まく */}
      <rect x="49.2" y="51" width={19} height="1.7" rx="0.8" fill={PALETTE.barkDark} />
      {hoist < 1 && <rect x="50.4" y="48.4" width="15" height="3.2" rx="1.6" fill="#f4f1e6" />}
      {hoist > 0 && (
        <Layer scaleY={hoist} origin={[50, 51]}>
          <path d={`M51 19 Q${51 + belly} 33 ${50 + 17} 51 L51 51 Z`} fill="#fbfaf2" />
          <path d={`M51 19 Q${51 + belly * 0.5} 34 ${50 + 8} 51 L51 51 Z`} fill="#ece8d6" />
        </Layer>
      )}
      {/* てっぺんの はた */}
      <path d={`M51 17 L${58 + wave(t, 0.5) * 1} ${19.6} L51 22 Z`} fill="#f2b632" opacity={span(hoist, 0, 0.3)} />
    </>
  )
}

/** 主役の 子(横むき)。ボートの 中に すわっている。つかれた かお → おどろき → 大よろこび */
function Child({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const face: Expression = t < BREEZE ? (t < WORRY ? 'normal' : 'worried') : t < HOISTED ? 'surprised' : 'joy'
  // ほを ひっぱる: 手が ほばしらの わきで 下から 上へ。ひっぱり おわると こしの よこで ロープを にぎる
  const pull = span(t, HOIST, HOISTED, easeInOut)
  const reach = span(t, BREEZE + 0.1, HOIST, easeOut)
  const idle = { swing: 38, bend: 36 }
  const rope = mixLimb(idle, { to: [x + 12, y - 25 + pull * 13] }, reach)
  const back = pull >= 1 ? mixLimb({ to: [x + 12, y - 12] }, { swing: 50, bend: 40 }, span(t, HOISTED, HOISTED + 0.5)) : rope
  const cheer = span(t, ARRIVE - 1.2, ARRIVE - 0.8, easeOut) * (1 - span(t, ARRIVE + 0.2, INK - 0.1))
  const hand = cheer > 0 ? mixLimb(back, { swing: 125 + wave(t, 0.5) * 8, bend: 10 }, cheer) : back
  return <Person x={x} y={y} build="child" height={44} facing="right" look={LOOKS.boy} face={face} gaze={0.4} pose={{ ...posture('sitFloor', 'right'), rightArm: hand, leftArm: hand, torso: t < BREEZE ? 8 : 0, head: t < BREEZE ? 6 : -2 }} />
}

/** ボートぜんたい。おおきな 動きは この 中で 1か所 に まとめる */
function Boat({ t }: SceneProps) {
  const pop = span(t, 0.3, 0.9, backOut)
  if (pop <= 0) return null
  // すべりだす(さいごは ゆっくり とまる)
  const shift = mix(t, GLIDE, ARRIVE, START_SHIFT, 0, easeOut)
  const bob = wave(t, 1.8) * (t < GLIDE ? 0.5 : 0.9)
  const hoist = span(t, HOIST, HOISTED, easeInOut)
  // 風を うけて ほが ふくらむ。はしりおわる ころには おさまる
  const fill = span(t, HOISTED - 0.6, GLIDE + 0.9) * (1 - span(t, ARRIVE - 0.8, ARRIVE + 0.5) * 0.6)
  const sit = 71.5
  const x = 36 + shift
  return (
    <Layer opacity={pop} scale={0.7 + 0.3 * pop} origin={[48 + shift, WATERLINE]}>
      <Layer x={shift} y={bob} origin={[48, WATERLINE]}>
        <Wake t={t} x={22} />
        <HullBack />
        <Sail hoist={hoist} fill={fill} t={t} />
      </Layer>
      <Child t={t} x={x} y={sit + bob} />
      <Layer x={shift} y={bob}>
        <HullFront />
      </Layer>
      <Layer x={shift} y={0}>
        <WaterFront t={t} />
      </Layer>
    </Layer>
  )
}

/** ボートの うしろの 雲と 空の とり */
function Sky({ t }: SceneProps) {
  const fly = span(t, ARRIVE - 1.4, ARRIVE + 0.6)
  return (
    <>
      <Sun t={t} x={22} y={13} r={5.4} />
      <Clouds t={t} at={[[52, 8, 0.8], [96, 15, 0.6]]} speed={1} />
      {fly > 0 && <Bird x={104 - fly * 70} y={22 + Math.sin(fly * 5) * 3} t={t} flying facing="left" size={0.9} />}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // 子の あたま(あせ・風の めやす)
  const sweat = during(t, WORRY, BREEZE, 0.2)
  const shift = mix(t, GLIDE, ARRIVE, START_SHIFT, 0, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sky t={t} />
        <Mountain shape={{ top: [84, 20], foot: LAKE_TOP + 4, half: 34, straight: 0.5 }} far rise={span(t, 0, 0.7, easeOut)} />
        <Mountain shape={{ top: [14, 34], foot: LAKE_TOP + 4, half: 28, straight: 0.55 }} far rise={span(t, 0.1, 0.8, easeOut)} />
        <Lake t={t} />
        <Wind t={t} x={4} y={42} show={during(t, BREEZE, ARRIVE + 0.2, 0.4)} dir={1} reach={55} />
        <Boat t={t} />
        <Sweat t={t} x={49 + shift} y={36} show={sweat} />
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
    { at: 0, label: 'ひろい みずうみ', sound: 'pop' },
    { at: WORRY, label: '風が なくて、ボートは うごかない' },
    { at: BREEZE, label: '風が ふいてきた', sound: 'pop' },
    { at: HOIST, label: 'ほを ひっぱりあげる' },
    { at: GLIDE, label: 'ボートが すいすい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '湖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
