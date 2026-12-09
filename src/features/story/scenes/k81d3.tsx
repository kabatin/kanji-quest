/*
 * 臓(ぞう): からだの 中に だいじに しまわれた しんぞう。どきどき うごく。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月)   … 左の 子どもの からだ(あたま から あし)。月は「にくづき」= からだ の しるし
 *   5〜19画目(蔵)  … 右の まるい まど。からだの 中に しまわれた しんぞう と、それを まもる ほね(あばら)
 *   (子どもの 大きさ は 背44のまま。字と だいたい 同じ 場所・むきに 並べる)
 *
 * ながれ
 *   げんきに はしってきた 子どもが、立ちどまって はあはあ → 手を むねに あてる
 *   → 「どきどき してる」と びっくり。むねの 中が まるい まどに うつって、しんぞう が ほね に まもられて うごいている
 *   → 子どもは にっこり(からだの 中で ちゃんと はたらいてるね)
 *   → ほね が ひかって、絵が うすくなり、字「臓」が のこる
 *
 * 人は Person、はしりは run。しんぞう・まど・あばら は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, run, Sweat, type PersonPose } from '../sceneFigures'

const CHAR = '臓'

/** くぎり の時間(秒) */
const RUN_FROM = 0.7
const STOP = 2.3
const HAND_ON = 3.0
const WINDOW = 3.7
const SMILE = 7.0
const INK = 7.5
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const KID_HEIGHT = 44
/** 立ちどまる ところ(こし の x)。月の 画 の あたり */
const KID_X = 21

/** しんぞう の まど の まんなか と 半径 */
const WIN_X = 68
const WIN_Y = 52
const WIN_R = 28
/** しんぞう が うつ はやさ(1びょう に 何かい) */
const BEATS_PER_SEC = 1.7

const ROSE = '#e8505b'
const ROSE_DARK = '#c23a4a'
const ROSE_LIGHT = '#ff8f98'
const VESSEL = '#a8323f'
const BONE = '#fff8e6'
const BONE_SHADE = '#d2bf93'
const PINK_BACK = '#fde4e4'

/** どきどき の 1回ぶん(0〜1 でくりかえし)と、その つよさ(2回 ぽん ぽん と はねる) */
function beatPhase(t: number): number {
  return (((t - WINDOW) * BEATS_PER_SEC) % 1 + 1) % 1
}
function beatPower(p: number): number {
  const a = Math.max(0, Math.sin(p * Math.PI * 2.4)) ** 2
  return p < 0.42 ? a : 0
}

/** はしって 立ちどまる 子ども。むねに 手を あてて、びっくり → にっこり */
function kidAt(t: number) {
  const r = run(t, { from: -14, to: KID_X, start: RUN_FROM, end: STOP, build: 'child', height: KID_HEIGHT })
  const running = t < STOP
  const hand = span(t, HAND_ON, HAND_ON + 0.45, easeInOut)
  // はあはあ: 立ちどまった あと、体が 上下に ゆれる(息)
  const pant = running ? 0 : wave(t - STOP, 0.55) * (1 - span(t, HAND_ON + 1.5, SMILE))
  const chest: [number, number] = [KID_X + 2.6, GROUND - 24]
  const pose: PersonPose = running
    ? r.pose
    : {
        leftArm: mixLimb({ swing: 6, bend: 12 }, { to: chest }, hand),
        rightArm: { swing: 4, bend: 8 },
        torso: 7 * (1 - hand) + pant * 1.6,
        head: 4 + pant * 1.2,
      }
  const face = t < RUN_FROM + 1.4 ? 'joy' : t < HAND_ON ? 'strain' : t < WINDOW + 0.6 ? 'surprised' : t < SMILE ? 'normal' : 'smile'
  return {
    ...r,
    y: GROUND,
    look: LOOKS.boy,
    face,
    gazeY: t >= HAND_ON && t < SMILE ? 1 : 0,
    hairSway: running ? wave(t, 0.36) * 8 : 0,
    pose,
  } as const
}

