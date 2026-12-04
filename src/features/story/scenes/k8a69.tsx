/*
 * 詩(し): 子どもが お寺の まえで、きれいな ことばを ならべて うたうように よむ。
 *
 * ほね(画と絵の対応)
 *   言(いう)
 *   1画目       … 子どもの うれしさが とんだ「きらり」(ひかる ほし)
 *   2・3・4画目 … 子どもの 口から ならんで 出てくる ことばの 3ぎょう(上から じゅんに)
 *   5・6・7画目 … 子どもが ひらいて もっている 詩の 本(口の かたち の はこ)
 *   寺(てら)
 *   8画目       … お寺の やね(のき)
 *   9画目       … やねの てっぺんの かざり と、のきに さがる ちょうちん
 *   10画目      … 入口の うえの よこ木
 *   11画目      … 入口の てすり
 *   12画目      … 入口の はしら
 *   13画目      … てすり から ぶらさがる かね(ひもを ひくと、ゆれて ちりん と 鳴る)
 *
 * ながれ
 *   お寺が たつ → 女の子が あるいてきて、お寺の まえで 詩の 本を ひらく
 *   → ことばが うかばず こまる → 「あっ」と ひらめく
 *   → ことばを ならべて うたうように よむ(ことばが 3ぎょう、口から うかんで ならぶ)
 *   → お寺の かねが ちりん と 鳴って、女の子は にっこり → ほね が ひかって、絵が うすくなり、字「詩」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flame, holdPose, LOOKS, mixPose, Notice, PALETTE, Person, personRig, Pillar, Question, Sigh, TiledRoof, turnAround, walk, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '詩'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.5
const OPEN = 3.0
const WORRY = 3.3
const IDEA = 4.5
const SING = 5.0
/** ことば 3ぎょう が うかぶ はじまり。1ぎょうに 0.7秒 */
const LINE_GAP = 0.7
const RING = 6.9
const INK = 7.8
const DONE = 10.9
const DURATION = 11.6

const GIRL_X = 29
const GROUND = 96
const GIRL_HEIGHT = 44

/** 色 */
const WALL = '#fbefd5'
const INSIDE = '#7a5440'
const WOOD = PALETTE.pillar
const WOOD_DARK = PALETTE.pillarDark
const STONE = '#cfc9bd'
const STONE_DARK = '#b3ab9d'
const GOLD = '#f2c14a'
const LANTERN = '#e5543f'
/** ことばの 色(1ぎょうの 中で 1ことばずつ かわる) */
const WORD_COLORS = ['#f08fa8', '#f2b84b', '#6fc2a0', '#7aa8e6'] as const
const PAGE = '#fffaf0'
const BOOK_COVER = '#d9674e'

type Pt = readonly [number, number]

/* ───── お寺 ───── */

