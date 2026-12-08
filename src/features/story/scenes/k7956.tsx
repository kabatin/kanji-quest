/*
 * 祖(そ・せんぞ): おそなえを して てを あわせる。むかしの ご先祖さま。
 *
 * ほね(画と絵の対応)
 *   礻(かみさま)  … 御幣(ごへい)。かみさまの たて ぼう に、白い 紙 が さがる
 *     1画目(てん)  … ぼうの てっぺん の 紙(かざり)
 *     2画目        … ぼうから ながく さがる 白い 紙
 *     3画目(丨)    … たて ぼう
 *     4画目        … みぎに さがる 小さな 紙
 *   且(そ)        … おそなえを のせる 仏だん(たなが かさなる)
 *     5・6画目     … 仏だんの わく(ひだりの はしらと、うえ・みぎ・みぎの はしら)
 *     7画目        … うえの たな(ご先祖さまの しゃしん を おく)
 *     8画目        … まんなかの たな(おそなえ を のせる)
 *     9画目        … いちばん下の だい
 *
 * ながれ
 *   へやに 仏だん が できる → おなかを すかせて いないか しんぱいな 子が おにぎり を もって くる
 *   → たなに おそなえ して、てを あわせる → しゃしんの ご先祖さまが にっこり して あかるく なる
 *   → 子も うれしく なる → ほね が ひかって、絵が うすくなり、字「祖」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Flame, Hearts, LOOKS, PALETTE, Person, personRig, Room, walk, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '祖'

/** くぎり の時間(秒) */
const WALK_START = 1.0
const WALK_END = 2.6
const REACH_END = 3.4
const PLACED = 3.6
const BACK = 4.1
const CLAP = 4.4
const OPEN = 5.9
const INK = 6.5
const DONE = 9.1
const DURATION = 9.8

const GROUND = 96
const CHILD_X = 46
const CHILD_HEIGHT = 44
/** おそなえ を のせる たな(8画目)の ま上 の 場所 */
const SHELF: Point = [70, 63]
/** 手を のばして おそなえ を おく 点(たな の てまえ) */
const PUT: Point = [58.5, 63.5]

const PAPER = '#f6f3ea'
const PAPER_SHADE = '#c9bfa3'
const WOOD = PALETTE.bark
const WOOD_DARK = PALETTE.barkDark
const CABINET_WALL = '#b88f68'
const CABINET_DEEP = '#8f6a49'

