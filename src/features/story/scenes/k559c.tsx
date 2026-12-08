/*
 * 喜(よろこぶ): うんどうかいで かった子が、たいこを どんどん たたいて、口を あけて うたって よろこぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … ひもに つるした 小さな はた(ばんこくき)の ひも
 *   2画目(丨)    … たいこの 上に 立つ ほそい さお
 *   3画目(一)    … さおに わたした よこぼう(りょうはしに 赤い ふさ)
 *   4・5画目     … たいこの 左はし と、まるい たいこの 胴(どう)の 上の ふち と 右の 面
 *   6画目(一)    … 胴の まんなかの おび
 *   7・8画目     … たいこを ささえる 2本の あし
 *   9画目(一)    … たいこを のせた ステージの 長い いた
 *   10・11・12画目(口) … ステージの 下の 四角い あな(はこの 口)。子どもの 口 と おなじ「口」の 形
 *
 * ながれ
 *   ステージと たいこが できる → 金の メダルを かけた 子が、ぼうを 2本 もって あるいてくる
 *   → たいこの まえに 立って ぼうを かまえる(うんどうかいで かったのが うれしい)
 *   → 左右の ぼうで どんどん たたく。口を あけて うたう(音の わ と おんぷ)
 *   → さいごに りょうてを あげて ぴょんと とびはね、大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「喜」が のこる
 *
 * 人は Person(あるきは walk)。ぼうは tools の angle。たいこ・ステージ・メダルは ここで 描く。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, shade, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '喜'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const ARRIVE = 2.6
/** 1ぱつ目 を うつ 時刻 と、うつ 間かく・回数 */
const HIT0 = 3.5
const GAP = 0.5
const HITS = 6
/** さいごの よろこび(りょううで を あげて とびはねる) */
const CHEER = 7.0
const INK = 8.0
const DONE = 11.2
const DURATION = 12

const STAGE_TOP = 69
const GROUND = 98
/** 子どもの こし の x(ステージの みぎ はし の 近く) */
const KID_X = 91
const KID_HEIGHT = 44

/** たいこ(胴の まんなか y と、うつ 面 の x) */
const DRUM_Y = 47
const FACE_X = 70.5

const WOOD = '#c68a52'
const WOOD_DARK = '#a5764b'
const WOOD_LIGHT = '#dba66c'
const DRUM_RED = '#d9503f'
const DRUM_SKIN = '#f6e3b8'
const GOLD = '#ffc933'
const NOTE = '#f07f9e'

/** 人の 手(手の ひら)が ぼうを にぎる ところ。かまえた とき と うった とき */
const HAND_UP: Limb = { to: [79, 40] }
const HAND_HIT: Limb = { to: [79.5, 47] }
/** ぼうの むき(画面の 角度。0 = 右、90 = 下)。かまえは 左うえ、うつ ときは 左(たいこの 面) */
const STICK_UP = 235
const STICK_HIT = 176
const STICK_LENGTH = 11

/** i ぱつ目 を うつ 時刻 */
function hitTime(i: number): number {
  return HIT0 + i * GAP
}

/** うつ 動き(0 = かまえ、1 = うった しゅんかん)。右のうで は 偶数、左のうで は 奇数の ぱつ目 */
function strike(t: number, parity: number): number {
  let k = 0
  for (let i = parity; i < HITS; i += 2) {
    const d = t - hitTime(i)
    k = Math.max(k, d <= 0 ? span(t, hitTime(i) - 0.16, hitTime(i), easeIn) : 1 - span(t, hitTime(i), hitTime(i) + 0.22, easeOut))
  }
  return k
}

/** うった あとの ひびき(0〜1)。どんっ と ふくらんで すぐ しずむ */
function beat(t: number): number {
  let p = 0
  for (let i = 0; i < HITS; i += 1) {
    const d = t - hitTime(i)
    if (d >= 0 && d < 0.34) p = Math.max(p, 1 - d / 0.34)
  }
  return p
}