/** お寺: おくの かべ → いりぐち → よこ木・てすり・はしら → やね → かざり の じゅんに かさねる */
function Temple({ t }: SceneProps) {
  // 土台と はしらが 下から たちあがり、さいごに やねが とん と のる
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -22, 0, backOut)
  const roofIn = span(t, 0.3, 0.45)
  const glow = 1 + wave(t, 0.8) * 0.06
  return (
    <>
      <Layer scaleY={posts} origin={[73, GROUND]}>
        {/* 石の だい */}
        <rect x="46" y="90" width="56" height="6.4" rx="1" fill={STONE} />
        <rect x="46" y="94" width="56" height="2.4" fill={STONE_DARK} />
        {/* 中の くらがり と、おくの 右の かべ */}
        <rect x="51" y="31" width="32" height="59.4" fill={INSIDE} />
        <rect x="83" y="31" width="12.6" height="59.4" fill={WALL} />
        <rect x="86.4" y="62" width="6.2" height="9" rx="1.2" fill="#d9c7a4" />
        {/* おまいりの たな と ろうそく */}
        <rect x="58" y="84" width="16" height="6.4" rx="1" fill={WOOD_DARK} />
        <rect x="60" y="82.6" width="12" height="2.2" rx="0.8" fill={WOOD} />
        <rect x="65" y="78" width="2" height="4.8" fill="#fff6dc" />
        <Flame t={t} x={66} y={78} size={0.5} />
        <Pillar x={50.6} top={31} bottom={90.4} width={4.6} />
        <Pillar x={95.4} top={31} bottom={90.4} width={4.6} />
        {/* 10画目 よこ木 / 11画目 てすり / 12画目 はしら */}
        <Bone char={CHAR} n={10} color={WOOD_DARK} width={2.8} />
        <Bone char={CHAR} n={11} color={WOOD} width={2.6} />
        <Bone char={CHAR} n={12} color={WOOD_DARK} width={3.6} to={0.86} />
      </Layer>
      <Layer y={roofDrop} opacity={roofIn}>
        {/* 9画目 の てっぺんの かざり(やねの うしろ) */}
        <Bone char={CHAR} n={9} color={GOLD} width={2.6} to={0.42} />
        <circle cx="73" cy="10.2" r="2.2" fill={GOLD} />
        <TiledRoof x={73} y={31} width={58} height={9} />
        {/* 8画目 の のき の 線に そった かざり木 */}
        <rect x="45" y="30" width="56" height="1.6" fill={WOOD_DARK} opacity="0.55" />
        {/* 9画目 の のこり: のきから さがる ちょうちん */}
        <Layer rotate={wave(t, 2.6) * 2.5} origin={[73, 32]}>
          <path d="M73 31.4 V34.6" stroke={WOOD_DARK} strokeWidth="0.9" />
          <ellipse cx="73" cy="38.4" rx={4.2 * glow} ry="4.6" fill={LANTERN} />
          <rect x="70.4" y="33.8" width="5.2" height="1.4" rx="0.5" fill="#3a2a22" />
          <rect x="70.4" y="41.6" width="5.2" height="1.4" rx="0.5" fill="#3a2a22" />
          <path d="M71.2 36.2 q1.8 -1.4 3.6 0" fill="none" stroke="#ffd9c8" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
        </Layer>
      </Layer>
    </>
  )
}

/* ───── かね(13画目) ───── */

/** てすり から ぶらさがる かね。ひもを ひくと、ゆれて だんだん とまる */
function TempleBell({ t }: SceneProps) {
  const since = Math.max(0, t - RING)
  const swing = since > 0 ? Math.sin(since * 9) * 24 * Math.exp(-since * 0.9) : 0
  const pop = span(t, 0.7, 1.0, backOut)
  const ring = during(t, RING + 0.05, RING + 1.5, 0.3)
  return (
    <>
      <Layer scale={pop} origin={[60, 60]}>
        <Layer rotate={swing} origin={[60, 60]}>
          <path d="M60 59.4 V70" stroke="#f4efe6" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M60 62.6 V70" stroke={LANTERN} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="1.4 1.4" />
          {/* かね: てっぺん の わっか → ふくらんだ ほんたい → ふち */}
          <circle cx="60" cy="70.6" r="1.2" fill="none" stroke={GOLD} strokeWidth="0.8" />
          <path d="M56.2 78.6 Q56.4 72 60 71.8 Q63.6 72 63.8 78.6 Z" fill={GOLD} />
          <rect x="55.4" y="78" width="9.2" height="1.8" rx="0.9" fill="#d9a22e" />
          <path d="M58 74 Q58.2 76 58 77.4" fill="none" stroke="#fff3b8" strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="60" cy="80.6" r="1" fill="#8a5a1e" />
        </Layer>
      </Layer>
      {ring > 0 && (
        <g opacity={ring} fill="none" stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
          <path d="M53 70 q-2.4 3 0 6" />
          <path d="M50.2 68.2 q-4 4.8 0 9.6" />
          <path d="M67 70 q2.4 3 0 6" />
          <path d="M69.8 68.2 q4 4.8 0 9.6" />
        </g>
      )}
    </>
  )
}

/* ───── 女の子 ───── */

const STAND_AT: Placement = { x: GIRL_X, y: GROUND, build: 'child', height: GIRL_HEIGHT, facing: 'front', pose: {} }
const HOLD = holdPose(STAND_AT, 'chest', 12)

