/*
 * 予(あらかじめ・よてい): あしたの よていを かいた 紙を、かべの フックに かけて おく。
 *
 * ほね(画と絵の対応)
 *   1画目  … かべに わたした かざりひも(三角の 小ばた が ならぶ)
 *   2画目  … ひもの むすび目から たれた ピンクの リボン
 *   3画目  … かべに とりつけた 木の ぼう(ハンガーレール)。右はしは 下へ まがって フックに なる
 *   4画目  … フックに かけた、細ながい「よていの 紙」。したの はしは くるんと まるまる
 *
 * ながれ
 *   へや と かざり が できる → 男の子が、まるめた 紙 を もって あるいてくる
 *   (「どこに おこう? わすれたら こまるな」と ?)→ 上の レール を 見て「そうだ!」
 *   → せのびして 紙の うえの はしを フックに かけ、手を はなすと、紙が するする のびる
 *   (たいようの えや ボール、チェック が かいてある)
 *   → 「これで わすれない!」と 大よろこび。小鳥も やってくる
 *   → ほね が ひかって、絵が うすくなり、字「予」が のこる
 *
 * 人は Person。あるきは walk。まるめた 紙 は 手の さきに 場面で 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Room, shade, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '予'

/** くぎり の時間(秒) */
const WALK = 1.0
const STOP = 2.7
const IDEA = 3.0
const RAISE = 3.5
const HANG = 4.3
const CHEER = 5.2
const INK = 6.3
const DONE = 9.2
const DURATION = 10

type Pt = readonly [number, number]

const FLOOR = 96
/** かべ と ゆか の さかい */
const WALL_BOTTOM = 88
const KID_HEIGHT = 46
/** 男の子が 立ちどまる ところ(こし の x)。フックの 左がわ */
const STAND_X = 42
/** レールの フック(紙の 上の はし を かける ところ) */
const HOOK: Pt = [53.5, 43]
/** 手に もった まるめた 紙 の 位置(むね の まえ) */
const CARRY_DX = 7
const CARRY_Y = 74

const PAPER = '#fffaf0'
const PAPER_EDGE = '#cdb48c'
const RIBBON = '#f48fb1'
const FLAG_COLORS = ['#f2705a', '#ffd24a', '#6fb8e8', '#55b86e'] as const
const STRING = '#c9a27a'

/** きまった時間に きまった うでの かっこう を通り、あいだ を なめらかに つなぐ */
function keyed(t: number, keys: readonly (readonly [number, Limb])[]): Limb {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return mixLimb(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** へや と かざり、レール、紙。かべの ほうから ぽん ぽん と できる */
function Wall({ t }: SceneProps) {
  const rail = span(t, 0.25, 0.8, backOut)
  const garland = span(t, 0.1, 0.55, easeOut)
  const sway = wave(t, 2.6) * 0.8
  return (
    <>
      <Room floor={WALL_BOTTOM} window={null} />
      {/* かざりひも(1画目)。小ばた は ひもに ぶらさがる(三角で 下を むく) */}
      <Layer opacity={garland} origin={[28.5, 14]} scale={0.9 + 0.1 * garland}>
        <Bone char={CHAR} n={1} color={STRING} width={1.2} />
        {[42, 50, 58, 66].map((x, i) => {
          const y = 15.9 - (x - 38.9) * 0.133
          return (
            <Layer key={x} rotate={sway * (i % 2 === 0 ? 1 : -1)} origin={[x, y]}>
              <path d={`M${x - 2.6} ${y} L${x + 2.6} ${y} L${x} ${y + 5.6} Z`} fill={FLAG_COLORS[i]} />
            </Layer>
          )
        })}
      </Layer>
      {/* むすび目 の リボン(2画目) */}
      <Layer opacity={garland}>
        <Bone char={CHAR} n={2} color={RIBBON} width={2.6} />
      </Layer>
      {/* かべの レール(3画目)。右はしの 下へ まがった ところが フック */}
      <Layer scaleX={0.2 + 0.8 * rail} opacity={span(t, 0.25, 0.4)} origin={[14, 40]}>
        <Bone char={CHAR} n={3} color={PALETTE.furnitureDark} width={4.4} />
        <Bone char={CHAR} n={3} color={PALETTE.furniture} width={2.6} />
      </Layer>
    </>
  )
}

/** かけてある 紙(4画目)。うえ から 下へ するする のびる。絵が かいてある(文字は なし) */
function PlanPaper({ t }: SceneProps) {
  const unroll = span(t, HANG, HANG + 0.75, easeOut)
  if (unroll <= 0) return null
  // いきおいで 少し ゆれる
  const swing = Math.sin(span(t, HANG + 0.3, HANG + 1.6) * Math.PI * 3) * (1 - span(t, HANG + 0.3, HANG + 1.6)) * 2.2
  const shown = (y: number): number => span(unroll * 46 + 44, y, y + 4)
  return (
    <Layer rotate={swing} origin={[HOOK[0], HOOK[1] + 1]}>
      <Bone char={CHAR} n={4} color={PAPER_EDGE} width={9} to={unroll} />
      <Bone char={CHAR} n={4} color={PAPER} width={7.6} to={unroll} />
      {/* あした の よてい: たいよう、ボール、チェック、せん */}
      <g opacity={shown(52)}>
        <circle cx="55" cy="52" r="2.2" fill={PALETTE.sun} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <line key={k} x1={55 + Math.cos(k * 1.047) * 3.1} y1={52 + Math.sin(k * 1.047) * 3.1} x2={55 + Math.cos(k * 1.047) * 4} y2={52 + Math.sin(k * 1.047) * 4} stroke={PALETTE.sun} strokeWidth="0.7" strokeLinecap="round" />
        ))}
      </g>
      <g opacity={shown(63)}>
        <circle cx="55" cy="63" r="2.4" fill="#f2705a" />
        <path d="M53.2 62 Q55 63.4 56.8 62" fill="none" stroke="#ffffff" strokeWidth="0.5" />
      </g>
      <g opacity={shown(73)}>
        <rect x="52.2" y="70.6" width="5.6" height="4.8" rx="1" fill="none" stroke="#7a8a9a" strokeWidth="0.6" />
        <path d="M53.2 73 L54.7 74.4 L57.2 70.8" fill="none" stroke="#55b86e" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g opacity={shown(82)} stroke="#a6b2bf" strokeWidth="0.7" strokeLinecap="round">
        <path d="M52.8 80 H57.2 M52.8 82.4 H56" />
      </g>
    </Layer>
  )
}

