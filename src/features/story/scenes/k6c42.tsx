/*
 * 求(もとめる): さむい 冬。ふるえる 子どもが、あたたかい けがわ に 手を のばして ほしがる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … けがわ を かけた 横ぼう(ぼうを さす 横の ぼう)
 *   2画目(丨)  … 横ぼう を ささえる 立ち ぼう(はしら)
 *   3〜7画目   … けがわ の ふさふさ(左・右の ながれ)や ひろがり。
 *                 子ども の 手 の さき に ある けがわ を、ほねが ひかって 字に そろえる
 *                 (「だいたい 同じ 場所」で よい。体は 字に 合わせて ゆがめない)
 *
 * ながれ
 *   ゆきの ふる 冬。はしら と 横ぼう が たち、けがわ が ふわっと かかる
 *   → さむそうな 子どもが、はあはあ ふるえながら あるいてくる
 *   → けがわ を 見つけて「はっ」。あたたかそう!
 *   → 手を のばして けがわ に さわる。ふかふかで にっこり
 *   → ほね が ひかって、絵が うすくなり、字「求」が のこる
 *
 * 人は Person。あるきは walk。けがわ・はしら・ゆき・はあはあ は ここで 描く。
 */
import { backOut, during, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Snowfall, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '求'

/** くぎり の時間(秒) */
const GROW = 1.0
const WALK_FROM = 1.0
const WALK_TO = 2.6
/** けがわ を 見つけて「はっ」 */
const NOTICE = 2.7
const REACH_FROM = 3.3
const TOUCH = 4.2
const INK = 5.8
const DONE = 8.4
const DURATION = 9

const GROUND = 96
const CHILD_HEIGHT = 44
/** 子どもが 立ちどまる こし の x */
const STAND_X = 21
/** 手が とどく けがわ の ふち(左はし) */
const FUR_EDGE: readonly [number, number] = [29.5, 66]

const FUR = '#b98553'
const FUR_LIGHT = '#d9ae7c'
const FUR_DARK = '#8f6038'
const HANGER = '#9a6c46'
const SNOW_GROUND = '#f3f8fc'
const BREATH = '#ffffff'

/** はしら(2画目)と 横ぼう(1画目)。雪の日 に ぽん と 立つ */
function Rack({ t }: SceneProps) {
  const post = span(t, 0, 0.5, backOut)
  const bar = span(t, 0.3, 0.8, backOut)
  return (
    <>
      <ellipse cx="54" cy="97" rx={9 * post} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={post} origin={[54, 96]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.6} />
      </Layer>
      <Layer scaleX={bar} origin={[54, 33]} opacity={Math.min(1, bar * 2)}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.2} />
      </Layer>
    </>
  )
}

/** 横ぼう に かかった けがわ。ふさふさの すそ。さわられると ゆれる */
function Fur({ t }: SceneProps) {
  const appear = span(t, 0.6, 1.1, backOut)
  const touch = span(t, TOUCH - 0.2, TOUCH + 0.2)
  // ふだん は そよ風 で ほんの少し、さわられた あとは 手の ほうへ すこし よる
  const sway = wave(t, 2.6) * 1.2 + wave(t, 0.5) * 1.4 * during(t, TOUCH, INK, 0.3)
  const pull = -4 * touch * (1 - span(t, INK, INK + 0.4))
  return (
    <Layer scale={appear} opacity={Math.min(1, appear * 1.6)} origin={[40, 34]} rotate={sway + pull}>
      {/* 下へ ながく たらす(子どもの むね の たかさ まで) */}
      <g transform="translate(0 34) scale(1 1.4) translate(0 -34)">
      {/* えり(横ぼう に かかる ところ) */}
      <path d="M32 33 Q40 28 48 33 L48 36 L32 36 Z" fill={FUR_LIGHT} />
      {/* からだ(ぜんたい): すそ が ぎざぎざの ふさふさ */}
      <path d="M31.5 35 Q27 39 27.5 47 L27 58 L29.4 56.6 L30.6 61 L33.2 58 L35 62.6 L37.4 58.4 L40 63 L42.6 58.4 L45 62.4 L46.8 58 L49.4 61 L50.6 56.6 L53 58 L52.6 47 Q53 39 48.5 35 Z" fill={FUR} />
      {/* かげ(右がわ) と ふさ の すじ */}
      <path d="M44 36 Q49 40 49 47 L49.4 58 L46.8 58 L45 62.4 L42.6 58.4 L44.6 50 Z" fill={FUR_DARK} opacity="0.35" />
      <path d="M33 41 q1 5 0 10 M38 40 q1 6 0 12 M43 41 q1 5 0 10" fill="none" stroke={FUR_LIGHT} strokeWidth="1" strokeLinecap="round" />
      <path d="M36.5 34 Q40 32 43.5 34" fill="none" stroke={HANGER} strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </Layer>
  )
}

