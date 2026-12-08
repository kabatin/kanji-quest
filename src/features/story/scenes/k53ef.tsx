/*
 * 可(よい・できる): きこりが おのの もちてを ぎゅっと にぎれば、木を きる ことが できる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … おのの あたま(刃) が いちばん上に 来る。さいごに たかく もち上げた おの
 *   5画目(亅)  … おのの もちて(え)。きこりが 両手で にぎる 長い ぼう。さいごは まっすぐ 立てる
 *   2・3・4画目(口) … きった 木から とれた まき。つみ上げた まきの 上に のせた 四角い 1本
 *
 * ながれ
 *   木が そだち、小鳥が とまる → きこりが おのを かついで あるいてくる
 *   → もちてを ぎゅっと にぎり、おのを ふりかぶる → えいっ えいっ と 木を きる(こっぱ が とぶ)
 *   → 木が ゆっくり たおれる → きった 木が まきに なって つみ上がり、上に 四角い 1本が のる
 *   → きこりは にっこり。おのを まっすぐ 立てる → ほね が ひかって、絵が うすくなり、字「可」が のこる
 *
 * 人は Person(あるきは walk)。おのは「held」で 両手のあいだに 描く。
 * おのの 角度から、にぎる 2つの 手の 場所を 計算するので、手と もちては いつも つながる。
 * 木・おの・まき は この場面だけの 物なので、ここで 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, PALETTE, Person, personRig, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '可'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.3
/** おのを ふりおろす はじまり の時間(3回)。ふりおろしは 0.28 秒、あたるのは そのあと */
const SWINGS = [2.9, 3.9, 4.9] as const
const SWING_TIME = 0.28
const FALL_FROM = 5.3
const FALL_TO = 6.2
const LOGS_FROM = 6.2
const CHEER = 7.5
const INK = 8.3
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
/** 木の もと の x(みき の まんなか)と はば */
const TREE_X = 36
const TRUNK_HALF = 7
/** きこりの こし の x。もちては ここから 左へ 12 の ところ(= 5画目の x 77) */
const WOODMAN_X = 89
const WOODMAN_HEIGHT = 58
/** おのの 長さ(もちて の おしり から 刃 まで)と、にぎる 場所 */
const HANDLE_BACK = 8
const HANDLE_LEN = 41
const GRIP_LOW = -3
const GRIP_HIGH = 10
/** かた から もちて の まんなか までの ずれ(左むき) */
const GRIP_FROM_SHOULDER: readonly [number, number] = [-12, 10]
/** おのを かつぐ・ふりかぶる ときの かたむき(0 = まっすぐ 上、+ = 木のほうへ たおす) */
const CARRY = -12
const RAISED = -38
const HIT = 105

const WOOD_LIGHT = '#e8c48c'
const WOOD_MID = '#d9a566'
const IRON = '#9aa5b1'
const IRON_DARK = '#6f7b88'
const HANDLE_COLOR = '#b07a45'

type Pt = readonly [number, number]

/** おのの かたむき(度)。かつぐ → ふりかぶる → ふりおろす → もどる を 3回 → さいごに まっすぐ 立てる */
function axeAngle(t: number): number {
  const ready = mix(t, WALK_TO - 0.1, WALK_TO + 0.6, CARRY, RAISED, easeInOut)
  const swing = SWINGS.reduce((angle, start, i) => {
    if (t < start - 0.01) return angle
    const down = mix(t, start, start + SWING_TIME, RAISED, HIT, easeIn)
    const back = mix(t, start + SWING_TIME + 0.12, start + SWING_TIME + 0.62, HIT, RAISED, easeInOut)
    const last = i === SWINGS.length - 1
    const settle = last ? mix(t, start + SWING_TIME + 0.12, start + SWING_TIME + 0.7, HIT, RAISED, easeInOut) : back
    return t < start + SWING_TIME + 0.12 ? down : settle
  }, ready)
  const lift = mix(t, CHEER, CHEER + 0.8, 0, 1, easeInOut)
  return swing + (0 - swing) * lift
}

