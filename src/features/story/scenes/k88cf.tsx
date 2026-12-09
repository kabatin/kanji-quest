/*
 * 裏(うら): おじいちゃんの きものを うらがえすと、ふるさとの 里の えが かくれて いた。
 *
 * ほね(画と絵の対応)
 *   1画目(てん)   … きものかけの いちばん上の かざり(はしらの さき)
 *   2画目(よこ)   … きものかけの よこぼう(きものの かた から そでが たれる)
 *   3〜8画目(田)  … うら地の えの「田んぼ」(2れつ x 3だんの あぜ みち)
 *   9画目(よこ)   … 田んぼの 下を とおる 大きな 道
 *   10〜13画目    … きものの すそ に ひろがる、里の いえ や 木 の あたり(だいたいの ばしょ)
 *   (きものを ひらいた 形が「衣」。その 中に 里が ある ので「裏」)
 *
 * ながれ
 *   へやに きものかけ と きものが あらわれる → おじいちゃんと 女の子が あるいてくる
 *   → 女の子は「これ なあに?」(?) → おじいちゃんが そでを おして、きものを くるっと うらがえす
 *   → うら地に ふるさとの えが! 女の子は はっと して、大よろこび(ちょうちょが とびだす)
 *   → 女の子が えを ゆびさす → ほね が ひかって、絵が うすくなり、字「裏」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Butterfly, Hearts, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Room, Tree, Tuft, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '裏'

/** くぎり の時間(秒) */
const ENTER = 0.9
const ENTER_END = 2.2
const WONDER = 2.4
/** きものを おして、うらがえす */
const PUSH = 3.0
const FLIP_END = 4.2
const REVEAL = FLIP_END
const POINT = 5.3
const INK = 7.0
const DONE = 10.3
const DURATION = 11

const FLOOR = 96
const GRANDPA_X = 9
const CHILD_X = 97
const GRANDPA_HEIGHT = 54
const CHILD_HEIGHT = 44

/* ───── きもの(中心 x = 54.5) ───── */
const CX = 54.5
const BAR_Y = 18.4
const BODY = { x: 30, y: 19.5, w: 49, h: 72.5 }
const SLEEVE_L = { x: 15.5, y: 19.5, w: 15.5, h: 27 }
const SLEEVE_R = { x: 78, y: 19.5, w: 15.5, h: 27 }
/** おもての いろ(こん) と うら地 の いろ(うすい きいろ) */
const INDIGO = '#3f4f8c'
const INDIGO_DARK = '#34437a'
const LINING = '#ee8f78'
const LINING_SLEEVE = '#dd7a64'
const COLLAR = '#f4f1ea'
/** うら地の えの わく */
const PANEL = { x: 32, y: 22, w: 45, h: 66 }
const PICTURE_CLIP = 'k88cf-picture'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** きものの 形(からだ + 左右の そで) */
function KimonoShape({ body, sleeve }: { readonly body: string; readonly sleeve: string }) {
  return (
    <>
      <rect x={SLEEVE_L.x} y={SLEEVE_L.y} width={SLEEVE_L.w} height={SLEEVE_L.h} rx="3" fill={sleeve} />
      <rect x={SLEEVE_R.x} y={SLEEVE_R.y} width={SLEEVE_R.w} height={SLEEVE_R.h} rx="3" fill={sleeve} />
      <rect x={BODY.x} y={BODY.y} width={BODY.w} height={BODY.h} rx="2" fill={body} />
    </>
  )
}