/** 女の子の 場所と かっこう。あるいてくる → お寺の ほうを むき、本を ひらく → こまる → ひらめく → うたう */
function girlAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: GIRL_X, start: ARRIVE, end: STOP, build: 'child', height: GIRL_HEIGHT })
  const turn = turnAround(t, STOP + 0.05, 'right', 'front')
  const stand = mixPose({ leftArm: { swing: 3, bend: 6 }, rightArm: { swing: 3, bend: 6 } }, HOLD.pose, span(t, OPEN - 0.1, OPEN + 0.35, easeInOut))
  const sway = Math.max(0, span(t, SING, DONE)) * wave(t, 1.4)
  const worried = t >= WORRY && t < IDEA
  const face = t < WORRY ? 'normal' : worried ? 'worried' : t < SING ? 'surprised' : t < RING + 1.6 ? 'joy' : 'smile'
  // 本を 見て こまる あいだ は 下を 見る。うたう あいだ は 前を 見る
  const reading = during(t, OPEN, IDEA, 0.2)
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: reading,
    // ことばを ならべて うたう あいだ、からだが ゆれる
    lean: sway * 3,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + sway * 8,
    pose: t < OPEN - 0.1 ? (t < STOP ? walking.pose : stand) : { ...stand, head: worried ? 8 : 0, torso: 0 },
  }
}

/** 詩の 本(5・6・7画目の はこ の かたち に ちかい、ひらいた 本)。むねの まえ で 手に もつ */
function PoemBook({ at, open }: { readonly at: Pt; readonly open: number }) {
  const w = 6.4 * open
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <rect x={-w - 0.8} y="-5.2" width={w * 2 + 1.6} height="10.4" rx="1" fill={BOOK_COVER} />
      <rect x={-w} y="-4.4" width={w - 0.3} height="8.8" rx="0.6" fill={PAGE} />
      <rect x="0.3" y="-4.4" width={w - 0.3} height="8.8" rx="0.6" fill={PAGE} />
      <g stroke="#b9ad97" strokeWidth="0.55" strokeLinecap="round">
        {[-2.6, -0.8, 1.0, 2.8].map((y) => (
          <path key={y} d={`M${-w + 1} ${y} H${-1}`} />
        ))}
        {[-2.6, -0.8, 1.0].map((y) => (
          <path key={`r${y}`} d={`M${1.2} ${y} H${w - 1}`} />
        ))}
      </g>
    </g>
  )
}

/* ───── ことば(2・3・4画目) ───── */

/** 1ぎょうの ことば。口から ふくらんで ひろがり、左から 右へ ならぶ(4つの ことばに わけて) */
function WordLine({ t, n, start, mouth }: { readonly t: number; readonly n: number; readonly start: number; readonly mouth: Pt }) {
  const grow = span(t, start, start + 0.45, easeOut)
  if (grow <= 0) return null
  const run = span(t, start + 0.1, start + 0.62, easeOut)
  const bob = wave(t, 2.2, n) * 0.5
  return (
    <Layer scale={grow} origin={mouth} y={bob}>
      <Bone char={CHAR} n={n} color="#ffffff" width={5.4} opacity={0.75} to={run} />
      {WORD_COLORS.map((color, i) => {
        const from = i * 0.25 + 0.02
        const to = Math.min(run, (i + 1) * 0.25 - 0.045)
        return <Bone key={color} char={CHAR} n={n} color={color} width={3.4} from={from} to={Math.max(from, to)} />
      })}
    </Layer>
  )
}

/** ことばが うかぶ ときの ちいさな おんぷ */
function Notes({ t, from }: { readonly t: number; readonly from: Pt }) {
  const show = during(t, SING, RING + 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.9, 1.8].map((offset, i) => {
        const p = (((t - SING + offset) % 2.7) + 2.7) % 2.7 / 2.7
        const side = i % 2 === 0 ? 1 : -1
        const x = from[0] + side * (7 + p * 5) + Math.sin(p * 6) * 1.4
        const y = from[1] - 2 - p * 14
        return (
          <g key={offset} opacity={Math.sin(p * Math.PI)} transform={`translate(${x} ${y})`}>
            <path d="M1.4 0 v-4.6 l2.6 -0.9 v3.6" fill="none" stroke="#f07f9e" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="0.2" cy="0.2" rx="1.4" ry="1" fill="#f07f9e" />
            <ellipse cx="2.8" cy="-1" rx="1.4" ry="1" fill="#f07f9e" />
          </g>
        )
      })}
    </g>
  )
}

