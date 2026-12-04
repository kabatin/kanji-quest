/*
 * 館(やかた・やど): 旅人が やどで ごはんを たべて、ひとばん とまる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ・丶) … 旅人の あたまの 上の ぼうし(人の やね)  ※ 字の 飠 は「たべる」の しるし
 *   3〜6画目        … つくえ の 上の ごはん(ちゃわん と おぼん)
 *   7・8画目        … ざぶとんに すわった 旅人の ひざ(足)
 *   9〜11画目       … やどの やね(てっぺん・のき・ひさし)
 *   12画目(丨)      … やどの はしら
 *   13〜16画目      … やどの まど(上)と のれん の かかった 入口(下)
 *
 * ながれ
 *   やどが たつ → 日が くれるなか、おなかを すかせた 旅人が とぼとぼ あるいてくる
 *   → やどの おかみさんが ごはんを はこんでくる → 旅人は にこにこ たべる
 *   → 夜に なって まどに あかり、おなか いっぱいで うとうと とまる
 *   → ほね が ひかって、絵が うすくなり、字「館」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, holdPose, LOOKS, mixColor, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, LowTable, type Expression, type Facing, type Placement } from '../sceneFigures'

const CHAR = '館'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 3.0
const DOOR = 3.5
const SERVE = 5.0
const BACK = 6.3
const NIGHT = 6.0
const SLEEPY = 8.0
const INK = 9.0
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const TRAVELER_X = 16
const TABLE_X = 35
const TABLE_H = 7
/** つくえ の 上の面 の まんなか(ちゃわん を おく ところ) */
const TABLE_TOP: readonly [number, number] = [TABLE_X, GROUND - TABLE_H - 1.5]
const HOST_STAND = 52
const HOST_HOME = 74
const BODY = 58

/** やど: やね・かべ・はしら・まど・入口 */
function Inn({ t, lit }: { readonly t: number; readonly lit: number }) {
  const grow = span(t, 0, 0.9, backOut)
  const window = mixColor('#bfe3f5', '#ffe58a', lit)
  return (
    <Layer scale={grow} origin={[72, 97]}>
      <ellipse cx="72" cy="97.6" rx="24" ry="2.6" fill="#000000" opacity="0.1" />
      {/* かべ */}
      <rect x="54" y="33" width="38" height="64" fill="#f6e3c0" />
      <rect x="54" y="90" width="38" height="7" fill="#d9bd8e" />
      {/* はしら(12画目) */}
      <rect x="58.6" y="33" width="3.6" height="64" rx="1" fill={PALETTE.bark} />
      {/* まど(上) */}
      <rect x="63" y="41" width="23" height="17" rx="1.4" fill={PALETTE.bark} />
      <rect x="64.4" y="42.4" width="20.2" height="14.2" rx="0.8" fill={window} />
      <path d="M74.5 42.4 V56.6 M64.4 49.5 H84.6" stroke={PALETTE.bark} strokeWidth="1" />
      {lit > 0 && <ellipse cx="74.5" cy="49.5" rx={14 * lit} ry={11 * lit} fill="#ffe58a" opacity={0.28 * lit} />}
      {/* 入口 と のれん */}
      <rect x="63" y="62" width="24" height="35" rx="1" fill="#6b4a36" />
      <rect x="64" y="63" width="22" height="33" fill={mixColor('#7a5238', '#ffd98a', lit * 0.7)} />
      <path d="M63 62 H87 V73 H63 Z" fill="#4f9be0" />
      <path d="M69.7 62 V73 M75.5 62 V73 M81.3 62 V73" stroke="#ffffff" strokeWidth="0.7" />
      {/* やね(9〜11画目) */}
      <path d="M72 11.5 L96 34.5 Q96 36 94.5 36 H49.5 Q48 36 48 34.5 Z" fill="#c8553d" />
      <path d="M72 11.5 L96 34.5 Q96 36 94.5 36 H80 Z" fill="#a8432f" />
      <circle cx="72" cy="22.5" r="3.2" fill="#fde7c8" />
    </Layer>
  )
}

