/*
 * 進(すすむ): 小鳥が みちを まえへ まえへ。向かい風 でも うしろには さがらない。
 *
 * ほね(画と絵の対応)
 *   1〜8画目   … 隹(とり)。1・3画目 = あたまの かんむり(ひょこんと はねた 羽)、2・5画目 = 体、
 *                4・6・7・8画目 = 羽の しま(字の ほうは 小鳥の すがた を ならべた もの)
 *                (絵の 小鳥は、みちの 上に いる。字の 隹 とは 場所が ちがうが、羽・体・かんむり の もちぶん は おなじ)
 *   9画目(丶)  … (絵の 点は とくに 作らない。字の 点は <Ink> が書く)
 *   10画目     … ⻌ の まがりくねった みち(おかの 上から おりてくる)
 *   11画目     … ⻌ の ながい みち(小鳥が あるいていく ほう)
 *
 * ながれ
 *   みちが のびる → 小鳥が ぴょんぴょん とんで きて、みちの さきの たね に 気づく
 *   → 向かい風 が ふいて きても、体を まえに たおして ぐっと すすむ(うしろには さがらない)
 *   → とうとう たね の まえ。ついばんで ごきげん → ほね が ひかって、絵が うすくなり、字「進」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, Notice, PALETTE, Sweat, Wind } from '../sceneFigures'

const CHAR = '進'

/** くぎり の時間(秒) */
const ENTER = 0.8
/** たね に 気づいて、足を とめる */
const SPOT = 1.8
const GO = 2.2
/** 向かい風 が ふく(ここから すすむのが ゆっくりに なる) */
const WIND = 3.4
const WIND_END = 5.8
const ARRIVE = 6.3
/** ついばむ */
const PECK_END = 7.4
const INK = 7.8
const DONE = 11.0
const DURATION = 11.6

/** みち(11画目)の 中心線。小鳥の 足もと の 高さ は ここから 読む(左へ のばした ぶん も ふくむ) */
const ROAD: readonly (readonly [number, number])[] = [
  [-20, 83.9], [15.3, 83.5], [26.1, 82.6], [36.9, 84.3], [47.5, 87.1], [58, 90.2], [68.6, 93.2], [79.3, 95.1], [90.3, 94.8],
]
const ROAD_COLOR = '#e4c99a'
const ROAD_EDGE = '#cfae78'

function roadY(x: number): number {
  const i = ROAD.findIndex(([px]) => px >= x)
  if (i <= 0) return ROAD[0][1]
  const [x0, y0] = ROAD[i - 1]
  const [x1, y1] = ROAD[i]
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
}

/** 小鳥 の とびかた。足あと(はば)を さきに きめて、ぴったり 着地 する */
const START_X = 16
const HOP_FREE = 6
const HOP_WIND = 4
/** たね の いち(小鳥 の くちばし が とどく ところ) */
const SEED_X = 87

/** それぞれ の くぎり で すすむ きょり(はば の 整数倍 に して、とまる ときは かならず 着地) */
function birdX(t: number): number {
  return START_X + 6 * span(t, ENTER, SPOT) + 18 * span(t, GO, WIND) + 20 * span(t, WIND, WIND_END) + 4 * span(t, WIND_END, ARRIVE)
}

/** どれだけ とんだか(1 で 1回ぶん)。ぴょんと とぶ の は この 小数 の ぶぶん */
function hopPhase(t: number): number {
  const free = 6 * span(t, ENTER, SPOT) + 18 * span(t, GO, WIND)
  const windy = 20 * span(t, WIND, WIND_END) + 4 * span(t, WIND_END, ARRIVE)
  return free / HOP_FREE + windy / HOP_WIND
}

/** 小鳥の 目。気持ちで かたちを かえる */
function Eye({ kind }: { readonly kind: 'dot' | 'strain' | 'joy' | 'closed' }) {
  if (kind === 'strain') return <path d="M9.6 -28.2 L12.6 -26.4 L9.6 -24.6" fill="none" stroke={PALETTE.eye} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
  if (kind === 'joy') return <path d="M9.6 -25.6 Q11.4 -28.4 13.2 -25.6" fill="none" stroke={PALETTE.eye} strokeWidth="1.1" strokeLinecap="round" />
  if (kind === 'closed') return <path d="M9.6 -26.2 Q11.4 -24.6 13.2 -26.2" fill="none" stroke={PALETTE.eye} strokeWidth="1.1" strokeLinecap="round" />
  return (
    <>
      <circle cx="11.4" cy="-26.4" r="1.5" fill={PALETTE.eye} />
      <circle cx="11.9" cy="-26.9" r="0.5" fill="#ffffff" />
    </>
  )
}

type BirdLook = {
  /** 足が 地面から うく 高さ */
  readonly lift: number
  /** 体を まえへ たおす 角度(足もと の こし が じく) */
  readonly lean: number
  /** 風で かんむり・しっぽ が うしろへ なびく 強さ(0〜1) */
  readonly gust: number
  readonly eye: 'dot' | 'strain' | 'joy' | 'closed'
  readonly beakOpen: number
  readonly flap: number
}

