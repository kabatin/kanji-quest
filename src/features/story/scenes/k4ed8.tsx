/*
 * 付(つける): ともだちの むねに、手で バッジを ぺたっと つけて あげる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻) … 左の ともだち。1画目 は あたま から せなか の ななめ、2画目 は からだ と あし
 *   3画目(一)    … バッジを もった 子の うで(ともだちの むね へ のばす)
 *   4画目(亅)    … その 子の からだ(あたま から あし まで)
 *   5画目(丶)    … てのひら の うえ の、ぴかぴか の バッジ(の ひかり)
 *   (絵の 画は むりに 字に 合わせず、だいたい 同じ 場所・同じ 向き で そろえる)
 *
 * ながれ
 *   ともだちが ひとり、むね を 見て しょんぼり(みんなは バッジ を つけている)
 *   → もう ひとりの 子が バッジを もって あるいてくる → ともだち は びっくり
 *   → 子が 手を のばして、むね に バッジを ぺたっと つける
 *   → ともだち は 大よろこび、バッジ が ぴかっと ひかる
 *   → ほね が ひかって、絵が うすくなり、字「付」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, personRig, Sigh, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '付'

/** くぎり の時間(秒) */
const COME = 0.9
const ARRIVE = 2.6
const REACH = 3.0
const PIN = 4.1
const HAPPY = 4.3
const INK = 6.0
const DONE = 8.8
const DURATION = 9.6

const GROUND = 96
const HEIGHT = 44
/** ともだち(こし の x)。からだ が 2画目の あたり */
const FRIEND_X = 30
/** バッジを つける むね の 場所 */
const CHEST: readonly [number, number] = [34.2, 70]
/** 渡す子 が とまる x */
const GIVER_X = 54

const GOLD = '#ffc933'
const GOLD_DARK = '#e09a1c'
const RIBBON = '#e8584f'

/** バッジ(まんなか が 0,0)。金いろの まる に ほし、した に 赤い リボン */
function Badge({ x, y, size, shine }: { readonly x: number; readonly y: number; readonly size: number; readonly shine: number }) {
  const r = size
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-r * 0.55} ${r * 0.6} L${-r * 0.85} ${r * 1.9} L${-r * 0.2} ${r * 1.5} L${r * 0.1} ${r * 1.95} L${r * 0.35} ${r * 0.8} Z`} fill={RIBBON} />
      <circle r={r} fill={GOLD_DARK} />
      <circle r={r * 0.82} fill={GOLD} />
      <path
        d={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
          .map((i) => {
            const a = (-Math.PI / 2) + (i * Math.PI) / 5
            const rr = i % 2 === 0 ? r * 0.6 : r * 0.26
            return `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`
          })
          .join(' ') + ' Z'}
        fill="#fff6c8"
      />
      <circle cx={-r * 0.38} cy={-r * 0.42} r={r * 0.18} fill="#ffffff" opacity={0.5 + shine * 0.5} />
    </g>
  )
}

/** ひかった しゅんかん の 「ぴかっ」。4本の すじ */
function Flash({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  const len = 3 + p * 5
  return (
    <g stroke="#ffe27a" strokeWidth="1.1" strokeLinecap="round" opacity={1 - p}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180
        const c = Math.cos(rad)
        const s = Math.sin(rad)
        return <line key={a} x1={x + c * (4 + p * 2)} y1={y + s * (4 + p * 2)} x2={x + c * (4 + p * 2 + len)} y2={y + s * (4 + p * 2 + len)} />
      })}
    </g>
  )
}

/** ともだち。むね を 見て しょんぼり → びっくり → 大よろこび */
function Friend({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.6, backOut)
  const face: Expression = t < ARRIVE - 0.2 ? 'sad' : t < HAPPY ? 'surprised' : 'joy'
  const sigh = during(t, 0.5, COME + 0.8, 0.2)
  const hop = Math.abs(wave(t - HAPPY, 0.5)) * 2.2 * during(t, HAPPY, INK - 0.4, 0.15)
  // しょんぼり の ときは 下を 見る。バッジを 見るときも むね を 見る
  const gazeY = t < ARRIVE ? 1 : t < HAPPY + 0.4 ? 0.8 : 0
  return (
    <>
      <Layer scale={Math.max(0, pop)} origin={[FRIEND_X, GROUND]}>
        <Person
          x={FRIEND_X}
          y={GROUND}
          build="child"
          height={HEIGHT}
          facing="right"
          look={LOOKS.girl}
          face={face}
          gazeY={gazeY}
          lift={hop}
          pose={{ torso: t < ARRIVE ? 5 : 0, head: t < ARRIVE ? 12 : 0, leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 } }}
        />
      </Layer>
      <Sigh x={FRIEND_X + 8} y={GROUND - HEIGHT * 0.9} p={span(t, 0.5, COME + 0.8, easeOut)} show={sigh} />
      <Hearts t={t} x={FRIEND_X - 2} y={GROUND - HEIGHT - 2} show={during(t, HAPPY + 0.2, INK - 0.3, 0.2)} />
    </>
  )
}

/** バッジを もった 子(主役)。あるいてきて、手を のばし、むね に つける */
function Giver({ t }: SceneProps) {
  if (t < COME - 0.1) return null
  const w = walk(t, { from: 126, to: GIVER_X, start: COME, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.36, armSwing: 14 })
  // バッジを もつ うで: あるく あいだ は むね の まえ で もち、とどいたら むね へ のばす
  const carry: LimbAngles = { swing: 55, bend: 70 }
  const walkArm = w.pose.rightArm ?? { swing: 4, bend: 8 }
  const raise = span(t, COME - 0.1, COME + 0.3)
  const holding = mixLimb(walkArm, carry, raise)
  const reach = span(t, ARRIVE, REACH + 0.5, easeInOut)
  const back = span(t, PIN + 0.2, PIN + 0.9, easeInOut)
  const out = mixLimb(holding, { to: CHEST }, reach)
  const arm = mixLimb(out, { swing: 8, bend: 14 }, back)
  const face: Expression = t < HAPPY ? 'smile' : 'joy'
  const props = {
    ...w,
    y: GROUND,
    build: 'child',
    height: HEIGHT,
    look: { ...LOOKS.boy },
    face,
    gazeY: 0,
    pose: { ...w.pose, rightArm: arm, torso: reach * (1 - back) * 5 },
  } as const
  const rig = personRig(props)
  const hand = rig.world.arms.right.end
  // バッジ: 手の中 → むね に ぺたっ
  const stuck = t >= PIN
  const bx = stuck ? CHEST[0] : hand[0]
  const by = stuck ? CHEST[1] : hand[1]
  return (
    <>
      <Person {...props} />
      <Badge x={bx} y={by - (stuck ? 0 : 1)} size={stuck ? 2.7 : 2.4} shine={0} />
      <Flash x={CHEST[0]} y={CHEST[1]} p={span(t, PIN, PIN + 0.6)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Friend t={t} />
        <Giver t={t} />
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
    { at: 0, label: 'ともだちが ひとり、しょんぼり', sound: 'pop' },
    { at: COME, label: 'バッジを もった 子が あるいてくる' },
    { at: REACH, label: '手を のばして、むねに バッジを つける', sound: 'pop' },
    { at: HAPPY, label: 'ともだち は 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '付 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
