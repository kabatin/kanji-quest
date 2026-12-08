/*
 * 航(わたる): 大きな 船で 海を わたって、とおくの 島へ。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(舟) … 左がわの 大きな 船。1画目 = はたの さお、2・3画目 = 船の ふなべり と ほばしら の あたり、
 *                   4〜6画目 = 船の 中。船は 左はんぶん に とまる
 *   7〜10画目(亢) … 右がわ。7・8画目 = 島の とうだい と 水平線 の うえ、9・10画目 = 島と なみ の ひろがり
 *   (字の画は ざっくり 同じ 場所。船や 島の 形は 本当の 形を まもる)
 *
 * ながれ
 *   海と 空が できる → 男の子の 船が 左から はいってくる(男の子は 船の さき で 遠くを 見て、すこし ふあん)
 *   → かもめが 先に とんでいく → 男の子が「はっ」と 気づく → 水平線に 島と とうだいが うかぶ
 *   → 男の子は 島を ゆびさして 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「航」が のこる
 *
 * 人は Person(体格 child、背 44)。船・島・かもめの 軌道 は ここで 描く。男の子は 船の Layer の 中の 1か所 だけ。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, Notice, PALETTE, Person, personRig, Sun, Sweat, Tree, type PersonProps } from '../sceneFigures'

const CHAR = '航'

/** くぎり の時間(秒) */
const SAIL_FROM = 0.4
const SAIL_TO = 5.4
const GULL = 3.0
const NOTICE = 4.0
const ISLAND = 4.2
const CHEER = 4.9
const INK = 6.4
const DONE = 9.8
const DURATION = 10.6

/** 水平線 と、船の 甲板(かんぱん)の たかさ(船の 中の 座標) */
const HORIZON = 56
const DECK = 75
/** 船が とまる ところ(船の まんなか の x) */
const SHIP_END = 31
const SHIP_START = -42
/** 男の子の いち(船の まんなか から) */
const KID_X = 16
const KID_HEIGHT = 44

const HULL = '#a5764b'
const HULL_DARK = '#8c5b3c'
const HULL_TRIM = '#e8c48f'
const SAIL = '#fff8ea'
const SAIL_SHADE = '#eadcc0'
const FLAG = '#e5463b'
const FOAM = PALETTE.foam
/** 島の とうだい の 赤 */
const LIGHT_ROOF = '#e5463b'

/** 船の ゆれ(上下 と かたむき) */
function rocking(t: number): { readonly bob: number; readonly tilt: number } {
  return { bob: wave(t, 2.4) * 0.9, tilt: wave(t, 3.1) * 1.6 }
}

/** 船の よこ いち(さいしょ ははやく、とまる ところで ゆっくり) */
function shipX(t: number): number {
  return mix(t, SAIL_FROM, SAIL_TO, SHIP_START, SHIP_END, easeOut)
}

/** 男の子の かっこう: ふあん → 気づく → ゆびさして よろこぶ */
function kidProps(t: number): PersonProps {
  const worried = t < NOTICE
  const point = span(t, CHEER, CHEER + 0.5, backOut)
  // ふあん の ときは ひたい に 手を かざして とおくを 見る
  const shade = span(t, 1.6, 2.1, easeOut) * (1 - span(t, NOTICE - 0.2, NOTICE + 0.1))
  const hand = { to: [KID_X + 5.5, DECK - KID_HEIGHT + 8] as const }
  const reach = { to: [KID_X + 28, DECK - KID_HEIGHT - 8] as const }
  const idle = { swing: 4, bend: 8 }
  return {
    x: KID_X,
    y: DECK,
    build: 'child',
    height: KID_HEIGHT,
    facing: 'right',
    look: LOOKS.boy,
    face: worried ? 'worried' : t < CHEER ? 'surprised' : 'joy',
    pose: {
      leftArm: point > 0 ? reach : shade > 0.01 ? hand : idle,
      rightArm: { swing: 6, bend: 10 },
      head: worried ? 2 : -4,
      torso: point > 0 ? -4 : 0,
    },
    lift: point > 0.5 ? Math.max(0, Math.sin((t - CHEER - 0.25) * 9)) * 1.4 : 0,
  }
}

