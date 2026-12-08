/*
 * 規(きそく・じょうぎ): だいくさんが じょうぎを あてて、まっすぐ せんを ひく。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 木ざい おき場の 上と下の 板(ふたつの たな板)
 *   3画目      … たなに たてかけた 長い はり
 *   4画目      … はりを ささえる みじかい つっかえ棒
 *   5・6画目   … 大きな 板かべ の わく(ひだり と うえ・みぎ)
 *   7・8・9画目 … 板かべ の 3本の よこ線(7・9 は 板の つぎめ、8 は だいくさんが ひく せん)
 *   10画目     … 板かべを ななめに ささえる つっかえ棒
 *   11画目     … 板かべに ひっかけた まきじゃく(下へ たれて 地面で くるんと まく)
 *   (だいくさんは 8画目の すぐ まえに 立つ)
 *
 * ながれ
 *   板かべが 立つ → だいくさんが あるいてきて、えんぴつで 線を 手がきする
 *   → ぐにゃっと まがって こまる(「?」)→ じょうぎを あてて、じっと 見る
 *   → じょうぎに そって あるきながら、すーっと まっすぐ 線を ひく
 *   → 少し さがって 見て にっこり → ほね が ひかって、絵が うすくなり、字「規」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Question, Sweat, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '規'

/** くぎり の時間(秒) */
const ENTER = 0.7
const ARRIVE = 2.1
/** 手がきで ぐにゃっと なる */
const FREE = 2.4
const FREE_END = 3.4
/** じょうぎを あてる */
const RULER = 3.8
/** じょうぎに そって あるきながら ひく */
const DRAW_FROM = 4.8
const DRAW_TO = 6.6
/** さがって ふりむき、にっこり */
const BACK = 7.2
const BACK_END = 8.0
const INK = 8.6
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** 8画目(ひく せん)の 高さ と はしの x */
const LINE_Y = 44.4
const LINE_X0 = 57.2
const LINE_X1 = 85
/** だいくさんの 立ちどころ */
const STAND = 44
const END_X = 70

const WOOD = '#d8a86a'
const WOOD_LIGHT = '#ecc98f'
const WOOD_DARK = '#a5764b'
const PENCIL_LINE = '#3a3a3a'
const TAPE = '#f2c94c'

/** 木ざい おき場: たな板 2まい・はり・つっかえ棒(1〜4画目) */
function LumberRack({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.6, backOut)
  return (
    <Layer scaleY={rise} origin={[30, GROUND]} opacity={span(t, 0, 0.25)}>
      <ellipse cx="30" cy="97.4" rx="22" ry="2.4" fill="#000000" opacity="0.1" />
      {/* たな の 柱 */}
      <rect x="11.4" y="31" width="3.2" height="66" rx="1" fill={WOOD_DARK} />
      <rect x="45.4" y="31" width="3.2" height="66" rx="1" fill={WOOD_DARK} />
      {/* たな板 2まい */}
      <Bone char={CHAR} n={1} color={WOOD} width={4.2} />
      <Bone char={CHAR} n={2} color={WOOD} width={4.2} />
      {/* 板の 切り口 */}
      <circle cx="44.6" cy="31" r="2" fill={WOOD_LIGHT} />
      <circle cx="46.2" cy="48.5" r="2" fill={WOOD_LIGHT} />
      {/* たてかけた 長い はり と つっかえ棒 */}
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={4.6} />
      <Bone char={CHAR} n={4} color={WOOD_DARK} width={3.2} />
    </Layer>
  )
}

/** 板かべ(わく・つぎめ・つっかえ棒)と まきじゃく(5〜7・9〜11画目) */
function WoodWall({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scale={grow} origin={[71, GROUND]} opacity={span(t, 0, 0.2)}>
      <ellipse cx="72" cy="97.4" rx="30" ry="2.4" fill="#000000" opacity="0.1" />
      {/* かべの 板(わく の 中) */}
      <rect x="56" y="16.5" width="30.8" height="46.3" rx="1.6" fill={WOOD_LIGHT} />
      <Bone char={CHAR} n={5} color={WOOD_DARK} width={3.4} />
      <Bone char={CHAR} n={6} color={WOOD_DARK} width={3.4} />
      {/* 板の つぎめ(7・9画目) と もくめ */}
      <Bone char={CHAR} n={7} color={WOOD} width={1.1} />
      <Bone char={CHAR} n={9} color={WOOD} width={1.1} />
      <path d="M62 22.5 q4 -1 8 0 M74 36 q4 -1 8 0 M60 52 q5 -1 9 0 M77 51 q3 -1 6 0" fill="none" stroke={WOOD} strokeWidth="0.7" strokeLinecap="round" />
      {/* ななめの つっかえ棒(10画目) */}
      <Bone char={CHAR} n={10} color={WOOD_DARK} width={3.2} />
      {/* ひっかけた まきじゃく(11画目) */}
      <Bone char={CHAR} n={11} color={TAPE} width={3.4} />
      <circle cx="71.3" cy="62.3" r="1.5" fill="#6b6b6b" />
    </Layer>
  )
}