/** ごはん: ちゃわん と ゆげ。x, y は ちゃわん の そこの まんなか */
function Meal({ t, x, y, steam, rice = 1 }: { readonly t: number; readonly x: number; readonly y: number; readonly steam: number; readonly rice?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y - 3.6} rx="4.4" ry={0.6 + 2.6 * rice} fill="#fffdf6" />
      <path d={`M${x - 5} ${y - 3.6} H${x + 5} Q${x + 4.6} ${y} ${x} ${y} Q${x - 4.6} ${y} ${x - 5} ${y - 3.6} Z`} fill="#d6603e" />
      {steam > 0 &&
        [-2, 1.6].map((dx, i) => {
          const sway = wave(t + i * 0.5, 1.4) * 1.1
          return <path key={dx} d={`M${x + dx} ${y - 7} q${sway} -2 0 -4 t0 -4`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity={steam * 0.8} />
        })}
    </g>
  )
}

/** 旅人(主役)。ざぶとんに すわって たべる。あるく → すわる → たべる → うとうと */
function travelerAt(t: number): Placement & { readonly face: Expression; readonly gazeY: number } {
  const w = walk(t, { from: -22, to: TRAVELER_X, start: WALK, end: ARRIVE, build: 'adult', height: BODY, armSwing: 8 })
  const sit = span(t, DOOR - 0.2, DOOR + 0.6, easeInOut)
  const walking = t < DOOR - 0.2
  const seated = posture('seiza', 'right')
  const sleep = span(t, SLEEPY, SLEEPY + 1.0, easeInOut)
  const nod = Math.sin(Math.max(0, t - SLEEPY - 1) * 3) * 0.5 * sleep
  const face: Expression = t < SERVE - 0.4 ? (t < ARRIVE ? 'sad' : 'worried') : t < SLEEPY ? 'joy' : t < SLEEPY + 0.9 ? 'sleepy' : 'closed'
  const base = { ...w, y: GROUND, face, gazeY: t >= SERVE && t < SLEEPY ? 1 : 0 }
  if (walking) return { ...base, pose: { ...w.pose, torso: 6, head: 8 } }
  const eatPose = mixPose({}, seated, sit)
  return { ...base, pose: { ...eatPose, torso: (eatPose.torso ?? 0) + sleep * 12 + nod, head: (eatPose.head ?? 0) + sleep * 10 } }
}

function Traveler({ t }: SceneProps) {
  const person = travelerAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  // たべる: おはし の てが ちゃわん と くち を いったりきたり
  const eat = span(t, SERVE + 0.8, SLEEPY - 0.3)
  const bite = eat > 0 && eat < 1 ? (wave(t - SERVE, 1.3) + 1) / 2 : 0
  const bowl: readonly [number, number] = [TABLE_TOP[0] - 3, TABLE_TOP[1] - 1]
  const mouth: readonly [number, number] = [head[0] + 4.5, head[1] + 4.5]
  const rest = person.pose?.leftArm ?? { swing: 4, bend: 8 }
  const reachBowl = span(t, SERVE + 0.3, SERVE + 0.8)
  const leftArm = t >= SERVE + 0.3 && t < SLEEPY ? mixLimb(mixLimb(rest, { to: bowl }, reachBowl), { to: mouth }, bite) : rest
  const tired = during(t, WALK + 0.2, ARRIVE, 0.2)
  const sigh = span(t, ARRIVE, ARRIVE + 0.7, easeOut)
  return (
    <>
      <Person {...person} look={{ ...LOOKS.man, hat: 'straw' }} pose={{ ...person.pose, leftArm }} />
      <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={tired} />
      <Sigh x={head[0] + 5} y={head[1] + 5} p={sigh} show={during(t, ARRIVE, ARRIVE + 0.7, 0.2)} dir={1} />
      <Notice x={head[0]} y={head[1]} r={5.5} show={during(t, DOOR, DOOR + 0.6, 0.15)} dir={-1} />
    </>
  )
}

