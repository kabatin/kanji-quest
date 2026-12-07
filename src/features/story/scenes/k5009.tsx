/*
 * 倉(くら): のうかの ひとが、とびらを あけて、とれた おこめを くらに しまう。
 *
 * ほね(画と絵の対応)
 *   1・2画目(人) … くらの やね(「人」の 形に 下がる 左右の やね)
 *   3画目(一)   … やね うらの よこばり
 *   4画目(冂)   … とびらの かまち(うえ と みぎ)
 *   5・6画目     … くらの なかの たな の 板
 *   7画目(ノ)   … かべに たてかけた くまで の え
 *   8画目        … 米だわらを ささえる たて ぼう
 *   9・10画目(口) … くらの なかに つんだ 米だわら(2だん ×2れつ)
 *
 * ながれ
 *   くらが たつ → のうかの ひとが やってきて、とびらを ひく → ひらくと なかに 米だわら
 *   → いったん もどって、米だわらを かついで もってくる → 「よいしょ」と つみ たす
 *   → 米だわらが ぴったり そろって にっこり → ほね が ひかって、絵が うすくなり、字「倉」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '倉'

/** くぎり の時間(秒) */
const ENTER = 1.1
const OPEN = 2.4
const TURN = 3.4
const LEAVE = 3.8
const BACK = 4.7
const PUT = 6.2
const INK = 8.0
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const HEIGHT = 52
/** 画面の はし の そと(あるき はじめ・でていく ところ) */
const OFFSCREEN = 128
/** とびらを ひく ときの 立ち位置 と 米だわらを つむ ときの 立ち位置 */
const DOOR_X = 71
const PUT_X = 80
/** とびらの とって(まんなか) */
const KNOB: readonly [number, number] = [53.5, 70]
/** 米だわら の 大きさ と おき場所(中の まんなか) */
const BALE_W = 15
const BALE_H = 9.5
const SLOT_LEFT = 48.5
const SLOT_RIGHT = 64
const ROW_BOTTOM = 90.3
const ROW_TOP = 80.8
const STRAW = '#dcb765'
const STRAW_DARK = '#b08a40'
const ROPE = '#8a6a30'
const INSIDE = '#3d2f2a'
const DOOR_WOOD = '#c8975e'
const ROOF_EDGE = '#a8442f'

/** 米だわら(よこから 見た 形)。まんなか が ふくらみ、なわ が 3か所 */
function Bale({ x, y }: { readonly x: number; readonly y: number }) {
  const hw = BALE_W / 2
  const hh = BALE_H / 2
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-hw} y={-hh} width={BALE_W} height={BALE_H} rx="2.6" fill={STRAW} />
      <path d={`M${-hw + 1} ${-hh + 2.2} H${hw - 1}`} stroke="#f0d890" strokeWidth="0.9" strokeLinecap="round" />
      {[-4.6, 0, 4.6].map((dx) => (
        <path key={dx} d={`M${dx} ${-hh + 0.3} V${hh - 0.3}`} stroke={ROPE} strokeWidth="1" strokeLinecap="round" />
      ))}
      <ellipse cx={-hw + 1.2} cy="0" rx="0.9" ry={hh - 1.4} fill={STRAW_DARK} />
      <ellipse cx={hw - 1.2} cy="0" rx="0.9" ry={hh - 1.4} fill={STRAW_DARK} />
    </g>
  )
}

