/*
 * 警(いましめる・けいさつ): おまわりさんが ことばで「あぶないよ」と しらせる。
 *
 * ほね(画と絵の対応)
 *   上の 敬(1〜12画目) … おまわりさんの よびかけ。ふきだしの 上がわ・さけぶ おまわりさん(右)・
 *                          おどろく 子ども(左)が、だいたい この あたりに ある
 *   下の 言(13〜19画目) … ふきだしの 中の ことば(よこの 線 3本)と、ふきだしの わく
 *
 * ながれ
 *   みちの まん中に 穴が あいて、カラーコーンが たつ。おまわりさんが 立っている
 *   → ちょうちょ に 見とれた 子どもが、上を 見ながら 穴の ほうへ あるいてくる
 *   → おまわりさんが「あぶないよ!」と ことばで しらせる(ふきだし)
 *   → 子どもは はっと 立ちどまり、足もとの 穴を 見て ぞっと する
 *   → ほっと して、ぺこり と おじぎ(ありがとう)。おまわりさんも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「警」が のこる
 *
 * 人は Person。子どもの あるきは walk。おまわりさんは ぼうし(look.hat = 'cap')。
 * 穴・カラーコーン・テープ・ふきだし は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, Notice, Path, Person, personRig, Sigh, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '警'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.8
/** おまわりさんが よびかける */
const CALL = 2.0
const CALL_END = 4.2
/** 子どもが 足もとの 穴を 見る */
const LOOK_DOWN = 3.2
/** ほっと して おじぎ */
const RELIEF = 4.3
const BOW = 4.7
const BOW_END = 5.5
const INK = 6.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_HEIGHT = 44
const KID_STOP_X = 34
const OFFICER_X = 84
const OFFICER_HEIGHT = 58
/** 穴の まんなか と、カラーコーン 2本 の x */
const HOLE_X = 58
const CONE_LEFT = 47
const CONE_RIGHT = 69

const NAVY = '#27375c'
const OFFICER_LOOK = { ...LOOKS.man, top: '#3b5b96', bottom: NAVY, hat: 'cap', hatColor: NAVY } as const

/** 子ども: みち を あるいてきて、穴の てまえで 立ちどまる。ちょうちょを 見あげている */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -16, to: KID_STOP_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const stopped = t >= WALK_TO
  // あたまを 上げて あるく → はっと → 穴を 見おろす → おじぎ
  const lookUp = 1 - span(t, CALL + 0.35, CALL + 0.6)
  const lookDown = span(t, LOOK_DOWN, LOOK_DOWN + 0.4, easeInOut) * (1 - span(t, RELIEF, RELIEF + 0.3))
  const bow = Math.sin(span(t, BOW, BOW_END) * Math.PI)
  const head = -9 * lookUp + 12 * lookDown + 10 * bow
  const torso = 3 * lookDown + 24 * bow
  const flinch = during(t, CALL + 0.4, CALL + 0.7, 0.1)
  const face = t < CALL + 0.35 ? 'smile' : t < RELIEF ? (t < LOOK_DOWN + 0.4 ? 'surprised' : 'worried') : 'smile'
  const hang = { swing: 4, bend: 8 }
  // おどろいて、りょううで が ぴくっと ひらく
  const startled = { swing: 10 + flinch * 28, bend: 12 + flinch * 20 }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: -0.8 * lookUp + 0.9 * lookDown,
    opacity: span(t, WALK_FROM - 0.1, WALK_FROM + 0.05),
    pose: stopped ? { leftArm: t < RELIEF ? startled : hang, rightArm: t < RELIEF ? startled : hang, torso, head } : { ...walking.pose, head },
  }
}

/** おまわりさん: 立ったまま、よびかけて、ほっとして にっこり */
function officerAt(t: number): PersonProps {
  const calling = span(t, CALL, CALL + 0.2, easeOut) * (1 - span(t, CALL_END, CALL_END + 0.4, easeInOut))
  // てのひら を まえへ 出して「とまれ」。よびかけの あいだ ゆれる
  const stop = { swing: 92 + wave(t, 0.4) * 6, bend: 8 }
  const hang = { swing: 3, bend: 8 }
  const nod = Math.sin(span(t, BOW + 0.1, BOW_END) * Math.PI) * 6
  return {
    x: OFFICER_X,
    y: GROUND,
    build: 'adult',
    height: OFFICER_HEIGHT,
    facing: 'left',
    look: OFFICER_LOOK,
    face: t >= CALL && t < CALL_END ? 'surprised' : t >= RELIEF ? 'smile' : 'normal',
    pose: { rightArm: mixLimb(hang, stop, calling), leftArm: hang, head: nod + (t < CALL ? 0 : -2) },
  }
}

/** カラーコーン(三角、白い しま) */
function Cone({ x, grow }: { readonly x: number; readonly grow: number }) {
  return (
    <Layer scale={grow} origin={[x, GROUND]}>
      <rect x={x - 4.2} y={GROUND - 1.6} width="8.4" height="2.4" rx="0.8" fill="#d9822b" />
      <path d={`M${x - 3.2} ${GROUND - 1} L${x - 0.9} ${GROUND - 13} Q${x} ${GROUND - 14} ${x + 0.9} ${GROUND - 13} L${x + 3.2} ${GROUND - 1} Z`} fill="#ff7a2e" />
      <path d={`M${x - 2.2} ${GROUND - 6.6} L${x + 2.2} ${GROUND - 6.6} L${x + 1.8} ${GROUND - 9.4} L${x - 1.8} ${GROUND - 9.4} Z`} fill="#ffffff" />
    </Layer>
  )
}

