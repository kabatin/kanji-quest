/*
 * 術(じゅつ): 町の みちで、ぼうの さきの おさらを くるくる まわす 大道げい。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ)   … 左の おみせの 軒から ななめに はった、小さな はたの ひも
 *   3画目(丨)      … 左の おみせの はしら
 *   4画目(一)      … ぼうの さきに のった おさら(よこから 見た 形)
 *   5画目(丨)      … おさらを ささえる ぼう(下は 地面の ちかく)
 *   6・7画目       … ぼうに むすんだ 赤と 黄色の リボン(おさらの 下に ふたつ)
 *   8画目(丶)      … おさらが くるくる まわる ときの かぜを きる すじ
 *   9画目(一)      … 右の おみせの かんばん
 *   10画目(一)     … 右の おみせの ひさし(日よけ)
 *   11画目(亅)     … 右の おみせの はしら
 *
 * ながれ
 *   町の みち。おじさんが ぼうを もって あるいてくる(さきには おさらが のっている)
 *   → 見ている 子と 目が あう。おさらが ぐらぐら、おじさんは こまり顔、あせが たらり
 *   → ぼうを てのひらで こすって まわす。おさらが くるくる まわりだして ぴたっと おちつく
 *   → おじさん にっこり、子は 大よろこびで ぱちぱち
 *   → ほね が ひかって、絵が うすくなり、字「術」が のこる
 */
