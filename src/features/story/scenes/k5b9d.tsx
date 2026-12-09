/*
 * 宝(たから): 子どもが ひろった きらきらの 玉を、やねの ある 家の はこに だいじに しまう。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)    … やねから つきでた えんとつ
 *   2画目(ノ)    … やねの 左がわの ひさし
 *   3画目(わ)    … やねの 大きな いた(右へ むかって 少し あがる)
 *   4画目(一)    … やねの 下を わたる はり
 *   5画目(丨)    … 玉を のせる だいの まんなかの あし
 *   6画目(一)    … だいの 天ばん(はこ は この 上に のる)
 *   7画目(一)    … 家の ゆか
 *   8画目(丶)    … はこの なかで ひかる 玉の きらめき(さいごに ぽんと うかぶ)
 *
 * ながれ
 *   やねの ある 家が できる → 子どもが 玉を 両手で だいじそうに もって あるいてくる
 *   → 玉を ながめて にっこり → やねの 上に カラスが きて、ねらっている(子どもは しんぱい)
 *   → 玉を はこに そっと いれる → ふたを ぱたんと しめて ほっと する(カラスは あきらめて とんでいく)
 *   → ほね が ひかり、絵が うすくなって 字「宝」が のこる
 *
 * 人は Person、あるきは walk。うでは 玉の ところへ 手先(to)を わたす。はこ・玉・カラス・えんとつ は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, Sigh, shade, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '宝'

/** くぎり の時間(秒) */
const BUILD = 1.0
const WALK_END = 3.0
const CROW_IN = 3.5
const GIVE = 4.3
const DROP = 5.0
const CLOSE = 5.5
const CLOSED = 6.0
const INK = 7.3
const DONE = 10.3
const DURATION = 11

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** ゆかの うえ の 高さ と 子どもの 場所 */
const FLOOR = 88.3
const KID_X = 28
const KID_HEIGHT = 44
/** だいの 天ばん の 上(6画目)に はこを おく */
const TABLE_TOP = 64
/** はこ: 左はし・右はし(ちょうつがい は 右)・ふたを あけた かく度 */
const BOX_L = 37
const BOX_R = 51
const BOX_H = 7.5
const LID_OPEN = 62
const LID_LEN = BOX_R - BOX_L

const WOOD = PALETTE.bark
const WOOD_DARK = PALETTE.barkDark
const ROOF_DARK = shade(PALETTE.roof, 0.78)
const GEM = '#6fd8f5'
const GEM_DARK = '#35a8dc'
const GEM_LIGHT = '#e6fbff'
const CROW = '#4a4a5c'
const CROW_DARK = '#2e2e3b'

/* ───── 家(まえが あいている) ───── */

function House({ t }: SceneProps) {
  // ゆか・かべ・はしら が 下から たち、さいごに やね が 上から ぽん と のる
  const posts = span(t, 0, 0.5, backOut)
  const roofDrop = mix(t, 0.3, 0.85, -22, 0, backOut)
  const roofIn = span(t, 0.3, 0.5)
  const smoke = span(t, BUILD, BUILD + 0.3)
  return (
    <>
      <Layer scaleY={posts} origin={[54.5, 90]}>
        <rect x="22" y="28" width="64" height="61.5" fill="#fbe3b8" />
        <rect x="22" y="28" width="64" height="9" fill="#e9cc9c" />
        <rect x="21" y="30" width="3.4" height="59.5" rx="0.8" fill={WOOD} />
        <rect x="83.6" y="30" width="3.4" height="59.5" rx="0.8" fill={WOOD} />
        {/* 7画目: ゆか */}
        <Bone char={CHAR} n={7} color={WOOD_DARK} width={5.4} />
        <Bone char={CHAR} n={7} color={WOOD} width={3.6} />
      </Layer>
      <Layer opacity={span(t, 0.4, 0.8)}>
        {/* 4画目: はり */}
        <Bone char={CHAR} n={4} color={WOOD_DARK} width={3} />
      </Layer>
      <Layer y={roofDrop} opacity={roofIn}>
        {/* 1画目: えんとつ(やねの うしろ から) */}
        <Bone char={CHAR} n={1} color="#b9684f" width={6.4} />
        <rect x="49" y="11.4" width="7.6" height="2.4" rx="0.8" fill="#8f4a38" />
        {/* 2画目: ひさし、3画目: やねの いた */}
        <Bone char={CHAR} n={2} color={ROOF_DARK} width={5.2} />
        <Bone char={CHAR} n={3} color={ROOF_DARK} width={9} />
        <Bone char={CHAR} n={3} color={PALETTE.roof} width={6.6} />
        <Bone char={CHAR} n={2} color={PALETTE.roof} width={3.6} />
      </Layer>
      <Smoke t={t} grow={smoke} />
    </>
  )
}

