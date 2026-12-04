/*
 * 発(はなつ): あしを ふんばって ゆみを ひき、やを はなつ。
 *
 * ほね(画と絵の対応)  ※ 分けない字。字全体が ひとつの 絵
 *   1〜5画目 … 上の「ふんばった りょうあし」(癶)のあたり。男の子の あたま・かた・ひろげた あしの うえ
 *   6〜7画目 … ゆみ(横に ひいた やと ゆみの 線)
 *   8・9画目 … ひろげた りょうあし と 下の ゆみの まるみ
 *   (ほね は あいず だけ。絵は 本来の 形で 描き、さいごに 字が 上から 書かれる)
 *
 * ながれ
 *   まとが 立つ → 男の子が ゆみと やを もって あるいてくる(まとは とおくて ふあん)
 *   → りょうあしを ひらいて どん と ふんばる(つちけむり)
 *   → やを つがえて、ぐーっと ゆみを ひく(ぐっと 力を 入れる、あせ)
 *   → ぱっと はなつ! やが まとへ とんでいき、ど真ん中に とすっと あたる
 *   → 小鳥が おどろいて とびたち、男の子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「発」が のこる
 *
 * 人は Person(あるきは walk)。ゆみ・やは ここで 描く(部品に ない)。
 * ゆみの まんなか は にぎる手(右手)、やの おしり は つるを ひく手(左手)に、
 * personRig で 手の 場所を とって そろえる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '発'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const STOP = 2.1
/** りょうあしを ひらいて どん と ふんばる */
const STANCE = 2.3
const RAISE = 2.9
const DRAW = 3.5
const RELEASE = 5.0
/** やが まとに あたる */
const HIT = RELEASE + 0.3
const INK = 6.7
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HEIGHT = 44
const KID_X = 31
/** ゆみ・やの たかさ(かたの たかさ) */
const AIM_Y = 62
/** ゆみを にぎる 手 */
const BOW_HAND: readonly [number, number] = [50, AIM_Y]
/** つるを ひく 手: つがえた ばしょ → ほっぺ まで ひいた ばしょ */
const NOCK_X = 45
const FULL_X = 37
/** やの ながさ */
const ARROW_LEN = 19

/** まと(よこから 見た わら の まと) */
const TARGET_X = 97
const TARGET_Y = 62
const TARGET_RY = 11
const TARGET_RX = 4.4

const HANG: Limb = { swing: 4, bend: 8 }
const STRAIGHT: Limb = { swing: 0, bend: 0 }
const CHEER: Limb = { swing: 78, bend: 6 }

type Pt = readonly [number, number]

/** 男の子の かっこう。あるく → ふんばる → ゆみを あげる → ひく → はなつ → よろこぶ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 52, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: HEIGHT, armSwing: 10 })
  const stance = span(t, STANCE, STANCE + 0.25, backOut)
  const raise = span(t, RAISE, RAISE + 0.5, easeInOut)
  const draw = span(t, DRAW, RELEASE - 0.15, easeInOut)
  const release = span(t, RELEASE, RELEASE + 0.12, easeOut)
  const relax = span(t, HIT + 0.35, HIT + 0.9, easeInOut)
  const cheer = span(t, HIT + 0.45, HIT + 0.85, easeInOut)
  const shake = wave(t, 0.22) * 0.8 * draw * (1 - release)

  // ゆみの うで(右手): にぎる → おろす
  const bowArm = mixLimb(mixLimb(mixLimb(HANG, { to: [BOW_HAND[0], BOW_HAND[1] + shake] }, raise), HANG, relax), { swing: 104, bend: 8 }, cheer)
  // つるを ひく うで(左手): やを もつ → つがえる → ひく → はなす → ばんざい
  const nock: Limb = { to: [NOCK_X, AIM_Y + 1] }
  const full: Limb = { to: [FULL_X, AIM_Y + 1 + shake] }
  const away: Limb = { to: [FULL_X - 3, AIM_Y + 2] }
  const hold = mixLimb(mixLimb(HANG, nock, raise), full, draw)
  const stringArm = mixLimb(mixLimb(hold, away, release), mixLimb(away, CHEER, cheer), span(t, HIT + 0.3, HIT + 0.4))

  const legs = { leftLeg: mixLimb(STRAIGHT, { swing: 24, bend: 0 }, stance), rightLeg: mixLimb(STRAIGHT, { swing: -24, bend: 0 }, stance) }
  const face = t >= HIT + 0.2 ? 'joy' : t >= DRAW ? 'strain' : t >= STOP ? 'normal' : 'worried'
  const pose = t < STOP ? walking.pose : { ...legs, rightArm: bowArm, leftArm: stringArm, torso: 2 * draw, head: 0 }
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    pose,
    lift: Math.sin(cheer * Math.PI) * 2.2 * span(t, HIT + 0.5, HIT + 0.55),
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
  }
}

/** やの はし(おしり)と さき。やを つがえる まで は 手に さげて もつ */
function arrowAt(t: number, nock: Pt, bow: Pt): { readonly tail: Pt; readonly tip: Pt } {
  const carry = 1 - span(t, RAISE, RAISE + 0.45, easeInOut)
  if (t < RELEASE) {
    // 手に さげて いる あいだ は したむき、つがえると ゆみの ほうへ むく
    const a = (carry * 72 * Math.PI) / 180
    const aimed = Math.atan2(bow[1] - nock[1], bow[0] - nock[0])
    const ang = a + aimed * (1 - carry)
    return { tail: nock, tip: [nock[0] + Math.cos(ang) * ARROW_LEN, nock[1] + Math.sin(ang) * ARROW_LEN] }
  }
  // とんでいく: やは すこし 山なりに とぶ
  const fly = span(t, RELEASE, HIT, easeIn)
  const tipX = mix(t, RELEASE, HIT, FULL_X + ARROW_LEN, TARGET_X - 3, easeIn)
  const arc = (x: number): number => AIM_Y + 1 - 2.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 50) / (TARGET_X - 3 - 50))))
  const tailX = tipX - ARROW_LEN
  void fly
  return { tail: [tailX, arc(tailX)], tip: [tipX, arc(tipX)] }
}