/** 雪が つもった ちめん(はじめ から しろい) */
function SnowGround() {
  return (
    <>
      <rect x="-2" y="95.4" width="114" height="14" fill={SNOW_GROUND} />
      <ellipse cx="14" cy="96.4" rx="14" ry="2.4" fill="#ffffff" />
      <ellipse cx="86" cy="97" rx="20" ry="2.6" fill="#ffffff" />
      <ellipse cx="54" cy="98.2" rx="22" ry="1.6" fill="#dbe9f5" opacity="0.8" />
    </>
  )
}

/** 子どもの 場所と かっこう。さむくて ふるえ、けがわ に 手を のばす */
function childAt(t: number): PersonProps {
  const walking = walk(t, { from: STAND_X - 40, to: STAND_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.26, armSwing: 8 })
  const shiver = t >= WALK_FROM && t < TOUCH ? wave(t, 0.14) * 0.35 : 0
  // うで: さむい あいだ は むねの まえで ぎゅっと だきしめ、のばす ときだけ 手を けがわ へ
  const huddle: Limb = { swing: 26, bend: 112 }
  const huddleFar: Limb = { swing: 34, bend: 120 }
  const stretch: Limb = { to: [FUR_EDGE[0] - 1.5, FUR_EDGE[1] + 2] }
  const grip: Limb = { to: [FUR_EDGE[0] + 1.2, FUR_EDGE[1] + 0.6] }
  const reach = span(t, REACH_FROM, TOUCH, easeInOut)
  const near = t < TOUCH ? mixLimb(huddle, stretch, reach) : grip
  const settle = span(t, TOUCH + 0.2, TOUCH + 0.9, easeInOut)
  const far = mixLimb(huddleFar, { swing: 8, bend: 14 }, settle)
  const walkingNow = t < WALK_TO
  const face = t >= TOUCH + 0.7 ? 'joy' : t >= TOUCH ? 'smile' : t >= NOTICE && t < NOTICE + 0.55 ? 'surprised' : t >= NOTICE ? 'worried' : 'sad'
  return {
    ...walking,
    x: walking.x + shiver,
    y: GROUND,
    facing: 'right',
    look: { ...LOOKS.boy, top: '#7fb1e0' },
    face,
    gaze: 0,
    gazeY: t >= NOTICE + 0.4 && t < TOUCH ? -0.4 : 0,
    lean: mix(t, REACH_FROM, TOUCH, 0, 7, easeInOut),
    pose: walkingNow
      ? { ...walking.pose, rightArm: huddleFar, leftArm: huddle, torso: 5, head: 6 }
      : { leftArm: near, rightArm: far, torso: 5 - 3 * settle, head: 6 - 6 * settle },
  }
}

/** はあはあ: 白い いきが くちから ふわっと のぼって きえる(さわる まえ まで) */
function Breath({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, WALK_FROM + 0.2, TOUCH - 0.1, 0.25)
  if (show <= 0) return null
  return (
    <g fill={BREATH} stroke="#b9cfe3" strokeWidth="0.25" opacity={show}>
      {[0, 0.5].map((offset) => {
        const p = (((t * 0.9 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={x + p * 7} cy={y - p * 3.5} r={0.9 + p * 2.1} opacity={Math.sin(p * Math.PI) * 0.9} />
      })}
    </g>
  )
}

/** さむい: からだの よこに ふるえの すじ(さわる まえ まで) */
function ShiverMarks({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, WALK_TO - 0.4, TOUCH - 0.3, 0.2)
  if (show <= 0) return null
  const jitter = wave(t, 0.14) * 0.5
  return (
    <g opacity={show} fill="none" stroke="#6fa4d6" strokeWidth="0.8" strokeLinecap="round">
      <path d={`M${x - 13 + jitter} ${y - 4} q-1.4 2 0 4 q1.4 2 0 4`} />
      <path d={`M${x + 15 - jitter} ${y - 4} q1.4 2 0 4 q-1.4 2 0 4`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const child = childAt(t)
  const rig = personRig(child)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1} clouds={[[24, 14, 0.8], [86, 10, 0.7]]} sun={null} tufts={[]} />
        <SnowGround />
        <Rack t={t} />
        <Fur t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.15)}>
          <Person {...child} />
          <Breath t={t} x={head[0] + headR * 0.9} y={head[1] + headR * 0.6} />
          <ShiverMarks t={t} x={head[0]} y={head[1] + 14} />
          <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
          <Hearts t={t} x={head[0] + 4} y={head[1] - headR - 2} show={during(t, TOUCH + 0.5, INK - 0.1, 0.3)} />
        </Layer>
        <Snowfall t={t} amount={0.75} ground={96} top={-4} />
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
    { at: 0, label: '雪の ふる 冬。はしら と 横ぼう が たつ', sound: 'pop' },
    { at: GROW, label: 'けがわ が ふわっと かかる。さむそうな 子が くる' },
    { at: NOTICE, label: 'あたたかそうな けがわ を 見つけた!', sound: 'pop' },
    { at: REACH_FROM, label: '手を のばして ほしがる' },
    { at: TOUCH, label: 'ふかふか。にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '求 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
