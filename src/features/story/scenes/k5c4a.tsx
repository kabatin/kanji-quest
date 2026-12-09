/*
 * 届(とどける): ゆうびんやさんが、やねの ある いえまで、にもつを とどける。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(尸) … いえの 大きな やね(1画目 = やねの てっぺんの へり、2画目 = のきの したの へり、
 *                      3画目 = やねの 左はしから 下へ のびる いえの かべ)
 *   4〜8画目(由)     … いえの 下の ぶぶん(かべ・ドア)と、そこで うけとる にもつ
 *                      (字の 画は いえに だいたい 重なる。人や 物の 形は 字に 合わせて ゆがめない)
 *
 * ながれ
 *   いえが ぽん と たつ → にもつを かかえた ゆうびんやさんが 汗を かいて あるいてくる
 *   → にもつを おいて「ピンポーン」と ベルを おす → ドアが あいて 子どもが 出てくる
 *   → 「どうぞ」と にもつを さしだす → 子どもは だいじに うけとって 大よろこび
 *   → ゆうびんやさんは にっこり 手を ふる → ほね が ひかって、絵が うすくなり、字「届」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, Hearts, holdPose, LOOKS, mixPose, PALETTE, Person, personRig, Sweat, walk, type Expression, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '届'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.9
const BELL = 3.5
const DOOR = 4.0
const LIFT = 4.7
const GIVE = 5.4
const TAKEN = 5.9
const WAVE = 6.4
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const POST_X = 52
const POST_H = 58
const CHILD_X = 73.5
const CHILD_H = 42
const BELL_AT: Point = [61, 67]
const CRATE_W = 11
const CRATE_AT: Point = [POST_X + 10, GROUND - 3.9]

const POSTMAN = { ...LOOKS.man, top: '#3b6fb0', bottom: '#2f3f63', hat: 'cap', hatColor: '#d9483b' } as const

/** いえ。やね(尸)・かべ・ドア。ドア は ひらく と おく の へや が 見える */
function Home({ t }: SceneProps) {
  const pop = span(t, 0.05, 0.75, backOut)
  const open = span(t, DOOR, DOOR + 0.5, easeOut)
  const doorW = 1 - 0.85 * open
  const ring = during(t, BELL, DOOR - 0.1, 0.1)
  return (
    <Layer scale={pop} origin={[60, GROUND]}>
      <rect x="32" y="36" width="56" height="60.5" fill={PALETTE.wall} />
      <path d="M32 44 H88 M32 52 H88 M32 60 H88 M32 68 H88 M32 76 H88 M32 84 H88 M32 92 H88" stroke="#000000" strokeOpacity="0.05" strokeWidth="0.6" />
      {/* やね */}
      <path d="M17 38 L29 14 H83 L95 38 Z" fill={PALETTE.roof} />
      <path d="M17 38 H95 L96 40.5 H16 Z" fill="#000000" opacity="0.15" />
      <path d="M33 21 H79 M30 27.5 H82 M26 33 H86" stroke="#000000" strokeOpacity="0.14" strokeWidth="0.8" />
      <circle cx="56" cy="26" r="4" fill="#cfe6f5" stroke={PALETTE.wood} strokeWidth="1" />
      <path d="M56 22 V30 M52 26 H60" stroke={PALETTE.wood} strokeWidth="0.6" />
      {/* ドア(おく に へや) */}
      <rect x="66" y="46" width="15" height="50" fill="#5c4130" />
      <rect x="66" y="46" width="15" height="50" fill="#f6d58f" opacity={0.55 * open} />
      <Layer scaleX={doorW} origin={[66, GROUND]}>
        <rect x="66" y="46" width="15" height="50" fill={PALETTE.wood} />
        <rect x="68" y="49" width="11" height="17" fill="#000000" opacity="0.1" />
        <circle cx="78.4" cy="74" r="0.9" fill={PALETTE.sun} />
      </Layer>
      <rect x="64.6" y="44.6" width="17.8" height="2" fill={PALETTE.barkDark} />
      {/* ベル */}
      <rect x={BELL_AT[0] - 2.4} y={BELL_AT[1] - 2.8} width="4.8" height="5.6" rx="1" fill="#f3efe4" stroke="#8b7b62" strokeWidth="0.5" />
      <circle cx={BELL_AT[0]} cy={BELL_AT[1]} r="1.5" fill={ring > 0 ? '#ff7a3d' : '#e0b030'} />
    </Layer>
  )
}

