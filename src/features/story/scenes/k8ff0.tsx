/*
 * 述(のべる): えんそくの みちで どんぐりの 木を みつけた子が、みんなに 見た ことを はなして 聞かせる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 木の よこに のびた えだ
 *   2画目(丨)  … 木の みき
 *   3・4画目   … 左右に たれた えだ
 *   5画目(丶)  … えだ の さきに ぶらさがる どんぐり(朮の 点)
 *   6画目(丶)  … 空を とぶ 小鳥の とんだ あと(辶の 点は 字の画が 書く。絵は とくに 作らない)
 *   7・8画目   … みち(辶): 7画目は 手前の まがり、8画目は 長くのびる えんそくの みち
 *
 * ながれ
 *   木が そだつ → えんそくの みちを 子が あるいてくる → 木の どんぐりを みつけて「はっ」
 *   → ゆびさして うれしい → 友だちが 2人 あつまってくる
 *   → 子が 手ぶり で 見た ことを はなし、友だちは びっくり から にっこり
 *   → ほね が ひかって、絵が うすくなり、字「述」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, walk, type Expression } from '../sceneFigures'

const CHAR = '述'

/** くぎり の時間(秒) */
const WALK = 0.9
const FIND = 2.8
/** 友だちが あるきはじめる */
const COME = 3.7
/** 子が はなしはじめる */
const TALK = 5.3
const INK = 7.5
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
/** 子 が 立ちどまる ところ(どんぐりの 木の てまえ) */
const KID_X = 36
/** どんぐりの 場所(5画目の あたり) */
const ACORN: readonly [number, number] = [80.5, 18.5]

const FRIENDS = [
  { target: 88, start: COME, arrive: COME + 1.5, height: 40, look: { ...LOOKS.girl } },
  { target: 101, start: COME + 0.3, arrive: COME + 1.8, height: 43, look: { ...LOOKS.boy, top: CLOTHES.green.top } },
] as const

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="63.5" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[63.5, 96]}>
        <path d="M54.5 97 Q60.5 91 59.6 84 L68.4 84 Q68 91 73.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9} />
        <path d="M61.2 56 q1.6 5 0 11 M66 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[63, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6 : 5.2} />
        ))}
      </Layer>
      <Layer scale={span(t, 0.5, 1, backOut)} origin={[63, 38]} rotate={sway * 0.6}>
        <circle cx="86" cy="71" r="5" fill={PALETTE.leafDark} />
        <circle cx="84.4" cy="68.6" r="3.6" fill={PALETTE.leaf} />
        <circle cx="38.6" cy="73" r="4.8" fill={PALETTE.leafDark} />
        <circle cx="40.4" cy="70.6" r="3.4" fill={PALETTE.leaf} />
      </Layer>
      <Canopy x={63} y={20} r={26} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** えだ の さきの どんぐり(5画目)。みつけられた とき ちょっと ゆれる */
function Acorn({ t }: SceneProps) {
  const pop = span(t, 0.9, 1.5, backOut)
  if (pop <= 0) return null
  const shake = wave(t - FIND, 0.3) * 6 * during(t, FIND, FIND + 0.9, 0.2)
  return (
    <Layer origin={[ACORN[0], 12]} rotate={shake} scale={pop}>
      <path d={`M${ACORN[0]} 12 v2`} stroke={PALETTE.bark} strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx={ACORN[0]} cy={ACORN[1] + 1.2} rx="3.1" ry="3.9" fill="#b9814a" />
      <ellipse cx={ACORN[0] - 1} cy={ACORN[1]} rx="0.9" ry="1.5" fill="#d9a56d" />
      <path d={`M${ACORN[0] - 3.8} ${ACORN[1] - 1.4} Q${ACORN[0]} ${ACORN[1] - 5.4} ${ACORN[0] + 3.8} ${ACORN[1] - 1.4} Z`} fill={PALETTE.barkDark} />
    </Layer>
  )
}

/** えんそくの みち。8画目の 長い線 を そのまま 土の みち に する */
function Road({ t }: SceneProps) {
  const p = span(t, 0.1, 0.8, easeOut)
  return (
    <g opacity={p}>
      <Bone char={CHAR} n={8} color="#d9bd8a" width={6.5} />
      <Bone char={CHAR} n={8} color="#e8d3a6" width={3.2} />
    </g>
  )
}