/**
 * 小鳥(右むき)。原点 = 足もと の まんなか。
 * 足 は まっすぐ 地面 に 立ち、体 から うえ だけ が こし(0, -6)を じく に まえへ たおれる。
 */
function Chick({ x, y, t, look }: { readonly x: number; readonly y: number; readonly t: number; readonly look: BirdLook }) {
  const { lift, lean, gust, eye, beakOpen, flap } = look
  // とんでいる 間は 足を ちぢめる
  const tuck = Math.min(1, lift / 2.5) * 3
  const legX = [-2, 3.4] as const
  const tailWag = wave(t, 0.5) * 3 - gust * 22
  const tuftSway = -gust * 30 + wave(t, 0.32) * gust * 8
  return (
    <>
      <ellipse cx={x} cy={y + 0.8} rx={11 - lift * 0.5} ry="2.2" fill="#000000" opacity={0.12 - lift * 0.006} />
      <Layer x={x} y={y - lift} origin={[0, 0]}>
        {/* 足(むこう → てまえ) */}
        {legX.map((lx, i) => (
          <g key={lx} stroke="#e8a838" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity={i === 0 ? 0.8 : 1}>
            <path d={`M${lx} -6 L${lx} ${-tuck}`} />
            <path d={`M${lx - 1} ${-tuck} h4`} />
          </g>
        ))}
        <Layer rotate={lean} origin={[0, -6]}>
          {/* しっぽ → 体 → おなか → はね → あたま → ほっぺ → くちばし → 目 → かんむり */}
          <Layer rotate={tailWag} origin={[-9, -14]}>
            <path d="M-9 -17 L-21 -21 L-19.5 -14.5 L-21.5 -10 L-9 -10 Z" fill={PALETTE.birdDark} />
          </Layer>
          <ellipse cx="0" cy="-14" rx="12.5" ry="10" fill={PALETTE.bird} />
          <ellipse cx="2.4" cy="-11.2" rx="8" ry="6" fill="#ffd9b8" />
          <Layer rotate={-flap} origin={[-5, -17]}>
            <path d="M-6 -19 Q2 -23 8 -15 Q2 -8 -6 -13 Q-9 -15 -6 -19 Z" fill={PALETTE.birdDark} />
          </Layer>
          <circle cx="9" cy="-24" r="7.5" fill={PALETTE.bird} />
          <circle cx="12.4" cy="-21.6" r="1.7" fill={PALETTE.cheek} opacity="0.75" />
          <path d={`M15.6 ${-25.2 - beakOpen} L22.4 -23.6 L15.6 ${-22 + beakOpen} Z`} fill={PALETTE.beak} />
          <Eye kind={eye} />
          <Layer rotate={tuftSway} origin={[7, -30.5]}>
            <path d="M5.2 -30.6 Q3.4 -35.6 7.2 -35.4 M8 -31 Q8.6 -36.6 11.6 -34.6" fill="none" stroke={PALETTE.birdDark} strokeWidth="1.7" strokeLinecap="round" />
          </Layer>
        </Layer>
      </Layer>
    </>
  )
}

/** たね(ひまわり の 小さな たね)。小鳥が ついばむと へる */
function Seeds({ t }: SceneProps) {
  const appear = Math.max(0, span(t, 0.7, 1.2, backOut))
  const eaten = span(t, ARRIVE + 0.2, PECK_END - 0.2)
  if (appear <= 0 || eaten >= 1) return null
  const y = roadY(SEED_X)
  const seeds = [
    [-3.2, 0, 0.9, 0],
    [0, -0.2, 1, 0.3],
    [3.4, 0.1, 0.9, 0.55],
    [-1.4, -2.3, 0.8, 0.15],
    [1.8, -2.4, 0.8, 0.75],
  ] as const
  return (
    <g>
      {seeds.map(([dx, dy, size, order], i) => {
        // さきに ついばまれる ものから きえる
        const left = Math.max(0, Math.min(1, 1 - (eaten - order * 0.5) * 2))
        return <ellipse key={i} cx={SEED_X + dx} cy={y - 0.8 + dy} rx={1.9 * size * appear * left} ry={1.2 * size * appear * left} fill="#d9a441" stroke="#a8742a" strokeWidth="0.35" transform={`rotate(${i * 35 - 20} ${SEED_X + dx} ${y + dy})`} />
      })}
    </g>
  )
}

/** みち。10画目(おかから くる)と 11画目(ながい みち)を そのまま つかう。左は 画面の そと から のびる */
function Road({ t }: SceneProps) {
  const upper = span(t, 0, 0.45)
  const lower = span(t, 0.2, 0.8)
  const left = ROAD[0]
  const start = ROAD[1]
  return (
    <>
      <ellipse cx="21" cy="92" rx={26 * upper} ry={46 * upper} fill={PALETTE.grass} />
      <ellipse cx="21" cy="92" rx={26 * upper} ry={46 * upper} fill="none" />
      <Bone char={CHAR} n={10} color={ROAD_EDGE} width={5.2} to={upper} />
      <Bone char={CHAR} n={10} color={ROAD_COLOR} width={3.6} to={upper} />
      <path d={`M${left[0]} ${left[1]} L${start[0]} ${start[1]}`} fill="none" stroke={ROAD_EDGE} strokeWidth="9" strokeLinecap="round" opacity={lower} />
      <path d={`M${left[0]} ${left[1]} L${start[0]} ${start[1]}`} fill="none" stroke={ROAD_COLOR} strokeWidth="7" strokeLinecap="round" opacity={lower} />
      <Bone char={CHAR} n={11} color={ROAD_EDGE} width={9.4} to={lower} />
      <Bone char={CHAR} n={11} color={ROAD_COLOR} width={7.2} to={lower} />
    </>
  )
}

