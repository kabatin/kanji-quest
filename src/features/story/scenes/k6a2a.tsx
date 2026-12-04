/*
 * 横(よこ): 夕ぐれ、風で ガタガタ ゆれる 門に、木の ぼうを 横に わたして しめる。
 *
 * ほね(画と絵の対応)
 *   木(き)
 *   1〜4画目   … 左に 立つ 木。1画目 = よこの えだ、2画目 = みき、3・4画目 = 下に ひろがる 大きな えだ
 *   黄(おう)
 *   5画目     … 門の うえの はり(かもい)
 *   6・7画目   … 門の やねを ささえる みじかい はしら(かわらの したの つなぎ)
 *   8画目     … 門に わたす 木の ぼう(かんぬき)。さいごに 横に わたった しゅんかん
 *   9〜15画目  … 門の とびら(わく・おび・あしの ような 下の かざり)。字の下の ほうは とびらの 面
 *
 * ながれ
 *   木が そだち、門が 立つ → 夕ぐれの 風で とびらが ガタガタ ゆれる
 *   → こまった 子が 木の ぼうを かかえて あるいてくる(小鳥は にげる)
 *   → 門の まえで むきを かえ、ぐっと ぼうを もちあげて 横に わたす
 *   → とびらが ぴたっと とまり、にっこり → ほね が ひかって、絵が うすくなり、字「横」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, shade, Sweat, turnAround, walk, Wind, type PersonPose } from '../sceneFigures'

const CHAR = '横'

/** くぎり の時間(秒) */
const GUST = 0.9
const WALK = 1.3
const TURN = 3.5
const LIFT = 3.9
const PLACE = 5.0
const INK = 7.6
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
/** 門の まんなか。子は ここで 門に むかう */
const GATE_X = 72
/** ぼうの 長さ・太さ と、わたした ときの たかさ(8画目の たかさ) */
const BAR_LEN = 46
const BAR_W = 3.4
const BAR_Y_FINAL = 41
const CARRY_Y = 69
const HEIGHT = 51

const WOOD = '#b98a5a'
const WOOD_DARK = shade(WOOD, 0.75)
const DOOR = '#a9714a'
const IRON = '#5b5560'

/** 左の 木(1〜4画目) */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="30" cy="97.6" rx={16 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[32, 96]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={8.4} />
      </Layer>
      <Layer scale={boughs} origin={[32, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.4 : 5} />
        ))}
      </Layer>
      <Canopy x={30} y={11} r={21} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** とびらの 1まい。hinge が じく(はしら がわ)。width は とびらの はば */
function DoorLeaf({ x, width, shake }: { readonly x: number; readonly width: number; readonly shake: number }) {
  const left = Math.min(x, x + width)
  const w = Math.abs(width)
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={left} y="28" width={w} height={69} fill={DOOR} />
      {[0.33, 0.66].map((k) => (
        <path key={k} d={`M${left + w * k} 28 V97`} stroke={shade(DOOR, 0.82)} strokeWidth="0.8" />
      ))}
      <rect x={left} y="62" width={w} height="2.6" fill={shade(DOOR, 0.82)} />
    </g>
  )
}

/** 門: はしら 2本・やね・とびら 2まい・ぼうを うける かなぐ */
function Gate({ shake }: { readonly shake: number }) {
  return (
    <>
      {/* ゆれて すきまが できても 背景が すけない ように、とびらの うしろに 暗い 面 */}
      <rect x="52" y="28" width="40" height="69" fill={shade(DOOR, 0.45)} />
      <DoorLeaf x={52} width={20} shake={shake} />
      <DoorLeaf x={92} width={-20} shake={-shake} />
      <rect x="46" y="22" width="7" height="75" rx="1.2" fill={shade(DOOR, 0.7)} />
      <rect x="92" y="22" width="7" height="75" rx="1.2" fill={shade(DOOR, 0.7)} />
      {/* かもい(5画目)と、その上の かわら やね */}
      <rect x="44" y="22" width="57" height="5.4" rx="1.4" fill={shade(DOOR, 0.6)} />
      <path d="M42 22 L54 11 H91 L103 22 Z" fill="#7a8794" />
      <path d="M45 22 L55.5 13 H89.5 L100 22" fill="none" stroke="#9aa7b3" strokeWidth="1.2" strokeLinejoin="round" />
      {/* ぼうを うける かなぐ(8画目の たかさ) */}
      {[44.5, 95.5].map((x) => (
        <g key={x}>
          <rect x={x} y={BAR_Y_FINAL - 3.6} width="6.4" height="7.2" rx="1.2" fill={IRON} />
          <rect x={x + 1.4} y={BAR_Y_FINAL - 1.7} width="3.6" height="3.4" rx="0.8" fill="#2f2b33" />
        </g>
      ))}
    </>
  )
}

