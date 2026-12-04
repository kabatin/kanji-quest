/*
 * 申(もうす): あらしの日、まどの そとに ぴかっと いなずま。子どもは かみさまの しるしと おもって、手を あわせて「おねがいします」。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … まどの 左がわの わく
 *   2画目(コ)  … まどの うえ・みぎ の わく(まどわく の ぐるり)
 *   3画目(一)  … まどの まんなかの よこ ざん(さん)
 *   4画目(一)  … まどの したの わく(まどの 下がわ)
 *   5画目(丨)  … いなずま(まどの まんなかを つきぬけて、ま下に おちる)
 *
 * ながれ
 *   はれた朝、子どもが へやに はいってくる → くもが わいて、まどの そとが くらくなり、雨が ふりだす
 *   → 子どもは そわそわ(こまった顔)→ ぴかっ! いなずまが まどの まんなかに おちる(びっくり)
 *   → 子どもは 「かみさまの しるしだ」と 手を あわせて、ふかく おじぎ(おねがいします)
 *   → あらしが すぎて、雲が きれ、子どもは にっこり → ほね が ひかって、絵が うすくなり、字「申」が のこる
 *
 * 人は Person(あるきは walk)。へやは Room、まどは ここで 描く(あらしの 空が 変わるので)。
 * 手を あわせる うで は swing と bend で(ひじ を まえへ まげて、手を むねの まえで あわせる)。
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixColor, mixPose, PALETTE, Person, personRig, Notice, Room, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '申'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.3
const ARRIVE_TO = 1.7
/** くもが わいて、くらくなる */
const DARK_FROM = 1.0
const DARK_TO = 2.5
/** いなずま */
const STRIKE = 3.0
/** 手を あわせる・おじぎ・おわって 顔を あげる */
const PRAY = 4.3
const BOW = 4.8
const RISE = 6.1
/** あらしが すぎる */
const CLEAR_FROM = 5.9
const CLEAR_TO = 7.0
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const FLOOR = 80
const KID_X = 11
const KID_Y = 93
const KID_HEIGHT = 42

/** まどの いち(字の 四角 と おなじ。まんなかの よこざん は y = 47、たて は x = 54.5) */
const WIN = { x: 25, y: 28, w: 59, h: 38 }
const WIN_MID_Y = 47.3
const WIN_MID_X = 54.5
const PANE_ID = 'k7533-pane'

const WOOD = PALETTE.furniture
const WOOD_DARK = PALETTE.furnitureDark
const SKY_FINE = '#cfe9fb'
const SKY_STORM = '#4f5974'
const SKY_AFTER = '#bfe6fb'
const CLOUD_FINE = '#ffffff'
const CLOUD_STORM = '#394058'
const BOLT_CORE = '#fffbe0'
const BOLT_GLOW = '#ffd84a'

/** いなずま の ぎざぎざ(まどの うえ から 丘まで) */
const BOLT_POINTS: readonly (readonly [number, number])[] = [
  [54.4, 28],
  [58.4, 36.5],
  [51.8, 41.8],
  [57.2, 50.6],
  [51.4, 56.2],
  [54.4, 63.5],
]
const BOLT_PATH = BOLT_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')

/** 手を あわせた しゅんかん の うで(ひじ を まえへ まげて、手が むね の まえ) */
const PRAY_ARM = { swing: 40, bend: 112 } as const
const SCARED_ARM = { swing: 28, bend: 100 } as const

/** いなずま の 光り方(0〜1)。ぴかっ と ひかって、すこし おいて もう1回 ちかっ */
function flash(t: number): number {
  const first = span(t, STRIKE, STRIKE + 0.06) * (1 - span(t, STRIKE + 0.4, STRIKE + 0.6))
  const second = span(t, STRIKE + 0.62, STRIKE + 0.67) * (1 - span(t, STRIKE + 0.7, STRIKE + 0.95)) * 0.7
  return Math.max(first, second)
}

/** くもの 帯: まどの うえの ふち から bottom まで。下の ふちは ぼこぼこ(ゆっくり ゆれる) */
function cloudBank(bottom: number, t: number): string {
  const right = WIN.x + WIN.w
  const bumps = 6
  const width = WIN.w / bumps
  const parts = Array.from({ length: bumps }, (_, i) => {
    const x = right - width * (i + 1)
    const puff = 3 + 1.4 * Math.sin(i * 2.1 + t * 0.8)
    return `Q${(x + width / 2).toFixed(2)} ${(bottom + puff).toFixed(2)} ${x.toFixed(2)} ${bottom.toFixed(2)}`
  })
  return `M${WIN.x} ${WIN.y - 1} H${right} V${bottom.toFixed(2)} ${parts.join(' ')} Z`
}

