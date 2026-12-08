/*
 * 底(そこ): くらの いちばん 下に、たからばこ。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … くらの やねの てっぺんに たつ、小さな 空気ぬき の とう
 *   2画目(一)  … くらの やね
 *   3画目(ノ)  … かべを ささえる ななめの つっかえぼう
 *   4画目(ノ)  … やねの はりから でた うで(つりぐ を さげる ぼう)
 *   5画目(亅)  … そこから たれた なわ と ほそい かぎ(あかり が ぶらさがる)
 *   6画目(一)  … たなの いた
 *   7画目(乁)  … たなに たてかけた はしご
 *   8画目(一)  … ゆかの いちばん 下の いた(ふたに なっている)
 *
 * ながれ
 *   くらが たつ → 子が はいってくる。たなの うえを きょろきょろ、でも なにも ない
 *   → ゆかの すきまに きらり。「あれ?」と ふたの いたを もちあげると、ゆかの 下に あなが ある
 *   → いちばん 下に たからばこ! 子は 大よろこび → ふたを そっと もどす
 *   → ほね が ひかって、絵が うすくなり、字「底」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, Dust, LOOKS, mixLimb, mixPose, Notice, Person, posture, Question, walk, type Placement } from '../sceneFigures'

const CHAR = '底'

/** くぎり の時間(秒) */
const ENTER = 0.9
const ARRIVE = 2.4
const GLINT = 3.4
const NOTICE = 3.8
const GRAB = 4.3
const LIFT = 4.7
const LIFT_END = 5.8
const CHEST_OPEN = 5.7
const CLOSE = 7.2
const CLOSE_END = 7.9
const INK = 8.5
const DONE = 11.3
const DURATION = 12

/** 子の 足もと(ゆかの 上の面) と、よこの いち */
const FLOOR = 92.6
const KID_X = 83
const KID_HEIGHT = 42
/** ふたの いた(8画目)の ちょうつがい(ひだりの はし) と、とって の いち */
const HINGE: readonly [number, number] = [34.3, 94.7]
const HANDLE: readonly [number, number] = [76.5, 93]
const LID_MAX = 32

const WOOD = '#b98b57'
const WOOD_DARK = '#8a5f3d'
const TILE = '#5d6f8f'
const SOIL = '#7b5a3c'

/** ふたを a 度 もちあげたときの、とって の いち */
function handleAt(a: number): readonly [number, number] {
  const r = (a * Math.PI) / 180
  const dx = HANDLE[0] - HINGE[0]
  const dy = HANDLE[1] - HINGE[1]
  return [HINGE[0] + dx * Math.cos(r) + dy * Math.sin(r), HINGE[1] - dx * Math.sin(r) + dy * Math.cos(r)]
}

/** ふたの もちあがり 具合(度)。もちあげて、さいごに もどす */
function lidAngle(t: number): number {
  return LID_MAX * (span(t, LIFT, LIFT_END, easeInOut) - span(t, CLOSE, CLOSE_END, easeInOut))
}