/** 空と 海。水平線より 下が 海(なみの すじが ゆっくり ながれる) */
function SeaAndSky({ t }: SceneProps) {
  const drift = wave(t, 2.8) * 2
  const show = span(t, 0, 0.6, easeOut)
  return (
    <g opacity={show}>
      <rect x="-2" y="-2" width="113" height={HORIZON + 3} fill={PALETTE.sky} />
      <Sun t={t} x={92} y={14} r={6.4} from={0.1} />
      <Clouds t={t} at={[[18, 14, 1], [60, 24, 0.8]]} speed={1.2} />
      <rect x="-2" y={HORIZON} width="113" height={113 - HORIZON} fill={PALETTE.sea} />
      <rect x="-2" y={HORIZON} width="113" height="3.4" fill={PALETTE.seaDark} />
      <g stroke={FOAM} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.75" transform={`translate(${drift} 0)`}>
        {[
          [8, 63, 1],
          [64, 62, 0.8],
          [92, 68, 1],
          [40, 97, 1.1],
          [88, 92, 1.1],
          [14, 103, 1.2],
          [70, 104, 1],
        ].map(([x, y, s]) => (
          <path key={`${x}:${y}`} d={`M${x} ${y} q${3 * s} ${-1.6 * s} ${6 * s} 0`} />
        ))}
      </g>
    </g>
  )
}

/** とおくの 島。水平線から ぽっかり うかぶ。うえに 木 と とうだい(「くに」 の しるし) */
function Island({ t }: SceneProps) {
  const grow = Math.max(0, span(t, ISLAND, ISLAND + 1.1, backOut))
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[84, HORIZON + 1]}>
      <path d="M62 57.5 Q70 46.5 84 45.5 Q98 46.5 108 57.5 Z" fill={PALETTE.leafDark} />
      <path d="M68 57.5 Q75 49.5 84 48.5 Q92 49.5 96 54 Q88 52 80 54 Q72 56 68 57.5 Z" fill={PALETTE.leaf} />
      <path d="M62 57.5 Q85 59.6 108 57.5 L108 56.4 Q85 58.2 62 56.4 Z" fill={PALETTE.sand} />
      <Tree x={75} y={51} height={15} grow={span(t, ISLAND + 0.5, ISLAND + 1.4)} />
      {/* とうだい: しろい とう、赤い やね、まど */}
      <path d="M93.4 51 L94.4 38 L98.6 38 L99.6 51 Z" fill="#ffffff" />
      <path d="M94 44.5 L99 44.5 L99.2 46.5 L93.8 46.5 Z" fill={LIGHT_ROOF} />
      <path d="M93.4 36.6 L96.5 32.4 L99.6 36.6 Z" fill={LIGHT_ROOF} />
      <rect x="94.4" y="36.6" width="4.2" height="2.2" fill="#ffd24a" />
    </Layer>
  )
}

/** かもめ: 船より 先に とんで いって、島の ほうへ 小さく なる */
function Gull({ t }: SceneProps) {
  const p = span(t, GULL, GULL + 2.6, easeInOut)
  if (p <= 0 || p >= 1) return null
  const x = mix(t, GULL, GULL + 2.6, 28, 84, easeInOut)
  const y = 12 + p * 18 + Math.sin(p * 14) * 0.9
  // はじめと おわりは すっと あらわれ・きえる
  const fade = Math.min(1, p * 8, (1 - p) * 8)
  return (
    <Layer opacity={fade}>
      <Bird x={x} y={y} t={t} flying facing="right" size={1.1 - p * 0.3} />
    </Layer>
  )
}

