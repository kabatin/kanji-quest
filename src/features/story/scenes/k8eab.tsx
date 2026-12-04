/*
 * 身(み): ごはんを いっぱい たべて、おなかが ぽっこり。人の かたち。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … あたまの てっぺんの はねた かみ
 *   2画目(丨)  … せなか がわの 体の せん
 *   3画目(口)  … ぽっこり ふくらんだ おなか(上から まえ、したまで ひとまわり)
 *   4・5画目   … おなかの 中の 2本の すじ(ふくれた ふくの しわ)
 *   6画目(一)  … おなかを ぽんと たたく うで
 *   7画目(ノ)  … おなかの まえから したへ ながれる 足
 *   (ぴったり 重ならなくても だいたい 同じ 場所・同じ 向き で よい)
 *
 * ながれ
 *   はらぺこの 子が、ごはんを もって あるいてくる(お茶わんから ゆげ)
 *   → おはしで ぱくぱく たべる。ひとくち ごとに、おなかが だんだん ふくらむ
 *   → からっぽに なって「ごちそうさま」。ぽっこりの おなかを ぽんぽん たたく
 *   → ほね が ひかって、絵が うすくなり、字「身」が のこる
 *
 * 人は Person(あるきは walk)。おなかは Person の held(体の まえ・てまえの うで の うしろ)に描く。
 * お茶わん・おはし・ごはん・ゆげ は この場面で 描く。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '身'

/** くぎり の時間(秒) */
const WALK = 0.5
const ARRIVE = 2.0
const EAT = 2.5
const EAT_END = 5.4
const PAT = 5.6
const INK = 7.0
const DONE = 9.9
const DURATION = 10.8

const GROUND = 96
const HEIGHT = 84
const KID_X = 54
const SHIRT = '#f2c14e'
const LOOK = { ...LOOKS.boy, top: SHIRT }

const RICE = '#fffdf4'
const BOWL = '#e9805a'
const BOWL_DARK = '#c9603f'
const CHOPSTICK = '#b98152'

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** おなかの ふくらみ(0 = ぺたんこ、1 = ぽっこり)。ひとくち ごとに すこし ずつ */
function bellyAt(t: number): number {
  const p = span(t, EAT, EAT_END - 0.3)
  // かいだん の ように ふくらむ(ひとくち ごとに ぷくっ)
  const step = Math.floor(p * 3) / 3 + span(p * 3 % 1, 0, 0.6, easeOut) / 3
  return Math.min(1, p >= 1 ? 1 : step)
}

/** 子の 体(あたま・どう・あし)。うで は 場面で きめる */
function kidBase(t: number): PersonProps {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 14 })
  return { ...w, y: GROUND, look: LOOK }
}

/** おなか(体の まえ に ふくらむ)。Person の held に わたす。てまえ の うで の うしろ に なる */
function Belly({ x, g, patting }: { readonly x: number; readonly g: number; readonly patting: number }) {
  const squash = 1 - patting * 0.05
  const cx = x + 3.5 + 6 * g
  const cy = 54 + 2 * g
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={(2.5 + 8.5 * g) * squash} ry={8 + 4 * g} fill={SHIRT} />
      {/* ふくれた ふくの しわ(1だん だけ) */}
      <path d={`M${cx - 4.5 * g} ${cy - 7 * g} q${3 * g} ${4 * g} 0 ${8 * g}`} fill="none" stroke="#000000" opacity={0.12 * g} strokeWidth="1" strokeLinecap="round" />
    </>
  )
}

