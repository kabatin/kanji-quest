/*
 * 司(つかさどる・しかい): 学級会で、マイクを もって、口で 話を すすめる。
 *
 * ほね(画と絵の対応。分けない字なので、絵ぜんたいで 1つの「しかい」の 場面)
 *   1画目(𠃌)  … 上の ながい 線 から 右へ おりる 線 … 教室の こくばん の 上と、右がわの 子どもたち の ならび
 *   2画目(一)  … こくばん の 下の ふち(チョーク の たな)あたり
 *   3・4・5画目(口) … 口。しかい の 子が マイクを 口に あてて 話す(あたまの 高さ の あたり)
 *
 * ながれ
 *   教室。クラスの 2人が 「ぼくが!」「わたしが!」と いいあって、話が まとまらない
 *   → しかい の 子が あるいてきて、こまった顔 → 「そうだ」と 気づいて 台の マイクを とる
 *   → マイクを 口に あてて、はなしを すすめる(声の わっか が ひろがる)
 *   → 2人は ぴたっと しずまって、そろって 手を あげる → しかい の 子は にっこり
 *   → ほね が ひかって、絵が うすくなり、字「司」が のこる
 *
 * 人は Person(あるきは walk、すわるのは posture('sitChair'))。マイク と 声の わっか は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Blackboard, Chair, CLOTHES, Desk, LOOKS, mixLimb, Person, personRig, posture, Question, Notice, Room, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '司'

/** くぎり の時間(秒) */
const QUARREL = 0.4
const ENTER = 0.9
const STOP = 2.2
const IDEA = 2.5
const GRAB = 3.0
const RAISE = 3.5
const SPEAK = 3.9
const CALM = 4.7
const HANDS = 5.2
const INK = 6.6
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HOST_X = 27
const HOST_HEIGHT = 50
const KID_HEIGHT = 44
/** マイクを おく 台(上の 面 の 高さ) */
const STAND_X = 41
const STAND_TOP = 74
/** マイクの 長さ(手から 先の まるい 所 まで) */
const MIC_REACH: readonly [number, number] = [0.6, -4.8]

