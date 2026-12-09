/*
 * 班(はん): 大きな たまを かたなで ふたつに わけて、ふたりの「グループ」に なる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目  … ひだり がわの たま(王 の かたち)。わけた ひだりの はんぶん の あたり
 *   5・6画目  … まんなかの かたな(刂)。たまの まんなかに おりた は
 *   7〜10画目 … みぎ がわの たま(王 の かたち)。わけた みぎの はんぶん の あたり
 *   (絵の たま は まるい まま。字の 画と ぴったりは 重ねず、だいたい 同じ場所)
 *
 * ながれ
 *   石の だいに きらきらの 大きな たま → おじさんと 子が あるいてきて、2人とも ほしくて こまる
 *   → おじさんが「そうだ!」と ひらめき、かたなを ふりあげて すぱっと たまを きる
 *   → たまが ふたつに わかれて、子は 大よろこび(おじさんも にっこり)
 *   → ほね が ひかって、絵が うすくなり、字「班」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type Expression, type Placement, type PersonPose } from '../sceneFigures'

const CHAR = '班'

/** くぎり の時間(秒) */
const ARRIVE = 2.0
/** おじさんが「そうだ!」と ひらめく */
const IDEA = 2.6
/** かたなを ふりあげる */
const RAISE = 2.9
/** すぱっと きる */
const CHOP = 3.7
const CHOP_END = 4.0
/** たまが ふたつに わかれる */
/** 手を はなす */
const RELEASE = 4.15
const SPLIT = 4.1
const SPLIT_END = 5.0
/** ふたりとも よろこぶ */
const JOY = 4.6
const INK = 6.3
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** たまの まんなか(かたなが おりる ところ) */
const JADE_X = 53
const JADE_Y = 65
const JADE_R = 15
/** わかれた とき、はんぶん ずつ はなれる きょり */
const GAP = 10
/** 石の だいの うえの めん */
const BLOCK_TOP = 81.5

/** おじさん(主役)の 足もと。子の ほうを むいて 立つ */
const MAN_X = 22
const MAN_HEIGHT = 56
/** ふりあげた とき と、うちおろした とき の 手の 場所 */
const HAND_UP: readonly [number, number] = [27, 33]
const HAND_HIT: readonly [number, number] = [JADE_X, 55]
/** 子の 足もと */
const KID_X = 96

const JADE = '#5fd1a0'
const JADE_LIGHT = '#c4f5dd'
const STONE = '#aaa398'
const STONE_DARK = '#8d877d'
const STONE_LIGHT = '#c5bfb4'