function Stage({ t }: SceneProps) {
  const rise = span(t, 0, 0.45, backOut)
  return (
    <Layer scaleY={Math.max(0.001, rise)} origin={[54, GROUND]}>
      {/* ひとつ の ステージ: 下の はこ(口) と 左右の あし で いたを ささえる */}
      <rect x="9" y={STAGE_TOP + 4} width="4.6" height={GROUND - STAGE_TOP - 4} rx="1" fill={WOOD_DARK} />
      <rect x="101" y={STAGE_TOP + 4} width="4.6" height={GROUND - STAGE_TOP - 4} rx="1" fill={WOOD_DARK} />
      <rect x="35" y="77" width="38" height={GROUND - 77} rx="2" fill={WOOD} />
      <rect x="35" y="77" width="38" height="3" rx="1.5" fill={WOOD_LIGHT} />
      {/* はこの 口: くらい あな */}
      <rect x="41" y="82" width="26" height="12.5" rx="1.5" fill="#4a3426" />
      <rect x="41" y="82" width="26" height="2.6" rx="1" fill="#2f2018" />
      <rect x="35" y="73" width="38" height="4" fill={WOOD_DARK} />
      {/* いた(ゆかの 板) */}
      <rect x="5" y={STAGE_TOP} width="104" height="4.4" rx="1.4" fill={WOOD_LIGHT} />
      <rect x="5" y={STAGE_TOP + 3} width="104" height="1.4" rx="0.7" fill={WOOD_DARK} />
    </Layer>
  )
}

/** たいこ の ほぞん: 上の はた・さお・よこぼう・ふさ と、あし */
function Drum({ t }: SceneProps) {
  const pop = span(t, 0.35, 0.9, backOut)
  const hit = beat(t)
  const sway = wave(t, 2.6) * 0.8
  const squash = 1 - 0.045 * hit
  return (
    <Layer scale={Math.max(0.001, pop)} origin={[54, STAGE_TOP]}>
      {/* あし 2本(うしろ → まえ) */}
      <path d="M44 53 L35.5 68.5" fill="none" stroke={WOOD_DARK} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M64 53 L72.5 68.5" fill="none" stroke={WOOD_DARK} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M54 8 L54 40" fill="none" stroke={WOOD} strokeWidth="2.2" strokeLinecap="round" />
      {/* さおの さき の かざり と、ひもに つるした はた */}
      <circle cx="54" cy="8" r="2" fill={GOLD} />
      <Layer rotate={sway} origin={[54, 19]}>
        <path d="M30 22 Q42 19 54 18.5 Q66 18.5 80 18" fill="none" stroke={shade(WOOD, 0.7)} strokeWidth="0.9" strokeLinecap="round" />
        {[
          [34, 21.2, '#e5463b'],
          [42, 20, '#ffd24a'],
          [47.5, 19.3, '#4f9be0'],
          [60.5, 19.1, '#55b86e'],
          [67, 18.8, '#e5463b'],
          [74, 18.4, '#ffd24a'],
        ].map(([x, y, c]) => (
          <path key={String(x)} d={`M${x} ${y} l4.4 0.1 l-2.2 5 Z`} fill={String(c)} />
        ))}
      </Layer>
      {/* よこぼう と ふさ */}
      <rect x="37" y="30.3" width="36" height="2.2" rx="1.1" fill={WOOD} />
      {[39, 71].map((x) => (
        <g key={x}>
          <path d={`M${x} 32.5 L${x} 35.4`} stroke={DRUM_RED} strokeWidth="0.9" />
          <path d={`M${x - 1.5} 35.2 L${x + 1.5} 35.2 L${x + 2} 40 L${x - 2} 40 Z`} fill={DRUM_RED} />
        </g>
      ))}
      {/* たいこ の 胴(よこむき)と、うつ 面(みぎ) */}
      <Layer scaleX={1 + 0.02 * hit} scaleY={squash} origin={[54, DRUM_Y]}>
        <path d="M38 40.5 Q54 36.5 70.5 40 L70.5 54.5 Q54 58 38 54.5 Z" fill={DRUM_RED} />
        <path d="M38 40.5 Q54 36.5 70.5 40 L70.5 43 Q54 39.5 38 43.5 Z" fill={shade(DRUM_RED, 0.82)} />
        <rect x="38" y="46.2" width="32.5" height="2.8" fill={GOLD} />
        <ellipse cx="38" cy={DRUM_Y} rx="2.8" ry="7.4" fill={shade(DRUM_RED, 0.7)} />
        <ellipse cx={FACE_X} cy={DRUM_Y} rx="3.4" ry="7.6" fill={DRUM_SKIN} />
        <ellipse cx={FACE_X} cy={DRUM_Y} rx="3.4" ry="7.6" fill="none" stroke={GOLD} strokeWidth="0.9" />
        <circle cx={FACE_X} cy={DRUM_Y} r={1.4 + hit * 1.0} fill="#e8c98d" />
        {[42.5, 51, 59.5].map((x) => (
          <g key={x}>
            <circle cx={x} cy="42" r="0.8" fill={GOLD} />
            <circle cx={x} cy="53" r="0.8" fill={GOLD} />
          </g>
        ))}
      </Layer>
      {/* おとの わ(ひだり がわ へ ひろがる) */}
      {hit > 0 && (
        <g fill="none" stroke="#ffffff" strokeLinecap="round" opacity={hit * 0.9} strokeWidth="1.2">
          <path d={`M${32 - (1 - hit) * 3} 42 Q${29 - (1 - hit) * 3} 47 ${32 - (1 - hit) * 3} 52`} />
          <path d={`M${27 - (1 - hit) * 4} 39 Q${22 - (1 - hit) * 4} 47 ${27 - (1 - hit) * 4} 55`} />
        </g>
      )}
    </Layer>
  )
}

