/*
 * 料(はかる・りょうり): コックさんが おこめを ますで はかって、りょうりの じゅんび。
 *
 * ほね(画と絵の対応)
 *   米(1〜6画目) … 左がわの こめぶくろ と こめ(4画目 の たて線 が ふくろの まんなか)
 *   斗(7〜10画目) … 右がわ。7・8画目 = なべ の 上の ほかほか、9画目 = なべ(ます で いれた こめ の たまり)、
 *                    10画目 = まっすぐ 立つ コックさん の どう と あし
 *
 * ながれ
 *   台所が できる → おなかを すかせた 男の子が 空の おわんを もって やってくる
 *   → コックさんが 気づいて、ますを もって こめぶくろ へ → ますに こめ を すくって いっぱいに する(ぐっと 力を 入れる)
 *   → なべ の ところへ もどって、ますの こめ を なべに さらさら いれる
 *   → ひを つけると ゆげ が のぼり、男の子も コックさんも にっこり
 *   → ほね が ひかって、絵が うすくなり、字「料」が のこる
 *
 * 人は Person。あるきは walk、むきは turnAround。ますは 両手 の あいだ(held)に 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, LOOKS, mixColor, Notice, Person, personRig, Room, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '料'

/** くぎり の時間(秒) */
const KID_IN = 0.8
const NOTICE = 2.0
const TO_SACK = 2.2
const DIP = 3.1
const LIFT = 3.8
const TURN_BACK = 4.5
const TO_POT = 4.7
const POUR = 5.9
const POURED = 6.9
const LIT = 7.0
const INK = 7.9
const DONE = 11.0
const DURATION = 11.8

const FLOOR = 96
const CHEF_HEIGHT = 58
const KID_HEIGHT = 40

/** こめぶくろ(4画目の 線の あたり) と、なべ の ばしょ */
const SACK_X = 31.5
const SACK_TOP = 76
const POT_X = 80
const POT_TOP = 75
const KID_X = 99

/** ますを もつ 手の ばしょ(人の こし の x から) */
const carryAt = (x: number, dir: number): readonly [number, number] => [x + dir * 9, 63]
/** ふくろ の こめ に ますを つっこむ ところ */
const SACK_DIP: readonly [number, number] = [37, 74]

const WOOD = '#c98f55'
const WOOD_DARK = '#a5764b'
const SACK = '#d9b982'
const SACK_DARK = '#b8955d'
const RICE = '#fffaf0'
const RICE_SHADE = '#e9e0cc'
const POT = '#8e9aa8'
const POT_DARK = '#667282'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** 台所: かべ・ゆか・まど が 下から たちあがる */
function Kitchen({ t }: SceneProps) {
  const rise = span(t, 0, 0.5, easeOut)
  return (
    <Layer opacity={rise}>
      <Room floor={80} window={[56, 14, 28, 22]} />
    </Layer>
  )
}

