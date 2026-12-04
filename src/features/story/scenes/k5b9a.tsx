/*
 * 定(さだめる): あつい 道を あるいてきた たびびとが、やねの 下で 足を とめて、「ここに すむ!」と きめる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)   … やねの 上に たつ えんとつ(きめた あと、けむり が のぼる)
 *   2画目(丶)   … やね を ささえる 左の はしら の 上
 *   3画目(宀)   … やね(のき の 線)
 *   4画目(一)   … やねの 下の よこぎ(かべ に わたした 木)
 *   5画目(丨)   … 立ちどまった たびびと の どう と あし
 *   6画目(一)   … 「ここに すむ!」と まっすぐ のばした 人の 手(体の 左がわ = 画面の 右)
 *   7画目(ノ)   … 人が ついている たびの つえ(手から 左下へ)
 *   8画目(乀)   … どま(土間)に しいた 石の 道
 *
 * ながれ
 *   やねの ある 家が できる(えんとつ・はしら・やね)
 *   → あつい 日ざしの 中を、たびびとが つえを ついて、あせを かきながら あるいてくる
 *   → やねの 下に 入ると すずしい。足を ぴたっと とめて、ほっと ひといき
 *   → 家の 中を 見まわして「あっ!」。ここが いい! と 手を さしのべて きめる(えんとつから けむり)
 *   → ほね が ひかって、絵が うすくなり、字「定」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, Sweat, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '定'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const STOP = 3.9
const TURN = 3.95
const LOOK = 4.5
const NOTICE = 5.3
const DECIDE = 5.7
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
/** たびびと の 立つ x(どう と あし が 5画目に のる) と 背の高さ */
const STAND_X = 54
const HEIGHT = 54
/** 6画目の 手先(まっすぐ のばした 手)・7画目の つえ(にぎる 手 と 地面の 先) */
const POINT_HAND: readonly [number, number] = [78, 61]
const STAFF_HAND: readonly [number, number] = [36.4, 58.4]
const STAFF_TIP: readonly [number, number] = [16.4, 92.8]

/** 家の いろ */
const WALL = '#fbeccb'
const WALL_LOW = '#ecd5a6'
const EARTH = '#d9bf91'
const EARTH_DARK = '#c3a574'
const STONE = '#f1e6cc'
const BRICK = '#b8654b'
const ROOF_DARK = '#b84f3a'

function House({ t }: SceneProps) {
  // はしら が 下から たち、えんとつ が のび、さいごに やね が ぽん と のる
  const posts = span(t, 0, 0.5, backOut)
  const chimney = span(t, 0.2, 0.6, backOut)
  const roofDrop = mix(t, 0.4, 0.95, -22, 0, backOut)
  return (
    <>
      {/* 土間(やねの 下の 土の ゆか)と かべ */}
      <Layer scaleY={posts} origin={[54.5, 98]}>
        <rect x="19" y="34" width="70" height="40" fill={WALL} />
        <rect x="19" y="62" width="70" height="12" fill={WALL_LOW} />
        <rect x="17" y="74" width="74" height="25" rx="2" fill={EARTH} />
        <rect x="17" y="90" width="74" height="9" fill={EARTH_DARK} opacity="0.5" />
        {/* 4画目: かべに わたした 木 */}
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={3.2} />
        {/* 8画目: 土間に しいた 石の 道 */}
        <Bone char={CHAR} n={8} color={STONE} width={3.6} />
        {/* 左右の はしら(左の 上の ぶぶん が 2画目) */}
        <rect x="17.6" y="30" width="3.6" height="68" rx="1.2" fill={PALETTE.bark} />
        <rect x="86.8" y="30" width="3.6" height="68" rx="1.2" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.6} />
      </Layer>
      {/* 1画目: えんとつ(やねの うしろ から つき出る) */}
      <Layer scaleY={chimney} origin={[53.4, 26]}>
        <Bone char={CHAR} n={1} color={BRICK} width={5.4} />
        <rect x="49.9" y="8.6" width="7" height="2.4" rx="0.8" fill={ROOF_DARK} />
      </Layer>
      {/* 3画目: やね */}
      <Layer y={roofDrop} opacity={span(t, 0.4, 0.55)}>
        <path d="M9.5 36 L23 21.6 L86.4 15.4 L97 31 L93 36.4 Z" fill={PALETTE.roof} />
        <path d="M9.5 36 L93 36.4 L97 31 L95.6 29.8 L12.6 33 Z" fill={ROOF_DARK} opacity="0.55" />
        <Bone char={CHAR} n={3} color="#eb8a70" width={2.2} />
      </Layer>
    </>
  )
}

/** あつい 日ざしの お日さま(たびびとが 外を あるく あいだ だけ 強い) */
function HotSun({ t }: SceneProps) {
  const p = span(t, 0, 0.5, backOut)
  const pulse = 1 + wave(t, 1.3) * 0.04
  return (
    <Layer scale={p} origin={[103, 9]}>
      <circle cx="103" cy="9" r={9 * pulse + 4} fill="#fff1b8" opacity="0.7" />
      <circle cx="103" cy="9" r={9 * pulse} fill={PALETTE.sun} />
    </Layer>
  )
}