type Pt = readonly [number, number]

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  if (t <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── しかい の 子 ───── */

/** しかい の 子の 立つ 場所 と 目線 など(うで いがい) */
function hostBase(t: number): PersonProps {
  const w = walk(t, { from: HOST_X - 42, to: HOST_X, start: ENTER, end: STOP, build: 'teen', height: HOST_HEIGHT, armSwing: 14 })
  return { ...w, y: GROUND, look: LOOKS.student }
}

/** マイクを 口に あてた とき の 手の 場所(あたまの 位置から きめる) */
function mouthHand(): Pt {
  const rig = personRig({ ...hostBase(DURATION), pose: { torso: 0, head: 0 } })
  const r = rig.body.headR * rig.scale
  const [hx, hy] = rig.world.head
  // 口は あたまの まえ(右)の した はんぶん。マイクの 先が そこに くる ように、手は その 少し 下
  return [hx + r * 0.95 - MIC_REACH[0], hy + r * 0.45 - MIC_REACH[1]]
}

function hostAt(t: number): PersonProps {
  const base = hostBase(t)
  const mouth = mouthHand()
  const stand: Pt = [STAND_X - 2.5, STAND_TOP - 0.5]
  const hang: Limb = { swing: 6, bend: 8 }
  // 立ちどまって こまる → ひらめく → 台の マイクを とる → 口まで あげる(マイクを もつのは 手前の 左手)
  const left = t < STOP ? (base.pose?.leftArm ?? hang) : keyed(t, [[STOP, hang], [IDEA + 0.3, hang], [GRAB, { to: stand }], [RAISE, { to: stand }], [SPEAK, { to: mouth }]])
  const speaking = t >= SPEAK && t < HANDS + 0.4
  const thinking = t >= STOP && t < IDEA + 0.3
  const face = t < STOP ? 'worried' : thinking ? 'surprised' : speaking ? (wave(t, 0.5) > 0 ? 'joy' : 'smile') : t >= HANDS + 0.4 ? 'joy' : 'smile'
  const nod = speaking ? wave(t, 0.8) * 3 : 0
  return {
    ...base,
    face,
    pose: t < STOP ? { ...base.pose, torso: 4, head: 6 } : { leftArm: left, rightArm: { swing: 8, bend: 12 }, torso: 0, head: nod },
  }
}

/* ───── クラスの 2人 ───── */

const SEATED = posture('sitChair', 'left')
const KID_SPOTS: readonly { readonly x: number; readonly look: PersonProps['look']; readonly phase: number }[] = [
  { x: 71, look: { ...LOOKS.boy, top: CLOTHES.red.top }, phase: 0 },
  { x: 97, look: LOOKS.girl, phase: 0.45 },
]

function kidAt(t: number, i: number): PersonProps {
  const { x, look, phase } = KID_SPOTS[i]
  const quarrel = span(t, QUARREL, QUARREL + 0.3) * (1 - span(t, CALM - 0.2, CALM))
  const hands = span(t, HANDS + phase * 0.5, HANDS + 0.4 + phase * 0.5, backOut)
  // いいあい の あいだは むこうの うで を ふりあげる。しずまると まっすぐ 手を あげる
  const shout: Limb = { swing: 100 + wave(t + phase, 0.5) * 30, bend: 30 }
  const calmArm = SEATED.rightArm ?? { swing: 10, bend: 10 }
  const up: Limb = { swing: 128, bend: 22 }
  const arm = mixLimb(mixLimb(calmArm, shout, quarrel), up, hands)
  const face = hands > 0.3 ? 'joy' : quarrel > 0.5 ? 'angry' : 'normal'
  return { x, y: GROUND, facing: 'left', build: 'child', height: KID_HEIGHT, look, face, pose: { ...SEATED, rightArm: arm, torso: quarrel * wave(t + phase, 0.5) * 3 } }
}

/* ───── マイク・声の わっか ───── */

/** マイク。手から のびて、先に まるい あたま。ずっと 手 に ついて うごく(台の 上 では 手が そこに ある) */
function Mic({ hand }: { readonly hand: Pt }) {
  const [hx, hy] = hand
  const bx = hx + MIC_REACH[0]
  const by = hy + MIC_REACH[1]
  return (
    <g>
      <path d={`M${hx - 0.2} ${hy + 0.6} L${bx - 0.1} ${by + 1}`} stroke="#4a4f5c" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx={bx} cy={by} r="1.9" fill="#9aa3b4" />
      <path d={`M${bx - 1.8} ${by + 0.2} h3.6`} stroke="#6f788a" strokeWidth="0.5" />
    </g>
  )
}

/** 台(マイクを おいて おく) */
function Stand() {
  return <Desk x={STAND_X} y={GROUND} width={9} height={GROUND - STAND_TOP} />
}

/** 声の わっか。マイクの 先から 右へ ひろがる(声が クラスに とどく) */
function Voice({ t, from }: { readonly t: number; readonly from: Pt }) {
  const show = during(t, SPEAK, HANDS + 0.2, 0.2)
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#f0a43a" strokeWidth="1" strokeLinecap="round" opacity={show}>
      {[0, 1, 2].map((k) => {
        const p = (((t - SPEAK) * 1.3 + k / 3) % 1 + 1) % 1
        const r = 3 + p * 15
        const a = 0.65
        return <path key={k} opacity={1 - p} d={`M${from[0] + 2 + Math.cos(-a) * r} ${from[1] + Math.sin(-a) * r} A${r} ${r} 0 0 1 ${from[0] + 2 + Math.cos(a) * r} ${from[1] + Math.sin(a) * r}`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const host = hostAt(t)
  const hostRig = personRig(host)
  const hand = hostRig.world.arms.left.end
  const micHand: Pt = t < GRAB ? [STAND_X - 2.5, STAND_TOP - 0.5] : hand
  const [mx, my] = [micHand[0] + MIC_REACH[0], micHand[1] + MIC_REACH[1]]
  const kids = KID_SPOTS.map((_, i) => kidAt(t, i))
  const heads = kids.map((k) => personRig(k).world.head)
  const room = span(t, 0, 0.5, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const hostHead = hostRig.world.head
  const quarrelShow = during(t, QUARREL + 0.1, CALM, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={room}>
          <Room floor={80} window={null} />
          <Blackboard x={30} y={15} width={58} height={24} lines={2} />
          {kids.map((k, i) => (
            <g key={i}>
              <Chair {...k} />
              <Desk x={k.x - 12} y={GROUND} width={13} height={22} />
            </g>
          ))}
          <Stand />
        </Layer>
        {kids.map((k, i) => (
          <Person key={i} {...k} opacity={span(t, 0, 0.4)} />
        ))}
        {kids.map((_, i) => (
          <Notice key={i} x={heads[i][0]} y={heads[i][1] - 3} r={6} show={quarrelShow * (wave(t + i * 0.3, 0.5) > -0.3 ? 1 : 0)} dir={i === 0 ? -1 : 1} />
        ))}
        <Person {...host} opacity={span(t, ENTER - 0.1, ENTER + 0.15)} />
        {/* うでの あと(手前の 左手)に マイクを かさねる */}
        <Layer opacity={room}>
          <Mic hand={micHand} />
        </Layer>
        <Sweat t={t} x={hostHead[0] - 8} y={hostHead[1] - 5} show={during(t, ENTER + 0.8, STOP + 0.2, 0.2)} />
        <Question x={hostHead[0] + 2} y={hostHead[1] - 12} show={during(t, STOP, IDEA, 0.15)} t={t} />
        <Voice t={t} from={[mx, my]} />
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
    { at: 0, label: '学級会。2人が いいあって、話が まとまらない', sound: 'pop' },
    { at: ENTER, label: 'しかい の 子が こまった顔で やってくる' },
    { at: IDEA, label: 'そうだ!', sound: 'pop' },
    { at: GRAB, label: 'マイクを もって、口に あてる' },
    { at: SPEAK, label: '口で 話を すすめる' },
    { at: HANDS, label: 'みんな しずまって、手を あげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '司 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
