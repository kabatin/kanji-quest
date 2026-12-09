/*
 * 皇(こう・おうさま): おうさまが、はねの かざりが ついた かんむりを かぶる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)       … かんむりの てっぺんから ふわっと のびた、大きな はね かざり
 *   2〜5画目(白)    … かんむり と おうさまの あたま(はこ の かたち)
 *   6画目(一)       … おうさまの かた(マントの うえ)
 *   7画目(丨)       … おうさまの どう と あし
 *   8画目(一)       … おうさまの こし(おび の あたり)
 *   9画目(一)       … あしもと の ながい 赤い じゅうたん
 *   (王 = おうさま、白 = かがやく かんむり。絵は 字の 形に あわせず、人 の 大きさ の まま)
 *
 * ながれ
 *   おうの ま。赤い じゅうたん が のびて、おうさまが ふあんそうに 立っている
 *   → けらいが かんむりを そっと 両手で もって あるいてくる
 *   → おうさまが あたまを さげる → けらいが かんむりを あたまの 上へ かかげて、かぶせる
 *   → おうさまが 顔を あげ、にっこり。はね かざりが ゆれて、きらきら
 *   → ほね が ひかって、絵が うすくなり、字「皇」が のこる
 *
 * 人は Person(あるきは walk)。かんむりは あたまの上の headwear と 同じ 形を、
 * 手に もっている あいだ だけ 場面で 動かす(かぶせた しゅんかん に つなぎ目が ずれない)。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, PALETTE, Person, personRig, Pillar, Room, Sweat, walk, type PersonProps, type Placement } from '../sceneFigures'

const CHAR = '皇'

/** くぎり の時間(秒) */
const ENTER = 0.8
const STOP = 2.9
const BOW = 3.0
const LIFT = 3.5
const PLACE = 4.5
const RISE = 4.8
const INK = 6.1
const DONE = 9.3
const DURATION = 10.2

const GROUND = 95
const KING_X = 67
const KING_HEIGHT = 58
const SERVANT_X = 40
const SERVANT_HEIGHT = 56
/** かんむり を もって あるく ときの、こし から の 高さ・まえ */
const CARRY_UP = 21
const CARRY_AHEAD = 10

const GOLD = '#f2c230'
const GOLD_DARK = '#c99a1c'
const JEWEL = '#e5463b'
const FEATHER = '#ff7a8a'
const FEATHER_DARK = '#d94a66'
const CARPET = '#c93a3a'
const CARPET_EDGE = '#f2c230'
const KING_LOOK = { ...LOOKS.man, top: '#d94a4a', bottom: '#7a4a9a', accent: GOLD }
const SERVANT_LOOK = { ...LOOKS.man, hair: PALETTE.hair, top: '#4f9be0', bottom: '#3e5c86' }

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** かんむり(あたまの まんなか が 0,0、あたまの はんけい が 1)。はね は てっぺんの 左から 右うえへ のびる */
function Crown({ sway }: { readonly sway: number }) {
  return (
    <g data-part="crown">
      <g transform={`rotate(${sway.toFixed(2)} -0.35 -1.5)`}>
        <path d="M-0.35 -1.5 C-0.9 -2.3 -0.7 -3.4 0.35 -4.2 C0.5 -3.2 0.3 -2.2 -0.35 -1.5 Z" fill={FEATHER} />
        <path d="M-0.35 -1.5 C-0.2 -2.4 0 -3.3 0.35 -4.2" fill="none" stroke={FEATHER_DARK} strokeWidth="0.12" strokeLinecap="round" />
      </g>
      <path d="M-0.86 -0.72 L-0.92 -1.62 L-0.46 -1.18 L0 -1.82 L0.46 -1.18 L0.92 -1.62 L0.86 -0.72 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="0.1" strokeLinejoin="round" />
      <rect x="-0.86" y="-0.98" width="1.72" height="0.26" rx="0.1" fill={GOLD_DARK} />
      <circle cx="0" cy="-0.85" r="0.14" fill={JEWEL} />
    </g>
  )
}

/** 立っている おうさま: あたまを さげて(かんむりを まって)、かぶったら 顔を あげて よろこぶ */
function kingAt(t: number): Placement & Pick<PersonProps, 'face' | 'look'> {
  const bow = span(t, BOW, BOW + 0.4, easeInOut) * (1 - span(t, RISE, RISE + 0.5, easeInOut))
  const cheer = span(t, RISE, RISE + 0.5, easeOut)
  const hop = Math.max(0, Math.sin(span(t, RISE + 0.1, RISE + 0.6) * Math.PI)) * 3
  const hang = { swing: 4, bend: 10 }
  const arms = cheer > 0 ? mixLimb(hang, { swing: 125, bend: 25 }, cheer) : hang
  return {
    x: KING_X,
    y: GROUND,
    build: 'adult',
    height: KING_HEIGHT,
    facing: 'left',
    lift: hop,
    look: KING_LOOK,
    face: t < BOW ? 'worried' : t < RISE ? 'closed' : 'joy',
    pose: { rightArm: arms, leftArm: hang, torso: bow * 7, head: bow * 16 },
  }
}