function easeIn(p: number): number {
  return p * p
}

/** ゆみ。まんなかを にぎり、りょうはしを つるで むすぶ。ひくほど しなる */
function Bow({ t, grip, nockPt, drawK }: { readonly t: number; readonly grip: Pt; readonly nockPt: Pt; readonly drawK: number }) {
  const half = 12
  const back = 2.2 * drawK
  const top: Pt = [grip[0] - 5 - back, grip[1] - half]
  const bottom: Pt = [grip[0] - 5 - back, grip[1] + half]
  // はなした あと、つるが ぷるぷる ふるえる
  const buzz = during(t, RELEASE, RELEASE + 0.5, 0.05) * Math.sin((t - RELEASE) * 60) * 0.9
  const mid: Pt = t >= RELEASE ? [top[0] + buzz, grip[1]] : drawK > 0 ? nockPt : [top[0], grip[1]]
  return (
    <>
      <path d={`M${top[0]} ${top[1]} L${mid[0]} ${mid[1]} L${bottom[0]} ${bottom[1]}`} fill="none" stroke="#f4f0e6" strokeWidth="0.55" strokeLinejoin="round" />
      <path d={`M${top[0]} ${top[1]} Q${grip[0] + 6.5} ${grip[1]} ${bottom[0]} ${bottom[1]}`} fill="none" stroke={PALETTE.bark} strokeWidth="1.7" strokeLinecap="round" />
      <rect x={grip[0] - 0.6} y={grip[1] - 2.2} width="2.6" height="4.4" rx="1" fill="#c9482f" />
    </>
  )
}