/** うたう 子の 口から のぼる おんぷ */
function Notes({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = span(t, HIT0 - 0.1, HIT0 + 0.3) * (1 - span(t, CHEER + 0.9, CHEER + 1.3))
  if (show <= 0) return null
  return (
    <g fill={NOTE}>
      {[0, 0.55, 1.1].map((offset, i) => {
        const p = ((t - HIT0 + offset) % 1.65) / 1.65
        const nx = x + 7 + p * 11 + Math.sin(p * 8 + i) * 1.6
        const ny = y - 4 - p * 20
        return (
          <g key={offset} opacity={Math.sin(Math.max(0, p) * Math.PI) * show}>
            <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke={NOTE} strokeWidth="0.8" />
            <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" />
            <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" />
          </g>
        )
      })}
    </g>
  )
}

/** 金の メダル(くびから かけた ひも と まる) */
function Medal({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  return (
    <g opacity={show}>
      <path d={`M${x - 2.6} ${y - 4.6} L${x} ${y} L${x + 2.6} ${y - 4.6}`} fill="none" stroke="#e5463b" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx={x} cy={y + 1.2} r="2" fill={GOLD} />
      <circle cx={x} cy={y + 1.2} r="1" fill="#ffe27a" />
    </g>
  )
}

function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 126, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const arrived = span(t, ARRIVE, ARRIVE + 0.4, easeInOut)
  const rightK = strike(t, 0)
  const leftK = strike(t, 1)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut) * (1 - span(t, INK + 0.5, INK + 1.0))
  const hang: Limb = { swing: 4, bend: 10 }
  // かまえ → うつ → (さいごは りょううで を あげる)
  const armAt = (k: number): Limb => {
    const base = mixLimb(HAND_UP, HAND_HIT, k)
    return mixLimb(mixLimb(hang, base, arrived), { swing: 130, bend: 8 }, cheer)
  }
  const stickAngle = (k: number): number => mix(k, 0, 1, STICK_UP, STICK_HIT)
  const hop = cheer > 0 ? Math.abs(wave(t - CHEER, 0.7)) * 3.2 * cheer : 0
  const singing = t >= HIT0 - 0.15
  const face: PersonProps['face'] = t < ARRIVE ? 'smile' : singing ? 'joy' : 'smile'
  const walking = t < ARRIVE
  const props: PersonProps = {
    ...w,
    y: STAGE_TOP,
    look: { ...LOOKS.girl, hairStyle: 'ponytail' },
    face,
    lift: hop,
    pose: walking ? w.pose : { rightArm: armAt(rightK), leftArm: armAt(leftK), torso: 3 + wave(t, 0.5) * 1.2 * (singing ? 1 : 0), head: -2 },
    tools: { right: { kind: 'stick', angle: stickAngle(rightK), length: STICK_LENGTH }, left: { kind: 'stick', angle: stickAngle(leftK), length: STICK_LENGTH } },
    hairSway: wave(t, 0.4) * (singing ? 12 : 4),
  }
  const rig = personRig(props)
  const head = rig.world.head
  return (
    <>
      <Person {...props} />
      <Medal x={head[0] - 2.6} y={head[1] + 9.6 - hop} show={span(t, WALK_FROM - 0.2, WALK_FROM)} />
      <Notes t={t} x={head[0]} y={head[1] - 8} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const wing = span(t, 1.2, 4.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stage t={t} />
        <Drum t={t} />
        {wing > 0 && wing < 1 && <Bird x={118 - wing * 130} y={14 + Math.sin(wing * 6) * 3} t={t} flying />}
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM - 0.05)}>
          <Kid t={t} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.6, 0.25) * 0.85} />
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
    { at: 0, label: 'ステージと たいこが できる', sound: 'pop' },
    { at: WALK_FROM, label: 'メダルを かけた 子が ぼうを もって あるいてくる' },
    { at: ARRIVE, label: 'たいこの まえで ぼうを かまえる' },
    { at: HIT0, label: 'どんどん たたいて、口を あけて うたう', sound: 'pop' },
    { at: CHEER, label: 'りょうてを あげて 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '喜 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