/** かんむり を もって あるいてくる けらい */
function servantAt(t: number, crownAt: (t: number) => Pt): Placement & Pick<PersonProps, 'face' | 'look'> {
  const w = walk(t, { from: -14, to: SERVANT_X, start: ENTER, end: STOP, build: 'adult', height: SERVANT_HEIGHT, armSwing: 4 })
  const c = crownAt(t)
  // りょうて は かんむり の よこ(ふち)を もつ。かかげ おわったら そっと おろす
  const down = span(t, PLACE + 0.2, PLACE + 0.8, easeInOut)
  const hold = (side: number) => mixLimb({ to: [c[0] + side * 4.2, c[1] - 6.5] as Pt }, { swing: 6, bend: 12 }, down)
  return {
    ...w,
    y: GROUND,
    look: SERVANT_LOOK,
    face: t < PLACE ? 'normal' : 'smile',
    pose: { ...w.pose, leftArm: hold(-1), rightArm: hold(1) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const king = kingAt(t)
  const kingRig = personRig(king)
  const head = kingRig.world.head
  const r = kingRig.body.headR * kingRig.scale

  // もっている あいだ の かんむり の 位置(あるく けらい の こし に ついていく)
  const walkNow = (tt: number) => walk(tt, { from: -14, to: SERVANT_X, start: ENTER, end: STOP, build: 'adult', height: SERVANT_HEIGHT, armSwing: 4 })
  const carryAt = (tt: number): Pt => {
    const lift = span(tt, LIFT, PLACE, easeInOut)
    const carry: Pt = [walkNow(tt).x + CARRY_AHEAD, GROUND - CARRY_UP]
    const headNow = personRig(kingAt(tt)).world.head
    const target: Pt = [headNow[0], headNow[1]]
    return lerpPt(carry, target, lift)
  }
  const servant = servantAt(t, carryAt)
  const crownPos = carryAt(t)
  const placed = t >= PLACE
  const crownSway = placed ? wave(t, 0.9) * 5 * span(t, PLACE, PLACE + 0.5) : -4
  const crownScale = r
  const cheerGlow = during(t, RISE, RISE + 1.5, 0.3)

  const carpet = span(t, 0, 0.7, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Pillar x={12} top={6} bottom={82} width={7} />
        <Pillar x={97} top={6} bottom={82} width={7} />
        {/* あかい じゅうたん: てまえ へ むかって ひろがる */}
        <Layer scaleX={carpet} origin={[54.5, 90]}>
          <path d="M44 80 L65 80 L100 99 L9 99 Z" fill={CARPET} />
          <path d="M44 80 L9 99 M65 80 L100 99" stroke={CARPET_EDGE} strokeWidth="1.2" fill="none" />
        </Layer>
        <Layer opacity={span(t, 0.2, 0.7)}>
          <Person {...king} headwear={placed ? <Crown sway={crownSway} /> : undefined} />
        </Layer>
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.2)}>
          <Person {...servant} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, 1.5, BOW + 0.2, 0.2)} />
        </Layer>
        {!placed && (
          <g opacity={span(t, ENTER - 0.1, ENTER + 0.2)} transform={`translate(${crownPos[0].toFixed(2)} ${crownPos[1].toFixed(2)}) scale(${crownScale.toFixed(3)} ${crownScale.toFixed(3)})`}>
            <Crown sway={crownSway} />
          </g>
        )}
        {/* かぶった あとの きらきら */}
        <g opacity={cheerGlow} fill="#fff6c0">
          {[
            [-9, -16, 0],
            [9, -20, 0.4],
            [-2, -26, 0.8],
          ].map(([dx, dy, ph]) => {
            const s = 1.4 + 0.8 * Math.abs(wave(t + ph, 0.8))
            return <path key={`${dx}${dy}`} d={`M${head[0] + dx} ${head[1] + dy - s * 1.6} L${head[0] + dx + s * 0.5} ${head[1] + dy - s * 0.5} L${head[0] + dx + s * 1.6} ${head[1] + dy} L${head[0] + dx + s * 0.5} ${head[1] + dy + s * 0.5} L${head[0] + dx} ${head[1] + dy + s * 1.6} L${head[0] + dx - s * 0.5} ${head[1] + dy + s * 0.5} L${head[0] + dx - s * 1.6} ${head[1] + dy} L${head[0] + dx - s * 0.5} ${head[1] + dy - s * 0.5} Z`} />
          })}
        </g>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おうの ま。おうさまが ふあんそうに まつ', sound: 'pop' },
    { at: ENTER, label: 'けらいが かんむりを はこんでくる' },
    { at: BOW, label: 'おうさまが あたまを さげる', sound: 'pop' },
    { at: LIFT, label: 'はね かざりの かんむりを かかげる' },
    { at: PLACE, label: 'かんむりを かぶる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '皇 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
