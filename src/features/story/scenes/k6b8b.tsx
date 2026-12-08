/*
 * 残(のこる): おはしで やきざかなを きれいに たべると、おさらに ほね だけが のこる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(歹・ほね)    … おさらの 上に のこった 魚の ほね(せぼね と あばら)
 *   5〜10画目(戋・せん)   … 魚を つまんで たべた おはし と、からになった おさら の まわり
 *   (字の 画と 絵は だいたい 同じ あたりに おく。形は 魚と 人の 正しさを 先に 守る)
 *
 * ながれ
 *   へやに つくえと おさら、やきざかな が 出る(ゆげ が たつ)
 *   → おなかが すいた 女の子が あるいてきて、いすに すわる → 魚を 見て 目を まるくする
 *   → おはしで ひとくち ずつ たべる(3かい。たべるたび 魚の みが へる)
 *   → ぜんぶ たべて「ごちそうさま」。おさらには ほね だけが のこる
 *   → ほね が ひかって、絵が うすくなり、字「残」が のこる
 *
 * 人は Person。あるきは walk、すわりは posture('sitChair')。おはしは tools の stick。
 * 魚・おさら・ゆげ は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, Desk, LOOKS, deskHeight, mixLimb, mixPose, personRig, posture, Person, Room, Notice, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '残'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 1.9
const SIT = 2.0
/** おはし を もって、たべはじめる */
const EAT = 2.9
/** 1かい たべる のに かかる 時間 */
const BITE = 0.9
const BITES = 3
const EAT_END = EAT + BITE * BITES + 0.1
const THANKS = EAT_END + 0.2
const INK = 6.7
const DONE = 9.9
const DURATION = 10.7

const GROUND = 96
const KID_X = 24
const KID_HEIGHT = 44

/* ───── つくえ・おさら・魚 ───── */
const TABLE_X = 50
const TABLE_W = 34
const TABLE_TOP = GROUND - deskHeight('child', KID_HEIGHT)
const PLATE_X = 50
const FISH_X = 50
/** 魚の まんなかの 高さ(おさらの 上) */
const FISH_Y = TABLE_TOP - 5.2

const PLATE = '#f4f1ea'
const PLATE_EDGE = '#d7d1c4'
const FLESH = '#e0a05c'
const FLESH_DARK = '#b8733a'
const FLESH_INSIDE = '#f7e6c3'
const FISH_BONE = '#fbf6ea'
const FISH_BONE_EDGE = '#d9cfb8'

type Pt = readonly [number, number]
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** きまった 時間に きまった 値を 通り、あいだを なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** 魚の みの 3つの ふくらみ(あたまがわ から)。たべる じゅんばん */
const PIECES: readonly Pt[] = [[-5.2, 0], [0.6, 0], [6.2, 0.2]]
const pieceTop = (i: number): Pt => [FISH_X + PIECES[i][0], FISH_Y - 3]
const biteStart = (i: number): number => EAT + BITE * i
/** おはしが みを つまむ しゅんかん(この とき みが へる) */
const pickAt = (i: number): number => biteStart(i) + 0.38

/* ───── 人 ───── */
const SIT_POSE = posture('sitChair', 'right')
const SEATED: PersonProps = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right', look: LOOKS.girl, pose: SIT_POSE }
/** すわった ときの くち の あたり(おはしの 先が とどく 点) */
function mouthPoint(): Pt {
  const rig = personRig(SEATED)
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  return [head[0] + r * 1.0, head[1] + r * 0.45]
}
const MOUTH = mouthPoint()
/** 手は おはしの 先より 少し うしろ・上 */
const HAND_BEHIND: Pt = [-6, -3.2]
const handFor = (tip: Pt): Limb => ({ to: [tip[0] + HAND_BEHIND[0], tip[1] + HAND_BEHIND[1]] })