/** みちの 穴と、カラーコーン、あいだに はった きいろい テープ */
function Hazard({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.6, backOut)
  const cones = span(t, 0.4, 0.8, backOut)
  const tape = span(t, 0.7, 1.0)
  return (
    <>
      <Layer scaleX={pop} scaleY={pop} origin={[HOLE_X, GROUND + 1]}>
        <ellipse cx={HOLE_X} cy={GROUND + 1} rx="10.5" ry="3.6" fill="#9a7650" />
        <ellipse cx={HOLE_X} cy={GROUND + 1.6} rx="8.6" ry="2.9" fill="#4a3524" />
        <ellipse cx={HOLE_X + 1} cy={GROUND + 2.2} rx="5.4" ry="1.6" fill="#2e2118" />
      </Layer>
      <Cone x={CONE_LEFT} grow={cones} />
      <Cone x={CONE_RIGHT} grow={cones} />
      {tape > 0 && (
        <path
          d={`M${CONE_LEFT} ${GROUND - 11} Q${(CONE_LEFT + CONE_RIGHT) / 2} ${GROUND - 8.4} ${CONE_RIGHT} ${GROUND - 11}`}
          fill="none"
          stroke="#f2c230"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={`${3 * tape} ${4 - 3 * tape}`}
          opacity={tape}
        />
      )}
    </>
  )
}

/** ふきだし: おまわりさんの くちから 左へ。中に ことばの 線 3本 と「!」 */
function Speech({ t, mouth }: { readonly t: number; readonly mouth: readonly [number, number] }) {
  const pop = span(t, CALL + 0.1, CALL + 0.45, backOut)
  const show = 1 - span(t, CALL_END, CALL_END + 0.4)
  if (pop <= 0 || show <= 0) return null
  const lines = [
    { y: 18.5, w: 22 },
    { y: 23.5, w: 24 },
    { y: 28.5, w: 17 },
  ]
  return (
    <Layer scale={pop} opacity={show} origin={[mouth[0], mouth[1]]}>
      <path d={`M37 12 H66 Q70 12 70 16 V31 Q70 35 66 35 H${mouth[0] - 6} L${mouth[0] - 1.5} ${mouth[1] - 1} L${mouth[0] - 11} 35 H37 Q33 35 33 31 V16 Q33 12 37 12 Z`} fill="#ffffff" stroke="#c9d3de" strokeWidth="0.9" strokeLinejoin="round" />
      {lines.map((l, i) => (
        <rect key={l.y} x="38" y={l.y - 1} width={l.w * span(t, CALL + 0.35 + i * 0.18, CALL + 0.65 + i * 0.18)} height="2" rx="1" fill="#7a8794" />
      ))}
      {/* 「!」 */}
      <rect x="62" y="17.5" width="2.6" height="8.4" rx="1.3" fill="#e5463b" />
      <circle cx="63.3" cy="30" r="1.5" fill="#e5463b" />
    </Layer>
  )
}

/** ちょうちょ: 子どもの 前を ひらひら。子どもが 立ちどまると、空へ とんでいく */
function Flutter({ t, kidX }: { readonly t: number; readonly kidX: number }) {
  const away = span(t, WALK_TO, WALK_TO + 1.8)
  const x = kidX + 10 + wave(t, 1.3) * 3 + away * 38
  const y = 40 + wave(t, 0.9) * 4 - away * 26
  return <Butterfly x={x} y={y} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 19)
  const kid = kidAt(t)
  const officer = officerAt(t)
  const kidHead = personRig(kid).world.head
  const officerHead = personRig(officer).world.head
  const mouth: readonly [number, number] = [officerHead[0] - 4, officerHead[1] + 3]
  const officerPop = span(t, 0.4, 0.8, backOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[70, 30, 0.8]]} />
        <Path near={[-8, 98, 7]} far={[118, 98, 7]} />
        <Hazard t={t} />
        <Layer scale={officerPop} opacity={span(t, 0.4, 0.55)} origin={[OFFICER_X, GROUND]}>
          <Person {...officer} />
        </Layer>
        <Person {...kid} />
        <Flutter t={t} kidX={kid.x ?? 0} />
        <Notice x={kidHead[0]} y={kidHead[1]} r={5.5} show={during(t, CALL + 0.4, CALL + 1.2, 0.1)} dir={1} />
        <Sweat t={t} x={kidHead[0] - 5} y={kidHead[1] - 4} show={during(t, LOOK_DOWN + 0.3, RELIEF, 0.2)} />
        <Sigh x={kidHead[0] + 5} y={kidHead[1] + 3} p={span(t, RELIEF, RELIEF + 0.5, easeOut)} show={during(t, RELIEF, RELIEF + 0.5, 0.15)} dir={1} />
        <Speech t={t} mouth={mouth} />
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
    { at: 0, label: 'みちに 穴が あいて、コーンが たつ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが ちょうちょに 見とれて あるいてくる' },
    { at: CALL, label: 'おまわりさんが「あぶないよ!」と ことばで しらせる', sound: 'pop' },
    { at: LOOK_DOWN, label: 'はっと 立ちどまり、足もとの 穴を 見る' },
    { at: RELIEF, label: 'ほっと して、ぺこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '警 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
