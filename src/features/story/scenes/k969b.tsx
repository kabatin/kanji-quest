/*
 * 際(さい): くにと くにの さかいの おかで、いっしょに お祭り。
 *
 * ほね(画と絵の対応)
 *   1画目(丿)    … おかに たつ のぼりの 上の よこぼう
 *   2画目(Ɔ)     … のぼりの 布(ぬの)。くにの いろ 2つ
 *   3画目(丨)    … のぼりの ポール
 *   4〜9画目     … 祭りの かざり。ひとが 手を あげて よろこぶ ところ(ひもに ならぶ 小ばた)
 *   10画目(一)   … 台の 上の だんの おぼん(おそなえの だんご)
 *   11画目(一)   … 台の 天ばん(2人が おそなえを のせる)
 *   12画目(亅)   … 台の まんなかの あし
 *   13・14画目   … 台の ひらいた 左右の あし
 *
 * ながれ
 *   さかいの おかに のぼりが たち、台と かざりが できる
 *   → 左の国の 人と 右の国の 人が、おそなえを もって あるいてくる
 *   → 台の りょうわきで ばったり。しらない 人どうしで、ちょっと かたい(あせ)
 *   → ぺこり と あいさつ。にっこりして、それぞれ おそなえを 台に のせる
 *   → だんごが ならんで、2人とも 手を あげて おおよろこび(小鳥が とびたつ)
 *   → ほね が ひかって、絵が うすくなり、字「際」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, CLOTHES, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type Limb, type LimbAngles, type Look, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '際'

/** くぎり の時間(秒) */
const BANNER = 0.7
const TABLE = 1.1
const WALK_START = 1.7
const MEET = 3.7
/** ぺこり */
const GREET = 4.6
/** おそなえを 台に のせる */
const PUT = 5.1
const PUT_LEN = 0.7
/** だんごが ぽん と ならぶ */
const DANGO = PUT + PUT_LEN + 0.1
/** 手を あげて よろこぶ */
const CHEER = 6.4
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** おとな の 背(体格の きまりの 範囲) */
const HEIGHT = 54
/** 台の 天ばん(11画目)の 上の めん */
const TABLE_TOP = 59.3
const BASKET_WIDTH = 11
/** おそなえの かご(中心)の 高さ。底が 天ばんに のる */
const BASKET_Y = TABLE_TOP - (BASKET_WIDTH * 0.62) / 2
const HANG: LimbAngles = { swing: 3, bend: 8 }

interface Actor {
  /** 画面の すみから 台の よこ まで */
  readonly from: number
  readonly to: number
  readonly start: number
  readonly look: Look
  /** おそなえを おく 台の 上の x */
  readonly spot: number
  readonly items: readonly string[]
  /** 台の まえで まつ 時間 の ずれ */
  readonly lag: number
}

const ACTORS = {
  // 左の くにの 人(赤い ふく)
  left: { from: -22, to: 35, start: WALK_START, look: { ...LOOKS.woman, top: CLOTHES.red.top }, spot: 50, items: ['#e8523a', '#f2c14e', '#e8523a'], lag: 0 },
  // 右の くにの 人(青い ふく)
  right: { from: 132, to: 91, start: WALK_START + 0.25, look: { ...LOOKS.man, top: CLOTHES.blue.top }, spot: 74, items: ['#fdfcf6', '#f7b9c8', '#fdfcf6'], lag: 0.15 },
} as const satisfies Record<string, Actor>