/** えんとつの けむり。ふわふわ のぼる */
function Smoke({ t, grow }: { readonly t: number; readonly grow: number }) {
  if (grow <= 0) return null
  return (
    <>
      {[0, 0.5].map((offset) => {
        const p = ((t * 0.5 + offset) % 1)
        return <circle key={offset} cx={53 + Math.sin(p * 6) * 1.6 + p * 5} cy={10 - p * 9} r={1.4 + p * 1.8} fill="#ffffff" opacity={0.85 * (1 - p) * grow} />
      })}
    </>
  )
}

/* ───── だい と はこ ───── */

/** はこの ふたの さき(ちょうつがい を じくに まわった ところ)。子どもの 手が ここへ のびる */
function lidTip(angle: number): Pt {
  const a = (angle * Math.PI) / 180
  const dx = -LID_LEN
  const dy = -1.5
  return [BOX_R + dx * Math.cos(a) - dy * Math.sin(a), TABLE_TOP - BOX_H + dx * Math.sin(a) + dy * Math.cos(a)]
}

/** ふたの かく度: はじめ あいている → CLOSE から しまる */
const lidAngle = (t: number): number => LID_OPEN * (1 - span(t, CLOSE, CLOSED, easeInOut))

function Table({ t }: SceneProps) {
  const pop = span(t, 0.55, 0.95, backOut)
  return (
    <Layer scale={pop} origin={[54.6, 90]}>
      {/* 5画目: だいの あし(てんばんの 下だけ) */}
      <ellipse cx="54.6" cy="89.4" rx="9" ry="1.8" fill={WOOD_DARK} />
      <Bone char={CHAR} n={5} color={WOOD_DARK} width={5} from={0.43} />
      <Bone char={CHAR} n={5} color={WOOD} width={3.2} from={0.43} />
      {/* 6画目: てんばん */}
      <Bone char={CHAR} n={6} color={WOOD_DARK} width={4.6} />
      <Bone char={CHAR} n={6} color={WOOD} width={3} />
    </Layer>
  )
}

/** はこ の なかみ(奥の かべ、玉)は 玉 のあとに 前の かべを かさねる */
function Chest({ t, gem }: { readonly t: number; readonly gem: Pt | null }) {
  const pop = span(t, 0.7, 1.05, backOut)
  const angle = lidAngle(t)
  const top = TABLE_TOP - BOX_H
  const closedGlow = during(t, CLOSED - 0.1, CLOSED + 1.1, 0.3)
  return (
    <Layer scale={pop} origin={[(BOX_L + BOX_R) / 2, TABLE_TOP]}>
      {/* 奥の かべ と ふたの うら */}
      <rect x={BOX_L} y={top} width={BOX_R - BOX_L} height={BOX_H} rx="1.2" fill="#6e4023" />
      {angle > 1 && (
        <Layer rotate={angle} origin={[BOX_R, top]}>
          <rect x={BOX_L} y={top - 4.4} width={LID_LEN} height={4.4} rx="1.6" fill="#a8683a" />
        </Layer>
      )}
      {gem && <Gem x={gem[0]} y={gem[1]} size={3.2} t={t} />}
      {/* 手前の かべ */}
      <rect x={BOX_L} y={top + 2.2} width={BOX_R - BOX_L} height={BOX_H - 2.2} rx="1.2" fill="#c07a46" />
      <rect x={BOX_L} y={top + 2.2} width={BOX_R - BOX_L} height="1.4" fill="#e4a56c" />
      <rect x={BOX_L + 1.6} y={top + 2.2} width="1.6" height={BOX_H - 2.2} fill="#8f5a32" />
      <rect x={BOX_R - 3.2} y={top + 2.2} width="1.6" height={BOX_H - 2.2} fill="#8f5a32" />
      {angle <= 1 && (
        <>
          <rect x={BOX_L} y={top - 3.4} width={BOX_R - BOX_L} height="3.8" rx="1.6" fill="#d98f55" />
          <rect x={BOX_L} y={top - 3.4} width={BOX_R - BOX_L} height="1.1" rx="0.6" fill="#f0b680" />
          <rect x={(BOX_L + BOX_R) / 2 - 1.2} y={top - 1} width="2.4" height="2.8" rx="0.6" fill={PALETTE.sun} />
        </>
      )}
      {closedGlow > 0 && <ellipse cx={(BOX_L + BOX_R) / 2} cy={top - 1} rx={9 * closedGlow + 2} ry={3 * closedGlow + 1} fill="#fff6c8" opacity={0.45 * closedGlow} />}
    </Layer>
  )
}