/** 御幣(礻): たて ぼう と、風に ゆれる 白い 紙 */
function Gohei({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  const flutter = wave(t, 2.6) * 1.8
  return (
    <Layer scaleY={grow} origin={[30, 96]}>
      <ellipse cx="30.5" cy="97.4" rx="6" ry="1.8" fill="#000000" opacity="0.1" />
      {/* ぼうの てっぺん まで のびる ほそい ぼう */}
      <rect x="29.2" y="14" width="2.6" height="42" rx="1.2" fill={WOOD} />
      <Bone char={CHAR} n={3} color={WOOD} width={2.6} />
      {/* 1画目: てっぺんの 紙 / 2画目: ながく さがる 紙 / 4画目: みぎに さがる 紙 */}
      <Layer rotate={flutter * 0.5} origin={[30.5, 17]}>
        <Bone char={CHAR} n={1} color={PAPER_SHADE} width={3.6} />
        <Bone char={CHAR} n={1} color={PAPER} width={2.6} />
      </Layer>
      <Layer rotate={flutter * 0.6} origin={[30.5, 37]}>
        <Bone char={CHAR} n={2} color={PAPER_SHADE} width={4} />
        <Bone char={CHAR} n={2} color={PAPER} width={3} />
      </Layer>
      <Layer rotate={flutter} origin={[31, 51]}>
        <Bone char={CHAR} n={4} color={PAPER_SHADE} width={3.6} />
        <Bone char={CHAR} n={4} color={PAPER} width={2.6} />
      </Layer>
    </Layer>
  )
}

/** ご先祖さま の しゃしん。にっこり は smile(0〜1)で ふえる */
function Portrait({ smile, glow }: { readonly smile: number; readonly glow: number }) {
  const cx = 67
  return (
    <g>
      {/* うしろから ひろがる あたたかい ひかり */}
      <circle cx={cx} cy="37" r={4 + glow * 11} fill="#ffe9a0" opacity={glow * 0.55} />
      <rect x="59.5" y="29" width="15" height="15" rx="1.6" fill={WOOD_DARK} />
      <rect x="60.8" y="30.3" width="12.4" height="12.4" rx="1" fill="#e9dcc0" />
      {/* かた と かお */}
      <path d={`M62 42.7 Q${cx} 35.4 72 42.7 Z`} fill="#6d7d8f" />
      <circle cx={cx} cy="36.2" r="4" fill={PALETTE.skin} />
      <path d={`M${cx - 4.1} 36 Q${cx - 4.3} 31.4 ${cx} 31.4 Q${cx + 4.3} 31.4 ${cx + 4.1} 36 Q${cx + 2.8} 33.8 ${cx} 33.8 Q${cx - 2.8} 33.8 ${cx - 4.1} 36 Z`} fill="#f2f2ee" />
      <circle cx={cx - 1.5} cy="36.3" r="0.5" fill={PALETTE.hair} />
      <circle cx={cx + 1.5} cy="36.3" r="0.5" fill={PALETTE.hair} />
      <path d={`M${cx - 1.4} 38 Q${cx} ${38 + 0.3 + smile * 1.2} ${cx + 1.4} 38`} fill="none" stroke="#a45a4a" strokeWidth="0.45" strokeLinecap="round" />
      <ellipse cx={cx - 2.7} cy="37.7" rx="0.8" ry="0.5" fill="#f4a29a" opacity={0.4 + smile * 0.5} />
      <ellipse cx={cx + 2.7} cy="37.7" rx="0.8" ry="0.5" fill="#f4a29a" opacity={0.4 + smile * 0.5} />
    </g>
  )
}

/** 仏だん(且): わく・たな・だい を 画の線そのままに つくる */
function Altar({ t, glow, smile }: { readonly t: number; readonly glow: number; readonly smile: number }) {
  const grow = span(t, 0.1, 0.9, backOut)
  return (
    <Layer scaleY={grow} origin={[71, 90]}>
      {/* なかの かべ と ふかい ところ */}
      <rect x="57" y="25.5" width="27.6" height="62" fill={CABINET_WALL} />
      <rect x="57" y="65" width="27.6" height="23" fill={CABINET_DEEP} />
      <Portrait smile={smile} glow={glow} />
      {/* ろうそく(上の たなに、しゃしん の よこ) */}
      <rect x="79" y="37" width="3.4" height="7.2" rx="0.8" fill="#f1e3c4" />
      <rect x="80.4" y="35.6" width="0.6" height="1.6" fill={PALETTE.hair} />
      <Layer opacity={span(t, 1.0, 1.4)}>
        <Flame t={t} x={80.7} y={35.6} size={0.22} glow={false} />
      </Layer>
      {/* かこ: 5〜9画目 */}
      <Bone char={CHAR} n={7} color={WOOD} width={2.4} />
      <Bone char={CHAR} n={8} color={WOOD} width={2.4} />
      <Bone char={CHAR} n={5} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={6} color={WOOD} width={2.8} />
      <Bone char={CHAR} n={9} color={WOOD_DARK} width={3.4} />
    </Layer>
  )
}

/** おにぎり(中心が x, y) */
function Onigiri({ x, y, lift = 1 }: { readonly x: number; readonly y: number; readonly lift?: number }) {
  return (
    <g opacity={lift}>
      <path d={`M${x} ${y - 4.4} Q${x + 1.4} ${y - 3.6} ${x + 4.2} ${y + 2.4} Q${x + 4.4} ${y + 3.6} ${x + 3} ${y + 3.6} H${x - 3} Q${x - 4.4} ${y + 3.6} ${x - 4.2} ${y + 2.4} Q${x - 1.4} ${y - 3.6} ${x} ${y - 4.4} Z`} fill="#fbfaf4" />
      <path d={`M${x - 3} ${y + 0.6} H${x + 3} L${x + 3.6} ${y + 3.6} H${x - 3.6} Z`} fill="#2d3b36" />
    </g>
  )
}

/** 子どもの 場所と かっこう。手の 点 は 2つの手 で 同じ(りょうてで もつ・あわせる) */
function childAt(t: number) {
  const w = walk(t, { from: -16, to: CHILD_X, start: WALK_START, end: WALK_END, build: 'child', height: CHILD_HEIGHT, armSwing: 6 })
  const chest: Point = [w.x + 8, 72]
  const reach = span(t, WALK_END + 0.1, REACH_END, easeInOut)
  const back = span(t, PLACED, BACK, easeInOut)
  const clasp: Point = [CHILD_X + 7.5, 69]
  const carry: Point = [chest[0] + (PUT[0] - chest[0]) * reach, chest[1] + (PUT[1] - chest[1]) * reach]
  const hand: Point = [carry[0] + (clasp[0] - carry[0]) * back, carry[1] + (clasp[1] - carry[1]) * back]
  // てを あわせて、ぺこり。ご先祖さま に おじぎ
  const bow = during(t, CLAP, OPEN + 0.1, 0.45)
  const pose: PersonPose = {
    ...w.pose,
    rightArm: { to: hand },
    leftArm: { to: hand },
    torso: 9 * bow + 2 * reach,
    head: 9 * bow + 4 * reach,
  }
  const face = t < WALK_END ? 'worried' : t < CLAP ? 'normal' : t < OPEN ? 'closed' : 'joy'
  return { ...w, y: GROUND, pose, face, hand } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const child = childAt(t)
  const rig = personRig(child)
  const head = rig.world.head
  const smile = span(t, OPEN - 0.5, OPEN + 0.3)
  const glow = span(t, OPEN - 0.5, OPEN + 0.5, easeOut)
  // おにぎり: もって くる → たなへ → たなの うえ
  const placed = span(t, REACH_END - 0.1, PLACED + 0.2, easeInOut)
  const onigiri: Point = [child.hand[0] + (SHELF[0] - child.hand[0]) * placed, child.hand[1] - 0.6 + (SHELF[1] - 0.6 - child.hand[1] + 0.6) * placed]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={86} />
        <Altar t={t} glow={glow} smile={smile} />
        <Gohei t={t} />
        {/* おそなえの おさら と おにぎり */}
        {placed >= 1 && <ellipse cx={SHELF[0]} cy="65.6" rx="6.4" ry="1.3" fill="#e9eef2" />}
        <Layer opacity={span(t, WALK_START - 0.3, WALK_START + 0.1)}>
          <Person {...child} look={LOOKS.girl} />
          {/* むねの まえで もつ おにぎり(手が すこし かくす) */}
          <Onigiri x={onigiri[0]} y={onigiri[1]} />
          <Hearts t={t} x={head[0] + 7} y={head[1] - 9} show={during(t, OPEN + 0.1, OPEN + 1.7, 0.25)} />
        </Layer>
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
    { at: 0, label: 'へやに 仏だん が できる', sound: 'pop' },
    { at: WALK_START, label: 'おにぎり を もって くる' },
    { at: WALK_END + 0.1, label: 'おそなえ を おく', sound: 'pop' },
    { at: CLAP, label: 'てを あわせる' },
    { at: OPEN, label: 'ご先祖さま が にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '祖 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
