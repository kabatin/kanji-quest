/*
 * 逆(ぎゃく): みちで 子どもが くるっと さかだち。あたまが した、あしが うえ。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … さかだちで ぱたぱた ひらく 2本の あし(うえ)
 *   3画目(一)  … こしの あたり(あしの つけね)
 *   4・5画目   … むねと うで の あたり
 *   6画目(丨)  … さかさに なった からだ。あたま(した)から あし(うえ)まで
 *   7〜9画目(辶) … 子が あるいてきた みち(7・8 は みちの はじまり、9 は のびる みち)
 *   (絵は 子が ひっくりかえる ところ を 見せる。字の 画との ずれは だいたい の 場所で よい)
 *
 * ながれ
 *   子が みちを あるいてくる → 「あっ いいこと おもいついた」→ りょうてを あげて
 *   とんで くるっと まわり、さかだち → あたまが した、あしが うえ。ゆらゆら わらう
 *   → 小鳥が 首を かしげて 見に くる → ほね が ひかって、絵が うすくなり、字「逆」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type PersonPose } from '../sceneFigures'

const CHAR = '逆'

/** くぎり の時間(秒) */
const WALK_START = 0.5
const WALK_END = 2.5
/** 「はっ」と おもいつく */
const IDEA = 2.5
/** りょうてを あげる */
const RAISE = 3.1
/** とんで くるっと まわる */
const FLIP_START = 3.5
const FLIP_END = 4.4
/** さかだちで ゆらゆら */
const INK = 6.8
const DONE = 9.4
const DURATION = 10.2

/** みち(地面) の たかさ。足もと が この y */
const GROUND = 94
/** さかだち の 場所(からだ が 6画目に のる あたり) */
const STAND_X = 61
const HEIGHT = 44
/** まわる じく の y。足もと(GROUND)と ひっくりかえった あし(ここ)の まんなか */
const PIVOT_Y = 70
const ROAD_TOP = 88
/** さかだち で 手が 地面に つく y */
const HAND_GROUND = 93

/** みち。よこに ひろがる ふつうの みち(辶 の イメージ) */
function Road({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <Layer scaleX={grow} origin={[0, ROAD_TOP]}>
      <rect x="-2" y={ROAD_TOP} width="113" height={109 - ROAD_TOP} fill={PALETTE.path} />
      <path d={`M-2 ${ROAD_TOP + 0.4} H111`} stroke="#ffffff" strokeWidth="0.8" opacity="0.5" fill="none" />
      <path d="M8 98 h7 M30 99 h7 M72 98.5 h7 M96 99 h7" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
    </Layer>
  )
}

/** 子ども の 場所と かっこう。まわる 角度 と とびあがる 高さ も 返す */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: STAND_X, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT, armSwing: 26 })
  const raise = span(t, RAISE, FLIP_START, easeInOut)
  // まわり は ぐるっと 1回。あし が さき に 上がるように おわりを ゆっくり
  const spinP = span(t, FLIP_START + 0.05, FLIP_END, easeInOut)
  const spin = spinP * 180
  // 手 が 地面に とどくように、まわる ほど からだ ぜんたい を 上へ もちあげる
  const handY = personRig({ ...w, y: GROUND, pose: { rightArm: { swing: 150, bend: 0 } } }).world.arms.right.end[1]
  const lift = 2 * PIVOT_Y - handY - HAND_GROUND
  const flying = Math.sin(span(t, FLIP_START, FLIP_END) * Math.PI)
  const upside = t >= FLIP_END
  const wobble = upside ? wave(t - FLIP_END, 1.5) : 0
  // うで: 気を つけ → あたまの 上へ(ばんざい)。さかだちで ゆびさき が 地面に つく
  const arms = mixLimb({ swing: 4, bend: 6 }, { swing: 150, bend: 0 }, raise)
  // あし: さかだち の とちゅうで ぱたぱた ひらく(あたまの うしろ へ たたまれず、V の じ)
  const open = span(t, FLIP_END - 0.1, FLIP_END + 0.5, backOut)
  const flap = upside ? wave(t - FLIP_END, 0.9) * 5 : 0
  const legs = open > 0
  const pose: PersonPose = {
    ...w.pose,
    ...(raise > 0 ? { leftArm: arms, rightArm: arms } : {}),
    ...(legs
      ? {
          leftLeg: mixLimb({ swing: 0, bend: 0 }, { swing: 22 + flap, bend: 0 }, Math.min(1, open)),
          rightLeg: mixLimb({ swing: 0, bend: 0 }, { swing: -14 - flap, bend: 0 }, Math.min(1, open)),
        }
      : {}),
    torso: t < WALK_END ? 4 : 0,
    head: t < WALK_END ? 4 : 0,
  }
  const face = t < IDEA ? 'smile' : t < RAISE ? 'surprised' : upside ? 'joy' : 'smile'
  return { w, pose, face, spin, hop: flying * 9 + lift * spinP, wobble, upside } as const
}

/** さかだち の ゆらゆら。手(地面)を じく に かるく ゆれる */
function Kid({ t }: SceneProps) {
  const k = kidAt(t)
  const wob = k.wobble * 3.2
  return (
    <Layer rotate={wob} origin={[STAND_X, 91]}>
      {k.spin > 0 && <ellipse cx={STAND_X} cy={HAND_GROUND + 0.5} rx={9 * span(t, FLIP_START + 0.3, FLIP_END)} ry="2.2" fill="#000000" opacity="0.12" />}
      <Layer y={-k.hop} rotate={k.spin} origin={[STAND_X, PIVOT_Y]}>
        <Person {...k.w} y={GROUND} look={LOOKS.boy} pose={k.pose} face={k.face} shadow={k.spin === 0} />
      </Layer>
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const k = kidAt(t)
  const head = personRig({ ...k.w, y: GROUND, pose: k.pose }).world.head
  const landed = span(t, FLIP_END - 0.15, FLIP_END + 0.5)
  // 小鳥: ひっくりかえった 子を 見に とんでくる。とまって 首を かしげる
  const arrive = span(t, 5.0, 5.9, easeOut)
  const landedBird = arrive >= 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Road t={t} />
        <Kid t={t} />
        <Notice x={head[0] + 4} y={head[1] - 12} r={5} show={during(t, IDEA, RAISE, 0.15)} />
        <Dust x={STAND_X - 9} y={GROUND + 2} p={landed} reach={11} />
        {arrive > 0 && (
          <Bird
            x={118 - arrive * 34}
            y={10 + arrive * 76 - Math.sin(arrive * Math.PI) * 14 - (landedBird ? Math.abs(wave(t, 0.7)) * 0.8 : 0)}
            t={t}
            flying={!landedBird}
            facing="left"
          />
        )}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'みちが のびる', sound: 'pop' },
    { at: WALK_START, label: '子が みちを あるいてくる' },
    { at: IDEA, label: '「あっ いいこと おもいついた」', sound: 'pop' },
    { at: FLIP_START, label: 'くるっと さかだち。あたまが した、あしが うえ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '逆 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
