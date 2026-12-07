/*
 * 機(はたおり機): 女の子が 木で はたおり機を 組んで、ぬのを おる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木)   … 機の 左がわの 木の わく(2 = 大きな はしら、1 = よこ木、3・4 = ななめの ささえ)
 *   5〜7画目(幺)   … 上から たれる 赤い 糸の たば
 *   8〜10画目(幺)  … 上から たれる 青い 糸の たば
 *   11画目         … 糸を くぐらせて おりあがる ぬの
 *   12〜16画目     … 機の 右がわの しかけ(12・13 = あし、14 = 大きな ふみ木、15・16 = ささえ と くい)
 *
 * ながれ
 *   寒そうな 女の子が あるいてくる(ぬのが ほしい)→ 「はっ」と ひらめいて、木を 組みはじめる
 *   → はしら・よこ木・ささえ が たち、糸が たれて、右がわの しかけも できる
 *   → 女の子が 糸の あいだに 手を くぐらせ、ぬのが おりあがる(カタン コトン)
 *   → ぬのを おえて にっこり → ほね が ひかって、絵が うすくなり、字「機」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。糸を おる うで は { to, depth } で まえへ のばす。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, turnAround, walk, type Limb } from '../sceneFigures'

const CHAR = '機'

/** くぎり の時間(秒) */
const ARRIVE = 1.5
const TURN = 1.6
const IDEA = 2.0
const FRAME = 2.4
const THREADS = 4.1
const RIGHT = 4.9
const WEAVE = 5.6
const WEAVE_END = 8.1
const INK = 8.4
const DONE = 11.3
const DURATION = 11.8

const GROUND = 96
const GIRL_X = 68
const GIRL_HEIGHT = 44

/** 糸と ぬの の 色 */
const THREAD_RED = '#e8645a'
const THREAD_BLUE = '#4f9be0'
const CLOTH = '#fbf1d6'
const CLOTH_STRIPE = '#f2b8a8'
const WOOD_RIGHT = '#b88556'

/** 糸を おる ときの 手の 高さ(11画目の ぬの の すぐ 下) */
const HAND_Y = 63

/** 木の わく。画 ごとに じゅんばんに 立ちあがる(わけ: 女の子が 手を さして くむ) */
function LeftFrame({ t }: SceneProps) {
  const post = span(t, FRAME, FRAME + 0.5, backOut)
  const beam = span(t, FRAME + 0.4, FRAME + 0.8, easeOut)
  const brace3 = span(t, FRAME + 0.7, FRAME + 1.1, easeOut)
  const brace4 = span(t, FRAME + 0.95, FRAME + 1.3, backOut)
  return (
    <>
      <ellipse cx="27" cy="98" rx={10 * Math.min(1, post)} ry="2.2" fill="#000000" opacity="0.1" />
      {post > 0 && <Bone char={CHAR} n={2} color={PALETTE.bark} width={6.4} from={0} to={Math.min(1, post)} />}
      {beam > 0 && <Bone char={CHAR} n={1} color={PALETTE.bark} width={5.4} to={beam} />}
      {brace3 > 0 && <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.6} to={brace3} />}
      {brace4 > 0 && <Bone char={CHAR} n={4} color={PALETTE.bark} width={4.2} to={Math.min(1, brace4)} />}
    </>
  )
}

/** 右がわの しかけ(あし・ふみ木・ささえ)。ぽん ぽん と 組まれる */
function RightFrame({ t }: SceneProps) {
  const legs = span(t, RIGHT, RIGHT + 0.4, easeOut)
  const lever = span(t, RIGHT + 0.2, RIGHT + 0.7, easeOut)
  const brace = span(t, RIGHT + 0.5, RIGHT + 0.9, easeOut)
  const peg = span(t, RIGHT + 0.7, RIGHT + 1.0, backOut)
  return (
    <>
      {legs > 0 && (
        <>
          <Bone char={CHAR} n={12} color={WOOD_RIGHT} width={4.6} to={legs} />
          <Bone char={CHAR} n={13} color={WOOD_RIGHT} width={4} to={legs} />
        </>
      )}
      {lever > 0 && <Bone char={CHAR} n={14} color={WOOD_RIGHT} width={5} to={lever} />}
      {brace > 0 && <Bone char={CHAR} n={15} color={WOOD_RIGHT} width={4.4} to={brace} />}
      {peg > 0 && <Bone char={CHAR} n={16} color={WOOD_RIGHT} width={4.2} to={Math.min(1, peg)} />}
    </>
  )
}

/** 上から たれる 糸の たば。ゆっくり のびて、ゆれる */
function Threads({ t }: SceneProps) {
  const sway = wave(t, 1.6) * 0.5
  const grow = (n: number) => span(t, THREADS + n * 0.13, THREADS + 0.5 + n * 0.13, easeOut)
  const rail = span(t, THREADS - 0.3, THREADS + 0.2, easeOut)
  return (
    <>
      {/* 糸を つるす 上の よこ木(はしらの てっぺん から 右へ) */}
      {rail > 0 && <path d={`M25.5 12.5 L${25.5 + 72 * rail} 12.5`} stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" fill="none" />}
    <Layer rotate={sway} origin={[60, 12]}>
      {[5, 6, 7].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={THREAD_RED} width={i === 0 ? 2.8 : 2.4} to={grow(i)} />
      ))}
      {[8, 9, 10].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={THREAD_BLUE} width={i === 0 ? 2.8 : 2.4} to={grow(i + 3)} />
      ))}
    </Layer>
    </>
  )
}

