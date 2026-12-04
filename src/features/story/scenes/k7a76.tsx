/*
 * 究(きわめる): たんけんたいの 子が、ほらあなの いちばん おくまで すすんで しらべる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … あなの てっぺんの かざり(おかの 上の 小さな はた の ぼう)
 *   2・3画目   … おかの てっぺん(3画目が 草の はえた 山の せなか。2画目は その 左はし)
 *   4・5画目   … ほらあなの 入り口と、あなの おくの かべ(あな の ぶぶん)
 *   6画目(ノ)  … 子の からだ と あし が 入り口から おくへ すすむ みち(あなの おくへ むかう 道)
 *   7画目      … あなの いちばん おくの ゆか(まっすぐ ゆかを すすんで、さいごに 見つけた 水晶)
 *   (九 = 6・7画目。あな の おくまで きわめた しるし)
 *
 * ながれ
 *   おかが もりあがる → 子が ほらあなの 入り口に あるいてくる → まっくらで こわごわ のぞく
 *   → こうもりが とびだして びっくり → ヘルメットの ライトを つけて、勇気を出して おくへ すすむ
 *   → いちばん おくで 光る 水晶を 見つけて 大よろこび → ほね が ひかって、絵が うすくなり、字「究」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '究'

/** くぎり の時間(秒) */
const HILL = 0.9
/** 入り口に ついて、ようすを うかがう */
const PEEK = 1.9
/** こうもりが とびだす */
const BAT = 2.6
/** ライトを つける */
const LAMP = 3.6
/** おくへ すすむ(あるき) */
const GO = 3.9
const ARRIVE = 6.2
/** 水晶に 気づいて よろこぶ */
const JOY = 6.4
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const ENTRANCE_X = 17
const DEEP_X = 76
const HEIGHT = 36
/** 水晶の おおよその 場所 */
const CRYSTAL: readonly [number, number] = [93, 86]

/** あなの なか の かたち(入り口は 左の 下が 丸く あいている) */
const CAVE_PATH = 'M10 96 Q12 62 30 54 L88 52 Q99 52 99 62 L99 96 Z'

/** 土の おか。ほらあなを ほった 切り口 が 見える(だんめん) */
function Hill({ t }: SceneProps) {
  const rise = span(t, 0, HILL, backOut)
  return (
    <Layer scaleY={rise} scaleX={0.85 + 0.15 * rise} origin={[56, GROUND]}>
      <path d="M4 97 Q8 42 30 30 Q55 21 82 24 Q108 30 108 97 Z" fill="#a98462" />
      {/* 土の しま と 石 */}
      <path d="M16 70 Q28 64 44 68 M62 66 Q82 60 102 66 M30 42 Q44 38 60 41" fill="none" stroke="#8d6a4d" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="102" cy="52" rx="3.6" ry="2.4" fill="#8d6a4d" />
      <ellipse cx="22" cy="46" rx="3" ry="2" fill="#bf9c78" />
      <ellipse cx="94" cy="76" rx="3" ry="2" fill="#bf9c78" />
      {/* おかの てっぺん(3画目)の 草 */}
      <Bone char={CHAR} n={3} color={PALETTE.leafDark} width={4.6} />
      <Bone char={CHAR} n={2} color={PALETTE.leafDark} width={3.6} />
      {/* 1画目: てっぺんに たった 小さな はた の ぼう */}
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={1.6} />
      <path d="M53.6 11.4 L61 13.6 L53.8 16.6 Z" fill="#e5674e" />
    </Layer>
  )
}

/** ほらあなの なか。くらい へや と、ライトで てらされる ところ */
function Cave({ t, beam }: SceneProps & { readonly beam: number }) {
  const open = span(t, HILL - 0.3, HILL + 0.4)
  return (
    <g opacity={open}>
      <path d={CAVE_PATH} fill="#2d2535" />
      {/* 天井から さがる つらら石 */}
      <path d="M38 53.5 l3 8 l3 -8 Z M54 53 l2.4 6.4 l2.4 -6.4 Z M72 52.6 l3 9 l3 -9 Z M86 52.4 l2 5.6 l2 -5.6 Z" fill="#4b4056" />
      {/* ゆかの 石 */}
      <ellipse cx="46" cy="95.4" rx="3.2" ry="1.4" fill="#4b4056" />
      <ellipse cx="66" cy="95.6" rx="2.4" ry="1" fill="#4b4056" />
      {/* ライトで 明るく なる おくの かべ */}
      <path d={CAVE_PATH} fill="#d9b78a" opacity={beam * 0.16} />
    </g>
  )
}