/** お茶わん。手(hx, hy)が 下から ささえる。ごはん は へっていく */
function RiceBowl({ hx, hy, rice, steam, t }: { readonly hx: number; readonly hy: number; readonly rice: number; readonly steam: number; readonly t: number }) {
  const top = hy - 6.5
  const mound = 3.6 * Math.max(0, rice)
  return (
    <g>
      {rice > 0.02 && (
        <>
          <path d={`M${hx - 5.2} ${top} Q${hx} ${top - mound * 2} ${hx + 5.2} ${top} Z`} fill={RICE} />
          <circle cx={hx - 1.5} cy={top - mound * 0.8} r="0.5" fill="#d9d2bc" />
        </>
      )}
      <path d={`M${hx - 6} ${top} L${hx + 6} ${top} Q${hx + 5.4} ${hy + 0.5} ${hx} ${hy + 0.8} Q${hx - 5.4} ${hy + 0.5} ${hx - 6} ${top} Z`} fill={BOWL} />
      <rect x={hx - 6.2} y={top - 0.7} width="12.4" height="1.8" rx="0.9" fill={BOWL_DARK} />
      <path d={`M${hx - 2.8} ${hy + 0.9} h5.6 v1 h-5.6 Z`} fill={BOWL_DARK} />
      {steam > 0 &&
        [-3, 0.5, 4].map((dx, i) => {
          const p = ((t * 0.9 + i * 0.33) % 1)
          return (
            <path
              key={dx}
              d={`M${hx + dx} ${top - 4 - p * 6} q1.6 -1.8 0 -3.4 q-1.6 -1.8 0 -3.4`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1"
              strokeLinecap="round"
              opacity={steam * Math.sin(p * Math.PI) * 0.8}
            />
          )
        })}
    </g>
  )
}

/** おはし(手の先 から 先っぽ まで)。先に ごはん が ひとつぶ */
function Chopsticks({ from, tip, grain }: { readonly from: Pt; readonly tip: Pt; readonly grain: boolean }) {
  return (
    <g strokeLinecap="round">
      <line x1={from[0] - 0.4} y1={from[1] + 0.4} x2={tip[0]} y2={tip[1]} stroke={CHOPSTICK} strokeWidth="0.8" />
      <line x1={from[0] + 0.4} y1={from[1] - 0.2} x2={tip[0] + 0.5} y2={tip[1] - 0.5} stroke={CHOPSTICK} strokeWidth="0.8" />
      {grain && <ellipse cx={tip[0] + 0.3} cy={tip[1] - 0.9} rx="1.1" ry="0.8" fill={RICE} />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const base = kidBase(t)
  const g = bellyAt(t)
  const x = base.x
  // 顔の 場所(おはしを とどかせる くち)
  const rig0 = personRig({ ...base, pose: base.pose })
  const head = rig0.world.head
  const headR = rig0.body.headR * rig0.scale
  const mouth: Pt = [head[0] + headR * 0.85, head[1] + headR * 0.45]

  // お茶わん を もつ 高さ: あるく ときは むねの 前、たべる ときは あごの 下
  const carry: Pt = [x + 12, 54]
  const raised: Pt = [x + 11.5, mouth[1] + 13]
  const pose1 = span(t, ARRIVE, EAT, easeInOut)
  const lower = span(t, EAT_END, EAT_END + 0.5, easeInOut)
  const up = span(t, PAT + 1.5, PAT + 2.2, easeInOut)
  const bowlHand = lerpPt(lerpPt(carry, raised, pose1), [x + 15, 72], lower)
  const bowlHandUp: Pt = lerpPt(bowlHand, [x + 16, 38], up)

  // ひとくち: おはしが お茶わん → くち を いったりきたり
  const eating = t >= EAT && t < EAT_END
  const k = eating ? (1 + wave(t - EAT, 0.95, -0.25)) / 2 : 0
  const dipPoint: Pt = [bowlHand[0] + 0.5, bowlHand[1] - 9]
  const chopHand: Pt = lerpPt(dipPoint, [mouth[0] - 3, mouth[1] + 1.5], k)

  // おなか を ぽんぽん(てまえ=左手 は お茶わん、むこう=右手 で たたく)
  const pat = t >= PAT ? span(t, PAT, PAT + 0.3) : 0
  const slap = pat > 0 ? Math.max(0, wave(t - PAT, 0.5, 0.25)) : 0
  const bellyHit: Pt = [x + 8 + 6 * g - slap * 2, 54]
  const walkingNear: Limb = base.pose?.leftArm ?? { swing: 0, bend: 0 }
  const leftArm: Limb =
    t < EAT - 0.2 ? walkingNear : t < EAT_END ? mixLimb(walkingNear, { to: chopHand }, span(t, EAT - 0.3, EAT)) : mixLimb({ to: chopHand }, { to: bellyHit }, pat)
  const rightArm: Limb = { to: bowlHandUp }

  const pose = { ...base.pose, leftArm, rightArm }
  const face = t < ARRIVE + 0.3 ? 'worried' : t < EAT_END - 0.1 ? (k > 0.75 ? 'closed' : 'smile') : 'joy'
  const person: PersonProps = { ...base, pose, face, held: <Belly x={x} g={g} patting={slap} /> }

  const rice = 1 - span(t, EAT, EAT_END - 0.3)
  const showBowl = true
  const steam = rice > 0.3 ? 1 : 0
  const show = span(t, WALK - 0.1, WALK + 0.15)
  const chopsFrom = personRig(person).world.arms.left.end
  const chopsTip: Pt = [chopsFrom[0] + 4, chopsFrom[1] - 5.5]

  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={show}>
          {/* 1画目の 書きはじめ: あたまの てっぺんの はねた かみ */}
          <Person
            {...person}
            headwear={<path d="M-0.39 -0.83 Q-0.48 -1.17 -0.67 -0.95 Q-0.8 -1.24 -0.89 -0.9" fill="none" stroke={PALETTE.hair} strokeWidth="0.21" strokeLinecap="round" strokeLinejoin="round" />}
          />
          {showBowl && <RiceBowl hx={personRig(person).world.arms.right.end[0]} hy={personRig(person).world.arms.right.end[1]} rice={rice} steam={steam * span(t, ARRIVE - 0.3, ARRIVE)} t={t} />}
          {eating && <Chopsticks from={chopsFrom} tip={chopsTip} grain={k < 0.55} />}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.2, ARRIVE, 0.2)} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 12} show={during(t, PAT + 0.2, PAT + 2.2, 0.3)} />
        </Layer>
        <Bird x={20 + wave(t, 2.6) * 4} y={16 + wave(t, 1.9) * 2} t={t} flying />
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
    { at: 0, label: 'おなかを すかせた 子が ごはんを もってくる', sound: 'pop' },
    { at: EAT, label: 'ぱくぱく たべると おなかが ふくらむ' },
    { at: PAT, label: 'ごちそうさま。おなかが ぽっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '身 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