/** や。木の ぼう に、とがった さき と 羽根 */
function Arrow({ tail, tip }: { readonly tail: Pt; readonly tip: Pt }) {
  const ang = (Math.atan2(tip[1] - tail[1], tip[0] - tail[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${tail[0]} ${tail[1]}) rotate(${ang})`}>
      <path d={`M0 0 L${ARROW_LEN - 1.5} 0`} stroke="#b98a55" strokeWidth="0.9" strokeLinecap="round" />
      <path d={`M${ARROW_LEN - 2.4} -1 L${ARROW_LEN + 0.8} 0 L${ARROW_LEN - 2.4} 1 Z`} fill="#8b8f98" />
      <path d="M0.2 0 L-0.6 -1.9 L3.2 -1.7 L4 0 L3.2 1.7 L-0.6 1.9 Z" fill="#e5463b" />
    </g>
  )
}

/** まと。わらの たわら(よこ から 見て、うすい)を 2本の あしが ささえる */
function Target({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.7, backOut)
  const hit = span(t, HIT, HIT + 0.9)
  // あたった ときに ぷるっと ゆれる
  const wobble = Math.sin(hit * 24) * (1 - hit) * 2.4 * (t >= HIT ? 1 : 0)
  const rings: readonly (readonly [number, string])[] = [[1, '#f6efdc'], [0.78, '#e5463b'], [0.55, '#f6efdc'], [0.32, '#e5463b']]
  return (
    <Layer scale={pop} origin={[TARGET_X, GROUND + 2]}>
      <path d={`M${TARGET_X - 5} ${GROUND + 2} L${TARGET_X - 0.8} ${TARGET_Y + 4} M${TARGET_X + 5} ${GROUND + 2} L${TARGET_X + 0.8} ${TARGET_Y + 4}`} stroke={PALETTE.bark} strokeWidth="1.6" strokeLinecap="round" />
      <Layer rotate={wobble} origin={[TARGET_X, TARGET_Y + 8]}>
        <ellipse cx={TARGET_X + 0.8} cy={TARGET_Y} rx={TARGET_RX} ry={TARGET_RY + 0.6} fill="#c9a45b" />
        {rings.map(([k, color]) => (
          <ellipse key={k} cx={TARGET_X} cy={TARGET_Y} rx={TARGET_RX * k} ry={TARGET_RY * k} fill={color} />
        ))}
      </Layer>
    </Layer>
  )
}

/** あたった しゅんかん の 小さな きらり(まとの まわり) */
function Impact({ t }: SceneProps) {
  const p = span(t, HIT, HIT + 0.45, easeOut)
  if (p <= 0 || p >= 1) return null
  const rays = [-60, -20, 20, 60, 160, 200]
  return (
    <g stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round" opacity={1 - p}>
      {rays.map((a) => {
        const r = (a * Math.PI) / 180
        const r0 = 7 + p * 3
        const r1 = 10 + p * 5
        return <path key={a} d={`M${TARGET_X + Math.cos(r) * r0} ${TARGET_Y + Math.sin(r) * r0} L${TARGET_X + Math.cos(r) * r1} ${TARGET_Y + Math.sin(r) * r1}`} />
      })}
    </g>
  )
}

/** まとの てっぺんに とまる 小鳥。やを はなつと おどろいて とびたつ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.9, 1.6, easeOut)
  const leave = span(t, RELEASE + 0.05, RELEASE + 1.1, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [TARGET_X + 1, TARGET_Y - TARGET_RY - 2.4]
  const fromAir = arrive < 1
  const x = fromAir ? mix(t, 0.9, 1.6, 116, perch[0], easeOut) : perch[0] + leave * 18
  const y = fromAir ? mix(t, 0.9, 1.6, 8, perch[1], easeOut) - Math.sin(arrive * Math.PI) * 5 : perch[1] - leave * 34
  return <Bird x={x} y={y} t={t} flying={fromAir || leave > 0} facing={leave > 0 ? 'right' : 'left'} size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const leftHand = rig.world.arms.left.end
  const rightHand = rig.world.arms.right.end
  const drawK = span(t, DRAW, RELEASE - 0.15, easeInOut) * (1 - span(t, RELEASE, RELEASE + 0.1))
  const arrow = arrowAt(t, leftHand, rightHand)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[24, 14, 0.8], [84, 10, 0.6]]} />
        <Target t={t} />
        <Songbird t={t} />
        <Person {...kid} />
        <Bow t={t} grip={rightHand} nockPt={leftHand} drawK={drawK} />
        {t < HIT && <Arrow tail={arrow.tail} tip={arrow.tip} />}
        {t >= HIT && <Arrow tail={[TARGET_X - 3 - ARROW_LEN + wave(t, 0.08) * (1 - span(t, HIT, HIT + 0.6)) * 0.8, AIM_Y + 1 - 0]} tip={[TARGET_X - 3 + 0, AIM_Y + 1]} />}
        <Dust x={KID_X - 8} y={GROUND} p={span(t, STANCE, STANCE + 0.6)} />
        <Dust x={KID_X + 8} y={GROUND} p={span(t, STANCE, STANCE + 0.6)} />
        <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, DRAW + 0.4, RELEASE, 0.2)} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 12} show={during(t, HIT + 0.3, INK - 0.1, 0.25)} />
        <Impact t={t} />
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
    { at: 0, label: 'まとが 立つ', sound: 'pop' },
    { at: WALK_FROM, label: '男の子が ゆみと やを もって あるいてくる' },
    { at: STANCE, label: 'りょうあしを ひらいて、どん と ふんばる', sound: 'pop' },
    { at: DRAW, label: 'ぐーっと ゆみを ひく' },
    { at: RELEASE, label: 'やを はなつ!', sound: 'pop' },
    { at: HIT + 0.2, label: 'まとの ど真ん中! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '発 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