/** 糸を おって できる ぬの。ひだり から 右へ おりあがる(しま もよう つき) */
function Cloth({ t, weave }: SceneProps & { readonly weave: number }) {
  if (weave <= 0) return null
  return (
    <>
      <Bone char={CHAR} n={11} color={CLOTH} width={6.2} to={weave} />
      <Bone char={CHAR} n={11} color={CLOTH_STRIPE} width={1.2} to={weave} />
      <ClothEdge t={t} weave={weave} />
    </>
  )
}

/** ぬの の はしが ちょっと ひらひら する(おり目の 先) */
function ClothEdge({ t, weave }: SceneProps & { readonly weave: number }) {
  if (weave >= 1) return null
  const x = 39.5 + 58.5 * weave
  const y = 64 - 6.7 * weave
  return <circle cx={x} cy={y} r={2 + wave(t, 0.3) * 0.4} fill={CLOTH_STRIPE} />
}

/** 女の子の うで。おる あいだ は、手が 糸の あいだを かわるがわる 通る */
function weaveArms(t: number, x: number): { readonly left: Limb; readonly right: Limb } {
  const k = wave(t, 0.7)
  // 画面の 左が 右手、右が 左手(正面)。手は ぬのの 下で、まえへ のばす
  return {
    right: { to: [x - 5 + k * 3, HAND_Y + Math.abs(k) * 1.2], depth: 7 },
    left: { to: [x + 5 + k * 3, HAND_Y + Math.abs(k) * 1.2], depth: 7 },
  }
}

/** 女の子の ようす(あるく → ふりむく → ひらめく → 組む → おる → にっこり) */
function girlAt(t: number) {
  const walking = walk(t, { from: 128, to: GIRL_X, start: 0.2, end: ARRIVE, build: 'child', height: GIRL_HEIGHT, armSwing: 16 })
  const turn = turnAround(t, TURN, 'left', 'front', 0.3)
  const base = { ...walking, ...(t < TURN ? {} : turn), y: GROUND }
  const weaving = span(t, WEAVE - 0.2, WEAVE + 0.2)
  const cheer = span(t, WEAVE_END, WEAVE_END + 0.4, easeInOut)
  const arms = weaveArms(t, GIRL_X)
  // くむ ときは 右手で 木の ほうを さす(1・2画目の あたり)
  const point = span(t, IDEA + 0.2, FRAME, easeInOut) * (1 - span(t, FRAME + 1.4, FRAME + 1.8))
  const shiver = t < IDEA ? wave(t, 0.14) * 2 : 0
  const cold: Limb = { swing: 24, bend: 62 }
  const idle: Limb = { swing: 6, bend: 8 }
  const resting = mixLimb(cold, idle, span(t, TURN + 0.2, IDEA))
  const raise: Limb = { swing: 150, bend: 20 }
  const rightArm = mixLimb(mixLimb(resting, { to: [44, 52], depth: 6 }, point), arms.right, weaving)
  const leftArm = mixLimb(mixLimb(resting, { to: [44, 52], depth: 6 }, 0), arms.left, weaving)
  const pose =
    t < TURN
      ? { ...walking.pose, rightArm: mixLimb(walking.pose.rightArm ?? idle, cold, span(t, ARRIVE - 0.4, ARRIVE)), leftArm: cold, torso: 4 }
      : {
          rightArm: mixLimb(rightArm, raise, cheer),
          leftArm: mixLimb(leftArm, raise, cheer),
          torso: shiver * 0.3,
          head: mix(t, WEAVE, WEAVE_END, 0, 4) - cheer * 5,
        }
  const face = t < IDEA ? 'sad' : t < WEAVE ? 'surprised' : t < WEAVE_END ? 'smile' : 'joy'
  const settled = t < IDEA ? 'sad' : t < FRAME ? 'surprised' : face
  return { ...base, pose, face: settled as 'sad' | 'surprised' | 'smile' | 'joy', lift: cheer > 0.5 ? Math.abs(wave(t, 0.5)) * 1.5 : 0 }
}

/** おっている あいだの 「カタン コトン」(機の よこの 小さな ゆれの しるし) */
function Clack({ t }: SceneProps) {
  const show = during(t, WEAVE + 0.2, WEAVE_END, 0.25)
  if (show <= 0) return null
  const k = Math.abs(wave(t, 0.7))
  return (
    <g opacity={show * (0.4 + 0.6 * k)} fill="none" stroke="#7a5a3c" strokeWidth="0.9" strokeLinecap="round">
      <path d="M100 66 q3 3 0 6" />
      <path d="M103 64 q4.6 6 0 12" />
      <path d="M5 66 q-3 3 0 6" opacity="0.7" />
    </g>
  )
}

/** うれしい 気もち の 小鳥。ぬの が できる ころ、とんで くる */
function Songbird({ t }: SceneProps) {
  const p = span(t, 6.2, 8.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={120 - p * 150} y={16 + Math.sin(p * Math.PI * 2) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const girl = girlAt(t)
  const head = personRig({ ...girl, build: 'child', height: GIRL_HEIGHT }).world.head
  const weave = span(t, WEAVE, WEAVE_END, easeInOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <LeftFrame t={t} />
        <Threads t={t} />
        <RightFrame t={t} />
        <Cloth t={t} weave={weave} />
        <Songbird t={t} />
        <Person {...girl} build="child" height={GIRL_HEIGHT} look={LOOKS.girl} />
        <Notice x={head[0] + 8} y={head[1] - 8} r={4} show={during(t, IDEA, FRAME + 0.3, 0.15)} dir={1} />
        <Clack t={t} />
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
    { at: 0, label: '寒そうな 女の子が あるいてくる', sound: 'pop' },
    { at: IDEA, label: '「はっ」と ひらめく', sound: 'pop' },
    { at: FRAME, label: '木で はたおり機を 組む' },
    { at: THREADS, label: '糸が たれる' },
    { at: WEAVE, label: 'ぬのを おる カタン コトン', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '機 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