/** おかみさん。おぼんを もって でてきて、ちゃわんを おき、おじぎして もどる */
function Hostess({ t }: SceneProps) {
  const show = span(t, DOOR - 0.1, DOOR + 0.2) * (1 - span(t, BACK + 1.2, BACK + 1.5))
  if (show <= 0) return null
  const out = walk(t, { from: HOST_HOME, to: HOST_STAND, start: DOOR, end: SERVE - 0.2, build: 'adult', height: 56, armSwing: 10 })
  const home = walk(t, { from: HOST_STAND, to: HOST_HOME, start: BACK, end: BACK + 1.3, build: 'adult', height: 56, armSwing: 10 })
  const going = t >= BACK
  const turn = going ? turnAround(t, BACK - 0.25, 'left', 'right') : { facing: 'left' as Facing, squash: 1 }
  const place: Placement = { ...(going ? home : out), y: GROUND, facing: going ? turn.facing : 'left' }
  // おぼんを むねの まえに もって あるく
  const hold = holdPose({ ...place, facing: 'left', x: HOST_STAND, build: 'adult', height: 56 }, 'chest', 10)
  const holding = t < SERVE + 0.5
  const walkPose = going ? home.pose : out.pose
  const place01 = span(t, SERVE, SERVE + 0.6, easeInOut)
  const bowAmt = Math.sin(span(t, SERVE + 0.5, SERVE + 1.5) * Math.PI)
  const bowPose = mixPose({}, posture('bow', 'left'), bowAmt * 0.55)
  const bowlAt: readonly [number, number] = [
    mix(t, SERVE, SERVE + 0.6, hold.at[0], TABLE_TOP[0] + 2.5, easeInOut),
    mix(t, SERVE, SERVE + 0.6, hold.at[1], TABLE_TOP[1], easeInOut),
  ]
  const hands = { to: [bowlAt[0], bowlAt[1] + 1] as const }
  const arms = holding ? (place01 > 0 ? { rightArm: hands, leftArm: hands } : { ...walkPose, ...hold.pose }) : bowPose
  const face: Expression = t < SERVE ? 'smile' : 'joy'
  return (
    <g opacity={show}>
      <Person
        {...place}
        {...(going ? turn : {})}
        look={{ ...LOOKS.woman, top: CLOTHES.red.top }}
        face={face}
        pose={{ ...(going ? walkPose : {}), ...arms, torso: bowPose.torso, head: bowPose.head }}
        held={holding ? <Meal t={t} x={bowlAt[0]} y={bowlAt[1] + 3} steam={1} /> : undefined}
      />
    </g>
  )
}

/** ひとばん とまる: ねむる ときの「z」 */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SLEEPY + 0.9, INK + 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - SLEEPY + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 10} y={y - p * 12} fontSize={4 + i * 1.2 + p * 2} opacity={Math.sin(Math.max(0, p) * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const time = mix(t, 0.3, 5.2, 0, 1) + mix(t, NIGHT, NIGHT + 2.2, 0, 1)
  const lit = span(t, NIGHT + 0.6, NIGHT + 2.0)
  const head = personRig(travelerAt(t)).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const mealShown = t >= SERVE + 0.6
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[24, 16]} />
        <Inn t={t} lit={lit} />
        {/* ざぶとん と ひくい つくえ */}
        <rect x="4" y="94.4" width="23" height="3" rx="1.2" fill="#8f6bc2" />
        <LowTable x={TABLE_X} y={GROUND} width={16} height={TABLE_H} top={3} />
        {mealShown && <Meal t={t} x={TABLE_TOP[0] + 2.5} y={TABLE_TOP[1]} steam={1 - span(t, SLEEPY - 0.3, SLEEPY + 0.3)} rice={1 - 0.8 * span(t, SERVE + 0.8, SLEEPY - 0.3)} />}
        <Traveler t={t} />
        <Hostess t={t} />
        <Snore t={t} x={head[0] + 6} y={head[1] - 6} />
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
    { at: 0, label: 'やどが たつ', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた 旅人が あるいてくる' },
    { at: DOOR, label: 'やどの おかみさんが ごはんを もってくる', sound: 'pop' },
    { at: SERVE, label: 'ごはんを おいて もらい、にこにこ たべる' },
    { at: NIGHT, label: '夜に なって、ひとばん とまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '館 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
