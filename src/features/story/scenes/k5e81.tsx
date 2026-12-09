/*
 * 庁(ちょう): 大きな やねの 下で、みんなの ために はたらく(おやくしょ)。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … やねの てっぺんに 立つ はた の ぼう
 *   2画目(一)  … 大きな かわらの やね の のき
 *   3画目(ノ)  … やねを ささえる 左がわの はしら
 *   4画目(一)  … おしらせ の 板(いた)の うえの ふち
 *   5画目(亅)  … 板を ささえる 立て札の ぼう
 *
 * ながれ
 *   おやくしょが 立つ → 係の人が おしらせを 板に はる
 *   → こまった おばあさんが やってくる(「?」)
 *   → 係の人が かけよって 紙を わたす → おばあさんが 大よろこび(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「庁」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, PALETTE, Pillar, Person, LOOKS, Question, TiledRoof, walk, type Limb } from '../sceneFigures'

const CHAR = '庁'

/** くぎり の時間(秒) */
const PIN_START = 0.9
const GRAN_START = 2.1
const GRAN_END = 3.7
const CLERK_START = 3.9
const CLERK_END = 4.9
const JOY = 5.0
const INK = 6.2
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
/** 係の人の はじめの 場所(板の ひだりがわ) */
const CLERK_HOME = 29
/** 係の人が おばあさんに 会いに いく 場所 */
const CLERK_MEET = 49
const GRAN_X = 78
const CLERK_H = 56
const GRAN_H = 50

/** 板に 紙を はる ところ */
const PIN_SPOT: readonly [number, number] = [45, 53]