/** おもて: こんいろ の きもの。えり(白)・ほそい しま・小さな もよう だけ で、えは まだ ない */
function KimonoOutside() {
  return (
    <>
      <KimonoShape body={INDIGO} sleeve={INDIGO_DARK} />
      {[38, 46, 63, 71].map((x) => (
        <path key={x} d={`M${x} 22 V89`} stroke="#5163a3" strokeWidth="0.7" opacity="0.7" />
      ))}
      {[26, 36, 66, 76].flatMap((y) => [40, 54.5, 69].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.7" fill={COLLAR} opacity="0.55" />))}
      <path d="M45.5 19.5 L54.5 46 L63.5 19.5" fill="none" stroke={COLLAR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M54.5 46 V90" stroke={INDIGO_DARK} strokeWidth="0.9" />
      <path d="M30 86.5 H79" stroke="#5163a3" strokeWidth="0.8" opacity="0.8" />
    </>
  )
}

/** うら地の え: ふるさと(田んぼ・道・いえ・木)。わく の 中 に だけ 描く */
function VillagePicture({ t }: { readonly t: number }) {
  const sway = wave(t, 3.2) * 1.2
  const rows: readonly (readonly [number, number])[] = [[30, 8.4], [39.4, 8], [48.6, 8.4]]
  return (
    <g clipPath={`url(#${PICTURE_CLIP})`}>
      <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill="#cfe9fb" />
      {/* とおくの 山 */}
      <ellipse cx="44" cy="30.5" rx="16" ry="5" fill={PALETTE.leafLight} />
      <ellipse cx="68" cy="31" rx="13" ry="4" fill={PALETTE.leaf} />
      {/* 田んぼ: あぜ みち(土色)の 上に、2れつ x 3だん の たんぼ */}
      <rect x={PANEL.x} y="29" width={PANEL.w} height="30" fill="#b98f58" />
      {rows.flatMap(([y, h], i) =>
        [33.4, 55.6].map((x, j) => <rect key={`${i}-${j}`} x={x} y={y} width="20.6" height={h} rx="0.9" fill={(i + j) % 2 === 0 ? '#8bd69a' : '#a9e08a'} />),
      )}
      {/* 道 */}
      <rect x={PANEL.x} y="60.5" width={PANEL.w} height="6.4" fill="#e3c68c" />
      <path d="M32 63.8 H77" stroke="#f3dfae" strokeWidth="0.9" strokeDasharray="3 2.4" />
      {/* むら の のはら */}
      <rect x={PANEL.x} y="66.9" width={PANEL.w} height={PANEL.y + PANEL.h - 66.9} fill="#c5e8a9" />
      <House x={44} y={84} width={14} />
      <House x={69} y={85} width={11} wall="#f6ead0" roof="#7aa7d6" />
      <Tree x={56.5} y={86} height={17} sway={sway} />
      {[34.5, 74, 62].map((x, i) => <Tuft key={x} x={x} y={87 - i * 0.5} />)}
    </g>
  )
}

/** うら地: クリーム色の 布に、ふるさとの えを 1まい 縫いこんだ もの */
function KimonoLining({ t }: { readonly t: number }) {
  return (
    <>
      <KimonoShape body={LINING} sleeve={LINING_SLEEVE} />
      <defs>
        <clipPath id={PICTURE_CLIP}>
          <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="2" />
        </clipPath>
      </defs>
      <rect x={PANEL.x - 1.2} y={PANEL.y - 1.2} width={PANEL.w + 2.4} height={PANEL.h + 2.4} rx="3" fill="#e0b97a" />
      <VillagePicture t={t} />
    </>
  )
}

/** きものかけ: はしら・よこぼう・足。きものは よこぼうに かかる */
function HangerBack() {
  return (
    <>
      <ellipse cx={CX} cy="97.4" rx="17" ry="2.2" fill="#000000" opacity="0.1" />
      <rect x={CX - 1.1} y="8" width="2.2" height="88" rx="1" fill={PALETTE.furnitureDark} />
      <rect x="40" y="94" width="29" height="3" rx="1.4" fill={PALETTE.furnitureDark} />
    </>
  )
}
function HangerFront() {
  return (
    <>
      <rect x="13" y={BAR_Y - 1.5} width="83" height="3.2" rx="1.5" fill={PALETTE.furniture} />
      <circle cx={CX} cy="8.8" r="1.9" fill={PALETTE.furnitureLight} />
    </>
  )
}

/** きもの ぜんたい。ひらいて くるっと むきを かえる(よこぼう の 下 で、まんなかを じくに) */
function Kimono({ t }: { readonly t: number }) {
  const drop = span(t, 0.15, 0.8, backOut)
  const p = span(t, PUSH + 0.1, FLIP_END, easeInOut)
  const turn = Math.cos(p * Math.PI)
  const back = p > 0.5
  const width = Math.max(0.02, Math.abs(turn))
  // よこから 見ると かげ に なる
  const shade = (1 - width) * 0.25
  // うらがえす とき だけ ふわっと ゆれる
  const swing = Math.sin(p * Math.PI) * 1.6
  return (
    <Layer scaleY={Math.max(0.01, drop)} origin={[CX, BAR_Y]}>
      <Layer scaleX={width} rotate={swing} origin={[CX, BAR_Y]}>
        {back ? <KimonoLining t={t} /> : <KimonoOutside />}
        <g opacity={shade}>
          <KimonoShape body="#000000" sleeve="#000000" />
        </g>
      </Layer>
    </Layer>
  )
}

/** うらがえした しゅんかん、えが ぱっと ひかる */
function RevealFlash({ t }: SceneProps) {
  const k = during(t, REVEAL - 0.1, REVEAL + 0.7, 0.25)
  if (k <= 0) return null
  return <circle cx={CX} cy="48" r={mix(t, REVEAL - 0.1, REVEAL + 0.7, 18, 42)} fill="#fff6c8" opacity={k * 0.5} />
}

/** えから ちょうちょが ひらひらと とびだす */
function ButterflyOut({ t }: SceneProps) {
  const p = span(t, REVEAL + 0.9, REVEAL + 3.6)
  if (p <= 0) return null
  const x = lerp(62, 26, easeOut(p)) + Math.sin(p * 11) * 3
  const y = lerp(44, 16, easeOut(p)) + Math.cos(p * 9) * 2
  return <Butterfly x={x} y={y} t={t} size={Math.min(1, 0.4 + p * 3) * 0.9} />
}

/* ───── 人 ───── */

const HANG: Limb = { swing: 3, bend: 8 }

/** おじいちゃん: あるいてきて、そでを おして うらがえす。そのあと やさしく 見まもる */
function grandpaAt(t: number): PersonProps {
  const walking = walk(t, { from: -18, to: GRANDPA_X, start: ENTER, end: ENTER_END, build: 'elder', height: GRANDPA_HEIGHT })
  // そでの 先(左がわ)へ 手を のばし、おす → ひく
  const reach = span(t, WONDER + 0.1, PUSH - 0.1, easeInOut) * (1 - span(t, PUSH + 0.7, PUSH + 1.1, easeInOut))
  const push = span(t, PUSH, PUSH + 0.55, easeInOut)
  const hand: Limb = { to: [lerp(17, 25, push), 40] }
  const leftArm = mixLimb(HANG, hand, reach)
  const face = t >= REVEAL + 0.5 ? 'joy' : 'smile'
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.elder,
    face,
    pose: t < ENTER_END ? walking.pose : { leftArm, rightArm: HANG, torso: 4 * reach, head: -2 },
  }
}

/** 女の子: あるいてきて「?」→ はっ → 大よろこび。えを ゆびさす */
function childAt(t: number): PersonProps {
  const walking = walk(t, { from: 124, to: CHILD_X, start: ENTER, end: ENTER_END, build: 'child', height: CHILD_HEIGHT })
  const jump = Math.sin(span(t, REVEAL + 0.15, REVEAL + 0.6) * Math.PI) * 3
  const joyJump = Math.sin(span(t, POINT - 0.4, POINT + 0.1) * Math.PI) * 2
  const point = span(t, POINT, POINT + 0.4, easeInOut)
  const rightArm = mixLimb(HANG, { to: [87, 46] }, point)
  const face = t >= REVEAL + 0.8 ? 'joy' : t >= REVEAL ? 'surprised' : t >= WONDER ? 'normal' : 'smile'
  return {
    ...walking,
    y: FLOOR,
    look: LOOKS.girl,
    face,
    lift: jump + joyJump,
    hairSway: wave(t, 0.4) * (t < ENTER_END ? 6 : 0) + (jump > 0 ? wave(t, 0.36) * 10 : 0),
    pose: t < ENTER_END ? walking.pose : { rightArm, leftArm: HANG, head: -7 * point + 5 * during(t, WONDER, PUSH, 0.3) },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const grandpa = grandpaAt(t)
  const child = childAt(t)
  const grandpaRig = personRig(grandpa)
  const childRig = personRig(child)
  const gHead = grandpaRig.world.head
  const cHead = childRig.world.head
  const cR = childRig.body.headR * childRig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={90} window={null} />
        <HangerBack />
        <Kimono t={t} />
        <HangerFront />
        <RevealFlash t={t} />
        <ButterflyOut t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.1)}>
          <Person {...grandpa} />
          <Person {...child} />
        </Layer>
        <Question x={cHead[0] - 5} y={cHead[1] - 12} show={during(t, WONDER + 0.1, PUSH + 0.5, 0.25)} t={t} />
        <Notice x={cHead[0]} y={cHead[1]} r={cR} show={during(t, REVEAL + 0.05, REVEAL + 0.8, 0.15)} />
        <Hearts t={t} x={gHead[0] + 3} y={gHead[1] - 8} show={during(t, REVEAL + 1.0, POINT + 1.8, 0.3)} />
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
    { at: 0, label: 'きものかけに きものが かかる', sound: 'pop' },
    { at: ENTER, label: 'おじいちゃんと 女の子が やってくる' },
    { at: WONDER, label: '「これ なあに?」' },
    { at: PUSH, label: 'おじいちゃんが きものを うらがえす', sound: 'pop' },
    { at: REVEAL, label: 'うらに ふるさとの 里の えが!', sound: 'pop' },
    { at: POINT, label: '女の子は 大よろこびで えを ゆびさす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '裏 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