/** しんぞう(中心が 0,0、はば 約 24)。 */
function Heart({ scale }: { readonly scale: number }) {
  return (
    <Layer scale={scale} origin={[WIN_X, WIN_Y + 4]}>
      {/* 太い くだ(血の みち)が 上に のびる */}
      <path d={`M${WIN_X - 5} ${WIN_Y - 7} Q${WIN_X - 6} ${WIN_Y - 15} ${WIN_X - 11} ${WIN_Y - 17}`} fill="none" stroke={VESSEL} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${WIN_X + 2} ${WIN_Y - 8} Q${WIN_X + 2} ${WIN_Y - 16} ${WIN_X + 8} ${WIN_Y - 18}`} fill="none" stroke="#d9626f" strokeWidth="3.4" strokeLinecap="round" />
      <path
        d={`M${WIN_X} ${WIN_Y + 15} C${WIN_X - 17} ${WIN_Y + 5} ${WIN_X - 15} ${WIN_Y - 10} ${WIN_X - 6} ${WIN_Y - 10} C${WIN_X - 3} ${WIN_Y - 10} ${WIN_X} ${WIN_Y - 7} ${WIN_X} ${WIN_Y - 5} C${WIN_X} ${WIN_Y - 7} ${WIN_X + 3} ${WIN_Y - 10} ${WIN_X + 6} ${WIN_Y - 10} C${WIN_X + 15} ${WIN_Y - 10} ${WIN_X + 17} ${WIN_Y + 5} ${WIN_X} ${WIN_Y + 15} Z`}
        fill={ROSE}
      />
      <path d={`M${WIN_X + 1} ${WIN_Y + 14} C${WIN_X + 12} ${WIN_Y + 7} ${WIN_X + 16} ${WIN_Y - 2} ${WIN_X + 13} ${WIN_Y - 7} C${WIN_X + 12} ${WIN_Y + 3} ${WIN_X + 7} ${WIN_Y + 9} ${WIN_X + 1} ${WIN_Y + 14} Z`} fill={ROSE_DARK} />
      <path d={`M${WIN_X - 12} ${WIN_Y - 3} Q${WIN_X - 12} ${WIN_Y - 7} ${WIN_X - 8} ${WIN_Y - 7}`} fill="none" stroke={ROSE_LIGHT} strokeWidth="1.8" strokeLinecap="round" />
    </Layer>
  )
}

/** あばら(ほね): 左右 3本ずつ。しんぞう を かこんで まもる */
function Ribs() {
  const rib = (side: -1 | 1, i: number, shade: boolean) => {
    const y = WIN_Y - 13 + i * 12
    const x0 = WIN_X + side * 3
    const x1 = WIN_X + side * (22 - i * 1.2)
    // ほねは よこへ のびて、すこし さがって むねを ぐるっと かこむ
    return (
      <path key={`${side}${i}${shade}`} d={`M${x0} ${y - 1} Q${x0 + side * 14} ${y - 6} ${x1} ${y + 3}`} fill="none" stroke={shade ? BONE_SHADE : BONE} strokeWidth={shade ? 4.2 : 2.8} strokeLinecap="round" />
    )
  }
  return (
    <g>
      {[-1, 1].flatMap((s) => [0, 1, 2].map((i) => rib(s as -1 | 1, i, true)))}
      {[-1, 1].flatMap((s) => [0, 1, 2].map((i) => rib(s as -1 | 1, i, false)))}
    </g>
  )
}

/** むね の 中が うつる まるい まど。むね から ふくらむ 3つの まるで つながる */
function ChestWindow({ t, kidChest }: { readonly t: number; readonly kidChest: readonly [number, number] }) {
  const open = span(t, WINDOW, WINDOW + 0.55, backOut)
  if (open <= 0) return null
  const p = beatPhase(t)
  const pulse = beatPower(p)
  const heartScale = 1 + 0.17 * pulse
  // まるい まど の ふち が、うつたび すこし ふくらむ
  const rim = WIN_R * (1 + 0.012 * pulse)
  const trail: readonly (readonly [number, number, number])[] = [
    [kidChest[0] + 5, kidChest[1] - 3, 1.2],
    [kidChest[0] + 10, kidChest[1] - 7, 1.9],
    [kidChest[0] + 16, kidChest[1] - 10, 2.8],
  ]
  return (
    <>
      {trail.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={Math.max(0, r * span(t, WINDOW - 0.25 + i * 0.1, WINDOW + 0.1 + i * 0.1, backOut))} fill="#ffffff" stroke="#cfe3f4" strokeWidth="0.5" />
      ))}
      <Layer scale={Math.max(0, open)} origin={[WIN_X, WIN_Y]}>
        <circle cx={WIN_X} cy={WIN_Y} r={rim + 1.8} fill="#ffffff" />
        <circle cx={WIN_X} cy={WIN_Y} r={rim} fill={PINK_BACK} />
        <Ribs />
        {p < 0.6 && (
          <circle cx={WIN_X} cy={WIN_Y + 3} r={12 + p * 20} fill="none" stroke={ROSE_LIGHT} strokeWidth="1.2" opacity={(1 - p / 0.6) * 0.8} />
        )}
        <Heart scale={Math.max(0.01, heartScale)} />
        {/* どきどき: うつ しゅんかん、まるい なみ が ひろがる */}
        <circle cx={WIN_X} cy={WIN_Y} r={rim} fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" />
      </Layer>
    </>
  )
}

/** 立ちどまった 子どもの むね の ま(はあはあ)と、あせ */
function Puff({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const show = during(t, STOP - 0.1, HAND_ON + 1.2, 0.25)
  if (show <= 0) return null
  const p = ((t - STOP) * 1.6) % 1
  return (
    <g opacity={show * (1 - p)} fill="#ffffff" stroke="#bcd6ea" strokeWidth="0.4">
      <circle cx={head[0] + 8 + p * 5} cy={head[1] + 3 - p * 2} r={1.1 + p * 1.6} />
      <circle cx={head[0] + 12 + p * 6} cy={head[1] + 1 - p * 3} r={0.8 + p * 1.2} />
    </g>
  )
}

/** ちょうど 木の えだ に とまる 小鳥(にぎやかし) */
function LittleBird({ t }: SceneProps) {
  const arrive = span(t, 4.0, 4.9, easeOut)
  const leave = span(t, 6.3, 7.0, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? 118 - arrive * 22 : 96 + leave * 26
  const y = arrive < 1 ? 8 + arrive * 14 - Math.sin(arrive * Math.PI) * 6 : 22 - leave * 18
  return <Bird x={x} y={y} t={t} flying={flying} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 19)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const chest: readonly [number, number] = [KID_X + 3, GROUND - 24]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, RUN_FROM - 0.2, RUN_FROM + 0.1)}>
          <Person {...kid} />
        </Layer>
        <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, STOP, HAND_ON + 0.6, 0.2)} />
        <Puff t={t} head={head} />
        <ChestWindow t={t} kidChest={chest} />
        <LittleBird t={t} />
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
    { at: 0, label: '子どもが げんきに はしってくる', sound: 'pop' },
    { at: STOP, label: '立ちどまって、はあはあ' },
    { at: HAND_ON, label: '手を むねに あてる' },
    { at: WINDOW, label: 'むねの 中の しんぞう が どきどき', sound: 'pop' },
    { at: SMILE, label: 'からだの 中で だいじに しまわれて うごいている' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '臓 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