/** くら ぜんたい(やね・かべ・とびら・なか)。とびらの ひらき ぐあい を open で わたす */
function Storehouse({ t }: SceneProps) {
  const wall = span(t, 0.05, 0.7, backOut)
  const roof = span(t, 0.45, 1.05, backOut)
  const open = span(t, OPEN + 0.5, OPEN + 1.1, easeInOut)
  const panel = Math.max(0.1, 1 - 0.9 * open)
  const inside = open > 0
  return (
    <>
      <ellipse cx="55" cy="98" rx={42 * wall} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={wall} origin={[55, 97]}>
        {/* かべ と やねの 下の 三角(ひとつづき) */}
        <path d="M52.5 14 L91 44 V97 H19 V46 Z" fill={PALETTE.wall} />
        <path d="M91 44 V97 H85 V47 Z" fill="#000000" opacity="0.05" />
        {/* とびらの なか */}
        <rect x="34" y="44.5" width="35" height="52.5" fill={INSIDE} />
        {inside && <Interior t={t} />}
        {/* とびら 2まい(ちょうつがい は そと がわ) */}
        <Layer scaleX={panel} origin={[34, 70]}>
          <Panel x={34} />
        </Layer>
        <Layer scaleX={panel} origin={[69, 70]}>
          <Panel x={51.5} />
        </Layer>
        <Bone char={CHAR} n={4} color={PALETTE.barkDark} width={3.2} />
      </Layer>
      {/* よこばり(とびらの 上の 三角の なか) */}
      <Layer opacity={wall}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.2} />
      </Layer>
      {/* やね: 上から ぽん と おりてくる */}
      <Layer y={-16 * (1 - roof)} opacity={Math.min(1, roof * 1.5)}>
        <Bone char={CHAR} n={1} color={ROOF_EDGE} width={8} />
        <Bone char={CHAR} n={2} color={ROOF_EDGE} width={8} />
        <Bone char={CHAR} n={1} color={PALETTE.roof} width={5.4} />
        <Bone char={CHAR} n={2} color={PALETTE.roof} width={5.4} />
      </Layer>
    </>
  )
}

/** とびら の 1まい(はば 17.5)。x は 左はし */
function Panel({ x }: { readonly x: number }) {
  return (
    <g>
      <rect x={x} y="44.5" width="17.5" height="52.5" fill={DOOR_WOOD} />
      <path d={`M${x + 5.8} 45 V96.5 M${x + 11.7} 45 V96.5`} stroke={PALETTE.barkDark} strokeWidth="0.6" opacity="0.7" />
      <circle cx={x === 34 ? 50 : 53} cy={KNOB[1]} r="1.4" fill={PALETTE.notice} />
    </g>
  )
}

/** くらの なか: たな(5・6画目)・ささえ(8画目)・米だわら(9・10画目の まわり) */
function Interior({ t }: SceneProps) {
  const last = t >= PUT + 0.6
  return (
    <>
      <Bone char={CHAR} n={5} color={PALETTE.bark} width={2.6} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={2.6} />
      {/* たな の 上の つぼ と ふくろ */}
      <circle cx="42" cy="53.2" r="2.4" fill="#e8c9a0" />
      <circle cx="59.5" cy="51.4" r="2.4" fill="#e8c9a0" />
      <path d="M41 64 Q41 58.8 45 58.8 Q49 58.8 49 64 Z" fill={STRAW} />
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={3} />
      <Bale x={SLOT_LEFT} y={ROW_BOTTOM} />
      <Bale x={SLOT_RIGHT} y={ROW_BOTTOM} />
      <Bale x={SLOT_LEFT} y={ROW_TOP} />
      {last && <Bale x={SLOT_RIGHT} y={ROW_TOP} />}
    </>
  )
}

/** かべに たてかけた くまで(7画目 が え)。さきを 地面に つけて ある */
function Rake({ t }: SceneProps) {
  const show = span(t, 0.5, 0.9)
  return (
    <Layer opacity={show}>
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={2.2} />
      <path d="M9.5 94.6 H23 M10.8 94.6 v2.6 M13.8 94.6 v2.6 M16.8 94.6 v2.6 M19.8 94.6 v2.6 M22.6 94.6 v2.6" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
    </Layer>
  )
}

type Farmer = Placement & { readonly face: Expression; readonly carry: readonly [number, number] | null; readonly bale: readonly [number, number] | null }