/** たびびと の 場所と かっこう */
function travelerAt(t: number): Placement & { readonly face: 'sad' | 'normal' | 'surprised' | 'smile' | 'joy'; readonly gaze: number; readonly gazeY: number; readonly pose: PersonPose } {
  const walking = walk(t, { from: 126, to: STAND_X, start: WALK_FROM, end: STOP, build: 'adult', height: HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front')
  // やねの 下に 入る(はしら x = 89)と すずしくなる
  const shade = walking.x < 90
  const hang: PersonPose['leftArm'] = { swing: 4, bend: 8 }
  const reachStaff = span(t, TURN + 0.1, TURN + 0.6, easeInOut)
  const point = span(t, DECIDE, DECIDE + 0.5, easeInOut)
  const leftArm = mixLimb(hang, { to: POINT_HAND }, point)
  const rightArm = mixLimb(hang, { to: STAFF_HAND }, reachStaff)
  const breath = t > TURN && t < DECIDE ? wave(t - TURN, 2) : 0
  // ほっと して かたの 力が ぬける → ぐるっと 見まわす(あたま が 上 → 下)
  const looking = during(t, LOOK, NOTICE, 0.2)
  const resting: PersonPose = { leftArm, rightArm, torso: breath * 1.2, head: t < LOOK ? -3 : -6 * looking + (t > DECIDE ? -4 : 0) }
  const pose = t < TURN ? { ...walking.pose, torso: 5, head: shade ? 3 : 9 } : resting
  const face = t >= DECIDE ? 'joy' : t >= NOTICE ? 'surprised' : t >= LOOK ? 'smile' : t >= STOP ? 'normal' : shade ? 'normal' : 'sad'
  const gaze = t >= LOOK && t < NOTICE ? Math.sin(span(t, LOOK, NOTICE) * Math.PI * 2) * 0.9 : t >= NOTICE ? 0.5 * (1 - point) : 0
  const gazeY = t >= LOOK && t < NOTICE ? -0.6 * looking : 0
  return { ...walking, ...(t < TURN ? {} : turn), y: GROUND, pose, face, gaze, gazeY }
}

/** つえ の 先: あるく あいだ は 手の 少し まえ の 地面、立ちどまると 7画目の 先へ */
function staffTip(t: number, walkingTip: readonly [number, number]): readonly [number, number] {
  const k = span(t, TURN + 0.1, TURN + 0.6, easeInOut)
  return [walkingTip[0] + (STAFF_TIP[0] - walkingTip[0]) * k, walkingTip[1] + (STAFF_TIP[1] - walkingTip[1]) * k]
}

/** えんとつ の けむり。きめた あと から 上へ のぼる */
function Smoke({ t }: SceneProps) {
  const start = DECIDE + 0.5
  return (
    <>
      {[0, 0.7, 1.4].map((offset, i) => {
        const p = (((t - start + offset) % 2.1) + 2.1) % 2.1 / 2.1
        if (t < start + offset) return null
        return <circle key={offset} cx={53.4 + Math.sin(p * 6 + i) * 2 + p * 5} cy={9 - p * 8} r={1.8 + p * 3} fill="#cdd5dd" stroke="#aab4be" strokeWidth="0.4" opacity={(1 - p) * 0.9} />
      })}
    </>
  )
}

/** 小鳥: おなじ ころ やねの むねに とんできて とまる */
function RoofBird({ t }: SceneProps) {
  const from = DECIDE + 0.3
  const arrive = span(t, from, from + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={124 - arrive * 36} y={4 + arrive * 10.2 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const person = travelerAt(t)
  const rig = personRig({ ...person, build: 'adult' })
  const head = rig.world.head
  const hand = rig.world.arms.right.end
  const tip = staffTip(t, [hand[0] - 9, GROUND - 3])
  const arrived = span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} />
        <HotSun t={t} />
        <House t={t} />
        <Layer opacity={arrived}>
          <Person {...person} look={LOOKS.man} pack="rucksack" tools={{ right: { kind: 'stick', tip } }} />
          <Sweat t={t} x={head[0] + 4} y={head[1] - 5} show={during(t, WALK_FROM + 0.3, 2.5, 0.2)} dir={1} />
          <Dust x={STAND_X} y={GROUND} p={span(t, STOP - 0.05, STOP + 0.5)} />
          <Sigh x={head[0] - 4} y={head[1] + 5} p={span(t, STOP + 0.1, STOP + 0.8, easeOut)} show={during(t, STOP + 0.1, STOP + 0.8, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={9} show={during(t, NOTICE, DECIDE + 0.3, 0.1)} />
          <Hearts t={t} x={head[0] + 12} y={head[1] - 2} show={during(t, DECIDE + 0.4, INK - 0.3, 0.3)} />
        </Layer>
        <Smoke t={t} />
        <RoofBird t={t} />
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
    { at: 0, label: 'やねの ある 家が できる', sound: 'pop' },
    { at: WALK_FROM, label: 'あつい 道を たびびとが あるいてくる' },
    { at: STOP, label: 'やねの 下で 足を ぴたっと とめる', sound: 'pop' },
    { at: LOOK, label: '家の 中を 見まわす' },
    { at: DECIDE, label: 'ここに すむと きめた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '定 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