/** おはしの 先の 道すじ。つまみに いって、くちへ はこぶ */
function chopTip(t: number): Pt {
  const ready: Pt = [FISH_X - 9, FISH_Y - 11]
  const keys: (readonly [number, Pt])[] = [[SIT + 0.45, ready]]
  for (let i = 0; i < BITES; i += 1) {
    const s = biteStart(i)
    keys.push([pickAt(i) - 0.04, [pieceTop(i)[0], pieceTop(i)[1] - 3.5]])
    keys.push([pickAt(i), pieceTop(i)])
    keys.push([s + BITE - 0.15, MOUTH])
  }
  keys.push([THANKS, [FISH_X - 12, FISH_Y - 8]])
  return keyed(t, keys, lerpPt)
}

/** 手に ひざの うえに たらして おく うで(いすに すわった ふつうの かっこう) */
const LAP: Limb = SIT_POSE.leftArm ?? { swing: 34, bend: 40 }

function armAt(t: number): Limb {
  const tip = chopTip(t)
  const hand = handFor(tip)
  const ready = span(t, SIT + 0.15, SIT + 0.6, easeInOut)
  const away = span(t, THANKS, THANKS + 0.5, easeInOut)
  return mixLimb(mixLimb(LAP, hand, ready), LAP, away)
}

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -22, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const sit = mixPose(walking.pose, SIT_POSE, span(t, SIT, SIT + 0.4, easeInOut))
  const sitting = t >= SIT
  // たべる あいだ、くちを うごかす(もぐもぐ)。たべおわると にっこり
  const chewing = t >= EAT && t < EAT_END
  const notice = t >= SIT + 0.35 && t < EAT
  const face = t >= THANKS ? 'joy' : chewing ? (wave(t, 0.3) > 0 ? 'smile' : 'normal') : notice ? 'surprised' : sitting ? 'smile' : 'worried'
  // ごちそうさま の おじぎ
  const bow = Math.sin(span(t, THANKS + 0.1, THANKS + 0.9) * Math.PI) * 14
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: sitting ? 0.5 : 0,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose: t < SIT ? walking.pose : { ...sit, leftArm: armAt(t), torso: bow, head: bow * 0.4 },
  }
}

/* ───── 魚 ───── */

/** おさら と やきざかな。みが 3つ あり、たべるたび 1つ きえて、ほね だけに なる */
function Fish({ t }: SceneProps) {
  const pieceLeft = (i: number): number => 1 - span(t, pickAt(i), pickAt(i) + 0.14)
  return (
    <>
      <ellipse cx={PLATE_X} cy={TABLE_TOP - 0.2} rx="19.5" ry="2.1" fill={PLATE_EDGE} />
      <ellipse cx={PLATE_X} cy={TABLE_TOP - 0.9} rx="18" ry="1.7" fill={PLATE} />
      <g transform={`translate(${FISH_X} ${FISH_Y})`}>
        {/* ほね: せぼね と あばら。みが なくなると 見える */}
        <path d="M-9.4 0 H10.4" stroke={FISH_BONE_EDGE} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M-9.4 0 H10.4" stroke={FISH_BONE} strokeWidth="0.9" strokeLinecap="round" />
        {[-7, -4.6, -2.2, 0.2, 2.6, 5, 7.4].map((x) => (
          <path key={x} d={`M${x} 0 q-0.6 -2.3 0.6 -3.3 M${x} 0 q-0.6 2.3 0.6 3.3`} fill="none" stroke={FISH_BONE} strokeWidth="0.55" strokeLinecap="round" />
        ))}
        {/* おびれ(のこる) */}
        <path d="M10.2 0 L15 -3.6 Q13.6 0 15 3.6 Z" fill={FLESH_DARK} />
        {/* あたま(のこる) */}
        <ellipse cx="-11.4" cy="0" rx="3.7" ry="3.2" fill={FLESH} />
        <path d="M-14.4 1.6 Q-11.6 3.4 -8.4 2" fill="none" stroke={FLESH_DARK} strokeWidth="0.6" strokeLinecap="round" />
        <circle cx="-12.8" cy="-0.7" r="0.7" fill="#2b2b2b" />
        {/* み: 3つ。たべると ちいさく なって きえる */}
        {PIECES.map(([x, y], i) => {
          const k = pieceLeft(i)
          if (k <= 0) return null
          return (
            <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <ellipse cx="0" cy="0" rx="3.7" ry="3.5" fill={FLESH} />
              <path d="M-2.4 -2.2 q2.4 -1.3 4.8 0 M-2.8 0.4 q2.8 -1 5.6 0" fill="none" stroke={FLESH_DARK} strokeWidth="0.55" strokeLinecap="round" />
            </g>
          )
        })}
      </g>
    </>
  )
}