/* ───── 玉 ───── */

/** きらきら ひかる 玉(ひし形に 切った ほうせき) */
function Gem({ x, y, size, t }: { readonly x: number; readonly y: number; readonly size: number; readonly t: number }) {
  const s = size
  const shine = 0.5 + 0.5 * wave(t, 0.9)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={s * 1.9} fill="#fff6c8" opacity={0.28 + 0.2 * shine} />
      <path d={`M${-s} ${-s * 0.35} L${-s * 0.55} ${-s * 0.95} L${s * 0.55} ${-s * 0.95} L${s} ${-s * 0.35} L0 ${s * 1.05} Z`} fill={GEM} />
      <path d={`M${-s} ${-s * 0.35} L${s} ${-s * 0.35} L0 ${s * 1.05} Z`} fill={GEM_DARK} />
      <path d={`M${-s * 0.55} ${-s * 0.95} L${-s * 0.2} ${-s * 0.35} L${-s * 0.1} ${-s * 0.95} Z`} fill={GEM_LIGHT} opacity="0.9" />
    </g>
  )
}

/** 玉の まわりで ときどき ぴかっと ひかる 星 */
function Twinkle({ x, y, k }: { readonly x: number; readonly y: number; readonly k: number }) {
  if (k <= 0) return null
  const r = 3.4 * k
  return <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill="#fffbe0" />
}

/* ───── 子ども ───── */

/** 玉を もつ 手の 高さ(むねの すこし 下) */
const CARRY_Y = 64
/** はこの 上、玉を おとす 場所 */
const ABOVE_BOX: Pt = [(BOX_L + BOX_R) / 2 - 0.5, TABLE_TOP - BOX_H - 9]
const INSIDE_BOX: Pt = [(BOX_L + BOX_R) / 2 - 0.5, TABLE_TOP - 3.2]

/** 玉の 場所(子どもの 手の 上)。あるく ・ながめる → はこの 上へ → おとす */
function gemAt(t: number, kidX: number): Pt {
  const carry: Pt = [kidX + 9.5, CARRY_Y - 2.4]
  const lifted: Pt = [kidX + 9.5, CARRY_Y - 6]
  const hold = lerpPt(carry, lifted, during(t, WALK_END, CROW_IN, 0.4))
  const toBox = lerpPt(hold, ABOVE_BOX, span(t, GIVE, DROP - 0.15, easeInOut))
  return lerpPt(toBox, INSIDE_BOX, span(t, DROP - 0.15, DROP + 0.2, easeIn))
}
const easeIn = (k: number): number => k * k