/** 1人ぶんの 場所・かっこう・顔 を ひとつに まとめる */
function actorAt(t: number, a: Actor) {
  const w = walk(t, { from: a.from, to: a.to, start: a.start, end: MEET - a.lag, build: 'adult', height: HEIGHT, armSwing: 8 })
  const place = { ...w, y: GROUND, pose: {} as PersonPose }
  const hold = holdPose(place, 'chest', BASKET_WIDTH)
  const grip = (limb: Limb | undefined): Limb => limb ?? HANG
  const put = span(t, PUT + a.lag, PUT + a.lag + PUT_LEN, easeInOut)
  const putting = t >= PUT + a.lag && t < PUT + a.lag + PUT_LEN
  // かごは 手の まえ から 台の 上へ すべる
  const spot: Point = [a.spot, BASKET_Y]
  const at: Point = [mix(put, 0, 1, hold.at[0], spot[0]), mix(put, 0, 1, hold.at[1], spot[1])]
  const reachTo = { to: [at[0], at[1] + 1.8] } as const
  const carry = (limb: Limb | undefined): Limb => mixLimb(grip(limb), reachTo, span(put, 0, 0.2))
  const release = span(t, PUT + a.lag + PUT_LEN, PUT + a.lag + PUT_LEN + 0.5, easeInOut)
  const cheer = span(t, CHEER + a.lag, CHEER + a.lag + 0.5, backOut)
  const up: LimbAngles = { swing: 162, bend: 10 + wave(t, 0.4) * 8 * cheer }
  const arm = (limb: Limb | undefined): Limb => {
    const carrying = mixLimb(carry(limb), HANG, release)
    return mixLimb(carrying, up, Math.min(1, cheer))
  }
  const walking = w.moving
  const worried = t >= MEET && t < GREET + a.lag
  // ぺこり: あたま だけ さげる(かごが 手から はなれない ように)
  const nod = Math.sin(span(t, GREET + a.lag, GREET + a.lag + 0.7) * Math.PI) * 14
  const pose: PersonPose = {
    ...(walking && t < PUT ? w.pose : {}),
    leftArm: arm(walking && t < PUT ? w.pose.leftArm ?? hold.pose.leftArm : hold.pose.leftArm),
    rightArm: arm(walking && t < PUT ? w.pose.rightArm ?? hold.pose.rightArm : hold.pose.rightArm),
    torso: walking ? 2 : 0,
    head: nod + (worried ? 4 : 0),
  }
  const face: Expression = t < MEET - 0.6 ? 'normal' : worried ? 'worried' : t < CHEER + a.lag ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.2 * during(t, CHEER + a.lag + 0.3, INK, 0.15)
  return { person: { ...w, y: GROUND, look: a.look, face, pose, lift: hop }, basketAt: at, holding: t < PUT + a.lag + PUT_LEN, putting, arrived: !walking }
}

/** のぼり(1〜3画目): ポール・上の よこぼう・ふたいろの 布 */
function Banner({ t }: SceneProps) {
  const pole = span(t, 0, 0.5, backOut)
  const cloth = span(t, 0.35, BANNER, backOut)
  // 布は ポールの そばから 風で ふくらむ
  const flutter = wave(t, 1.4) * 1.1
  return (
    <>
      <ellipse cx="15" cy="97" rx={9 * pole} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={pole} origin={[15, 96]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={2.6} />
      </Layer>
      <Layer scaleX={cloth} origin={[15, 17]}>
        <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={2.2} />
        <g transform={`translate(${flutter * 0.5} 0)`}>
          {/* 上が 左の くに(赤)、下が 右の くに(青)。2画目の 弧に そって たれる */}
          <path d="M15.3 19 L28.6 16.4 Q27.2 24 24.4 33 Q24.6 38 24.8 40 L15.3 40 Z" fill="#e8534a" />
          <path d="M15.3 40 L24.8 40 Q30.6 45 31.2 51 Q30.4 57 22.4 58.4 L15.3 58 Z" fill="#4f9be0" />
          <Bone char={CHAR} n={2} color="#ffffff" width={1.2} />
        </g>
      </Layer>
    </>
  )
}

/** ひもに ならぶ 小ばた(4〜9画目の あたり)。ひもは のぼりの 上から 右へ */
function Bunting({ t }: SceneProps) {
  const draw = span(t, BANNER, BANNER + 0.7)
  if (draw <= 0) return null
  const colors = ['#e8534a', '#f4c542', '#4f9be0', '#59b88a', '#e8647a', '#f4c542', '#4f9be0']
  const sway = wave(t, 1.6)
  const at = (u: number): Point => [(1 - u) * (1 - u) * 30 + 2 * u * (1 - u) * 66 + u * u * 108, (1 - u) * (1 - u) * 15.5 + 2 * u * (1 - u) * 31 + u * u * 20]
  return (
    <>
      <path d="M30 15.5 Q66 31 108 20" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.8" strokeDasharray="130" strokeDashoffset={130 * (1 - draw)} />
      {colors.map((color, i) => {
        const u = (i + 1) / (colors.length + 1)
        const [x, y] = at(u)
        const pop = Math.max(0, span(t, BANNER + 0.2 + i * 0.07, BANNER + 0.6 + i * 0.07, backOut))
        return (
          <Layer key={color + i} x={x} y={y} scale={pop} rotate={sway * 4 * (i % 2 ? 1 : -1)} origin={[0, 0]}>
            <path d="M-2.4 0 L2.4 0 L0 5.2 Z" fill={color} />
          </Layer>
        )
      })}
    </>
  )
}

/** おそなえの 台(10〜14画目)。2だんの おぼん つき */
function Table({ t }: SceneProps) {
  const grow = span(t, BANNER, TABLE, backOut)
  if (grow <= 0) return null
  const wood = PALETTE.bark
  return (
    <>
      <ellipse cx="62" cy="97.6" rx={26 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[62, 96]}>
        {/* 天ばん を ささえる 左右の たて木 */}
        <path d="M44 62 L45.2 74 M78.6 62 L77.4 74" stroke={wood} strokeWidth="2.4" strokeLinecap="round" />
        <Bone char={CHAR} n={13} color={wood} width={3.4} />
        <Bone char={CHAR} n={14} color={wood} width={3.4} />
        <Bone char={CHAR} n={12} color={PALETTE.barkDark} width={4.4} />
        <Bone char={CHAR} n={11} color="#b9824f" width={4.6} />
      </Layer>
    </>
  )
}

/** うえの だん(10画目): 2人が のせた あと、だんごが ぽん と ならぶ */
function Tray({ t }: SceneProps) {
  const pop = span(t, DANGO, DANGO + 0.5, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[62.5, 52]}>
      <path d="M62.5 50 V60.6" stroke={PALETTE.barkDark} strokeWidth="2" strokeLinecap="round" />
      <Bone char={CHAR} n={10} color="#c9503f" width={3} />
      {[56.2, 62.5, 68.8].map((x) => (
        <circle key={x} cx={x} cy={46.6} r="3.1" fill="#fdfcf6" />
      ))}
      <circle cx="62.5" cy="42.2" r="2.7" fill="#f7b9c8" />
    </Layer>
  )
}