/** こめぶくろ。口から こめ が もりあがる。すくうと すこし へる */
function RiceSack({ t, taken }: { readonly t: number; readonly taken: number }) {
  const pop = span(t, 0.25, 0.75, backOut)
  const mound = 1 - 0.35 * taken
  return (
    <Layer scale={pop} origin={[SACK_X, FLOOR]}>
      <ellipse cx={SACK_X} cy={FLOOR + 1.2} rx="11.5" ry="2.2" fill="#000000" opacity="0.1" />
      <path d={`M${SACK_X - 9.5} ${FLOOR} Q${SACK_X - 12} ${SACK_TOP + 9} ${SACK_X - 8.5} ${SACK_TOP} L${SACK_X + 8.5} ${SACK_TOP} Q${SACK_X + 12} ${SACK_TOP + 9} ${SACK_X + 9.5} ${FLOOR} Z`} fill={SACK} />
      <path d={`M${SACK_X + 3} ${SACK_TOP + 2} Q${SACK_X + 8} ${SACK_TOP + 10} ${SACK_X + 7.5} ${FLOOR - 1} L${SACK_X + 9.5} ${FLOOR} Q${SACK_X + 12} ${SACK_TOP + 9} ${SACK_X + 8.5} ${SACK_TOP} Z`} fill={SACK_DARK} opacity="0.55" />
      <path d={`M${SACK_X - 8.5} ${SACK_TOP} Q${SACK_X} ${SACK_TOP - 12 * mound} ${SACK_X + 8.5} ${SACK_TOP} Z`} fill={RICE} />
      <path d={`M${SACK_X + 1} ${SACK_TOP - 5 * mound} Q${SACK_X + 5} ${SACK_TOP - 4 * mound} ${SACK_X + 8.5} ${SACK_TOP}`} fill="none" stroke={RICE_SHADE} strokeWidth="1" strokeLinecap="round" />
      <path d={`M${SACK_X - 7.5} ${SACK_TOP + 4} h15`} stroke={SACK_DARK} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** かまど と なべ。こめ が はいると たまり、ひが つくと ほのお と ゆげ */
function Stove({ t, level, lit }: { readonly t: number; readonly level: number; readonly lit: number }) {
  const pop = span(t, 0.35, 0.85, backOut)
  const steam = span(t, LIT + 0.3, LIT + 0.7)
  return (
    <>
      <Layer scale={pop} origin={[POT_X, FLOOR]}>
        <ellipse cx={POT_X} cy={FLOOR + 0.8} rx="11" ry="2" fill="#000000" opacity="0.1" />
        <rect x={POT_X - 9.5} y="85" width="19" height={FLOOR - 85} rx="1.6" fill="#6c6f78" />
        <rect x={POT_X - 6.5} y="87.6" width="13" height={FLOOR - 87.6} rx="1.4" fill="#2c2e36" />
        <path d={`M${POT_X - 7.5} ${POT_TOP + 1} L${POT_X - 8.6} 85 H${POT_X + 8.6} L${POT_X + 7.5} ${POT_TOP + 1} Z`} fill={POT} />
        <path d={`M${POT_X - 8.2} ${POT_TOP + 1} Q${POT_X - 9.4} ${POT_TOP + 5} ${POT_X - 8.6} 85`} fill="none" stroke={POT_DARK} strokeWidth="0.9" />
        <rect x={POT_X - 11.4} y={POT_TOP + 2} width="3.4" height="1.8" rx="0.8" fill={POT_DARK} />
        <rect x={POT_X + 8} y={POT_TOP + 2} width="3.4" height="1.8" rx="0.8" fill={POT_DARK} />
        <ellipse cx={POT_X} cy={POT_TOP + 1} rx="7.6" ry="1.7" fill={POT_DARK} />
        <ellipse cx={POT_X} cy={POT_TOP + 1.3 - 0.8 * level} rx="6.6" ry="1.2" fill={RICE} opacity={level > 0 ? 1 : 0} />
      </Layer>
      {lit > 0 && <Flame t={t} x={POT_X} y={FLOOR - 0.6} size={0.55 * lit} />}
      {steam > 0 && <Steam t={t} show={steam} />}
    </>
  )
}

/** なべ から のぼる ゆげ(3つ。ゆらゆら) */
function Steam({ t, show }: { readonly t: number; readonly show: number }) {
  return (
    <g opacity={show * 0.85} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round">
      {[-4, 0, 4].map((dx, i) => {
        const p = (((t * 0.55 + i * 0.33) % 1) + 1) % 1
        const x = POT_X + dx + Math.sin(p * 6 + i) * 1.4
        const y = POT_TOP - 2 - p * 14
        return <path key={dx} d={`M${x} ${y} q1.6 -2 0 -4 q-1.6 -2 0 -4`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** ます(きの はこ)。fill = こめ の 量、pour = かたむき(度)。中心 が 0,0 */
function Masu({ x, y, fill, rot }: { readonly x: number; readonly y: number; readonly fill: number; readonly rot: number }) {
  return (
    <Layer x={x} y={y} rotate={rot}>
      <rect x="-5.2" y="-3.4" width="10.4" height="7.4" rx="0.9" fill={WOOD} />
      <rect x="-5.2" y="-3.4" width="10.4" height="1.5" rx="0.7" fill={WOOD_DARK} />
      <path d="M-5.2 0.4 H5.2" stroke={WOOD_DARK} strokeWidth="0.6" opacity="0.6" />
      {fill > 0 && <path d={`M-4.6 -3.3 Q0 ${-3.3 - 5.4 * fill} 4.6 -3.3 Z`} fill={RICE} stroke={RICE_SHADE} strokeWidth="0.4" />}
    </Layer>
  )
}

/** ますから なべへ おちる こめ つぶ */
function RiceStream({ t, from, show }: { readonly t: number; readonly from: readonly [number, number]; readonly show: number }) {
  if (show <= 0) return null
  const bottom = POT_TOP + 0.5
  return (
    <g opacity={show} fill={RICE}>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = (((t * 3.2 + i / 5) % 1) + 1) % 1
        return <ellipse key={i} cx={from[0] + Math.sin(i * 2.3) * 0.8 + p * 1.2} cy={lerp(from[1], bottom, p)} rx="0.8" ry="0.5" />
      })}
    </g>
  )
}

/** コックさんの ぼうし(あたまの 中心 が 0,0・半径 1。右むき の 形) */
function ChefHat() {
  return (
    <g fill="#ffffff" stroke="#d7d7d0" strokeWidth="0.05">
      <circle cx="-0.45" cy="-1.45" r="0.5" />
      <circle cx="0.1" cy="-1.62" r="0.55" />
      <circle cx="0.62" cy="-1.4" r="0.48" />
      <rect x="-0.82" y="-1.3" width="1.64" height="0.5" rx="0.12" />
    </g>
  )
}

/** コックさん の 場所と かっこう */
function chefAt(t: number): PersonProps & { readonly dir: number; readonly taken: number; readonly fill: number; readonly pourTilt: number; readonly mask: readonly [number, number] } {
  const toSack = walk(t, { from: 60, to: 46, start: TO_SACK, end: DIP - 0.1, build: 'adult', height: CHEF_HEIGHT, armSwing: 8 })
  const toPot = walk(t, { from: 46, to: 65, start: TO_POT, end: POUR - 0.15, build: 'adult', height: CHEF_HEIGHT, armSwing: 8 })
  const second = t >= TURN_BACK
  const base = second ? toPot : toSack
  const turn = second ? turnAround(t, TURN_BACK, 'left', 'right') : turnAround(t, NOTICE, 'right', 'left')
  const dir = turn.facing === 'right' ? 1 : -1
  const x = second ? toPot.x : toSack.x
  // ふくろ に ますを つっこむ → すくって もちあげる
  const dip = span(t, DIP, DIP + 0.4, easeInOut) * (1 - span(t, LIFT, LIFT + 0.45, easeInOut))
  const fill = span(t, DIP + 0.25, DIP + 0.75)
  const taken = fill
  // なべ の 上で かたむける(こぼれる ときは 前へ)
  const tilt = span(t, POUR, POUR + 0.3, easeInOut) * (1 - span(t, POURED - 0.2, POURED + 0.1, easeInOut))
  const emptied = span(t, POUR + 0.2, POURED - 0.15)
  const carry = carryAt(x, dir)
  const target: readonly [number, number] = [lerp(carry[0], SACK_DIP[0], dip), lerp(carry[1], SACK_DIP[1], dip)]
  const lifted: readonly [number, number] = [target[0] + tilt * 1.2, target[1] - tilt * 1.5]
  const leanOver = dip * 14
  const moving = base.moving
  const pose = {
    ...(moving ? base.pose : {}),
    rightArm: { to: lifted },
    leftArm: { to: lifted },
    torso: leanOver + tilt * 4,
    head: dip * 6 - tilt * 2,
  }
  const face = t >= POURED + 0.1 ? 'joy' : t >= LIFT + 0.4 && t < TURN_BACK + 0.4 ? 'smile' : t >= DIP - 0.1 && t < LIFT ? 'strain' : t >= NOTICE && t < NOTICE + 0.5 ? 'surprised' : 'normal'
  return {
    x,
    y: FLOOR,
    build: 'adult',
    height: CHEF_HEIGHT,
    facing: turn.facing,
    squash: turn.squash,
    look: { ...LOOKS.man, top: '#ffffff', bottom: '#3b4a73' },
    face,
    pose,
    headwear: <ChefHat />,
    dir,
    taken,
    fill: fill * (1 - emptied),
    pourTilt: tilt,
    mask: lifted,
  }
}

/** 男の子: おわんを もって やってくる。ごはんが できる まで おなかを すかせている */
function kidAt(t: number): PersonProps {
  const w = walk(t, { from: 132, to: KID_X, start: KID_IN, end: KID_IN + 1.2, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  const bowl: readonly [number, number] = [KID_X - 8, 74]
  const happy = t >= POURED + 0.2
  const hop = happy ? Math.abs(wave(t, 0.5)) * 1.6 : 0
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.boy,
    face: happy ? 'joy' : t >= KID_IN + 1.2 ? 'sad' : 'normal',
    lift: hop,
    pose: { ...(w.moving ? w.pose : {}), rightArm: { to: bowl }, leftArm: { to: bowl } },
  }
}

function Bowl({ x, y, joy }: { readonly x: number; readonly y: number; readonly joy: number }) {
  return (
    <g>
      <path d={`M${x - 3.6} ${y - 1.6} H${x + 3.6} Q${x + 3} ${y + 3.2} ${x} ${y + 3.2} Q${x - 3} ${y + 3.2} ${x - 3.6} ${y - 1.6} Z`} fill="#e8654f" />
      <ellipse cx={x} cy={y - 1.6} rx="3.6" ry="0.9" fill={mixColor('#7b3a2a', RICE, joy)} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const chef = chefAt(t)
  const kid = kidAt(t)
  const chefRig = personRig(chef)
  const head = chefRig.world.head
  const [mx, my] = chef.mask
  const level = span(t, POUR + 0.2, POURED - 0.1)
  const tiltDeg = chef.dir * chef.pourTilt * 62
  const lip: readonly [number, number] = [mx + chef.dir * 4.4, my + 1]
  const kidHand: readonly [number, number] = [KID_X - 8, 74]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const kidPop = span(t, KID_IN - 0.05, KID_IN + 0.1)
  const masuPop = span(t, 0.9, 1.3, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Kitchen t={t} />
        <RiceSack t={t} taken={chef.taken} />
        <Stove t={t} level={level} lit={span(t, LIT, LIT + 0.4, backOut)} />
        <Layer opacity={kidPop}>
          <Person {...kid} held={<Bowl x={kidHand[0]} y={kidHand[1] + 2} joy={span(t, POURED + 0.1, POURED + 0.5)} />} />
        </Layer>
        <Layer opacity={masuPop}>
          <Person {...chef} held={<Masu x={mx} y={my} fill={chef.fill} rot={tiltDeg} />} />
        </Layer>
        <RiceStream t={t} from={lip} show={during(t, POUR + 0.25, POURED - 0.1, 0.1)} />
        <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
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
    { at: 0, label: '台所が できる', sound: 'pop' },
    { at: KID_IN, label: 'おなかを すかせた 男の子が やってくる' },
    { at: NOTICE, label: 'コックさんが 気づいて、ますを もって こめぶくろへ', sound: 'pop' },
    { at: DIP, label: 'ますに おこめを いっぱい すくう' },
    { at: POUR, label: 'なべに さらさら いれる(りょうりの じゅんび)' },
    { at: LIT, label: 'ひを つけて ほかほか。みんな にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '料 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
