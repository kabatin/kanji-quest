/*
 * 取(とる): せみの こえを 耳で きいて、手で さっと つかまえる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(耳) … 「みんみん」を きく 子どもの 耳(ひだりがわ)
 *   7・8画目(又) … 木に とまった せみへ のばす 手(みぎがわ)。さっと のばして つかむ
 *   (字に なるとき、耳は ひだり、手は みぎ に そろう。絵は だいたい 同じ 場所・向き)
 *
 * ながれ
 *   木が そだつ → 木の みきで せみが 「みんみん」と なく
 *   → 子どもが あるいてきて、はっ と 立ちどまり、手を 耳に あてて すます
 *   → そっと 木に ちかづき、手を さっと のばして せみを つかまえる
 *   → 手の中の せみを 見て 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「取」が のこる
 *
 * 人は Person。あるきは walk(2回: 入ってくる・そっと ちかづく)。
 * せみ・「みんみん」の ひびき は ここで 描く(虫は まだ 部品が ない)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, LOOKS, mixLimb, Person, personRig, Notice, Tree, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '取'

/** くぎり の時間(秒) */
const WALK_IN = 0.8
const STOP = 2.3
/** 耳に 手を あてて すます */
const LISTEN = 2.6
const LISTEN_END = 4.2
/** そっと ちかづく */
const SNEAK = 4.2
const SNEAK_END = 5.3
/** さっと 手を のばす・つかむ */
const REACH = 5.3
const GRAB = 5.75
/** 手の中の せみを 見て よろこぶ */
const CHEER = 6.5
const INK = 7.4
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
const KID_HEIGHT = 44
const KID_X0 = 33
const KID_X1 = 55
/** 木と せみ */
const TREE_X = 84
const TREE_HEIGHT = 74
/** せみが とまっている 場所(みきの ひだり がわの はし) */
const CICADA: readonly [number, number] = [79.6, 62]
/** 手が せみに とどく 点(手の中に せみが おさまる) */
const GRAB_AT: readonly [number, number] = [CICADA[0] - 1.2, CICADA[1] + 0.5]

const SOUND = '#8a7ad8'
const CICADA_BODY = '#3d3a35'
const CICADA_WING = '#d8eef2'

type Pt = readonly [number, number]

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** せみ。みきに たてに とまる(あたまが 上)。ふるえて なく。つかまれたら ばたばた */
function Cicada({ x, y, t, buzz, struggle = 0 }: { readonly x: number; readonly y: number; readonly t: number; readonly buzz: number; readonly struggle?: number }) {
  const shake = wave(t, 0.07) * 0.35 * buzz + wave(t, 0.05) * 0.8 * struggle
  const flap = 1 + wave(t, 0.06) * 0.12 * (buzz + struggle)
  return (
    <Layer x={x + shake} y={y} rotate={wave(t, 0.09) * 6 * struggle}>
      {/* はね(うしろ) → 体 → あたま → 目 → はね(てまえ) */}
      <ellipse cx="0" cy="1.6" rx="1.7" ry="4.4" fill={CICADA_WING} opacity="0.85" transform="rotate(-10 0 1.6)" />
      <ellipse cx="0" cy="0" rx="1.9" ry="3.4" fill={CICADA_BODY} />
      <ellipse cx="0" cy="-3.8" rx="2.3" ry="1.3" fill={CICADA_BODY} />
      <circle cx="-1.6" cy="-3.9" r="0.7" fill="#6aa86c" />
      <circle cx="1.6" cy="-3.9" r="0.7" fill="#6aa86c" />
      <ellipse cx="1.3" cy="1.4" rx={1.5 * flap} ry="4.2" fill={CICADA_WING} opacity="0.8" transform="rotate(8 1.3 1.4)" />
    </Layer>
  )
}

/** 「みんみん」の ひびき。せみ から ひだりへ ひろがる 弧が 3本 つぎつぎ ひろがる */
function Sound({ t, show }: { readonly t: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke={SOUND} strokeWidth="0.9" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (((t * 1.5 + i / 3) % 1) + 1) % 1
        const r = 3 + p * 12
        const a = (38 * Math.PI) / 180
        const [cx, cy] = CICADA
        return <path key={i} opacity={Math.sin(p * Math.PI)} d={`M${(cx - Math.cos(a) * r).toFixed(2)} ${(cy - Math.sin(a) * r).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${(cx - Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`} />
      })}
    </g>
  )
}

/** 耳に 手を そえる(ひじを まえに あげ、手首を 耳の よこへ) */
const EAR_CUP: Limb = { swing: 105, bend: 125 }

