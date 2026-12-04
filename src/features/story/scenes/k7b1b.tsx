/*
 * 笛(ふえ): 竹の つつに いきを ふきこむと、ピーと おとが ぬけ出る。
 *
 * ほね(画と絵の対応)
 *   1〜3画目   … 左の 竹の てっぺんに たれた 葉
 *   4〜6画目   … 右の 竹の てっぺんに たれた 葉
 *   7〜11画目  … 笛を ふく 子の いるところ(7・8・9画目の はこ の まんなかに 子 と 笛、
 *                 10・11画目 は その 下の 地面 の あたり。「だいたい 同じ 場所」)
 *
 * ながれ
 *   竹が のびて 葉が しげる → 竹の つつ(笛)を もった 子が あるいてくる
 *   → 「どうやって 鳴らすの?」と 首を かしげ、くちに あてて ふくが 鳴らない
 *   → 角度を なおして もう 1回 ふくと、つつから ピーと おとが ぬけ出て、子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「笛」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '笛'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 2.1
/** くちに あてる */
const RAISE = 2.6
/** 1回目: 鳴らない */
const TRY1 = 3.1
const FAIL = 3.7
const REAIM = 4.3
/** 2回目: 鳴る */
const TRY2 = 4.9
const INK = 6.8
const DONE = 9.9
const DURATION = 10.7

const GROUND = 96
const KID_X = 46
const KID_HEIGHT = 44
/** 竹の いろ */
const BAMBOO = '#79bb62'
const BAMBOO_DARK = '#4f9142'
const BAMBOO_LIGHT = '#a6d98c'
/** 左右の 竹の みき の x(てっぺんは 1画目・4画目の はじまり) */
const STALKS = [
  { x: 29.5, top: 14.5, strokes: [1, 2, 3] },
  { x: 68, top: 13, strokes: [4, 5, 6] },
] as const

/** 竹 1本: みき が のびて、ふし が でき、てっぺんに 葉が しげる */
function Bamboo({ t, x, top, strokes, delay }: { readonly t: number; readonly x: number; readonly top: number; readonly strokes: readonly number[]; readonly delay: number }) {
  const rise = span(t, delay, delay + 0.6, backOut)
  const leaves = span(t, delay + 0.4, delay + 1.0, backOut)
  const sway = wave(t, 3.2, delay) * 1.6
  return (
    <>
      <Layer scaleY={rise} origin={[x, GROUND + 1]}>
        <rect x={x - 1.9} y={top} width="3.8" height={GROUND + 1 - top} rx="1.9" fill={BAMBOO} />
        <rect x={x - 1.9} y={top} width="1.2" height={GROUND + 1 - top} rx="0.6" fill={BAMBOO_LIGHT} />
        {/* ふし */}
        {[34, 52, 70, 88].map((y) => (
          <rect key={y} x={x - 2.5} y={y} width="5" height="1.5" rx="0.7" fill={BAMBOO_DARK} />
        ))}
      </Layer>
      <Layer scale={leaves} rotate={sway} origin={[x, top]}>
        {strokes.map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={3.6} />
        ))}
      </Layer>
    </>
  )
}

/** 竹の つつの 笛。T が くちがわ、B が おとの ぬける がわ */
function Flute({ top, bottom }: { readonly top: readonly [number, number]; readonly bottom: readonly [number, number] }) {
  const holes = [0.5, 0.65, 0.8].map((k) => [top[0] + (bottom[0] - top[0]) * k, top[1] + (bottom[1] - top[1]) * k] as const)
  const mid = [(top[0] + bottom[0]) / 2, (top[1] + bottom[1]) / 2] as const
  return (
    <g strokeLinecap="round">
      <line x1={top[0]} y1={top[1]} x2={bottom[0]} y2={bottom[1]} stroke={BAMBOO_DARK} strokeWidth="3.4" />
      <line x1={top[0]} y1={top[1]} x2={bottom[0]} y2={bottom[1]} stroke={BAMBOO} strokeWidth="2.6" />
      <line x1={top[0]} y1={top[1] - 0.6} x2={bottom[0]} y2={bottom[1] - 0.6} stroke={BAMBOO_LIGHT} strokeWidth="0.7" />
      {holes.map(([hx, hy]) => (
        <circle key={hx} cx={hx} cy={hy} r="0.65" fill="#3b2f26" />
      ))}
      <circle cx={mid[0]} cy={mid[1]} r="0.01" fill="none" />
      <circle cx={bottom[0]} cy={bottom[1]} r="1.1" fill="#3b2f26" />
    </g>
  )
}

/** 子の きもち: あるく → ふしぎ → ふく → こまる → ふく → 大よろこび */
function faceAt(t: number): Expression {
  if (t < ARRIVE) return 'normal'
  if (t < TRY1) return 'surprised'
  if (t < FAIL) return 'strain'
  if (t < TRY2) return 'worried'
  if (t < TRY2 + 0.5) return 'strain'
  return 'joy'
}