/** のうかの ひと の 場所・かっこう・顔 */
function farmerAt(t: number): Farmer {
  const common = { build: 'adult', height: HEIGHT } as const
  const hang = { swing: 3, bend: 8 }
  const enter = walk(t, { from: OFFSCREEN, to: DOOR_X, start: ENTER, end: OPEN - 0.1, ...common, armSwing: 18 })
  const leave = walk(t, { from: DOOR_X, to: OFFSCREEN, start: LEAVE, end: LEAVE + 0.9, ...common, step: HEIGHT * 0.4 })
  const back = walk(t, { from: OFFSCREEN, to: PUT_X, start: BACK, end: PUT - 0.1, ...common, armSwing: 8 })

  if (t < TURN) {
    // とびらの とって を つかんで ぐっと ひく
    const reach = span(t, OPEN, OPEN + 0.35, easeOut) * (1 - span(t, OPEN + 1.1, OPEN + 1.4))
    const pose: PersonPose = reach > 0 ? { ...enter.pose, rightArm: mixLimb(hang, { to: KNOB }, reach), torso: reach * 4 * (1 + wave(t, 0.5) * 0.4) } : enter.pose
    const pull = t >= OPEN + 0.35 && t < OPEN + 1.2
    const face = pull ? 'strain' : t >= OPEN + 1.2 ? 'smile' : 'normal'
    return { ...enter, y: GROUND, pose, face, carry: null, bale: null }
  }
  if (t < BACK) {
    // くるっと むきを かえて、米だわらを とりに いく
    const turn = turnAround(t, TURN, 'left', 'right')
    return { ...leave, ...turn, y: GROUND, face: 'smile', carry: null, bale: null }
  }
  const place: Placement = { ...back, y: GROUND }
  const hold = holdPose(place, 'chest', BALE_W)
  if (t < PUT) {
    return { ...place, pose: { ...back.pose, ...hold.pose }, face: 'strain', carry: hold.at, bale: null }
  }
  // 「よいしょ」と つみ たす: おじぎ ぎみに 米だわらを 上の だんへ
  const k = span(t, PUT, PUT + 0.6, easeInOut)
  const slot: readonly [number, number] = [SLOT_RIGHT, ROW_TOP]
  const arc = Math.sin(k * Math.PI) * 4
  const bale: readonly [number, number] = [mix(k, 0, 1, hold.at[0], slot[0]), mix(k, 0, 1, hold.at[1], slot[1]) - arc]
  const release = span(t, PUT + 0.6, PUT + 1.1, easeInOut)
  const pass = release < 1 ? mixLimb({ to: bale }, hang, release) : hang
  const bow = (1 - release) * Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.5) * 30
  const happy = t >= PUT + 1.0
  return { ...place, pose: { rightArm: pass, leftArm: release < 1 ? mixLimb({ to: bale }, hang, release) : hang, torso: bow }, face: happy ? 'joy' : 'strain', carry: null, bale }
}

/** やねの てっぺんに 小鳥が とんできて とまる(にぎやかし) */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.8, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.abs(wave(t, 0.9)) * 0.8 : 0
  return <Bird x={125 - arrive * 73} y={4 + arrive * 5.6 - Math.sin(arrive * Math.PI) * 6 - hop} t={t} flying={!landed} size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const farmer = farmerAt(t)
  const head = personRig(farmer).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const { carry, bale, face, ...place } = farmer
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[92, 15, 0.8]]} />
        <Storehouse t={t} />
        <Rake t={t} />
        <Sparrow t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.1)}>
          <Person {...place} look={{ ...LOOKS.elder, hat: 'straw' }} face={face} held={carry ? <Bale x={carry[0]} y={carry[1]} /> : undefined} />
          {bale && <Bale x={bale[0]} y={bale[1]} />}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, BACK + 0.4, PUT + 0.5, 0.2)} />
          <Hearts t={t} x={head[0] - 4} y={head[1] - 12} show={during(t, PUT + 1.1, INK - 0.1, 0.25)} />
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
    { at: 0, label: 'くらが たつ', sound: 'pop' },
    { at: ENTER, label: 'のうかの ひとが やってくる' },
    { at: OPEN, label: 'とびらを ひく', sound: 'pop' },
    { at: BACK, label: '米だわらを かついで もってくる' },
    { at: PUT, label: 'よいしょ と しまう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '倉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