/** きこりの 場所・かっこう・顔 と、おの の 場所 */
function woodman(t: number) {
  const walking = walk(t, { from: 140, to: WOODMAN_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: WOODMAN_HEIGHT, armSwing: 8 })
  const angle = axeAngle(t)
  // からだは ふりおろす ときに まえへ、ふりかぶる ときに すこし うしろへ
  const torso = angle * 0.12
  const base = { ...walking, y: GROUND, build: 'adult' as const, height: WOODMAN_HEIGHT }
  const shoulder = personRig({ ...base, pose: { ...walking.pose, torso } }).world.arms.right.root
  const pivot: Pt = [shoulder[0] + GRIP_FROM_SHOULDER[0], shoulder[1] + GRIP_FROM_SHOULDER[1]]
  const rad = (angle * Math.PI) / 180
  // おのの むき(おしり → 刃)。+ の とき 左下へ たおれる
  const dir: Pt = [-Math.sin(rad), -Math.cos(rad)]
  const at = (d: number): Pt => [pivot[0] + dir[0] * d, pivot[1] + dir[1] * d]
  const pose: PersonPose = {
    ...walking.pose,
    torso,
    head: 4 + angle * 0.03,
    rightArm: { to: at(GRIP_HIGH) },
    leftArm: { to: at(GRIP_LOW) },
  }
  const gripping = t >= WALK_TO - 0.2 && t < CHEER
  const face: 'normal' | 'strain' | 'smile' | 'joy' = t < WALK_TO - 0.2 ? 'normal' : gripping ? 'strain' : t < CHEER + 0.6 ? 'smile' : 'joy'
  return { base, pose, face, pivot, angle, head: personRig({ ...base, pose }).world.head }
}

/** おの。もちて と あたま(刃は 左むき)。pivot が もちて の まんなか、angle は 上から 左へ たおした 角度 */
function Axe({ pivot, angle }: { readonly pivot: Pt; readonly angle: number }) {
  return (
    <g transform={`translate(${pivot[0].toFixed(2)} ${pivot[1].toFixed(2)}) rotate(${(-angle).toFixed(2)})`}>
      <rect x="-1.7" y={-HANDLE_LEN} width="3.4" height={HANDLE_LEN + HANDLE_BACK} rx="1.5" fill={HANDLE_COLOR} />
      {/* あたま: 右が ぶあつい 背、左が うすい 刃 */}
      <path d={`M-11 ${-HANDLE_LEN - 1} Q-12.5 ${-HANDLE_LEN + 5} -10.5 ${-HANDLE_LEN + 11} L-3 ${-HANDLE_LEN + 8.5} L3.6 ${-HANDLE_LEN + 9} L3.6 ${-HANDLE_LEN - 0.6} L-3 ${-HANDLE_LEN - 2.6} Z`} fill={IRON} />
      <path d={`M-11 ${-HANDLE_LEN - 1} Q-12.5 ${-HANDLE_LEN + 5} -10.5 ${-HANDLE_LEN + 11}`} fill="none" stroke="#e8eef4" strokeWidth="1" strokeLinecap="round" />
      <rect x="-1.9" y={-HANDLE_LEN + 5.6} width="6" height="2.6" rx="1" fill={IRON_DARK} />
    </g>
  )
}