/** 1画目: ひらめいた「きらり」。ことば が ならびおわった ところで ぽん と ひかる */
function Twinkle({ t }: SceneProps) {
  const from = SING + LINE_GAP * 2 + 0.7
  const grow = span(t, from, from + 0.4, backOut)
  if (grow <= 0) return null
  const flick = 1 + wave(t, 0.7) * 0.12
  return (
    <>
      <Bone char={CHAR} n={1} color="#fff1b8" width={4.2 * grow} opacity={0.85} />
      <Bone char={CHAR} n={1} color="#f6c93d" width={2 * grow} />
      <Layer x={34.2} y={21.9} scale={Math.max(0, grow) * flick}>
        <path d="M0 -4 Q0.6 -0.6 4 0 Q0.6 0.6 0 4 Q-0.6 0.6 -4 0 Q-0.6 -0.6 0 -4 Z" fill="#ffe27a" />
      </Layer>
    </>
  )
}

/** やねの むね で、ことば を ききに きた 小鳥 */
function Listener({ t }: SceneProps) {
  const arrive = span(t, 1.7, 2.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const perch: Pt = [90.5, 21.6]
  const x = mix(t, 1.7, 2.4, 118, perch[0], easeOut)
  const y = mix(t, 1.7, 2.4, 2, perch[1], easeOut) - Math.sin(arrive * Math.PI) * 5
  // うたが はじまると、からだを ゆらして きく
  const hop = landed ? Math.max(0, wave(t, 0.8)) * 0.9 * during(t, SING, RING + 1.2, 0.3) : 0
  return <Bird x={x} y={y - hop} t={t} flying={!landed} facing="left" size={0.85} color="#a8743f" dark="#7d5230" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // 口の あたり(あたまの まんなか より 少し 下)
  const mouth: Pt = [head[0], head[1] + headR * 0.4]
  const bookOpen = span(t, OPEN - 0.1, OPEN + 0.4, backOut)
  const bookAt: Pt = HOLD.at
  const book = bookOpen > 0 ? <PoemBook at={bookAt} open={Math.max(0.01, bookOpen)} /> : undefined
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[100, 14, 0.55]]} />
        <Temple t={t} />
        <TempleBell t={t} />
        <Listener t={t} />
        {[2, 3, 4].map((n, i) => (
          <WordLine key={n} t={t} n={n} start={SING + LINE_GAP * i} mouth={mouth} />
        ))}
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...girl} held={book} />
          <Sigh x={head[0] + 7} y={head[1] + 2} p={span(t, WORRY + 0.2, WORRY + 0.9, easeOut)} show={during(t, WORRY + 0.2, WORRY + 0.9, 0.2)} dir={1} />
          <Question x={head[0] + 9} y={head[1] - 8} show={during(t, WORRY + 0.3, IDEA - 0.1, 0.2)} t={t} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, IDEA, IDEA + 0.5, 0.15)} />
          <Notes t={t} from={[head[0], head[1] - headR - 2]} />
        </Layer>
        <Twinkle t={t} />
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
    { at: 0, label: 'お寺が たつ', sound: 'pop' },
    { at: ARRIVE, label: '女の子が あるいてくる' },
    { at: OPEN, label: 'お寺の まえで 本を ひらく', sound: 'pop' },
    { at: WORRY, label: 'ことばが うかばなくて こまる' },
    { at: IDEA, label: 'あっ、ひらめいた!', sound: 'pop' },
    { at: SING, label: 'きれいな ことばを ならべて うたう' },
    { at: RING, label: 'お寺の かねが ちりん と 鳴る', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '詩 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
