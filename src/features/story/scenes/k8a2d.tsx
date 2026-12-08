/*
 * 設(せっする・もうける): うんどうかいの じゅんび。せんせいの 声で、ぼうを 立てて テントを はる。
 *
 * ほね(画と絵の対応)
 *   1画目(てん)   … 上に かざった はた(うんどうかいの かざり)の ひとつ
 *   2・3・4画目   … せんせいの 声(口から ひろがる 3本の すじ)
 *   5・6・7画目   … 左下の はこ(テントの どうぐ ばこ)
 *   8画目(ノ)     … テントの 左の はしら(ぼう)。子どもが 手で おして 立てる
 *   9画目         … テントの やね(ひさし)
 *   10・11画目    … はしら の あいだの バッテンの ほね(おりたたみの あし)。のびて テントが 立つ
 *
 * ながれ
 *   はこの そばで せんせいが よぶ。子どもは どうやって 立てるのか こまっている
 *   → 「ぼうを 立てて!」と せんせいの 声 が ひびく → 子どもは はっと 気づいて ぼうを つかむ
 *   → ぐっと おしあげると、おりたたんだ あし が のびて テントが 立ち上がる(ぱちん と かたまる)
 *   → 子どもは とびあがって よろこび、せんせいも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「設」が のこる
 *
 * 人は Person。あるきは walk。テント・はた・声の すじ は ここで 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Crate, Dust, LOOKS, mixLimb, Notice, Person, personRig, Question, shade, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '設'

/** くぎり の時間(秒) */
const CALL = 1.5
const NOTICE = 2.6
const WALK_FROM = 2.7
const WALK_TO = 3.3
const RAISE_FROM = 3.5
const RAISE_TO = 5.6
const CHEER = 5.7
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** テントの 足もと の 地面 */
const TENT_GROUND = 95
/** 左の はしら の x と、ひらいた ときの 右の はしら の x */
const POST_L = 54
const POST_R_OPEN = 92
const POST_R_FOLDED = 74
/** はしら の たかさ(たたんだ とき → 立てた とき) */
const POST_H_FOLDED = 22
const POST_H_OPEN = 63

const TENT_RED = '#e5574c'
const TENT_WHITE = '#fffaf0'
const POLE = '#9aa5b1'
const VOICE = '#f4a93a'

const TEACHER_X = 14
const CHILD_FROM = 41
const CHILD_TO = 48
const TEACHER_HEIGHT = 58
const CHILD_HEIGHT = 44

/** テントの 立ちぐあい(0 = たたんだ → 1 = 立った)。おすたびに すこしずつ 上がる */
function tentRaise(t: number): number {
  const base = span(t, RAISE_FROM, RAISE_TO, easeInOut)
  // ぐっ、ぐっ と 力を いれる 小さな ゆれ
  const push = Math.sin(span(t, RAISE_FROM, RAISE_TO) * Math.PI * 3) * 0.035 * (1 - base)
  return Math.max(0, Math.min(1, base + push))
}

/** まとめて つかう テントの かたち(e = 立ちぐあい) */
function tentShape(e: number) {
  const postH = POST_H_FOLDED + (POST_H_OPEN - POST_H_FOLDED) * e
  const right = POST_R_FOLDED + (POST_R_OPEN - POST_R_FOLDED) * e
  const eave = TENT_GROUND - postH
  const rise = 5 + 10 * e
  return { postH, right, eave, top: eave - rise }
}