/** 手がき の ぐにゃぐにゃ線 の 先の 点 */
function freehandTip(p: number): readonly [number, number] {
  return [LINE_X0 + p * 7, LINE_Y + Math.sin(p * 11) * 1.5 + p * 1.4]
}

/** 手がき の 線(ぐにゃっと まがる) */
function FreehandLine({ t }: SceneProps) {
  const p = span(t, FREE, FREE_END - 0.6)
  if (p <= 0) return null
  const fade = 1 - span(t, FREE_END + 0.2, FREE_END + 0.7)
  if (fade <= 0) return null
  const points = Array.from({ length: 13 }, (_, i) => freehandTip((i / 12) * p))
  return <polyline points={points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')} fill="none" stroke={PENCIL_LINE} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" opacity={fade} />
}

/** じょうぎ: かべに あてた 細長い 板。めもり つき */
function Ruler({ t }: SceneProps) {
  const show = span(t, RULER, RULER + 0.4)
  if (show <= 0) return null
  const away = 1 - span(t, BACK, BACK + 0.4)
  const y = LINE_Y + 1.7 + 2.6
  return (
    <g opacity={show * away} transform={`translate(0 ${(1 - show) * 4})`}>
      <rect x="56" y={y - 2.6} width="31" height="4.4" rx="0.8" fill="#e9eef2" stroke="#9aa7b3" strokeWidth="0.4" />
      {Array.from({ length: 16 }, (_, i) => (
        <line key={i} x1={57.6 + i * 1.9} x2={57.6 + i * 1.9} y1={y - 2.6} y2={y - (i % 5 === 0 ? 0.6 : 1.4)} stroke="#6b7a88" strokeWidth="0.3" />
      ))}
    </g>
  )
}

/** まっすぐ な 線。じょうぎの ふち に そって、えんぴつの 先まで */
function StraightLine({ t, tipX }: { readonly t: number; readonly tipX: number }) {
  const drawn = t >= DRAW_FROM ? Math.max(LINE_X0, Math.min(LINE_X1, tipX)) : LINE_X0
  if (drawn <= LINE_X0) return null
  return <line x1={LINE_X0} y1={LINE_Y + 0.6} x2={drawn} y2={LINE_Y + 0.6} stroke={PENCIL_LINE} strokeWidth="1" strokeLinecap="round" />
}

/** だいくさん の 場所 と かっこう */
type Carpenter = Omit<Placement, 'y'> & { readonly face: 'normal' | 'worried' | 'strain' | 'joy' | 'smile'; readonly pose: PersonPose }
function carpenterAt(t: number): { readonly person: Carpenter; readonly tipX: number; readonly pencil: boolean } {
  const base = { build: 'adult', height: HEIGHT } as const
  const enter = walk(t, { from: -14, to: STAND, start: ENTER, end: ARRIVE, ...base })
  const draw = walk(t, { from: STAND, to: END_X, start: DRAW_FROM, end: DRAW_TO, ...base, armSwing: 10 })
  const back = walk(t, { from: END_X, to: STAND + 2, start: BACK, end: BACK_END, ...base })
  const hang = { swing: 3, bend: 10 }

  // 手がき の とちゅう: えんぴつを もつ 手が かべへ
  if (t < DRAW_FROM) {
    const reach = span(t, ARRIVE, ARRIVE + 0.4, easeOut)
    const freeP = span(t, FREE, FREE_END - 0.6)
    const tip = freehandTip(freeP)
    const lift = span(t, FREE_END + 0.1, FREE_END + 0.6)
    const rightGoal = mixLimb({ to: [tip[0], tip[1]] }, { swing: 14, bend: 40 }, lift)
    const ruler = span(t, RULER - 0.3, RULER + 0.4, easeInOut)
    const leftArm = mixLimb(hang, { to: [60.5, LINE_Y + 3.4] }, ruler)
    const arriving = t < ARRIVE
    const pose: PersonPose = arriving
      ? { ...enter.pose, rightArm: mixLimb(enter.pose.rightArm ?? hang, hang, 1) }
      : { rightArm: mixLimb(hang, rightGoal, reach), leftArm, torso: 4 + ruler * 6, head: 3 + ruler * 5 }
    const face: Carpenter['face'] = t < FREE_END - 0.4 ? 'normal' : t < RULER ? 'worried' : 'strain'
    return { person: { ...enter, pose, face }, tipX: tip[0], pencil: t >= ARRIVE }
  }

  if (t < BACK - 0.35) {
    // じょうぎに そって あるきながら ひく。えんぴつは からだの すこし まえ
    const tipX = Math.min(LINE_X1, draw.x + 14)
    const handX = Math.min(82, 60.5 + (tipX - LINE_X0) * 0.75)
    const writing = t < DRAW_TO
    const pose: PersonPose = {
      ...draw.pose,
      rightArm: writing ? { to: [tipX, LINE_Y + 0.6] } : mixLimb({ to: [LINE_X1, LINE_Y + 0.6] }, { swing: 20, bend: 40 }, span(t, DRAW_TO, DRAW_TO + 0.25)),
      leftArm: { to: [handX, LINE_Y + 3.4] },
      torso: 8,
      head: 8,
    }
    return { person: { ...draw, pose, face: writing ? 'strain' : 'joy' }, tipX, pencil: true }
  }

  // さがって ふりむき、にっこり
  const walkingBack = t < BACK_END
  const turnAway = turnAround(t, BACK - 0.35, 'right', 'left')
  const turnBack = turnAround(t, BACK_END, 'left', 'right')
  const turn = t < BACK_END ? turnAway : turnBack
  const cheer = span(t, BACK_END + 0.2, BACK_END + 0.7, backOut)
  const pose: PersonPose = walkingBack
    ? t < BACK ? { rightArm: { swing: 20, bend: 40 }, leftArm: hang } : { ...back.pose, leftArm: back.pose.leftArm }
    : { rightArm: mixLimb({ swing: 20, bend: 40 }, { swing: 120, bend: 25 }, cheer), leftArm: hang, torso: -2, head: -4 }
  return { person: { ...back, ...turn, pose, face: 'smile' }, tipX: LINE_X1, pencil: false }
}

/** かんそう: 小鳥が とんできて、かべの うえに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 2.6, 3.6, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 40} y={6 + arrive * 10.5 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} size={0.9} />
}

/** けずりくず: えんぴつ線を ひくあいだ、ちいさな こなが ふわっと */
function Specks({ t, x }: { readonly t: number; readonly x: number }) {
  const show = during(t, DRAW_FROM + 0.1, DRAW_TO, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.8} fill="#8a8a8a">
      {[0, 1, 2].map((i) => {
        const p = ((t * 2 + i * 0.33) % 1)
        return <circle key={i} cx={x - 2 - p * 5} cy={LINE_Y + 2 + p * 5} r={0.5 + (1 - p) * 0.4} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const { person, tipX, pencil } = carpenterAt(t)
  const props = { ...person, y: GROUND, look: { ...LOOKS.man, hat: 'cap' as const }, hatColor: '#d9822b' }
  const head = personRig(props).world.head
  const tool = pencil ? { right: { kind: 'pencil' as const, tip: person.pose.rightArm && 'to' in person.pose.rightArm ? ([person.pose.rightArm.to[0] + 2, person.pose.rightArm.to[1] + 0.4] as const) : ([tipX + 2, LINE_Y + 0.6] as const) } } : undefined
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <LumberRack t={t} />
        <WoodWall t={t} />
        <FreehandLine t={t} />
        <Ruler t={t} />
        <StraightLine t={t} tipX={tipX} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.15)}>
          <Person {...props} tools={tool} />
          <Question x={head[0] + 7} y={head[1] - 10} show={during(t, FREE_END - 0.3, RULER, 0.2)} t={t} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, FREE_END, RULER - 0.2, 0.2)} />
        </Layer>
        <Specks t={t} x={tipX} />
        <Songbird t={t} />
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
    { at: 0, label: '板かべが たつ', sound: 'pop' },
    { at: ENTER, label: 'だいくさんが あるいてくる' },
    { at: FREE, label: '手がきの 線は ぐにゃっと まがる', sound: 'pop' },
    { at: RULER, label: 'じょうぎを あてて、よく 見る' },
    { at: DRAW_FROM, label: 'まっすぐ 線を ひく', sound: 'stroke' },
    { at: BACK, label: 'さがって 見て、にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '規 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