/** 船。かんぱん は まっすぐ、へさき(右)が 少し 立つ。ほばしら に 帆(ほ)と はた */
function Ship({ t, kid }: { readonly t: number; readonly kid: PersonProps }) {
  const { bob, tilt } = rocking(t)
  const x = shipX(t)
  const head = personRig(kid).world.head
  const flutter = wave(t, 0.5) * 1.2
  const sail = 1 + wave(t, 2.0) * 0.03
  return (
    <Layer x={x} y={bob} rotate={tilt} origin={[0, 84]}>
      {/* ほばしら と はた */}
      <rect x="-7.2" y="19" width="2.6" height={DECK - 19} fill={PALETTE.bark} />
      <path d={`M-4.8 19.6 L${3 + flutter} ${21.6} L-4.8 24 Z`} fill={FLAG} />
      {/* 帆: かぜを はらんで 右へ ふくらむ */}
      <path d={`M-4.6 26 Q${8 * sail} 40 ${7 * sail} 64 L-4.6 64 Z`} fill={SAIL} />
      <path d={`M-4.6 44 Q${3 * sail} 50 ${6.4 * sail} 58 L${7 * sail} 64 L-4.6 64 Z`} fill={SAIL_SHADE} />
      {/* 船体 */}
      <path d={`M-23 ${DECK} L21 ${DECK} Q27 ${DECK - 3} 28.5 ${DECK - 6.5} Q25 ${DECK + 11} 7 ${DECK + 13} L-16 ${DECK + 13} Q-24 ${DECK + 9} -23 ${DECK} Z`} fill={HULL} />
      <path d={`M-23 ${DECK} L21 ${DECK} Q27 ${DECK - 3} 28.5 ${DECK - 6.5} L27 ${DECK - 3.6} Q25 ${DECK + 0.6} 22 ${DECK + 1.9} L-23 ${DECK + 1.9} Z`} fill={HULL_TRIM} />
      <path d={`M-22.6 ${DECK + 6.4} L26 ${DECK + 6.4} Q25.6 ${DECK + 8.4} 24 ${DECK + 9.6} L-21 ${DECK + 9.6} Q-22.4 ${DECK + 8.4} -22.6 ${DECK + 6.4} Z`} fill={HULL_DARK} />
      <circle cx="-8" cy={DECK + 5} r="1.5" fill={HULL_DARK} />
      <circle cx="0" cy={DECK + 5} r="1.5" fill={HULL_DARK} />
      <circle cx="8" cy={DECK + 5} r="1.5" fill={HULL_DARK} />
      <Person {...kid} />
      <Sweat t={t} x={head[0] - 4} y={head[1] - 5} show={during(t, 1.2, 3.0, 0.3)} dir={-1} />
      <Notice x={head[0] + 1} y={head[1] - 6} r={6} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
    </Layer>
  )
}

/** 船の 前に かぶる なみ(船が 水に うかんで 見える)と、へさき の しぶき */
function BowWaves({ t }: SceneProps) {
  const x = shipX(t)
  const { bob } = rocking(t)
  const phase = wave(t, 1.6) * 2.4
  const y = DECK + 10.2 + bob * 0.4
  const spray = span(t, SAIL_FROM, SAIL_FROM + 0.8) * (1 - span(t, SAIL_TO - 0.6, SAIL_TO + 0.6))
  return (
    <>
      <path
        d={`M${x - 30 + phase} ${y} q4 -2.4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 L${x + 34} 112 L${x - 30} 112 Z`}
        fill={PALETTE.sea}
        opacity="0.95"
      />
      <g stroke={FOAM} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.9">
        <path d={`M${x - 28 + phase} ${y} q4 -2.4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0`} />
      </g>
      <g fill={FOAM} opacity={spray * 0.9}>
        <circle cx={x + 28 + Math.sin(t * 8) * 0.6} cy={y - 3.4} r="1.3" />
        <circle cx={x + 31} cy={y - 1.6 + Math.sin(t * 6) * 0.6} r="0.9" />
        <circle cx={x + 25.6} cy={y - 5} r="0.9" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidProps(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <SeaAndSky t={t} />
        <Island t={t} />
        <Gull t={t} />
        <Ship t={t} kid={kid} />
        <BowWaves t={t} />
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
    { at: 0, label: '海と 空', sound: 'pop' },
    { at: SAIL_FROM, label: '大きな 船が 海を すすむ' },
    { at: GULL, label: 'かもめが 先へ とんでいく' },
    { at: NOTICE, label: '島が 見えた! とおくの 国だ', sound: 'pop' },
    { at: CHEER, label: '男の子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '航 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