/** 「ピンポーン」 */
function Chime({ t }: SceneProps) {
  const show = during(t, BELL, DOOR + 0.1, 0.12)
  if (show <= 0) return null
  const p = span(t, BELL, DOOR)
  return (
    <g opacity={show}>
      {[0, 1].map((i) => (
        <circle key={i} cx={BELL_AT[0]} cy={BELL_AT[1]} r={2 + ((p + i * 0.5) % 1) * 7} fill="none" stroke="#ff9a3d" strokeWidth="0.8" opacity={1 - ((p + i * 0.5) % 1)} />
      ))}
      <text x={BELL_AT[0] - 4} y={BELL_AT[1] - 9} fontSize="5" fontWeight="700" fontFamily="inherit" fill="#e8662a" stroke="#ffffff" strokeWidth="1.1" paintOrder="stroke">
        ピンポーン
      </text>
    </g>
  )
}

function postmanPlace(t: number): Placement {
  const w = walk(t, { from: -20, to: POST_X, start: WALK, end: ARRIVE, build: 'adult', height: POST_H, step: POST_H * 0.34 })
  return { ...w, y: GROUND }
}

/** ゆうびんやさん。にもつ は 「かかえる → おく → ベル → もちあげる → さしだす」 */
function Postman({ t, childHold }: SceneProps & { readonly childHold: Point }) {
  const place = postmanPlace(t)
  const hold = holdPose(place, 'chest', CRATE_W)
  const offer = holdPose(place, 'offer', CRATE_W)
  const down = { leftArm: { to: [CRATE_AT[0] - 1, CRATE_AT[1] - 2] as Point }, rightArm: { to: [CRATE_AT[0] + 1, CRATE_AT[1] - 2] as Point } }
  const rig = personRig(place)
  const near = rig.near ?? 'left'
  const armKey = near === 'left' ? 'leftArm' : 'rightArm'

  // うで: かかえる → 下へ → はなす(ベルへ)→ 下へ → さしだす → はなす
  let arms: PersonPose = hold.pose
  arms = mixPose(arms, down, span(t, ARRIVE, ARRIVE + 0.5, easeInOut))
  arms = mixPose(arms, {}, span(t, ARRIVE + 0.5, ARRIVE + 0.8, easeInOut))
  const ring = span(t, BELL - 0.35, BELL, easeOut) - span(t, DOOR - 0.2, DOOR + 0.1)
  const press = { ...arms, [armKey]: { to: [BELL_AT[0] - 1, BELL_AT[1] + 1.5] as Point } }
  arms = mixPose(arms, press, ring)
  arms = mixPose(arms, down, span(t, LIFT - 0.4, LIFT, easeInOut))
  arms = mixPose(arms, offer.pose, span(t, LIFT, GIVE, easeInOut))
  arms = mixPose(arms, {}, span(t, TAKEN, TAKEN + 0.4, easeInOut))
  // 手を ふる
  const wave1 = span(t, WAVE, WAVE + 0.35, easeOut)
  arms = mixPose(arms, { [armKey]: { swing: 150, bend: 18 + wave(t, 0.5) * 14 } }, wave1)
  const bow = mix(t, ARRIVE, ARRIVE + 0.5, 0, 14, easeInOut) * (1 - span(t, ARRIVE + 0.5, ARRIVE + 0.8)) + mix(t, LIFT - 0.4, LIFT, 0, 14, easeInOut) * (1 - span(t, LIFT, LIFT + 0.3))
  const walking = t < ARRIVE
  const pose: PersonPose = { ...place.pose, leftArm: arms.leftArm, rightArm: arms.rightArm, torso: walking ? place.pose?.torso : bow }
  const face: Expression = t < BELL ? 'normal' : t < GIVE ? 'normal' : 'joy'

  // にもつ の いち
  const toGround = span(t, ARRIVE, ARRIVE + 0.5, easeInOut)
  const fromGround = span(t, LIFT - 0.4, LIFT, easeInOut)
  const toChild = span(t, GIVE - 0.3, GIVE + 0.4, easeInOut)
  let at: Point = hold.at
  at = [at[0] + (CRATE_AT[0] - at[0]) * toGround, at[1] + (CRATE_AT[1] - at[1]) * toGround]
  at = [at[0] + (offer.at[0] - at[0]) * fromGround, at[1] + (offer.at[1] - at[1]) * fromGround]
  const sink = span(t, GIVE - 0.3, GIVE + 0.15, easeOut)
  at = [at[0] + (childHold[0] - at[0]) * toChild, at[1] + (childHold[1] - at[1]) * sink]
  const head = rig.world.head
  return (
    <>
      <Person {...place} pose={pose} look={POSTMAN} face={face} held={t < TAKEN ? <Crate x={at[0]} y={at[1]} width={CRATE_W} /> : undefined} />
      <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WALK + 0.2, ARRIVE + 0.3, 0.25)} />
    </>
  )
}