/** 木の ぼう。中心 (cx, cy)。よこ向き */
function Bar({ cx, cy }: { readonly cx: number; readonly cy: number }) {
  return (
    <g>
      <rect x={cx - BAR_LEN / 2} y={cy - BAR_W / 2} width={BAR_LEN} height={BAR_W} rx={BAR_W / 2} fill={WOOD} />
      <rect x={cx - BAR_LEN / 2 + 2} y={cy + 0.2} width={BAR_LEN - 4} height={BAR_W / 2 - 0.2} rx="0.8" fill={WOOD_DARK} opacity="0.6" />
      <ellipse cx={cx + BAR_LEN / 2 - 0.6} cy={cy} rx="0.9" ry={BAR_W / 2 - 0.2} fill={shade(WOOD, 0.6)} />
    </g>
  )
}

/** 風 に ゆれる とびら。ふきはじめ と ふきおわり だけ ゆれる */
function shakeAt(t: number): number {
  const gust = during(t, GUST, LIFT + 0.4, 0.3)
  return gust * wave(t, 0.16) * 0.9
}

/** 子の ようす。あるき → むきを かえる → ぼうを もちあげる → わたして おろす */
function kidAt(t: number) {
  const w = walk(t, { from: -32, to: GATE_X, start: WALK, end: TURN - 0.1, build: 'teen', height: HEIGHT, armSwing: 12 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const front = t >= TURN
  // ぼうの たかさ と 中心: あるく ときは むねの たかさ、むきを かえて もちあげ、かなぐ に はめる
  const lift = span(t, LIFT, PLACE - 0.5, easeInOut)
  const seat = span(t, PLACE - 0.5, PLACE, easeOut)
  const cy = mix(t, LIFT, PLACE - 0.5, CARRY_Y, BAR_Y_FINAL + 2.2, easeInOut) - seat * 2.2
  const slide = span(t, TURN, TURN + 0.5, easeInOut)
  const cx = t < TURN ? w.x + 4 : GATE_X + 4 * (1 - slide)
  const half = front ? 9 : 3
  const left = [cx - (front ? -half : -2.5), cy + 1.6] as const // 左手(正面では 画面の みぎ)
  const right = [cx + (front ? -half : 3.5), cy + 1.6] as const // 右手(正面では 画面の ひだり)
  const drop = span(t, PLACE + 0.1, PLACE + 0.7, easeInOut)
  const hang = { swing: 4, bend: 10 }
  const holding = t < PLACE
  const pose: PersonPose = {
    ...(front ? {} : w.pose),
    leftArm: holding ? { to: [left[0], left[1]] } : mixLimb({ to: [left[0], left[1]] }, hang, drop),
    rightArm: holding ? { to: [right[0], right[1]] } : mixLimb({ to: [right[0], right[1]] }, hang, drop),
    torso: front ? 0 : 5,
    head: front ? -lift * 6 : 5,
  }
  const face = t < LIFT ? 'worried' : t < PLACE ? 'strain' : t < PLACE + 1.0 ? 'smile' : 'joy'
  const hop = Math.max(0, Math.sin(span(t, PLACE + 1.1, PLACE + 1.7) * Math.PI)) * 3
  return { w, turn: front ? turn : {}, pose, face, cx, cy, holding, hop } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const kid = kidAt(t)
  const shake = t < PLACE - 0.3 ? shakeAt(t) : 0
  const rig = personRig({ ...kid.w, ...kid.turn, y: GROUND, build: 'teen', height: HEIGHT, pose: kid.pose })
  const head = rig.world.head
  const flyAway = span(t, GUST + 0.2, GUST + 1.6, easeOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 5, 0.1, 1)} sun={[88, 66]} />
        <Tree t={t} />
        <Layer opacity={span(t, 0.2, 0.7)}>
          <Gate shake={shake} />
          {/* 小鳥は かもい に とまって いて、風と ガタガタ に びっくりして とんで いく */}
          {flyAway < 1 && <Bird x={72 + flyAway * 40} y={19.4 - flyAway * 14 - Math.sin(flyAway * Math.PI) * 4} t={t} flying={flyAway > 0.02} facing="right" />}
          <Wind t={t} x={4} y={52} show={during(t, GUST, LIFT + 0.3, 0.4) * 0.9} reach={42} />
          {!kid.holding && <Bar cx={GATE_X} cy={BAR_Y_FINAL} />}
        </Layer>
        <Person
          {...kid.w}
          {...kid.turn}
          y={GROUND - kid.hop}
          build="teen"
          height={HEIGHT}
          look={LOOKS.student}
          pose={kid.pose}
          face={kid.face}
          held={kid.holding && t >= WALK - 0.6 ? <Bar cx={kid.cx} cy={kid.cy} /> : undefined}
        />
        <Notice x={head[0]} y={head[1]} r={5} show={during(t, GUST + 0.1, GUST + 0.9, 0.2)} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, LIFT + 0.2, PLACE - 0.1, 0.2)} />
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
    { at: 0, label: '木が そだち、門が 立つ', sound: 'pop' },
    { at: GUST, label: '夕ぐれの 風で とびらが ガタガタ ゆれる' },
    { at: WALK, label: '木の ぼうを かかえた 子が あるいてくる' },
    { at: LIFT, label: 'ぐっと もちあげる', sound: 'pop' },
    { at: PLACE, label: 'ぼうを 横に わたして、門を しめる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '横 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
