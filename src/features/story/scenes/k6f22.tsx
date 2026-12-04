/*
 * 漢(かん): 大きな 川の ほとりに はたを 立てて、川の 名前を 国の 名前に する。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 左がわを ながれる 川(氵 の 3つぶ の 水)
 *   4画目(一)   … はたの 上の よこぼう
 *   5・6画目    … よこぼうの 上の 2つの かざり(ふさ)
 *   7画目       … はたの ぬのの ふちの ぬい目(左はし)
 *   8〜11画目   … はたの ぬの の ふち と 3本の しま
 *   12画目      … はたざお(まっすぐ 立つ ぼう)
 *   13画目      … はたざお を ささえる ななめの つっかえぼう
 *
 * ながれ
 *   おとなと 子が 大きな 川を 見に あるいてくる(おとなは はたざおを かついでいる)
 *   → 「この川に なまえを つけよう」と おとなが 川の ほうを 見て ひらめく
 *   → 川の ほとりに はたざおを ぐっと 立てる → ぬのが ひろがって、川の なまえの はた に なる
 *   → 子は ばんざい。家が ぽん ぽん と たって、国に なっていく
 *   → ほね が ひかって、絵が うすくなり、字「漢」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, Dust, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, walk, type Expression } from '../sceneFigures'

const CHAR = '漢'

/** くぎり の時間(秒) */
const COME = 0.5
const STOP = 2.8
/** ひらめく */
const IDEA = 3.4
/** ざおを 立てる */
const PLANT = 4.3
/** ぬのが ひろがる */
const UNFURL = 4.8
/** 家が たつ・よろこぶ */
const HAPPY = 5.9
const INK = 8.0
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** はたざお(12画目)の x と、上の よこぼう(4画目)の y */
const POLE_X = 62
const BAR_Y = 21
/** おとなが たつ 場所と、ざおを にぎる 高さ */
const ADULT_STOP = 82
const GRIP_Y = 64
const GRIP_DX = 20

const FLAG = '#e8564a'
const FLAG_DARK = '#c23f36'

/** 川: 左がわを ながれる。おくは せまく、てまえは 広い */
function RiverBank({ t }: SceneProps) {
  const flow = (t * 6) % 12
  return (
    <>
      <path d="M0 40 L12 40 Q14 70 31 109 L0 109 Z" fill={PALETTE.sand} opacity="0.55" />
      <path d="M0 38 L10 38 Q12 68 27 109 L0 109 Z" fill={PALETTE.water} />
      <path d="M0 38 L5 38 Q7 68 17 109 L0 109 Z" fill={PALETTE.waterDark} opacity="0.55" />
      {/* ながれる ひかり */}
      {[0, 1, 2].map((i) => {
        const y = 46 + ((flow + i * 4) % 12) * 5
        return <path key={i} d={`M${3 + (y - 46) * 0.12} ${y} q3 -1.6 6 0`} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      })}
    </>
  )
}

/** はた(ざお・よこぼう・ぬの・ふさ・つっかえぼう)。planted で ざお、unfurl で ぬの */
function Banner({ t }: SceneProps) {
  const plant = span(t, PLANT, PLANT + 0.3, easeOut)
  const bar = span(t, PLANT + 0.2, PLANT + 0.6, backOut)
  const unfurl = span(t, UNFURL, UNFURL + 0.8, easeOut)
  const tassel = span(t, UNFURL + 0.5, UNFURL + 1.0, backOut)
  const brace = span(t, PLANT + 0.1, PLANT + 0.5, easeOut)
  if (t < PLANT) return null
  const flutter = wave(t, 1.6) * 1.2 * unfurl
  // ざおは てもとの たかさ から 地面まで のびる
  const poleTop = BAR_Y - 1
  const poleBottom = mix(plant, 0, 1, GRIP_Y, GROUND)
  return (
    <g>
      {/* つっかえぼう(13画目) */}
      <Layer opacity={brace}>
        <Bone char={CHAR} n={13} color={PALETTE.barkDark} width={3.2} />
      </Layer>
      <ellipse cx={POLE_X} cy={GROUND + 1.4} rx={5 * plant} ry="1.4" fill="#000000" opacity="0.12" />
      <line x1={POLE_X} y1={poleTop} x2={POLE_X} y2={poleBottom} stroke={PALETTE.bark} strokeWidth="2.8" strokeLinecap="round" />
      <Layer opacity={bar > 0.08 ? 1 : 0} scaleX={Math.max(0, bar)} origin={[POLE_X, BAR_Y]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={2.6} />
      </Layer>
      {/* ぬの: よこぼうから ひろがって たれる。しまは 8〜11画目 */}
      <Layer scaleY={Math.max(0.001, unfurl)} origin={[POLE_X, BAR_Y + 1]} rotate={flutter * 0.6}>
        <path d="M43.5 22.5 L81.5 22.5 Q83 40 80 60 Q62 63 43.5 60 Q42.5 40 43.5 22.5 Z" fill={FLAG} />
        <path d="M43.5 22.5 L81.5 22.5 L81.2 27 Q62 29 43.4 27 Z" fill={FLAG_DARK} opacity="0.6" />
        {[9, 10].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#fff3d6" width={1.8} />
        ))}
      </Layer>
      {/* 5・6画目: よこぼうの 上の ふさ */}
      <Layer scale={Math.max(0, tassel)} origin={[POLE_X, BAR_Y]}>
        {[5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#f2c14e" width={3.4} />
        ))}
      </Layer>
    </g>
  )
}