/** くらの そとがわ と なか(まえの かべ を 切った ところ) */
function Kura({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  const lantern = 1 + wave(t, 2.6) * 0.04
  return (
    <Layer scaleY={rise} origin={[54.5, 96]}>
      {/* なかの おくの かべ */}
      <rect x="28" y="24" width="82" height="70" fill="#7d6851" />
      <rect x="28" y="24" width="82" height="6" fill="#6c5943" />
      {/* あかり が あたる ところ */}
      <ellipse cx="52.4" cy="77" rx={24 * lantern} ry={20 * lantern} fill="#ffd88a" opacity="0.22" />
      {/* ひだりの かべ と つっかえぼう(3画目) */}
      <rect x="23" y="24" width="6" height="70.6" fill="#efe6d4" />
      <rect x="27.2" y="24" width="1.8" height="70.6" fill="#d8ccb4" />
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={3.2} />
      {/* はしご(7画目)。おくに たてかけてある */}
      <Bone char={CHAR} n={7} color="#a9794b" width={3.2} />
      {[
        [62.6, 53],
        [66.9, 62],
        [72.6, 71],
        [79.2, 79],
        [87.1, 86],
      ].map(([x, y]) => (
        <path key={x} d={`M${x - 3.4} ${y} H${x + 3.4}`} stroke="#8a5f3d" strokeWidth="1.1" strokeLinecap="round" />
      ))}
      {/* やねの はり(4画目) と なわ(5画目)・あかり */}
      <Bone char={CHAR} n={4} color={WOOD_DARK} width={3.4} />
      <Bone char={CHAR} n={5} color="#d6b57c" width={1.3} />
      <g transform="translate(52.4 77)">
        <path d="M-1.6 -3.6 Q0 -6.2 1.6 -3.6" fill="none" stroke="#6b4a2c" strokeWidth="0.7" />
        <rect x="-2.6" y="-3.6" width="5.2" height="1.4" rx="0.5" fill="#6b4a2c" />
        <rect x="-2.3" y="-2.4" width="4.6" height="5" rx="1.2" fill="#ffd25a" />
        <rect x="-2.6" y="2.4" width="5.2" height="1.2" rx="0.5" fill="#6b4a2c" />
      </g>
      {/* たな(6画目) と はこ */}
      <Bone char={CHAR} n={6} color={WOOD} width={3.4} />
      <Crate x={69} y={44.4} width={9} />
      <Crate x={79} y={43.4} width={10} color="#c99a5c" />
      <Crate x={79} y={37} width={7} color="#d9a76a" />
      {/* やね(2画目) と とう(1画目) */}
      <Bone char={CHAR} n={1} color={WOOD} width={4} />
      <path d="M48.6 11.2 L53.4 6.2 L58.2 11.2 Z" fill={TILE} />
      <path d="M85 20.3 L112 19.4" stroke={TILE} strokeWidth="5.2" strokeLinecap="round" />
      <Bone char={CHAR} n={2} color={TILE} width={5.2} />
      <path d="M22.6 28.1 C30 28.3 36 27.4 44 26.4" fill="none" stroke="#46566f" strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

/** ゆかの 下の あな と たからばこ。ふたを あけると 見える */
function Pit({ t }: SceneProps) {
  const open = span(t, LIFT + 0.1, LIFT + 0.7) * (1 - span(t, CLOSE + 0.3, CLOSE_END))
  if (open <= 0) return null
  const lid = span(t, CHEST_OPEN, CHEST_OPEN + 0.7, backOut) * (1 - span(t, CLOSE, CLOSE + 0.4))
  const glow = (0.35 + 0.65 * Math.min(1, lid)) * open
  const cx = 57
  const bottom = 107.4
  return (
    <g opacity={open}>
      <rect x="35.5" y="92.6" width="43" height="16" fill="#2c2018" />
      <ellipse cx={cx} cy={101} rx={20} ry={8} fill="#ffd25a" opacity={0.28 * glow} />
      {/* たからばこ */}
      <rect x={cx - 9.5} y={bottom - 8} width="19" height="8" rx="1.2" fill="#a8672f" />
      <rect x={cx - 9.5} y={bottom - 8} width="19" height="2" fill="#c98a45" />
      <rect x={cx - 1.4} y={bottom - 8} width="2.8" height="8" fill="#e8b93c" />
      <rect x={cx - 9.5} y={bottom - 5.2} width="19" height="1.3" fill="#e8b93c" />
      <g transform={`rotate(${Math.min(1, lid) * 70} ${cx + 9.5} ${bottom - 8})`}>
        <path d={`M${cx - 9.5} ${bottom - 8} V${bottom - 11} Q${cx} ${bottom - 15} ${cx + 9.5} ${bottom - 11} V${bottom - 8} Z`} fill="#b97536" />
        <rect x={cx - 1.4} y={bottom - 13.4} width="2.8" height="5.4" fill="#e8b93c" />
      </g>
      {/* ひらいた なかの こばん */}
      {lid > 0.3 && (
        <g fill="#ffd84a">
          <ellipse cx={cx - 3} cy={bottom - 8.4} rx="3.2" ry="1.2" />
          <ellipse cx={cx + 3} cy={bottom - 8.8} rx="3.4" ry="1.3" />
        </g>
      )}
    </g>
  )
}

/** ひらいた あな から 上へ のぼる ひかりの つぶ */
function Glitter({ t }: SceneProps) {
  const show = during(t, CHEST_OPEN, CLOSE + 0.2, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#fff1a6">
      {[0, 0.27, 0.54, 0.8].map((offset, i) => {
        const p = ((t * 0.7 + offset) % 1) as number
        const x = 46 + i * 7.2 + Math.sin(p * 6 + i) * 2
        const y = 96 - p * 26
        return <circle key={offset} cx={x} cy={y} r={0.9 + (1 - p) * 0.8} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** ゆかの すきまから もれる ひかり(「あれ?」の きっかけ) */
function Glint({ t }: SceneProps) {
  const show = during(t, GLINT, LIFT + 0.3, 0.2)
  if (show <= 0) return null
  const s = 1 + wave(t, 0.5) * 0.25
  return (
    <g opacity={show} transform={`translate(57 92.4) scale(${s})`}>
      <path d="M0 -4.6 L1 -1 L4.6 0 L1 1 L0 4.6 L-1 1 L-4.6 0 L-1 -1 Z" fill="#fff6c0" />
    </g>
  )
}

/** ゆか と ふたの いた(8画目)。ふたは ちょうつがい で もちあがる */
function Floor({ t }: SceneProps) {
  return (
    <>
      <rect x="29" y="95.4" width="81" height="14" fill={SOIL} />
      <rect x="29" y="95.4" width="81" height="1.6" fill="#6a4c31" />
      <Pit t={t} />
      <rect x="29" y="92.6" width="5.4" height="3.2" fill={WOOD_DARK} />
      <rect x="80" y="92.6" width="30" height="3.2" fill={WOOD_DARK} />
      <Layer rotate={-lidAngle(t)} origin={HINGE}>
        <Bone char={CHAR} n={8} color="#d5a96c" width={3.2} />
        <circle cx={HANDLE[0]} cy={HANDLE[1] - 0.2} r="1.3" fill="none" stroke="#6b4a2c" strokeWidth="0.7" />
      </Layer>
    </>
  )
}

/** 主役の 子。はいってくる → みまわす → ふたを もちあげる → 大よろこび */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'worried' | 'surprised' | 'joy' | 'smile' } {
  const w = walk(t, { from: 124, to: KID_X, start: ENTER, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const a = lidAngle(t)
  const hand = handleAt(a)
  // しゃがむ: ふたを つかむ まえ から もちあげおわる まで。さいごに ふたを おろして また 立つ
  const crouch =
    t < LIFT
      ? span(t, GRAB - 0.5, GRAB, easeOut)
      : t < CLOSE
        ? 1 - 0.8 * span(t, LIFT, LIFT_END)
        : t < CLOSE_END
          ? 0.2 + 0.8 * span(t, CLOSE, CLOSE_END)
          : 1 - span(t, CLOSE_END, CLOSE_END + 0.7, easeInOut)
  const body = mixPose(posture('stand', 'left'), posture('squat', 'left'), crouch)
  const holding = t >= GRAB - 0.5 && t < CLOSE_END + 0.6
  const grip = span(t, GRAB - 0.5, GRAB) * (1 - span(t, CLOSE_END, CLOSE_END + 0.6))
  const hang = { swing: 3, bend: 8 }
  const cheer = span(t, CHEST_OPEN + 0.3, CHEST_OPEN + 0.7) * (1 - span(t, CLOSE - 0.2, CLOSE + 0.2))
  const look = t < GLINT ? wave(t, 1.8) : 0
  const lookUp = during(t, ARRIVE + 0.1, GLINT - 0.1, 0.3)
  const pose = {
    ...(t >= ARRIVE ? body : w.pose),
    rightArm: holding ? mixLimb(hang, { to: hand }, grip) : (t >= ARRIVE ? hang : w.pose.rightArm),
    leftArm: holding ? mixLimb(mixLimb(hang, { to: hand }, grip), { swing: 150, bend: 14 + wave(t, 0.42) * 12 }, cheer) : (t >= ARRIVE ? hang : w.pose.leftArm),
    head: t >= ARRIVE ? -9 * lookUp * (1 + look * 0.3) + 8 * span(t, NOTICE, NOTICE + 0.3) * (1 - cheer) : 0,
    torso: t >= ARRIVE ? 14 * span(t, NOTICE, GRAB, easeOut) * (1 - crouch * 0.5) : 0,
  }
  const face = t < ARRIVE ? 'normal' : t < NOTICE ? 'worried' : t < CHEST_OPEN ? 'surprised' : t < CLOSE_END ? 'joy' : 'smile'
  return { ...w, y: FLOOR, pose, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const headY = FLOOR - KID_HEIGHT
  const bird = span(t, LIFT_END - 0.3, LIFT_END + 1.0, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} clouds={[[-4, 40, 0.9]]} />
        <Kura t={t} />
        <Glint t={t} />
        <Floor t={t} />
        <Glitter t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.2)}>
          <Person {...kid} look={LOOKS.boy} gaze={0} />
        </Layer>
        <Question x={KID_X - 6} y={headY + 4} show={during(t, ARRIVE + 0.2, GLINT, 0.25)} t={t} />
        <Notice x={KID_X - 8} y={headY + 6} r={4} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={-1} />
        <Dust x={78} y={93} p={span(t, CLOSE + 0.6, CLOSE_END + 0.5)} />
        {/* やねの 小鳥。子が さわぐと とんでいく */}
        <Bird x={72 + bird * 40} y={16.2 - bird * 14 - Math.sin(bird * Math.PI) * 4} t={t} flying={bird > 0} facing="right" />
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
    { at: 0, label: 'くらが たつ', sound: 'pop' },
    { at: ENTER, label: '子が くらに はいってくる' },
    { at: GLINT, label: 'ゆかの すきまが きらり' },
    { at: LIFT, label: 'ふたの いたを もちあげる', sound: 'pop' },
    { at: CHEST_OPEN, label: 'いちばん 下に たからばこ!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '底 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