/** みき と はっぱ と きりくち。きりくち は 打つたびに ふかくなる */
function TreeScene({ t }: SceneProps) {
  const grow = span(t, 0, 0.9, backOut)
  const hits = SWINGS.map((s) => span(t, s + SWING_TIME, s + SWING_TIME + 0.1))
  const notch = (hits[0] * 3 + hits[1] * 3 + hits[2] * 3) * 1
  // うった しゅんかん だけ ぶるっと ゆれる
  const shake = SWINGS.reduce((sum, s) => {
    const k = span(t, s + SWING_TIME, s + SWING_TIME + 0.4)
    return k > 0 && k < 1 ? sum + Math.sin(k * 26) * (1 - k) * 1.4 : sum
  }, 0)
  const fall = easeIn(span(t, FALL_FROM, FALL_TO))
  const fade = 1 - span(t, FALL_TO - 0.4, FALL_TO - 0.05)
  const sway = wave(t, 3.2) * 1.2
  const hinge: Pt = [TREE_X - TRUNK_HALF, GROUND]
  const face = TREE_X + TRUNK_HALF
  if (fade <= 0) return null
  return (
    <g opacity={fade}>
      <ellipse cx={TREE_X} cy="97.4" rx={17 * grow} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer rotate={-88 * fall + shake} origin={hinge} scaleY={grow} >
        <path d={`M${TREE_X - 11} 97 Q${TREE_X - 6} 91 ${TREE_X - 6.6} 84 L${TREE_X - 6.2} 40 L${TREE_X + 6.2} 40 L${TREE_X + 6.6} 84 Q${TREE_X + 6} 91 ${TREE_X + 11} 97 Z`} fill={PALETTE.bark} />
        <path d={`M${TREE_X - 2.5} 52 q1.4 5 0 11 M${TREE_X + 2} 66 q-1.2 5 0.2 10`} fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
        {/* きりくち: みきの 右がわ から ななめに ほれる(くさび形) */}
        {notch > 0 && (
          <path d={`M${face} 70 L${face - notch * 1.4} 75.6 L${face} 80.5 Z`} fill={WOOD_LIGHT} stroke={WOOD_MID} strokeWidth="0.7" strokeLinejoin="round" />
        )}
        <Canopy x={TREE_X} y={24} r={20} grow={span(t, 0.2, 0.9)} sway={sway} />
      </Layer>
    </g>
  )
}