/** ライトの ひかり(あたまの ライトから まえへ ひろがる) */
function Beam({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d={`M${x} ${y} L${x + 30} ${y - 12} L${x + 30} ${y + 14} Z`} fill="#fff1a8" opacity="0.42" />
      <path d={`M${x} ${y} L${x + 18} ${y - 6} L${x + 18} ${y + 8} Z`} fill="#fff1a8" opacity="0.3" />
    </g>
  )
}

/** あなの おくに ねむる 光る 水晶(ライトが とどくと ひかる) */
function Crystal({ t }: SceneProps) {
  const grow = span(t, ARRIVE - 1.5, ARRIVE - 0.5, backOut)
  const pulse = 0.5 + 0.5 * wave(t, 1.2)
  const [cx, cy] = CRYSTAL
  if (grow <= 0) return null
  return (
    <Layer scale={Math.max(0, grow)} origin={[cx, 96]}>
      <circle cx={cx} cy={cy} r={11 + pulse * 2} fill="#9fe8ff" opacity={0.18 + pulse * 0.1} />
      <path d={`M${cx - 6} 96 L${cx - 7} ${cy + 2} L${cx - 3.6} ${cy - 6} L${cx - 1} ${cy + 2} L${cx - 1} 96 Z`} fill="#8fd6ff" />
      <path d={`M${cx - 1.5} 96 L${cx - 1.5} ${cy - 2} L${cx + 2} ${cy - 12} L${cx + 5.6} ${cy - 2} L${cx + 5} 96 Z`} fill="#c8f2ff" />
      <path d={`M${cx + 4} 96 L${cx + 4.6} ${cy + 4} L${cx + 7.4} ${cy - 3} L${cx + 9.6} ${cy + 4} L${cx + 9.4} 96 Z`} fill="#b9a8ff" />
      <path d={`M${cx + 2} ${cy - 11} L${cx + 3.2} ${cy - 3} M${cx - 3.6} ${cy - 5} L${cx - 3.8} ${cy + 1}`} stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
    </Layer>
  )
}

/** あなの おくから とびだす こうもり(1ぴき) */
function Bat({ t }: SceneProps) {
  const p = span(t, BAT - 0.2, BAT + 1.0, easeOut)
  if (p <= 0 || p >= 1) return null
  const flap = wave(t, 0.18)
  const x = 40 - p * 34
  const y = 66 - p * 34 - Math.sin(p * Math.PI) * 8
  return (
    <g transform={`translate(${x} ${y})`} fill="#5b4a6e">
      <path d={`M0 0 Q-3 ${-5 - flap * 3} -8 ${-2 - flap * 4} Q-6 0.8 -4 1.4 Q-2.6 0.6 0 1.4 Z`} />
      <path d={`M0 0 Q3 ${-5 - flap * 3} 8 ${-2 - flap * 4} Q6 0.8 4 1.4 Q2.6 0.6 0 1.4 Z`} />
      <ellipse cx="0" cy="0.6" rx="2" ry="2.6" />
      <path d="M-1.4 -1.6 l-0.6 -1.8 l1.4 0.8 Z M1.4 -1.6 l0.6 -1.8 l-1.4 0.8 Z" />
      <circle cx="-0.7" cy="0" r="0.5" fill="#ffe27a" />
      <circle cx="0.7" cy="0" r="0.5" fill="#ffe27a" />
    </g>
  )
}