/** テント: はしら 2本 と バッテンの ほね と しましまの やね */
function Tent({ t }: SceneProps) {
  const appear = span(t, 0.1, 0.7, backOut)
  if (appear <= 0) return null
  const e = tentRaise(t)
  const { right, eave, top } = tentShape(e)
  const left = POST_L
  const stripes = 8
  const eaveL = left - 5
  const eaveR = right + 5
  const segment = (eaveR - eaveL) / stripes
  // ぱちん と かたまった しゅんかん の ちいさな はずみ
  const pop = Math.sin(span(t, RAISE_TO - 0.15, RAISE_TO + 0.25) * Math.PI) * 0.025
  return (
    <Layer scale={Math.max(0, appear) * (1 + pop)} origin={[(left + POST_R_OPEN) / 2, TENT_GROUND]}>
      <ellipse cx={(left + right) / 2} cy={TENT_GROUND + 1.8} rx={(right - left) / 2 + 6} ry="2.6" fill="#000000" opacity="0.1" />
      {/* バッテンの ほね(たたむと よこに つぶれる) */}
      <g stroke={POLE} strokeWidth="1.5" strokeLinecap="round">
        <line x1={left} y1={TENT_GROUND} x2={right} y2={eave + 3} />
        <line x1={right} y1={TENT_GROUND} x2={left} y2={eave + 3} />
      </g>
      <circle cx={(left + right) / 2} cy={(TENT_GROUND + eave + 3) / 2} r="1.5" fill={shade(POLE, 0.25)} />
      {/* はしら 2本 */}
      <g stroke={POLE} strokeWidth="2.6" strokeLinecap="round">
        <line x1={left} y1={TENT_GROUND} x2={left} y2={eave} />
        <line x1={right} y1={TENT_GROUND} x2={right} y2={eave} />
      </g>
      {/* やね: 中が もりあがる 平たい かたち と、ふち の しましま */}
      <path d={`M${eaveL} ${eave} L${left + 6} ${top} H${right - 6} L${eaveR} ${eave} Z`} fill={TENT_RED} />
      <path d={`M${left + 6} ${top} H${right - 6} L${right - 4} ${top + 3.2} H${left + 4} Z`} fill={shade(TENT_RED, 0.12)} />
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${eaveL + segment * i} ${eave} H${eaveL + segment * (i + 1)} V${eave + 5.2} Q${eaveL + segment * (i + 0.5)} ${eave + 6.4} ${eaveL + segment * i} ${eave + 5.2} Z`}
          fill={i % 2 === 0 ? TENT_WHITE : TENT_RED}
        />
      ))}
    </Layer>
  )
}

/** せんせいの 声: 口から ひろがる 3本の すじ。ひとこえ ごとに ぽんと 出る */
function Voice({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const show = during(t, CALL, NOTICE + 0.4, 0.15)
  if (show <= 0) return null
  const pulse = (wave(t - CALL, 0.55) + 1) / 2
  return (
    <g opacity={show} stroke={VOICE} strokeLinecap="round" strokeWidth="2.2" transform={`translate(${mouth[0]} ${mouth[1]})`}>
      {[-16, 0, 16].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1={5 + pulse * 2} y1="0" x2={14 + pulse * 5} y2="0" />
        </g>
      ))}
    </g>
  )
}

/** 上に かざった はた(うんどうかい)。1画目の あたりに ぶらさがる */
function Bunting({ t }: SceneProps) {
  const grow = span(t, 0.05, 0.6, easeOut)
  if (grow <= 0) return null
  const colors = ['#e5574c', '#f4c542', '#4f9be0']
  const sway = wave(t, 2.6) * 0.8
  return (
    <g opacity={grow}>
      <path d="M-2 11 Q16 22 36 14" fill="none" stroke="#7a6a58" strokeWidth="0.7" />
      {[7, 15, 23, 31].map((x, i) => {
        const y = 11 + Math.sin((x / 36) * Math.PI) * 8.2 - (x > 28 ? 0 : 0)
        return <path key={x} d={`M${x - 2.6} ${y} L${x + 2.6} ${y} L${x + sway * 0.2} ${y + 6.4} Z`} fill={colors[i % 3]} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const e = tentRaise(t)
  const { eave } = tentShape(e)
  const raising = t >= RAISE_FROM && t < RAISE_TO

  // せんせい: 声を かけ、立ったら にっこり
  const calling = t >= CALL && t < NOTICE + 0.4
  const cheering = t >= CHEER
  const teacherPose: PersonPose = {
    leftArm: cheering ? { swing: 140, bend: 14 } : { to: [38, 64] },
    rightArm: cheering ? { swing: 140, bend: 14 } : { swing: 6, bend: 8 },
    head: calling ? -3 : 0,
  }
  const teacherFace = cheering ? 'joy' : calling ? 'joy' : 'normal'
  const teacher = { x: TEACHER_X, y: GROUND, build: 'adult', height: TEACHER_HEIGHT, facing: 'right', pose: teacherPose, look: LOOKS.woman, ...(cheering ? turnAround(t, CHEER, 'right', 'front') : {}) } as const
  const teacherRig = personRig(teacher)
  const mouth: readonly [number, number] = [teacherRig.world.head[0] + 5, teacherRig.world.head[1] + 3]

  // 子ども: こまる → はっ → あるいて ぼうを つかむ → おしあげる → よろこぶ
  const w = walk(t, { from: CHILD_FROM, to: CHILD_TO, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const hop = t >= CHEER ? Math.abs(Math.sin(span(t, CHEER, CHEER + 1.3) * Math.PI * 2.5)) * 5 * (1 - span(t, CHEER + 0.6, CHEER + 1.3)) : 0
  // 手は はしらの 上へ。手が とどく たかさ で とまる(それより 上は あしが ひとりで のびる)
  const handY = Math.max(67, eave + 13)
  const grab = span(t, WALK_TO - 0.2, RAISE_FROM + 0.1)
  const reachArms = mixLimb({ swing: 6, bend: 8 }, { to: [POST_L - 1, handY] }, grab)
  const reachArms2 = mixLimb({ swing: 6, bend: 8 }, { to: [POST_L - 1, handY + 4] }, grab)
  const joyArms: PersonPose = { leftArm: { swing: 140, bend: 16 }, rightArm: { swing: 140, bend: 16 } }
  const childPose: PersonPose = t >= CHEER ? joyArms : t >= WALK_TO - 0.2 ? { leftArm: reachArms, rightArm: reachArms2, torso: -3 * (raising ? 1 : 0), head: -6 } : { ...w.pose, head: t < CALL ? 5 : 0 }
  const childFace = t >= CHEER ? 'joy' : raising ? 'strain' : t >= NOTICE ? 'smile' : t >= CALL ? 'surprised' : 'worried'
  const child = { ...w, ...(t >= CHEER ? turnAround(t, CHEER, 'right', 'front') : {}), y: GROUND, lift: hop, pose: childPose, look: { ...LOOKS.boy, ...CLOTHES.yellow } }
  const childHead = personRig(child).world.head
  const childR = 7

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bunting t={t} />
        <Layer opacity={span(t, 0.2, 0.7)}>
          <Crate x={30} y={GROUND - 4} width={19} />
        </Layer>
        <Tent t={t} />
        <Person {...teacher} face={teacherFace} />
        <Voice t={t} mouth={mouth} />
        <Person {...child} face={childFace} gaze={0} />
        <Question x={childHead[0] + 7} y={childHead[1] - 11} show={during(t, 0.5, CALL + 0.1, 0.2)} t={t} />
        <Notice x={childHead[0]} y={childHead[1]} r={childR} show={during(t, NOTICE - 0.1, NOTICE + 0.5, 0.15)} dir={1} />
        <Sweat t={t} x={childHead[0] - 6} y={childHead[1] - 5} show={during(t, RAISE_FROM + 0.4, RAISE_TO - 0.2, 0.2)} dir={-1} />
        <Dust x={(POST_L + POST_R_OPEN) / 2} y={TENT_GROUND} p={span(t, RAISE_TO - 0.05, RAISE_TO + 0.6)} reach={18} />
        <Layer opacity={span(t, CHEER, CHEER + 0.4)}>
          <Bird x={100 - span(t, CHEER, CHEER + 0.9, easeOut) * 4} y={9} t={t} flying={false} facing="left" size={0.9} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'うんどうかいの じゅんび。テントが たたんで ある', sound: 'pop' },
    { at: CALL, label: 'せんせいの 声で、「ぼうを 立てて!」', sound: 'pop' },
    { at: RAISE_FROM, label: '子どもが ぼうを おして、テントを はる', sound: 'pop' },
    { at: CHEER, label: 'テントが 立って、みんな にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '設 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