/** まどの そと: くもが わいて くらくなり、雨が ふり、いなずま が おちて、さいごに はれる */
function Outside({ t }: SceneProps) {
  const dark = span(t, DARK_FROM, DARK_TO)
  const clear = span(t, CLEAR_FROM, CLEAR_TO)
  const sky = mixColor(mixColor(SKY_FINE, SKY_STORM, dark), SKY_AFTER, clear)
  const cloud = mixColor(mixColor(CLOUD_FINE, CLOUD_STORM, dark), '#ffffff', clear)
  // くもは うえから おりてきて、ゆっくり ながれる
  const bankBottom = WIN.y + mix(t, 0, DARK_TO, 4, 13, easeOut) * (1 - clear * 0.85)
  const rain = during(t, DARK_TO - 0.5, CLEAR_FROM + 0.5, 0.5)
  const bolt = flash(t)
  const grow = span(t, STRIKE, STRIKE + 0.1)
  const hillY = WIN.y + WIN.h
  return (
    <>
      <clipPath id={PANE_ID}>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
      </clipPath>
      <g clipPath={`url(#${PANE_ID})`}>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={sky} />
        {/* くも: まどの うえから くもの 帯が おりてくる(下が ぼこぼこ)。はれると また あがる */}
        <path d={cloudBank(bankBottom, t)} fill={cloud} />
        <ellipse cx={40 + wave(t, 6) * 3} cy={WIN.y + 9} rx="9" ry="3.6" fill={cloud} opacity={1 - dark} />
        {/* とおくの おか と 木 */}
        <path d={`M${WIN.x} ${hillY - 7} Q40 ${hillY - 12} 56 ${hillY - 6} Q72 ${hillY - 12} ${WIN.x + WIN.w} ${hillY - 5} V${hillY} H${WIN.x} Z`} fill={mixColor('#7cc98a', '#4f7f5e', dark * (1 - clear))} />
        <circle cx="35" cy={hillY - 10} r="3.4" fill={mixColor('#55b86e', '#3b6a4a', dark * (1 - clear))} />
        <rect x="34.4" y={hillY - 8} width="1.2" height="3.4" fill={PALETTE.bark} />
        {/* 雨 */}
        {rain > 0 &&
          Array.from({ length: 16 }, (_, i) => {
            const x = WIN.x + 2 + i * 3.7
            const y = WIN.y + ((t * 46 + i * 11.3) % (WIN.h + 6)) - 4
            return <path key={i} d={`M${x} ${y} l-1.1 3.2`} stroke="#dfeeff" strokeWidth="0.6" strokeLinecap="round" opacity={0.75 * rain} />
          })}
        {/* いなずま: うえから したへ さっと おちる */}
        {bolt > 0 && (
          <g opacity={bolt}>
            <path d={BOLT_PATH} pathLength="1" strokeDasharray={`${grow} 1`} fill="none" stroke={BOLT_GLOW} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
            <path d={BOLT_PATH} pathLength="1" strokeDasharray={`${grow} 1`} fill="none" stroke={BOLT_CORE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="54.4" cy="63.5" r={2.6 * grow + 1} fill={BOLT_CORE} opacity="0.8" />
          </g>
        )}
        {/* まどぜんたい が ぴかっと しろく */}
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#ffffff" opacity={bolt * 0.35} />
      </g>
    </>
  )
}

/** まど の わく と、まんなかの さん(たて・よこ) */
function WindowFrame() {
  const { x, y, w, h } = WIN
  const f = 1.7
  return (
    <g data-part="window">
      {/* 外わく(ぐるり) */}
      <path d={`M${x - f} ${y - f} H${x + w + f} V${y + h + f} H${x - f} Z M${x} ${y} V${y + h} H${x + w} V${y} Z`} fill={WOOD} fillRule="evenodd" />
      {/* さん */}
      <rect x={WIN_MID_X - 0.8} y={y} width="1.6" height={h} fill={WOOD} />
      <rect x={x} y={WIN_MID_Y - 0.8} width={w} height="1.6" fill={WOOD} />
      {/* まどの した の いた */}
      <rect x={x - 3} y={y + h + f - 0.2} width={w + 6} height="2" rx="0.7" fill={WOOD_DARK} />
    </g>
  )
}

/** へやの かざり: 花の はち(右はし) */
function Plant({ t }: SceneProps) {
  const sway = wave(t, 2.8) * 1.2
  return (
    <g>
      <path d="M91 93 L92 85 H100 L101 93 Z" fill="#c9774a" />
      <rect x="90.4" y="84" width="11.2" height="2.2" rx="0.8" fill="#b4673d" />
      <g transform={`rotate(${sway} 96 84)`}>
        <path d="M96 84 Q92 76 88 74 Q93 74 96 80 Z" fill={PALETTE.leafDark} />
        <path d="M96 84 Q96 74 97 69 Q99 75 97 84 Z" fill={PALETTE.leaf} />
        <path d="M96 84 Q101 77 106 75 Q101 74 96 80 Z" fill={PALETTE.leafLight} />
      </g>
    </g>
  )
}

/** 子ども の ばしょ と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: -12, to: KID_X, start: ARRIVE_FROM, end: ARRIVE_TO, build: 'child', height: KID_HEIGHT })
  const worry = span(t, DARK_TO - 0.3, DARK_TO + 0.3)
  const fright = span(t, STRIKE, STRIKE + 0.12)
  const calm = span(t, STRIKE + 0.7, PRAY, easeInOut)
  const bow = span(t, PRAY + 0.2, BOW + 0.3, easeInOut) * (1 - span(t, RISE, RISE + 0.6, easeInOut))
  const sway = wave(t, 1.6) * worry * (1 - fright)

  const stand: PersonPose = {}
  const startled: PersonPose = { torso: -9, head: -6, leftArm: SCARED_ARM, rightArm: SCARED_ARM }
  const praying: PersonPose = { torso: 3, head: 0, leftArm: PRAY_ARM, rightArm: PRAY_ARM }
  const bowing: PersonPose = { torso: 20, head: 12, leftArm: { swing: 34, bend: 120 }, rightArm: { swing: 34, bend: 120 } }
  const relaxed: PersonPose = { torso: 0, head: -4, leftArm: { swing: 4, bend: 8 }, rightArm: { swing: 4, bend: 8 } }

  const hold = fright * (1 - calm)
  const still: PersonPose = t < STRIKE ? { ...stand, torso: sway * 1.5, head: -4 * worry } : mixPose(startled, praying, calm)
  let pose: PersonPose = t < ARRIVE_TO ? walking.pose : hold > 0.001 || t < PRAY ? still : praying
  if (t >= PRAY) pose = mixPose(praying, bowing, bow)
  if (t >= RISE) pose = mixPose(mixPose(praying, bowing, bow), relaxed, span(t, RISE + 0.2, RISE + 1.0, easeInOut))

  const face = t < DARK_TO - 0.3 ? 'normal' : t < STRIKE ? 'worried' : t < STRIKE + 0.9 ? 'surprised' : t < RISE ? 'closed' : 'smile'
  return { ...walking, y: KID_Y, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const shake = Math.sin(t * 70) * 0.5 * span(t, STRIKE + 0.05, STRIKE + 0.12) * (1 - span(t, STRIKE + 0.12, STRIKE + 0.5))
  const lightUp = flash(t) * 0.28
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer x={shake}>
          <Room floor={FLOOR} window={null} />
          <Outside t={t} />
          <WindowFrame />
          <Plant t={t} />
        </Layer>
        <Layer opacity={1}>
          <Person {...kid} look={LOOKS.girl} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, DARK_TO, STRIKE, 0.25)} />
          <Notice x={head[0] + 3} y={head[1] - 11} r={4} show={during(t, STRIKE + 0.02, STRIKE + 0.75, 0.15)} dir={1} />
        </Layer>
        <rect x="-2" y="-2" width="113" height="113" fill="#ffffff" opacity={lightUp} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'あさ、へやに 子どもが はいってくる', sound: 'pop' },
    { at: DARK_FROM, label: 'くもが わいて、雨が ふりだす' },
    { at: STRIKE, label: 'ぴかっ! いなずまが おちる', sound: 'pop' },
    { at: PRAY, label: 'かみさまの しるし。手を あわせて おねがいします' },
    { at: CLEAR_FROM, label: 'あらしが すぎて、にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '申 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