/** おやくしょ(やね・はしら・かべ・おしらせ板) */
function Office({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const wave1 = wave(t, 1.6)
  const flagPole = span(t, 0.3, 0.8, easeOut)
  return (
    <>
      {/* かべ(はしら の あいだ) */}
      <Layer opacity={span(t, 0.1, 0.5)}>
        <rect x="24" y="30" width="66" height="66" fill="#f3e7cf" />
        <rect x="24" y="84" width="66" height="12" fill="#d9c7a3" />
      </Layer>
      {/* 立て札 の ぼう と おしらせ板 */}
      <Layer opacity={span(t, 0.2, 0.6)}>
        <rect x="61" y="63" width="4" height="33" fill={PALETTE.bark} />
        <rect x="36" y="45" width="55" height="19" rx="1.6" fill="#a97b50" />
        <rect x="37.6" y="46.6" width="51.8" height="15.8" rx="1" fill="#c99766" />
      </Layer>
      <Pillar x={24} top={30} bottom={GROUND} width={5} />
      <Pillar x={90} top={30} bottom={GROUND} width={5} />
      {/* はた の ぼう(やねの てっぺん) */}
      <Layer scaleY={flagPole} origin={[56, 26]}>
        <rect x="55.3" y="11" width="1.5" height="15" rx="0.7" fill="#9aa3b2" />
        <path d={`M56.8 11.6 q${5 + wave1 * 1.2} ${-1.2} ${9} 0.6 q${-1.6} 2 0 4 q${-4 - wave1} ${1} ${-9} 0.2 Z`} fill="#e8505b" />
      </Layer>
      {/* かわら の やね: うえから すとんと おりてくる */}
      <Layer y={(1 - rise) * -14} opacity={Math.min(1, rise * 2)}>
        <TiledRoof x={57} y={30} width={70} height={12} />
      </Layer>
    </>
  )
}

/** 板に はられる おしらせ の 紙 */
function Papers({ t }: SceneProps) {
  const first = span(t, PIN_START + 0.7, PIN_START + 1.0, backOut)
  const spots = [
    { x: 45, y: 49.5, w: 7, h: 9, c: '#ffffff', r: -3 },
    { x: 58, y: 49, w: 8, h: 10, c: '#fff6c9', r: 2 },
    { x: 74, y: 49.5, w: 7, h: 9, c: '#e3f1ff', r: -2 },
  ]
  return (
    <>
      {spots.map((s, i) => {
        const k = i === 0 ? first : span(t, 0.5 + i * 0.1, 0.9 + i * 0.1)
        const size = Math.max(0, k)
        return (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${size})`}>
            <rect x={-s.w / 2} y="0" width={s.w} height={s.h} rx="0.6" fill={s.c} />
            <path d={`M${-s.w / 2 + 1.2} 2.6 h${s.w - 2.4} M${-s.w / 2 + 1.2} 4.6 h${s.w - 2.4} M${-s.w / 2 + 1.2} 6.6 h${(s.w - 2.4) * 0.6}`} stroke="#9aa3b2" strokeWidth="0.5" strokeLinecap="round" />
            <circle cx="0" cy="0.4" r="0.8" fill="#e8505b" />
          </g>
        )
      })}
    </>
  )
}

/** 係の人: 板に 紙を はる → おばあさんの ところへ → 紙を さしだす */
function Clerk({ t }: SceneProps) {
  const w = walk(t, { from: CLERK_HOME, to: CLERK_MEET, start: CLERK_START, end: CLERK_END, build: 'adult', height: CLERK_H, armSwing: 20 })
  const hang: Limb = { swing: 3, bend: 8 }
  // 板に 紙を はる: てまえの 左うで を のばして とんとん
  const tap = wave(t, 0.5) * 1.2
  const pin = mixLimb(hang, { to: [PIN_SPOT[0] + tap, PIN_SPOT[1]] }, span(t, PIN_START - 0.3, PIN_START + 0.3, easeInOut))
  const pinned = mixLimb(pin, hang, span(t, PIN_START + 1.3, PIN_START + 1.8, easeInOut))
  const beforeWalk = t < CLERK_START
  const walking = t >= CLERK_START && t < CLERK_END
  const swingArm = (w.pose.leftArm ?? hang) as Limb
  const leftArm: Limb = beforeWalk
    ? t < PIN_START + 1.8
      ? pinned
      : mixLimb(hang, hang, 0)
    : walking
      ? mixLimb(hang, swingArm, span(t, CLERK_START, CLERK_START + 0.3))
      : mixLimb(hang, { to: [CLERK_MEET + 12, 60] }, span(t, CLERK_END, CLERK_END + 0.45, easeOut))
  const face = t < JOY - 0.2 ? 'normal' : 'smile'
  return <Person {...w} y={GROUND} look={LOOKS.man} face={face} pose={{ ...w.pose, leftArm, torso: 2 }} />
}

/** おばあさん: こまった顔で はいってくる → 紙を もらって 大よろこび */
function Granny({ t }: SceneProps) {
  const w = walk(t, { from: 120, to: GRAN_X, start: GRAN_START, end: GRAN_END, build: 'elder', height: GRAN_H, armSwing: 12 })
  const face = t < JOY ? 'worried' : 'joy'
  const rise = span(t, JOY, JOY + 0.4, easeOut)
  return <Person {...w} y={GROUND} look={LOOKS.grandma} face={face} lift={0} pose={{ ...w.pose, head: t < JOY ? 4 : 0 - rise * 4 }} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const grannyHead: readonly [number, number] = [GRAN_X, GROUND - GRAN_H - 3]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const visibleClerk = span(t, PIN_START - 0.4, PIN_START - 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Office t={t} />
        <Papers t={t} />
        <Layer opacity={visibleClerk}>
          <Clerk t={t} />
        </Layer>
        <Granny t={t} />
        <Question x={grannyHead[0] + 4} y={grannyHead[1] - 6} show={during(t, GRAN_END - 0.2, JOY - 0.1, 0.2)} t={t} />
        <Hearts t={t} x={grannyHead[0] - 2} y={grannyHead[1] - 4} show={during(t, JOY + 0.1, INK - 0.1, 0.25)} />
        <Bird x={mix(t, 0.5, 2.0, 120, 62)} y={mix(t, 0.5, 2.0, 6, 9.5, easeOut)} t={t} flying={t < 2.0} facing="left" />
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
    { at: 0, label: '大きな やねの おやくしょが 立つ', sound: 'pop' },
    { at: PIN_START, label: '係の人が おしらせを 板に はる' },
    { at: GRAN_START, label: 'こまった おばあさんが やってくる' },
    { at: CLERK_START, label: '係の人が かけよって、紙を わたす', sound: 'pop' },
    { at: JOY, label: 'おばあさん 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '庁 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