/** 主役の おとな。かついだ ざおを もって あるき、川を 見て ひらめき、立てて よろこぶ */
function personAdult(t: number) {
  const w = walk(t, { from: 132, to: ADULT_STOP, start: COME, end: STOP, build: 'adult', height: 58, armSwing: 14 })
  const grip: readonly [number, number] = [w.x - GRIP_DX, GRIP_Y]
  const planted = t >= PLANT
  const cheer = span(t, HAPPY, HAPPY + 0.5, easeOut)
  const hold = { to: grip }
  // ざおを 立てたら、てを ばんざいの ほうへ
  const arm = mixLimb(hold, { swing: 150, bend: 20 + wave(t, 0.5) * 12 }, cheer)
  const face: Expression = t < IDEA - 0.4 ? 'normal' : t < IDEA + 0.5 ? 'surprised' : t < PLANT ? 'smile' : 'joy'
  const pose = { ...w.pose, rightArm: arm, head: t > STOP && t < IDEA ? -4 : 0 }
  const tools = !planted ? ({ right: { kind: 'stick', tip: [grip[0], BAR_Y - 1] } } as const) : undefined
  return { ...w, y: GROUND, look: { ...LOOKS.man, top: CLOTHES.green.top }, face, pose, tools, grip }
}

function Adult({ t }: SceneProps) {
  const a = personAdult(t)
  const { grip: _grip, ...props } = a
  return <Person {...props} />
}

/** 子: おとなに ついて あるき、ばんざい */
function Child({ t }: SceneProps) {
  const w = walk(t, { from: 148, to: 98, start: COME + 0.2, end: STOP + 0.2, build: 'child', height: 44, armSwing: 14 })
  const hop = Math.abs(wave(t - HAPPY, 0.55)) * 2.4 * during(t, HAPPY, HAPPY + 2.4, 0.15)
  const cheer = span(t, HAPPY, HAPPY + 0.4, easeOut)
  const arm = mixLimb(w.pose.rightArm ?? { swing: 4, bend: 8 }, { swing: 165, bend: 0 }, cheer)
  const left = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 16 }, cheer)
  const face: Expression = t < IDEA ? 'normal' : t < HAPPY ? 'surprised' : 'joy'
  return <Person {...w} y={GROUND} look={LOOKS.girl} face={face} lift={hop} pose={{ ...w.pose, rightArm: arm, leftArm: left }} />
}

/** 「？」と ひらめき、つちけむり の しるし */
function Signs({ t }: SceneProps) {
  const a = personAdult(t)
  const head = personRig(a).world.head
  const r = personRig(a).body.headR * personRig(a).scale
  return (
    <>
      <Question x={head[0] - 4} y={head[1] - r - 8} show={during(t, STOP + 0.1, IDEA, 0.15)} t={t} />
      <Notice x={head[0]} y={head[1]} r={r} show={during(t, IDEA, IDEA + 0.7, 0.15)} />
      <Dust x={POLE_X} y={GROUND} p={span(t, PLANT + 0.2, PLANT + 0.8)} reach={10} />
    </>
  )
}

/** 家が ぽん ぽん と たって、国に なっていく */
function Homes({ t }: SceneProps) {
  return (
    <>
      <House x={44} y={95} width={13} grow={span(t, HAPPY, HAPPY + 0.55, backOut)} />
      <House x={32} y={91} width={10} wall="#fde7c8" roof="#5f8fd1" grow={span(t, HAPPY + 0.3, HAPPY + 0.85, backOut)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flyIn = span(t, HAPPY + 0.4, HAPPY + 1.6, easeInOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <RiverBank t={t} />
        <Homes t={t} />
        <Banner t={t} />
        <Child t={t} />
        <Adult t={t} />
        <Signs t={t} />
        {flyIn > 0 && <Bird x={120 - flyIn * 58} y={10 + Math.sin(flyIn * Math.PI) * 4} t={t} flying size={0.9} />}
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
    { at: 0, label: '大きな 川の ほとり', sound: 'pop' },
    { at: COME, label: 'おとなと 子が はたざおを かついで あるいてくる' },
    { at: IDEA, label: '「この川に なまえを つけよう」', sound: 'pop' },
    { at: PLANT, label: 'はたざおを ぐっと 立てる', sound: 'pop' },
    { at: UNFURL, label: '川の なまえの はたが ひろがる' },
    { at: HAPPY, label: '家が たって、国に なっていく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '漢 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