/** 風に ふかれて うしろへ とんでいく 葉(小鳥が すすむ のと はんたいの むき) */
function BlownLeaf({ t }: SceneProps) {
  const p = span(t, WIND + 0.2, WIND_END - 0.2)
  if (p <= 0 || p >= 1) return null
  const x = 104 - p * 110
  const y = 52 + Math.sin(p * 11) * 6 + p * 14
  return <path d="M0 -3 Q2.8 0 0 3 Q-2.8 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${y}) rotate(${p * 420})`} />
}

function birdLook(t: number): BirdLook {
  const gust = during(t, WIND - 0.2, WIND_END + 0.3, 0.4)
  const phase = hopPhase(t)
  const moving = span(t, ENTER, SPOT) * (1 - span(t, SPOT, SPOT + 0.001)) + span(t, GO, ARRIVE) * (1 - span(t, ARRIVE, ARRIVE + 0.001))
  const frac = phase - Math.floor(phase)
  const hopHeight = mix(t, WIND - 0.3, WIND + 0.2, 5, 2.6)
  const lift = moving > 0 && moving < 1.5 && t >= ENTER && frac > 0 && t < ARRIVE ? Math.sin(frac * Math.PI) * hopHeight : 0
  // つつく: 体を ぐっと さげて、2回 こつこつ。とちゅう の 体の たおれ(風 に まけず まえへ)
  const peckIn = span(t, ARRIVE, ARRIVE + 0.35, easeOut)
  const peckOut = span(t, PECK_END, PECK_END + 0.35, easeInOut)
  const peckBob = Math.max(0, wave(t - ARRIVE, 0.5)) * 8 * during(t, ARRIVE + 0.35, PECK_END, 0.1)
  const peck = (62 + peckBob) * peckIn * (1 - peckOut)
  const windLean = gust * 13 * (1 - span(t, WIND_END, ARRIVE))
  const settle = t < ENTER ? 0 : 1
  const eye: BirdLook['eye'] = t < WIND - 0.1 ? 'dot' : t < WIND_END + 0.2 ? 'strain' : t < ARRIVE ? 'dot' : t < PECK_END ? 'closed' : 'joy'
  const joyHop = span(t, PECK_END, PECK_END + 0.9)
  const cheer = Math.max(0, Math.sin(joyHop * Math.PI * 3)) * (1 - joyHop) * 3.2
  const open = t >= PECK_END && t < DONE ? 0.5 + Math.abs(wave(t, 0.5)) * 1.2 : t >= ARRIVE && t < PECK_END ? Math.max(0, wave(t - ARRIVE, 0.5)) * 1.4 : 0
  return {
    lift: lift * settle + cheer,
    lean: windLean + peck + gust * wave(t, 0.4) * 2,
    gust,
    eye,
    beakOpen: open,
    flap: lift > 0.3 ? 18 + wave(t, 0.2) * 8 : 0,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const x = birdX(t)
  const look = birdLook(t)
  const feetY = roadY(Math.max(0, x)) + 0.6
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[22, 14, 1], [78, 22, 0.8]]} />
        <Road t={t} />
        <Seeds t={t} />
        <BlownLeaf t={t} />
        <Layer opacity={span(t, 0.3, 0.7)}>
          <Chick x={x} y={feetY} t={t} look={look} />
        </Layer>
        <Notice x={x + 8} y={feetY - 44} r={4} show={during(t, SPOT - 0.15, GO, 0.1)} dir={1} />
        <Sweat t={t} x={x - 2} y={feetY - 34} show={during(t, WIND + 0.4, WIND_END - 0.2, 0.3)} />
        <Hearts t={t} x={x + 6} y={feetY - 38} show={during(t, PECK_END + 0.1, PECK_END + 1.5, 0.2)} />
        <Wind t={t} x={106} y={34} dir={-1} reach={80} show={during(t, WIND - 0.2, WIND_END + 0.2, 0.4)} />
        <Wind t={t + 0.4} x={106} y={60} dir={-1} reach={80} show={during(t, WIND - 0.1, WIND_END + 0.1, 0.4)} />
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
    { at: 0, label: 'みちが のびる', sound: 'pop' },
    { at: ENTER, label: '小鳥が ぴょんぴょん とんでくる' },
    { at: SPOT, label: 'みちの さきに たね を 見つける', sound: 'pop' },
    { at: WIND, label: '向かい風。それでも うしろには さがらない' },
    { at: ARRIVE, label: 'まえへ まえへ。たね に とうちゃく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '進 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