/** たまを のせる 石の だい */
function Block({ t }: SceneProps) {
  const pop = span(t, 0, 0.4, backOut)
  return (
    <Layer scale={Math.max(0, pop)} origin={[55, GROUND]}>
      <ellipse cx="55" cy="97.4" rx="35" ry="2.6" fill="#000000" opacity="0.1" />
      <path d="M21 96 L24 83 Q24 81.5 26 81.5 L85 81.5 Q87 81.5 87 83 L90 96 Z" fill={STONE} />
      <path d="M21 96 L24 83 Q24 81.5 26 81.5 L85 81.5 Q87 81.5 87 83 L87.4 85.6 L24 85.6 Z" fill={STONE_LIGHT} />
      <path d="M30 92 q4 -1.4 8 0 M64 91 q5 -1.4 9 0.2" fill="none" stroke={STONE_DARK} strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

/** ひとつぶ の きらり(十字の ひかり) */
function Glint({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * show
  return <path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill="#ffffff" opacity={Math.min(1, show * 1.2)} />
}

/** はんぶんの たま。flat の むきが きった めん(side = -1 ひだり、+1 みぎ) */
function JadeHalf({ side, shift }: { readonly side: -1 | 1; readonly shift: number }) {
  const cx = JADE_X + side * shift
  const top = JADE_Y - JADE_R
  const bottom = JADE_Y + JADE_R
  // ひだり の はんぶん は まるみ が ひだりへ、みぎ は みぎへ
  const sweep = side === -1 ? 0 : 1
  const body = `M${cx} ${top} A${JADE_R} ${JADE_R} 0 0 ${sweep} ${cx} ${bottom} Z`
  const mark = side * 6.2
  return (
    <>
      <path d={body} fill={JADE} />
      {side === -1 ? (
        <ellipse cx={cx + mark} cy={JADE_Y - 6} rx="2.2" ry="4" fill={JADE_LIGHT} opacity="0.85" transform={`rotate(${side * 26} ${cx + mark} ${JADE_Y - 6})`} />
      ) : (
        <circle cx={cx + 9} cy={JADE_Y + 4} r="1.3" fill={JADE_LIGHT} opacity="0.85" />
      )}
      {/* きった めん(うすい 色) */}
      <rect x={side === -1 ? cx - 1.6 : cx} y={top} width="1.6" height={JADE_R * 2} fill={JADE_LIGHT} opacity={Math.min(1, shift / 1.5) * 0.9} />
    </>
  )
}

/** 大きな たま。かたなが おりてから、ふたつに わかれて ひらく */
function Jade({ t }: SceneProps) {
  const appear = Math.max(0, span(t, 0.2, 0.95, backOut))
  const shift = GAP * span(t, SPLIT, SPLIT_END, easeOut)
  const flash = during(t, CHOP + 0.12, CHOP_END + 0.25, 0.1)
  const twinkle = Math.max(0, wave(t, 1.3))
  return (
    <Layer scale={appear} origin={[JADE_X, BLOCK_TOP]}>
      <JadeHalf side={-1} shift={shift} />
      <JadeHalf side={1} shift={shift} />
      {/* きった しゅんかん の ひかり */}
      <rect x={JADE_X - 0.7} y={JADE_Y - JADE_R - 3} width="1.4" height={JADE_R * 2 + 6} rx="0.7" fill="#ffffff" opacity={flash * 0.95} />
      <Glint x={JADE_X - 17 - shift} y={JADE_Y - 15} size={3.4} show={twinkle * span(t, 0.9, 1.1)} />
      <Glint x={JADE_X + 18 + shift} y={JADE_Y - 9} size={2.6} show={Math.max(0, wave(t, 1.3, 0.4)) * span(t, 0.9, 1.1)} />
    </Layer>
  )
}

/** かたな。手の 場所から、角度 angle(0 = 右、90 = 下)で むけて 描く */
function Katana({ x, y, angle }: { readonly x: number; readonly y: number; readonly angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {/* え(にぎる ところ)は 手の うしろ、は(ひろい は)は 手の まえ */}
      <rect x="-8" y="-1.5" width="9" height="3" rx="1.4" fill="#8c5b3c" />
      <rect x="1" y="-3" width="1.8" height="6" rx="0.8" fill="#d9a441" />
      <path d="M2.8 -2.4 L22 -2.4 Q26 -2.4 26 0 L26 1.2 Q26 2.6 22 2.6 L2.8 2.6 Z" fill="#d7dfe6" />
      <path d="M2.8 0.7 L26 0.7 L26 1.2 Q26 2.6 22 2.6 L2.8 2.6 Z" fill="#f4f8fb" />
    </g>
  )
}

type Mood = Expression

/** おじさんの 場所・かっこう・かたなの 場所 */
function manAt(t: number): { readonly person: Placement & { readonly face: Mood }; readonly knife: { readonly x: number; readonly y: number; readonly angle: number } } {
  const w = walk(t, { from: -22, to: MAN_X, start: 0.6, end: ARRIVE, build: 'adult', height: MAN_HEIGHT, armSwing: 14 })
  const carry = { swing: 22, bend: 30 }
  const raise = span(t, RAISE, CHOP - 0.1, easeInOut)
  const chop = span(t, CHOP, CHOP_END, easeIn)
  const leftArm =
    t < RAISE ? carry : t < CHOP ? mixLimb(carry, { to: HAND_UP }, raise) : t >= RELEASE ? mixLimb({ to: HAND_HIT }, { swing: 4, bend: 8 }, span(t, RELEASE, RELEASE + 0.4, easeInOut)) : { to: [mix(t, CHOP, CHOP_END, HAND_UP[0], HAND_HIT[0], easeIn), mix(t, CHOP, CHOP_END, HAND_UP[1], HAND_HIT[1], easeIn)] as [number, number] }
  // 手の そばの もう1本の うで は、かたなの え に そえる
  const rightArm = t < RAISE ? (w.pose.rightArm ?? { swing: 0, bend: 8 }) : t >= RELEASE ? mixLimb({ to: HAND_HIT }, { swing: 4, bend: 8 }, span(t, RELEASE, RELEASE + 0.4, easeInOut)) : { to: [HAND_UP[0] + 2, mix(t, CHOP, CHOP_END, HAND_UP[1], HAND_HIT[1], easeIn) + 1] as [number, number] }
  const walking = t < ARRIVE
  const face: Mood = t < 1.5 ? 'normal' : t < IDEA ? 'worried' : t < CHOP ? 'strain' : t < JOY ? 'normal' : 'joy'
  const think = t >= 1.5 && t < IDEA
  const pose: PersonPose = {
    ...(walking ? w.pose : {}),
    leftArm,
    rightArm,
    torso: walking ? 4 : mix(t, RAISE, CHOP - 0.1, 0, -6, easeInOut) + chop * 16 * (1 - span(t, RELEASE, RELEASE + 0.5)),
    head: think ? 8 : 0,
  }
  const person = { ...w, y: GROUND, pose, face }
  // かたなの 場所 は 手の さき に あわせる
  const hand = personRig(person).world.arms.left.end
  const stuck = t >= RELEASE
  const angle = t < RAISE ? 72 : t < CHOP ? mix(t, RAISE, CHOP - 0.1, 72, -100, easeInOut) : mix(t, CHOP, CHOP_END, -100, 90, easeIn)
  // きった あとは、かたなは 石の だいに ささった まま。おじさんは 手を はなす
  return { person, knife: stuck ? { x: HAND_HIT[0], y: HAND_HIT[1], angle: 90 } : { x: hand[0], y: hand[1], angle } }
}

/** 子(もう1人)。おじさんと いっしょに たまを ほしがって、さいごは 大よろこび */
function kidAt(t: number): Placement & { readonly face: Mood } {
  const w = walk(t, { from: 132, to: KID_X, start: 0.7, end: ARRIVE + 0.1, build: 'child', height: 44, armSwing: 14 })
  const walking = t < ARRIVE + 0.1
  const cheer = span(t, JOY, JOY + 0.35, easeOut)
  const hop = Math.abs(wave(t - JOY, 0.5)) * 2.4 * during(t, JOY, INK - 0.2, 0.2)
  const wish = mix(t, ARRIVE + 0.1, ARRIVE + 0.5, 0, 1, easeOut) * (t < IDEA ? 1 : 0)
  const pose: PersonPose = walking
    ? w.pose
    : {
        // ほしくて うでを まえへ のばす → よろこんで りょうてを あげる
        leftArm: mixLimb({ swing: 60 * wish + 6, bend: 20 }, { swing: 105, bend: 24 + wave(t, 0.4) * 10 }, cheer),
        rightArm: mixLimb({ swing: 4, bend: 10 }, { swing: 105, bend: 24 - wave(t, 0.4) * 10 }, cheer),
        head: -4 * wish,
      }
  const face: Mood = t < ARRIVE + 0.1 ? 'normal' : t < CHOP ? 'worried' : t < SPLIT ? 'surprised' : 'joy'
  return { ...w, y: GROUND, pose, face, lift: hop }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const { person: man, knife } = manAt(t)
  const kid = kidAt(t)
  const manHead = personRig(man).world.head
  const kidHead = personRig(kid).world.head
  const kidHeadR = personRig(kid).body.headR * personRig(kid).scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const manVisible = span(t, 0.55, 0.8)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Block t={t} />
        <Jade t={t} />
        <Layer opacity={manVisible}>
          <Person {...man} look={LOOKS.man} />
          {t >= 0.6 && <Katana {...knife} />}
          <Question x={manHead[0] + 4} y={manHead[1] - 11} show={during(t, 1.6, IDEA, 0.2)} t={t} size={7} />
          <Notice x={manHead[0] + 3} y={manHead[1] - 10} r={5} show={during(t, IDEA, IDEA + 0.6, 0.15)} />
        </Layer>
        <Layer opacity={span(t, 0.65, 0.9)}>
          <Person {...kid} look={LOOKS.boy} />
          <Question x={kidHead[0] - 3} y={kidHead[1] - kidHeadR - 6} show={during(t, ARRIVE + 0.2, IDEA, 0.2)} t={t} size={6} color={PALETTE.snore} />
          <Hearts t={t} x={kidHead[0]} y={kidHead[1] - kidHeadR - 3} show={during(t, JOY + 0.2, INK - 0.1, 0.2)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '石の だいに、大きな たま', sound: 'pop' },
    { at: 0.6, label: 'おじさんと 子が あるいてくる' },
    { at: IDEA, label: '「そうだ!」と ひらめく', sound: 'pop' },
    { at: RAISE, label: 'かたなを ふりあげる' },
    { at: CHOP, label: 'すぱっと たまを きる', sound: 'stroke' },
    { at: JOY, label: 'ふたつに わかれて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '班 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