/** 主役の 子の 場所と かっこう */
function explorerAt(t: number) {
  const first = walk(t, { from: -14, to: ENTRANCE_X, start: 0.9, end: PEEK, build: 'child', height: HEIGHT, armSwing: 22 })
  const second = walk(t, { from: ENTRANCE_X, to: DEEP_X, start: GO, end: ARRIVE, build: 'child', height: HEIGHT, step: HEIGHT * 0.3, armSwing: 14 })
  const walking = t < GO ? first : second
  const peering = span(t, PEEK, PEEK + 0.4, easeInOut) * (1 - span(t, BAT + 0.9, BAT + 1.5))
  // こうもりに びっくり: のけぞる
  const startled = during(t, BAT + 0.1, BAT + 0.9, 0.12)
  // 水晶を 見て、手を のばして よろこぶ
  const reach = span(t, JOY, JOY + 0.7, easeOut)
  const bounce = Math.abs(wave(t - JOY, 0.5)) * 2.2 * span(t, JOY + 0.7, JOY + 0.9)
  const hang = { swing: 6, bend: 12 }
  const basePose: PersonPose = t < GO ? { ...first.pose } : { ...second.pose }
  const pose: PersonPose = {
    ...basePose,
    leftArm: t >= JOY ? mixLimb(second.pose.leftArm ?? hang, { to: [CRYSTAL[0] - 4, CRYSTAL[1] - 8] }, reach) : walking.pose.leftArm,
    head: -4 * peering + (t >= GO ? 4 : 0) - startled * 5 - reach * 8,
    torso: -startled * 10 + (t >= GO && t < ARRIVE ? 6 : 0) + (t >= PEEK && t < BAT ? 4 * peering : 0),
  }
  const face: Expression =
    t < PEEK ? 'smile' : t < BAT - 0.2 ? 'worried' : t < BAT + 0.9 ? 'surprised' : t < GO ? 'strain' : t < ARRIVE ? 'normal' : t < JOY ? 'surprised' : 'joy'
  return { ...walking, y: GROUND, pose, face, lift: bounce, lean: -startled * 6 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = explorerAt(t)
  const lampOn = span(t, LAMP, LAMP + 0.3)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // ライト は ぼうしの まえに つく
  const lampX = head[0] + headR * 0.8
  const lampY = head[1] - headR * 0.45
  const lamp = (
    <>
      <path d="M-0.82 -0.12 Q0 -1.1 0.82 -0.12" fill="none" stroke="#e6a52e" strokeWidth="0.16" />
      <circle cx="0.62" cy="-0.58" r="0.24" fill={lampOn > 0.5 ? '#fff6b0' : '#c9c2a8'} />
    </>
  )
  const inCave = kid.x > ENTRANCE_X + 4
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hill t={t} />
        <Cave t={t} beam={inCave ? lampOn : 0} />
        <Crystal t={t} />
        <Bat t={t} />
        <Layer opacity={span(t, 0.8, 1.1)}>
          <Person
            {...kid}
            look={{ ...LOOKS.boy, hat: 'cap', hatColor: '#e6a52e' }}
            headwear={lamp}
          />
        </Layer>
        <Beam x={lampX} y={lampY} show={lampOn * (t < ARRIVE + 0.2 ? 1 : 1 - span(t, ARRIVE + 0.2, ARRIVE + 0.8))} />
        <Question x={head[0] + 6} y={head[1] - 13} show={during(t, PEEK + 0.1, BAT - 0.1, 0.15)} t={t} />
        <Notice x={head[0] - 5} y={head[1] - 6} r={4.6} show={during(t, BAT + 0.05, BAT + 0.8, 0.1)} dir={-1} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, PEEK, BAT - 0.1, 0.15)} />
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
    { at: 0, label: 'おかが もりあがり、ほらあなが あらわれる', sound: 'pop' },
    { at: 0.9, label: 'たんけんたいの 子が あなの 入り口へ' },
    { at: PEEK, label: 'まっくら…。こうもりが とびだして びっくり', sound: 'pop' },
    { at: LAMP, label: 'ライトを つけて、あなの おくへ すすむ' },
    { at: JOY, label: 'いちばん おくで 光る 水晶を 見つけた！', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '究 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