/** 主役の 子 の すがた(あるく → みつける → はなす) */
function kidAt(t: number) {
  const w = walk(t, { from: -16, to: KID_X, start: WALK, end: FIND - 0.2, build: 'child', height: 44, armSwing: 22 })
  const look = span(t, FIND, FIND + 0.35, easeOut) * (1 - span(t, FIND + 1.2, FIND + 1.6))
  const point = span(t, FIND + 0.5, FIND + 0.9, easeOut) * (1 - span(t, TALK - 0.4, TALK))
  const talking = span(t, TALK, TALK + 0.3)
  const gesture = wave(t - TALK, 0.9)
  const arm = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 138, bend: 4 }, point)
  const talkArm = mixLimb(arm, { swing: 75 + gesture * 25, bend: 30 + gesture * 14 }, talking)
  const face: Expression = t < FIND ? 'normal' : t < FIND + 0.6 ? 'surprised' : t < TALK - 0.2 ? 'joy' : 'smile'
  const pose = {
    ...w.pose,
    leftArm: talkArm,
    head: -12 * look + (t >= TALK ? -3 * gesture : 0),
  }
  return { ...w, y: GROUND, pose, face, gazeY: -look }
}

/** 友だち。あつまってきて、ついたら びっくり → にっこり */
function Friends({ t }: SceneProps) {
  return (
    <>
      {FRIENDS.map((f, i) => {
        if (t < f.start) return null
        const w = walk(t, { from: 128, to: f.target, start: f.start, end: f.arrive, build: 'child', height: f.height, step: f.height * 0.38 })
        const listen = t >= TALK + 0.4
        const surprise = during(t, TALK + 0.4, TALK + 1.5, 0.15)
        const nod = listen ? Math.max(0, wave(t - TALK, 0.8 + i * 0.15)) * 9 : 0
        const face: Expression = t < f.arrive ? 'normal' : surprise > 0 ? 'surprised' : listen ? 'joy' : 'smile'
        const cheer = span(t, TALK + 1.6, TALK + 2.0, easeOut)
        const hands = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 120 + wave(t, 0.5) * 10, bend: 30 }, cheer * (i === 0 ? 1 : 0))
        return <Person key={f.target} {...w} y={GROUND} look={f.look} face={face} pose={{ ...w.pose, rightArm: hands, head: nod }} />
      })}
    </>
  )
}

/** 子の はなし ごえ。くちから 友だちの ほうへ ひろがる すじ */
function Voice({ t, x, y }: SceneProps & { readonly x: number; readonly y: number }) {
  const show = during(t, TALK + 0.1, INK - 0.2, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - TALK + offset) % 1) / 1
        return <path key={offset} d={`M${x + 4 + p * 8} ${y - 3.4 - p * 1.4} Q${x + 6.6 + p * 8} ${y} ${x + 4 + p * 8} ${y + 3.4 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** みちの うえを 小鳥が ひとつ とんでいく(にぎやかし) */
function Swallow({ t }: SceneProps) {
  const p = span(t, 1.2, 5.2)
  if (p <= 0 || p >= 1) return null
  const flap = wave(t, 0.35)
  const x = 120 - p * 140
  const y = 14 + Math.sin(p * 6) * 3
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#555a66" strokeWidth="1" strokeLinecap="round">
      <path d={`M-4 ${-1 - flap * 1.6} Q-2 ${-3 - flap * 2} 0 0 Q2 ${-3 - flap * 2} 4 ${-1 - flap * 1.6}`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: 44 })
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const crowd = mix(t, FIND, FIND + 0.3, 0, 1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 12]} />
        <Road t={t} />
        <Tree t={t} />
        <Acorn t={t} />
        <Swallow t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={44} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} />
          <Notice x={head[0] + 7} y={head[1] - 9} r={4} show={during(t, FIND, FIND + 0.9, 0.15) * crowd} dir={1} />
          <Voice t={t} x={head[0] + 5} y={head[1] + 3} />
        </Layer>
        <Friends t={t} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: WALK, label: 'えんそくの みちを あるく' },
    { at: FIND, label: 'どんぐりを みつけた!', sound: 'pop' },
    { at: COME, label: '友だちが あつまってくる' },
    { at: TALK, label: '見た ことを みんなに はなす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '述 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