/** ドアから 出てくる 子ども。にもつを うけとって 大よろこび */
function Child({ t, hold }: SceneProps & { readonly hold: ReturnType<typeof holdPose> }) {
  const appear = span(t, DOOR + 0.25, DOOR + 0.55)
  if (appear <= 0) return null
  const take = span(t, GIVE - 0.2, GIVE + 0.4, easeInOut)
  const joy = t >= TAKEN - 0.2
  const hop = Math.abs(wave(t - TAKEN, 0.55)) * 2.2 * during(t, TAKEN, INK + 0.3, 0.15)
  const pose = mixPose({}, hold.pose, take)
  const place = childPlace(0)
  const face: Expression = joy ? 'joy' : t < GIVE - 0.8 ? 'surprised' : 'smile'
  return (
    <Layer opacity={appear}>
      <Person {...place} lift={hop} look={LOOKS.little} face={face} gaze={joy ? 0 : -0.9} pose={{ leftArm: pose.leftArm, rightArm: pose.rightArm, head: joy ? 3 : 0 }} held={t >= TAKEN ? <Crate x={hold.at[0]} y={hold.at[1] - hop} width={CRATE_W} /> : undefined} />
      <Hearts t={t} x={CHILD_X + 6} y={GROUND - CHILD_H - 2} show={during(t, TAKEN + 0.2, INK + 0.2, 0.25)} />
    </Layer>
  )
}

function childPlace(lift: number): Placement {
  return { x: CHILD_X, y: GROUND, facing: 'front', height: CHILD_H, lift }
}

/** そらを とぶ 小鳥(にぎやかし) */
function Sky({ t }: SceneProps) {
  const p = span(t, 1.0, 5.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={7 + Math.sin(p * 6) * 2} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const childHold = holdPose(childPlace(0), 'chest', CRATE_W)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 10]} tufts={[8, 24, 100]} />
        <Sky t={t} />
        <Home t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Child t={t} hold={childHold} />
          <Postman t={t} childHold={childHold.at} />
        </Layer>
        <Chime t={t} />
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
    { at: 0, label: 'やねの ある いえが たつ', sound: 'pop' },
    { at: WALK, label: 'ゆうびんやさんが にもつを はこぶ' },
    { at: BELL, label: 'ピンポーン', sound: 'pop' },
    { at: DOOR, label: 'ドアが あいて 子どもが 出てくる' },
    { at: GIVE, label: 'にもつを とどける', sound: 'pop' },
    { at: WAVE, label: '子どもは 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '届 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