/** 手を のばす まえに、うでを すこし うしろへ ひく(ため) */
const WIND_UP: Limb = { swing: -12, bend: 30 }

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const first = walk(t, { from: -8, to: KID_X0, start: WALK_IN, end: STOP, build: 'child', height: KID_HEIGHT })
  const second = walk(t, { from: KID_X0, to: KID_X1, start: SNEAK, end: SNEAK_END, build: 'child', height: KID_HEIGHT, armSwing: 6, step: 8 })
  const w = t < SNEAK ? first : second
  const base: PersonProps = { ...w, y: GROUND, look: { ...LOOKS.boy, hat: 'straw' } }
  const hang: Limb = { swing: 4, bend: 10 }
  // 耳に 手を あてる(手の ひらを 耳の うしろに そえる)
  const ear: Limb = EAR_CUP
  const reach: Limb = { to: GRAB_AT }
  const chest: Limb = { to: [w.x + 9, GROUND - 26] }
  const left = keyed<Limb>(t, [[STOP, hang], [LISTEN, ear], [LISTEN_END, ear], [LISTEN_END + 0.3, hang], [SNEAK_END, hang], [REACH + 0.12, WIND_UP], [GRAB - 0.1, reach], [GRAB + 0.05, reach], [CHEER - 0.1, chest]], mixLimb)
  const sneaking = t >= SNEAK && t < SNEAK_END
  const pose = t < STOP ? w.pose : { ...w.pose, leftArm: left, ...(sneaking ? {} : { rightArm: hang }) }
  const jump = span(t, CHEER, CHEER + 0.7)
  const face = t >= CHEER - 0.1 ? 'joy' : t >= REACH ? 'strain' : t >= LISTEN_END ? 'normal' : t >= LISTEN ? 'smile' : t >= STOP ? 'surprised' : 'smile'
  return {
    ...base,
    face,
    lift: Math.sin(jump * Math.PI) * 3 * (t >= CHEER ? 1 : 0),
    // 木を 見上げて すます → 手を のばす とき は せみ を 見つめる
    pose: { ...pose, head: t >= LISTEN && t < LISTEN_END ? -6 : t >= REACH && t < CHEER - 0.1 ? 2 : (pose.head ?? 0) },
    lean: mix(t, REACH, GRAB - 0.1, 0, 6, easeOut) * (1 - span(t, GRAB + 0.1, CHEER - 0.1)),
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const hand = personRig(kid).world.arms.left.end
  const head = personRig(kid).world.head
  const treeGrow = span(t, 0, 1.0)
  const caught = t >= GRAB
  // せみ は とまって なく → つかまれて ばたばた → つかんだ 手の 中
  const buzz = during(t, 1.2, GRAB, 0.2) > 0 ? 1 : 0
  const cicadaAt: Pt = caught ? [hand[0] + 0.8, hand[1] - 0.6] : CICADA
  const struggle = caught ? during(t, GRAB, CHEER + 0.6, 0.15) : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={12} y={98} grow={span(t, 0.2, 0.8, backOut)} sway={wave(t, 2)} />
        <Flower x={22} y={99} color="#f7b6c8" grow={span(t, 0.3, 0.9, backOut)} sway={wave(t, 2.4)} />
        <Tree x={TREE_X} y={GROUND} height={TREE_HEIGHT} grow={treeGrow} sway={wave(t, 3.4) * 1.2} />
        <Layer opacity={span(t, 1.0, 1.3)}>
          {!caught && <Cicada x={CICADA[0]} y={CICADA[1]} t={t} buzz={buzz} />}
        </Layer>
        <Sound t={t} show={during(t, 1.3, LISTEN_END + 0.6, 0.3)} />
        <Butterfly x={16 + wave(t, 5) * 5} y={44 + wave(t, 3) * 4} t={t} />
        <Person {...kid} />
        <Notice x={head[0]} y={head[1]} r={5} show={during(t, STOP, STOP + 0.6, 0.15)} dir={1} />
        {caught && <Cicada x={cicadaAt[0]} y={cicadaAt[1]} t={t} buzz={0} struggle={struggle} />}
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
    { at: 0, label: '木が そだち、せみが みんみん と なく', sound: 'pop' },
    { at: WALK_IN, label: '子どもが あるいてくる' },
    { at: LISTEN, label: '耳を すまして きく', sound: 'pop' },
    { at: SNEAK, label: 'そっと ちかづく' },
    { at: REACH, label: '手を さっと のばして つかまえる', sound: 'pop' },
    { at: CHEER, label: 'とれた! 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '取 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