/** フックの 金ぐ(紙を かける ところ)。紙の うえに のる */
function HookPeg() {
  return (
    <>
      <circle cx={HOOK[0]} cy={HOOK[1] - 1.2} r="1.6" fill="#8e969e" />
      <circle cx={HOOK[0] - 0.5} cy={HOOK[1] - 1.7} r="0.6" fill="#c7ccd1" />
    </>
  )
}

/** 紙を まるめた もの。手の さきに にぎる */
function RolledPaper({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <rect x={x - 2.4} y={y - 5} width="4.8" height="10" rx="2.2" fill={PAPER} stroke={PAPER_EDGE} strokeWidth="0.5" />
      <ellipse cx={x} cy={y - 5} rx="2.4" ry="1" fill={shade(PAPER, 0.06)} />
      <rect x={x - 2.4} y={y - 1} width="4.8" height="1.3" fill={RIBBON} />
    </g>
  )
}

/** 男の子の 場所と かっこう */
function kidProps(t: number): PersonProps {
  const w = walk(t, { from: -14, to: STAND_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const carry: Limb = { to: [w.x + CARRY_DX, CARRY_Y] }
  const hang: Limb = { swing: 3, bend: 8 }
  const reach: Limb = { to: [HOOK[0] - 1, HOOK[1] + 1.5] }
  const cheer: Limb = { swing: 125, bend: 10 }
  const arm = (): Limb =>
    keyed(t, [
      [STOP, carry],
      [RAISE, carry],
      [RAISE + 0.55, reach],
      [HANG + 0.15, reach],
      [HANG + 0.75, hang],
      [CHEER, hang],
      [CHEER + 0.3, cheer],
      [CHEER + 0.9, cheer],
      [CHEER + 1.3, hang],
    ])
  const walking = t < STOP
  const up = span(t, RAISE, RAISE + 0.5) * (1 - span(t, HANG + 0.4, HANG + 0.8))
  const jump = Math.sin(span(t, CHEER + 0.2, CHEER + 0.85) * Math.PI) * 4
  const face = t >= CHEER ? 'joy' : t >= IDEA + 0.5 ? 'smile' : t >= IDEA ? 'surprised' : 'worried'
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    lift: up * 1.2 + jump,
    // 紙 を かける ときは 上の フックを 見あげる
    gazeY: -1 * (during(t, IDEA + 0.2, HANG + 0.6, 0.2)),
    pose: walking ? { ...w.pose, leftArm: carry, rightArm: carry, head: 6 } : { ...w.pose, leftArm: arm(), rightArm: arm(), head: -8 * up, torso: 0 },
  }
}

/** 小鳥: できた 紙を 見に とんできて、レールの 右はしに とまる。よろこぶ 子を 見て ちゅん と うたう */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, HANG + 0.4, HANG + 1.3, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.max(0, wave(t, 0.8)) * 0.9 : 0
  const x = 118 - arrive * 38
  const y = 6 + arrive * 28.8 - Math.sin(arrive * Math.PI) * 8 - hop
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 4)
  const kid = kidProps(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const rollShow = span(t, WALK - 0.1, WALK + 0.1) * (1 - span(t, HANG - 0.05, HANG + 0.1))
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Wall t={t} />
        <PlanPaper t={t} />
        <Layer opacity={span(t, 0.3, 0.5)}><HookPeg /></Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} />
          <RolledPaper x={hand[0] + 0.5} y={hand[1] - 1} show={rollShow} />
          <Question x={head[0] + 5} y={head[1] - 10} show={during(t, WALK + 0.2, IDEA - 0.1, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, IDEA, IDEA + 0.7, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 7} y={head[1] - 8} show={during(t, CHEER + 0.3, INK - 0.2, 0.3)} />
        </Layer>
        <Songbird t={t} />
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
    { at: 0, label: 'へや と かざり が できる', sound: 'pop' },
    { at: WALK, label: '男の子が 紙を もって あるいてくる' },
    { at: IDEA, label: '「そうだ、ここに かけよう!」', sound: 'pop' },
    { at: HANG, label: '紙を フックに かける。するする のびる', sound: 'pop' },
    { at: CHEER, label: 'これで わすれない! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '予 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