/** おいた あとの かご(台の 上に のこる) */
function Offerings({ t }: SceneProps) {
  return (
    <>
      {Object.values(ACTORS).map((a) => (t >= PUT + a.lag + PUT_LEN ? <Basket key={a.spot} x={a.spot} y={BASKET_Y} width={BASKET_WIDTH} items={a.items} /> : null))}
    </>
  )
}

/** 2人が 手を あげた とき、まいあがる かみふぶき */
function Confetti({ t }: SceneProps) {
  const show = during(t, CHEER + 0.2, INK + 0.2, 0.3)
  if (show <= 0) return null
  const colors = ['#e8534a', '#f4c542', '#4f9be0', '#59b88a', '#e8647a']
  return (
    <g opacity={show}>
      {Array.from({ length: 12 }, (_, i) => {
        const p = (((t - CHEER + i * 0.31) % 1.8) + 1.8) % 1.8 / 1.8
        const x = 22 + ((i * 37) % 80) + Math.sin(p * 6 + i) * 3
        return <rect key={i} x={x} y={8 + p * 40} width="2.2" height="1.3" rx="0.3" fill={colors[i % colors.length]} transform={`rotate(${p * 300 + i * 40} ${x} ${8 + p * 40})`} />
      })}
    </g>
  )
}

/** のぼりの 上の よこぼうに とまる 小鳥。みんなの 声に おどろいて とびたつ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.6, easeOut)
  if (arrive <= 0) return null
  const leave = span(t, CHEER + 0.1, CHEER + 1.2)
  const perched = leave <= 0
  const x = 26 + leave * 72 - (1 - arrive) * 10
  const y = 12.4 - (1 - arrive) * 6 - leave * 6 - (perched ? 0 : Math.sin(leave * Math.PI) * 4)
  return <Bird x={x} y={y} t={t} flying={!perched || arrive < 1} facing="right" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const left = actorAt(t, ACTORS.left)
  const right = actorAt(t, ACTORS.right)
  const headL = personRig({ ...left.person }).world.head
  const headR = personRig({ ...right.person }).world.head
  const nervous = during(t, MEET - 0.1, GREET + 0.1, 0.15)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Banner t={t} />
        <Bunting t={t} />
        <Songbird t={t} />
        <Table t={t} />
        <Tray t={t} />
        <Offerings t={t} />
        <Person {...left.person} held={left.holding ? <Basket x={left.basketAt[0]} y={left.basketAt[1]} width={BASKET_WIDTH} items={ACTORS.left.items} /> : undefined} />
        <Person {...right.person} held={right.holding ? <Basket x={right.basketAt[0]} y={right.basketAt[1]} width={BASKET_WIDTH} items={ACTORS.right.items} /> : undefined} />
        <Sweat t={t} x={headL[0] - 7} y={headL[1] - 6} show={nervous} />
        <Sweat t={t} x={headR[0] + 7} y={headR[1] - 6} show={nervous} dir={1} />
        <Confetti t={t} />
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
    { at: 0, label: 'さかいの おかに のぼりが たつ', sound: 'pop' },
    { at: TABLE, label: '祭りの 台と かざり' },
    { at: WALK_START, label: 'ふたつの くにの 人が おそなえを もって くる' },
    { at: MEET, label: 'ばったり。ちょっと かたい', sound: 'pop' },
    { at: GREET, label: 'ぺこり と あいさつ' },
    { at: PUT, label: 'おそなえを 台に のせる' },
    { at: CHEER, label: 'いっしょに おおよろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '際 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