/** うった ところから とぶ こっぱ */
function Chips({ t }: SceneProps) {
  const face = TREE_X + TRUNK_HALF
  return (
    <>
      {SWINGS.map((start) => {
        const p = span(t, start + SWING_TIME, start + SWING_TIME + 0.55)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={start} opacity={1 - p}>
            {[0, 1, 2, 3].map((i) => {
              const vx = 9 + i * 5
              const vy = 16 + (i % 2) * 8
              const x = face + 2 + vx * p
              const y = 76 - vy * p + 30 * p * p
              return <rect key={i} x={x - 1.4} y={y - 0.9} width="2.8" height="1.8" rx="0.5" fill={WOOD_LIGHT} transform={`rotate(${p * 280 + i * 50} ${x} ${y})`} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** 木に とまっている 小鳥。1回目に あたると おどろいて とんでいく */
function StartledBird({ t }: SceneProps) {
  const leave = span(t, SWINGS[0] + SWING_TIME, SWINGS[0] + 1.3, easeOut)
  const arrive = span(t, 0.6, 1.2, easeOut)
  if (arrive <= 0) return null
  if (leave <= 0) return <Bird x={TREE_X + 14} y={11 + (1 - arrive) * -8} t={t} flying={arrive < 1} />
  return <Bird x={TREE_X + 14 - leave * 50} y={11 - leave * 14 - Math.sin(leave * Math.PI) * 4} t={t} flying size={1 - leave * 0.3} />
}

/** 丸い まき(切り口が 見える) */
const ROUNDS: readonly (readonly [number, number])[] = [
  [28, 89.8], [40, 89.8], [52, 89.8],
  [34, 79.1], [46, 79.1],
  [40, 68.4],
]
const ROUND_R = 6.2

function Round({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={ROUND_R} fill={PALETTE.bark} />
      <circle cx={x} cy={y} r={ROUND_R * 0.78} fill={WOOD_LIGHT} />
      <circle cx={x} cy={y} r={ROUND_R * 0.45} fill="none" stroke={WOOD_MID} strokeWidth="0.8" />
    </>
  )
}

/** 四角い まき(2・3・4画目)。板の上に のる */
function Block({ y }: { readonly y: number }) {
  return (
    <>
      <rect x="27" y={y} width="26" height="19" rx="2.6" fill={WOOD_MID} />
      <rect x="29.4" y={y + 2.4} width="21.2" height="14.2" rx="1.6" fill={WOOD_LIGHT} />
      <path d={`M33 ${y + 6.5} h14 M33 ${y + 12.4} h14`} stroke={WOOD_MID} strokeWidth="0.8" strokeLinecap="round" />
    </>
  )
}

/** きった 木が まきに なって、とんできて つみあがる。さいごに 四角い 1本が のる */
function Woodpile({ t }: SceneProps) {
  const dust = (x: number, p: number) =>
    p > 0 && p < 1 ? <ellipse cx={x} cy="96.5" rx={4 + p * 6} ry={1 + p * 1.4} fill="#e9dcc2" opacity={(1 - p) * 0.6} /> : null
  return (
    <>
      {ROUNDS.map(([x, y], i) => {
        const from = LOGS_FROM + i * 0.15
        const p = span(t, from, from + 0.55)
        if (p <= 0) return null
        const e = easeOut(p)
        const px = x - 55 * (1 - e)
        const py = y - 12 * (1 - e) - Math.sin(p * Math.PI) * 22
        return (
          <g key={i} transform={`rotate(${(1 - e) * -320} ${px} ${py})`}>
            <Round x={px} y={py} />
          </g>
        )
      })}
      {/* 板 と 四角い 1本 */}
      {(() => {
        const from = LOGS_FROM + ROUNDS.length * 0.15
        const p = span(t, from, from + 0.5)
        if (p <= 0) return null
        const drop = (1 - easeIn(Math.min(p / 0.8, 1))) * -42
        const bounce = p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) * -1.4 : 0
        return (
          <g transform={`translate(0 ${drop + bounce})`}>
            <rect x="24.5" y="59.6" width="31" height="3" rx="1.2" fill="#b98a5a" />
            <Block y={40.6} />
          </g>
        )
      })()}
      {dust(40, span(t, LOGS_FROM + 0.3, LOGS_FROM + 0.9))}
    </>
  )
}

/** ぎゅっと にぎる ときの しるし(手の まわりの 短い 線) */
function GripMarks({ t, at }: { readonly t: number; readonly at: Pt }) {
  const show = during(t, WALK_TO + 0.1, WALK_TO + 0.75, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2c14e" strokeWidth="1" strokeLinecap="round">
      <path d={`M${at[0] - 8} ${at[1] - 5} l-3 -2.4 M${at[0] - 9} ${at[1] + 1} l-3.4 0 M${at[0] - 8} ${at[1] + 7} l-3 2.4`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const man = woodman(t)
  const hit = SWINGS.some((s) => t > s + SWING_TIME && t < s + SWING_TIME + 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Woodpile t={t} />
        <TreeScene t={t} />
        <StartledBird t={t} />
        <Chips t={t} />
        <Person {...man.base} pose={man.pose} face={hit ? 'strain' : man.face} held={<Axe pivot={man.pivot} angle={man.angle} />} />
        <GripMarks t={t} at={man.pivot} />
        <Sweat t={t} x={man.head[0] + 8} y={man.head[1] - 7} show={during(t, SWINGS[1], FALL_TO, 0.25)} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK_FROM, label: 'きこりが おのを かついで あるいてくる' },
    { at: WALK_TO, label: 'もちてを ぎゅっと にぎる', sound: 'pop' },
    { at: SWINGS[0], label: 'えいっ と 木を きる', sound: 'pop' },
    { at: FALL_FROM, label: '木が たおれる' },
    { at: LOGS_FROM, label: 'まきに なって つみあがる', sound: 'pop' },
    { at: CHEER, label: 'おのを まっすぐ 立てる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '可 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