import { backOut, during, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Hearts, LOOKS, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '術'

/** くぎり の時間(秒) */
const KID = 0.3
const WALK = 0.7
/** ぼうが 立つ ところ(おじさんが たちどまる) */
const ARRIVE = 2.1
/** おさらが ぐらぐら しだす */
const WOBBLE = 2.2
/** あぶない!(いちばん かたむく) */
const DANGER = 3.5
/** てのひらで ぼうを まわしはじめる */
const SPIN = 3.7
/** おちついて、にっこり */
const JOY = 5.7
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
/** おじさんの こし の x。ぼうは その 22 みぎ(5画目の x = 50.3) */
const MAN_X = 28
const POLE_GAP = 22.3
const POLE_X = 50.3
/** おさらの まんなか(4画目の まんなか) */
const PLATE: readonly [number, number] = [50.1, 35.1]
/** 5画目の うち、おさらより 下だけ えがく(14.5〜91.8 の うち 35 から) */
const POLE_FROM = 0.27

const WOOD = '#9a6a45'
const WALL_LEFT = '#f6e3c3'
const WALL_RIGHT = '#e6f0fa'

/** 左右の おみせ。町の みち の りょうがわ */
function Shops({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const flap = wave(t, 1.6) * 0.5
  const flags: ReadonlyArray<readonly [number, number, number, number, number]> = [
    // 1画目の ひも(26.9,14.5 → 11.6,31.5)と 2画目の ひも(28,32 → 10,61)の 上の はた
    [24, 18.2, 0, 0, 0],
    [19.6, 23.1, 0, 0, 1],
    [15.2, 28, 0, 0, 2],
    [25.2, 38.3, 0, 0, 3],
    [20.8, 46.2, 0, 0, 4],
    [16.2, 53.6, 0, 0, 5],
  ]
  const flagColors = ['#e8556a', '#ffd24a', '#55b0e8']
  return (
    <Layer scaleY={rise} origin={[54.5, 97]}>
      {/* ひだりの おみせ */}
      <rect x="-4" y="12" width="35" height="86" fill={WALL_LEFT} />
      <rect x="-4" y="12" width="35" height="4.4" fill="#c4724e" />
      <rect x="4" y="66" width="13" height="31" rx="1.6" fill="#8a5a3c" />
      <circle cx="14.4" cy="82" r="0.9" fill="#ffd24a" />
      <Bone char={CHAR} n={3} color={WOOD} width={3.6} />
      {/* はたの ひも(1・2画目)。ふうわり ゆれる */}
      <Bone char={CHAR} n={1} color="#6b5a4a" width={0.8} />
      <Bone char={CHAR} n={2} color="#6b5a4a" width={0.8} />
      {flags.map(([x, y, , , i]) => (
        <path key={i} d={`M${x - 1.9} ${y - 0.3} L${x + 1.9} ${y + 0.3} L${x + flap} ${y + 4.6} Z`} fill={flagColors[i % 3]} />
      ))}
      {/* みぎの おみせ */}
      <rect x="66" y="16" width="48" height="82" fill={WALL_RIGHT} />
      <rect x="66" y="16" width="48" height="3.4" fill="#5f8fd1" />
      <rect x="90" y="58" width="14" height="39" rx="1.6" fill="#8a5a3c" />
      <rect x="70" y="26" width="13" height="9" rx="1" fill="#bfe0f7" />
      <Bone char={CHAR} n={9} color={WOOD} width={4} />
      <Bone char={CHAR} n={10} color="#e0644e" width={4.6} />
      <Bone char={CHAR} n={11} color={WOOD} width={3.2} />
    </Layer>
  )
}

/** おさら。よこから 少し 上から 見た 形。まわると うちがわの もようが ながれる */
function Plate({ t, tilt }: { readonly t: number; readonly tilt: number }) {
  const speed = 6 + 9 * span(t, SPIN, SPIN + 1.2)
  const phase = Math.max(0, t - SPIN) * speed
  const blur = span(t, SPIN, SPIN + 0.8) * (1 - span(t, JOY + 1.2, JOY + 2.2)) * 0.5
  const [cx, cy] = PLATE
  return (
    <Layer rotate={-5 + tilt} origin={[cx, cy + 1]} x={tilt * 0.2}>
      <ellipse cx={cx} cy={cy + 1.1} rx="14.4" ry="3" fill="#aebfd6" />
      <ellipse cx={cx} cy={cy} rx="14" ry="2.7" fill="#ffffff" />
      <ellipse cx={cx} cy={cy + 0.1} rx="9.2" ry="1.7" fill="#8ec3ee" />
      {[0, 2.1, 4.2].map((k) => (
        <circle key={k} cx={cx + Math.cos(phase + k) * 10.4} cy={cy + 0.1 + Math.sin(phase + k) * 1.9} r="0.9" fill="#e8556a" opacity={Math.sin(phase + k) > -0.2 ? 1 : 0.35} />
      ))}
      <ellipse cx={cx} cy={cy} rx="15.4" ry="3.5" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity={blur} />
    </Layer>
  )
}

/** おさらを のせた ぼう と リボン。ぼうは おじさんが もっている */
function Pole({ t, px, tilt, spinning }: { readonly t: number; readonly px: number; readonly tilt: number; readonly spinning: number }) {
  const dx = px - POLE_X
  const lean = wave(t, 0.5) * 1.2 * spinning
  const ribbon = 3 + 10 * spinning
  return (
    <Layer x={dx} rotate={lean} origin={[POLE_X, 62]}>
      <Bone char={CHAR} n={5} color={WOOD} width={2.4} from={POLE_FROM} />
      {/* リボン(6・7画目)は ぼうに ひもで むすぶ */}
      <path d="M50.3 47.4 L40.4 46.8 M50.3 47.4 L58.5 49.1" fill="none" stroke="#6b5a4a" strokeWidth="0.7" strokeLinecap="round" />
      <Layer rotate={wave(t, 0.7) * ribbon} origin={[40.4, 46.8]}>
        <Bone char={CHAR} n={6} color="#e8556a" width={2.6} />
      </Layer>
      <Layer rotate={wave(t, 0.7, 0.4) * ribbon} origin={[58.5, 49.1]}>
        <Bone char={CHAR} n={7} color="#ffc83a" width={2.6} />
      </Layer>
      <Plate t={t} tilt={tilt} />
    </Layer>
  )
}

/** 見ている 子。目が あって、びっくり → ぱちぱち */
function Kid({ t }: SceneProps) {
  const pop = Math.max(0, span(t, KID, KID + 0.5, backOut))
  if (pop <= 0) return null
  const face: Expression = t < WOBBLE ? 'smile' : t < JOY ? 'surprised' : 'joy'
  const cheer = span(t, JOY, JOY + 0.3)
  const clap = (wave(t, 0.34) + 1) / 2
  const hop = Math.abs(wave(t - JOY, 0.5)) * 2.2 * during(t, JOY, JOY + 2, 0.15)
  const watch: PersonPose['rightArm'] = { swing: 4, bend: 6 }
  const hands: PersonPose['rightArm'] = { swing: 58 + clap * 10, bend: 96 }
  const arm = { swing: watch.swing + (hands.swing - watch.swing) * cheer, bend: watch.bend + (hands.bend - watch.bend) * cheer }
  return (
    <Layer scale={pop} origin={[72, GROUND]}>
      <Person x={72} y={GROUND} build="child" height={44} facing="left" look={{ ...LOOKS.girl, top: CLOTHES.red.top }} face={face} lift={hop} pose={{ rightArm: arm, leftArm: arm, head: -9 }} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  // おさらの かたむき: ぐらぐら が だんだん 大きく → あぶない → まわして おちつく
  const amp = t < DANGER ? mix(t, ARRIVE - 0.2, DANGER, 1.5, 13) : mix(t, SPIN, SPIN + 1.6, 13, 0.4)
  const tilt = wave(t, 0.8) * amp
  const spinning = span(t, SPIN, SPIN + 0.8) * (1 - span(t, JOY + 1.6, JOY + 2.4))
  // おじさん: ぼうを もって あるいてくる
  const w = walk(t, { from: MAN_X - 52, to: MAN_X, start: WALK, end: ARRIVE, build: 'adult', height: 58, armSwing: 10 })
  const px = w.x + POLE_GAP
  // てのひらで ぼうを こすって まわす(上下に 少し うごかす)
  const rub = wave(t, 0.4) * 1.6 * spinning
  const pose: PersonPose = { ...w.pose, leftArm: { to: [px, 63 + rub] }, rightArm: { to: [px, 54 - rub] }, head: t < SPIN ? -6 : 0 }
  const face: Expression = t < WOBBLE ? 'normal' : t < SPIN ? 'worried' : t < JOY ? 'strain' : 'joy'
  const head = personRig({ ...w, y: GROUND, build: 'adult', height: 58, pose }).world.head
  const swish = during(t, SPIN + 0.5, JOY + 1.4, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shops t={t} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Bird x={82} y={17.2} t={t} facing="left" />
        </Layer>
        <Kid t={t} />
        <Pole t={t} px={px} tilt={tilt} spinning={spinning} />
        <Person {...w} y={GROUND} build="adult" height={58} look={{ ...LOOKS.man, top: CLOTHES.green.top }} face={face} pose={pose} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, WOBBLE + 0.4, SPIN + 0.1, 0.2)} />
        <Hearts t={t} x={76} y={46} show={during(t, JOY + 0.2, JOY + 2.2, 0.3)} />
        {/* 8画目: おさらが くるくる まわる とき の かぜの すじ */}
        <Bone char={CHAR} n={8} color="#ffd24a" width={1.7} opacity={swish} />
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
    { at: 0, label: '町の みち', sound: 'pop' },
    { at: WALK, label: 'ぼうの さきに おさらを のせて あるいてくる' },
    { at: WOBBLE, label: 'おさらが ぐらぐら。こまった', sound: 'pop' },
    { at: SPIN, label: 'ぼうを まわして、おさらが くるくる' },
    { at: JOY, label: 'おちついた! 子も 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '術 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