/** おはしに つままれた み(つまんで から くちに とどくまで) */
function Morsel({ t, tip }: { readonly t: number; readonly tip: Pt }) {
  const carrying = [0, 1, 2].some((i) => t >= pickAt(i) && t < biteStart(i) + BITE - 0.1)
  if (!carrying) return null
  return <ellipse cx={tip[0] - 0.4} cy={tip[1] + 0.6} rx="1.7" ry="1.3" fill={FLESH_INSIDE} stroke={FLESH} strokeWidth="0.5" />
}

/** やきたての ゆげ。たべはじめる まえに ゆらゆら のぼる */
function Steam({ t }: SceneProps) {
  const show = during(t, 0.7, EAT + 0.4, 0.4)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round">
      {[-6, 1, 8].map((dx, i) => {
        const p = ((t * 0.6 + i * 0.33) % 1)
        const y = FISH_Y - 5 - p * 11
        return <path key={dx} d={`M${FISH_X + dx} ${y} q2 -2.2 0 -4.4 q-2 -2.2 0 -4.4`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** まどの そとを とぶ 小鳥 と、ひとくち ごとの うれしい ハート の かわり に 出る「ぱくっ」の しるし */
function Munch({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const hits = [0, 1, 2].map((i) => during(t, biteStart(i) + BITE - 0.15, biteStart(i) + BITE + 0.35, 0.1))
  const show = Math.max(...hits)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2a93b" strokeWidth="0.8" strokeLinecap="round">
      <path d={`M${x + 2} ${y - 2} l2.4 -1.6 M${x + 3} ${y + 1} l3 0.2 M${x + 2} ${y + 4} l2.4 1.6`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const tip = chopTip(t)
  const chopsticks = t >= SIT + 0.15 && t < THANKS + 0.5
  const deskPop = span(t, 0.1, 0.6, backOut)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} />
        <Layer scale={deskPop} origin={[TABLE_X, GROUND]}>
          <Desk x={TABLE_X} y={GROUND} width={TABLE_W} height={deskHeight('child', KID_HEIGHT)} />
          <Fish t={t} />
        </Layer>
        <Steam t={t} />
        <Layer opacity={span(t, 0.2, 0.6)}>
          <Chair {...SEATED} />
        </Layer>
        <Person {...kid} tools={chopsticks ? { left: { kind: 'stick', tip, length: 15, ink: '#c58a4a' } } : undefined} />
        <Morsel t={t} tip={tip} />
        <Notice x={head[0] + 4} y={head[1] - 9} r={3.4} show={during(t, SIT + 0.35, EAT, 0.15)} dir={1} />
        <Munch t={t} x={head[0] + 5} y={head[1]} />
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
    { at: 0, label: 'つくえに おさらと やきざかな', sound: 'pop' },
    { at: WALK_FROM, label: 'おなかが すいた 女の子が やってくる' },
    { at: SIT, label: 'いすに すわって、魚を 見る', sound: 'pop' },
    { at: EAT, label: 'おはしで ひとくち ずつ たべる' },
    { at: THANKS, label: 'ごちそうさま。ほね だけが のこる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '残 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