function kidAt(t: number): PersonProps & { readonly gem: Pt } {
  const w = walk(t, { from: -14, to: KID_X, start: 0.9, end: WALK_END, build: 'child', height: KID_HEIGHT })
  const gem = gemAt(t, w.x)
  // 玉を もっている あいだ は 両手で 玉の 下。玉を おとした あと は 手を ひく → ふたへ
  const hold: Limb = { to: [gem[0], gem[1] + 2.6] }
  const free: Limb = { swing: 8, bend: 14 }
  const released = span(t, DROP + 0.1, DROP + 0.4)
  const lid: Limb = { to: lidTip(lidAngle(t)) }
  const near = t < DROP ? hold : t < CLOSE - 0.3 ? mixLimb(hold, free, released) : mixLimb(free, lid, span(t, CLOSE - 0.3, CLOSE))
  const afterClose = span(t, CLOSED, CLOSED + 0.45)
  const nearArm = mixLimb(near, free, afterClose)
  const farArm = t < DROP ? hold : mixLimb(hold, free, released)
  const looking = during(t, WALK_END, CROW_IN + 0.2, 0.2)
  const worry = during(t, CROW_IN + 0.1, DROP - 0.1, 0.15)
  const face = worry > 0.5 ? 'worried' : t >= CLOSED + 0.3 ? 'joy' : t >= CLOSED - 0.2 ? 'smile' : looking > 0.5 || t < WALK_END ? 'smile' : 'normal'
  const bend = mix(t, GIVE, DROP, 0, 11, easeInOut) * (1 - span(t, CLOSED, CLOSED + 0.4))
  const walking = t < WALK_END
  return {
    ...w,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    // 玉を 見る → カラスを ちらっと 見あげる → はこを 見る
    gazeY: t < CROW_IN ? 0.8 : worry > 0.1 ? -0.7 : 0.8,
    pose: { ...(walking ? w.pose : {}), leftArm: nearArm, rightArm: farArm, torso: bend, head: t < CROW_IN ? 5 : worry > 0.1 ? -10 : 8 },
    gem,
  }
}

/* ───── カラス ───── */

/** やねの 上に とまって 玉を ねらい、子どもが しまうと あきらめて とんでいく */
function Crow({ t }: SceneProps) {
  const arrive = span(t, CROW_IN, CROW_IN + 0.7, easeOut)
  const leave = span(t, CLOSED, CLOSED + 0.9, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [74, 21.5]
  const x = arrive < 1 ? lerp(120, perch[0], arrive) : lerp(perch[0], 124, leave)
  const y = arrive < 1 ? lerp(2, perch[1], arrive) - Math.sin(arrive * Math.PI) * 5 : lerp(perch[1], -4, leave)
  const flying = arrive < 1 || leave > 0
  const hop = flying ? 0 : Math.max(0, wave(t, 1.3)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} size={1.35} color={CROW} dark={CROW_DARK} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const inBox = t >= DROP + 0.05
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const twinkle = Math.max(0, wave(t, 1.4)) * span(t, GIVE - 0.6, DROP)
  const tw = during(t, WALK_END + 0.1, CROW_IN, 0.25)
  const gemShown = !inBox
  // 8画目: はこ の なかの 玉の きらめき(字の 点の ところ)
  const spark = during(t, CLOSED + 0.15, INK + 1, 0.35)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <House t={t} />
        <Table t={t} />
        <Layer opacity={span(t, 0.8, 1)}>
          <Person {...kid} />
        </Layer>
        <Chest t={t} gem={inBox ? INSIDE_BOX : null} />
        {gemShown && t >= 0.9 && <Gem x={kid.gem[0]} y={kid.gem[1]} size={3.4} t={t} />}
        <Twinkle x={kid.gem[0] + 4} y={kid.gem[1] - 4} k={gemShown ? Math.max(tw, twinkle * 0.6) : 0} />
        <Crow t={t} />
        <Sigh x={KID_X + 6} y={FLOOR - KID_HEIGHT - 1} p={span(t, CLOSED + 0.1, CLOSED + 0.7, easeOut)} show={during(t, CLOSED + 0.1, CLOSED + 0.7, 0.15)} />
        <Hearts t={t} x={KID_X + 8} y={FLOOR - KID_HEIGHT - 7} show={during(t, CLOSED + 0.6, INK - 0.2, 0.25)} />
        <Twinkle x={78} y={78} k={spark} />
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
    { at: 0, label: 'やねの ある 家が できる', sound: 'pop' },
    { at: 0.9, label: '子どもが 玉を だいじに もって くる' },
    { at: CROW_IN, label: 'カラスが 玉を ねらっている', sound: 'pop' },
    { at: GIVE, label: 'そっと はこへ しまう' },
    { at: CLOSE, label: 'ふたを しめて ほっと する', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宝 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