/** 笛を ふく 子。笛は 手に もち、くちに あてる たかさ(k)が 時間で かわる */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 8 })
  // 笛を くちへ: 上げる → 1回目に しっぱい して すこし さげる → 角度を なおして もういちど
  const up = span(t, RAISE, RAISE + 0.45, easeInOut)
  const down = span(t, FAIL, FAIL + 0.4, easeInOut) * 0.55
  const again = span(t, REAIM, REAIM + 0.45, easeInOut) * 0.55
  const k = up - down + again
  const hop = Math.abs(wave(t - TRY2 - 0.6, 0.6)) * 1.6 * during(t, TRY2 + 0.6, INK - 0.3, 0.2)
  const head = t < ARRIVE ? 4 : mix(t, ARRIVE, RAISE, 8, -2, easeInOut) + (t >= FAIL && t < REAIM ? 6 : 0)
  const base = { ...w, y: GROUND, look: LOOKS.boy, face: faceAt(t), lift: hop, pose: { ...w.pose, head } as PersonPose }
  // あたまの 位置から、くち の 場所を きめる(右むき: まえが +x)
  const rig = personRig(base)
  const headR = rig.body.headR * rig.scale
  const mouth: readonly [number, number] = [rig.world.head[0] + headR * 0.95, rig.world.head[1] + headR * 0.5]
  const carry: readonly [number, number] = [w.x + 5, GROUND - 22]
  const top: readonly [number, number] = [carry[0] + (mouth[0] - carry[0]) * k, carry[1] + (mouth[1] - carry[1]) * k]
  const angle = ((8 + 47 * k) * Math.PI) / 180
  const length = 21
  const bottom: readonly [number, number] = [top[0] + Math.cos(angle) * length, top[1] + Math.sin(angle) * length]
  const along = (r: number): readonly [number, number] => [top[0] + (bottom[0] - top[0]) * r, top[1] + (bottom[1] - top[1]) * r]
  const pose: PersonPose = { ...base.pose, leftArm: mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { to: along(0.62) }, span(t, ARRIVE - 0.4, ARRIVE)), rightArm: mixLimb(w.pose.rightArm ?? { swing: 4, bend: 8 }, { to: along(0.3) }, span(t, ARRIVE - 0.4, ARRIVE)) }
  return (
    <>
      <Person {...base} pose={pose} held={<Flute top={top} bottom={bottom} />} />
      <Puffs t={t} x={mouth[0]} y={mouth[1]} />
      <Question x={base.x + 7} y={GROUND - KID_HEIGHT - 3} show={during(t, ARRIVE + 0.1, RAISE + 0.3, 0.2)} t={t} size={7} />
      <Music t={t} x={bottom[0]} y={bottom[1]} />
    </>
  )
}

/** 1回目: いきが ふー と 出るだけ(おとは 出ない) */
function Puffs({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, TRY1, FAIL, 0.1)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffffff" stroke="#9cc3dd" strokeWidth="0.4">
      {[0, 0.3, 0.6].map((offset) => {
        const p = ((t - TRY1 + offset) % 0.9) / 0.9
        return <circle key={offset} cx={x + 1 + p * 4} cy={y - 3 - p * 5} r={0.8 + p * 1.6} opacity={1 - p} />
      })}
    </g>
  )
}

/** 2回目: 笛の はしから 音符が ぬけ出て、とおくへ とんでいく(ピー) */
function Music({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, TRY2 + 0.35, INK - 0.1, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.4, 0.8].map((offset, i) => {
        const p = ((t - TRY2 + offset) % 1.2) / 1.2
        const nx = x + 3 + p * 36
        const ny = y - 1 - p * 22 + Math.sin(p * 9) * 2
        const color = ['#f07f9e', '#f0a43c', '#5aa6e0'][i]
        return (
          <g key={offset} opacity={Math.min(1, Math.sin(p * Math.PI) * 1.6)} fill={color} stroke={color} transform={`translate(${nx} ${ny}) scale(1.4) translate(${-nx} ${-ny})`}>
            <path d={`M${nx} ${ny} v-5 l3 -1 v4.6`} fill="none" strokeWidth="0.9" strokeLinecap="round" />
            <ellipse cx={nx - 0.9} cy={ny} rx="1.3" ry="1" stroke="none" />
            <ellipse cx={nx + 2.1} cy={ny - 1} rx="1.3" ry="1" stroke="none" />
          </g>
        )
      })}
      {/* ぬけ出る ところの おとの すじ */}
      <g fill="none" stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round">
        {[0, 0.5].map((offset) => {
          const p = ((t - TRY2 + offset) % 1) / 1
          return <path key={offset} d={`M${x + 3 + p * 5} ${y - 2} q2 2 0 5`} opacity={1 - p} />
        })}
      </g>
    </g>
  )
}

/** 音を きいて 小鳥が とんできて、右の 竹の 葉に とまる */
function Listener({ t }: SceneProps) {
  const arrive = span(t, TRY2 + 0.4, TRY2 + 1.3, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 30} y={6 + arrive * 14 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {STALKS.map((s, i) => (
          <Bamboo key={s.x} t={t} x={s.x} top={s.top} strokes={s.strokes} delay={i * 0.25} />
        ))}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Kid t={t} />
        </Layer>
        <Listener t={t} />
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
    { at: 0, label: '竹が のびて 葉が しげる', sound: 'pop' },
    { at: WALK, label: '竹の つつを もった 子が あるいてくる' },
    { at: RAISE, label: 'くちに あてて ふいてみる', sound: 'pop' },
    { at: FAIL, label: 'おとが 出ない…' },
    { at: TRY2, label: 'もう 1回 ふくと ピーと おとが ぬけ出る', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '笛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
