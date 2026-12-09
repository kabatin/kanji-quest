/*
 * 揮(ふるう・しきする): しきしゃが てで タクトを ふって、おおぜいの がくたいを ひとつに する。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(扌) … しきしゃ(おとな)。2画目 が その からだ、1・3画目 が
 *                   タクトを もった うで(さいごに うで を まえへ のばして 3画目の 先あたりへ)
 *   4〜12画目(軍) … ならんだ がくたいの 子どもたち と たいこ(5〜11画目あたり が たいこと 子)
 *                   (字と ぴったり重ならなくても、だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   しきしゃが あるいてくる → 子どもたちの たいこは ばらばら。しきしゃは こまって あせ
 *   → タクトを すっと あげる(子どもたちが 目を むける)→ ひとふり ごとに、たいこが ぴたっと そろう
 *   → おんぷが ふわふわ のぼり、しきしゃも 子どもも にっこり → ほね が ひかって、絵が うすくなり、字「揮」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, Person, Sweat, walk, type Expression, type PersonProps } from '../sceneFigures'

const CHAR = '揮'

/** くぎり の時間(秒) */
const WALK_START = 0.4
const WALK_END = 1.5
/** タクトを すっと あげる */
const RAISE = 2.7
/** ひとふり ごとに そろいはじめる */
const SYNC = 3.3
const INK = 7.0
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
/** しきしゃ(こし)の x。からだ が 2画目に のる */
const CONDUCTOR_X = 29
const CONDUCTOR_HEIGHT = 58
/** ひとふり の 長さ(秒)。たいこも この 間かくで たたく */
const BEAT = 0.6

/** たいこを たたく 子どもたち。まいにち ばらばらの ふえかた・テンポ */
const KIDS = [
  { x: 56, look: { ...LOOKS.boy, top: CLOTHES.yellow.top }, period: 0.47, phase: 0.1 },
  { x: 76, look: LOOKS.girl, period: 0.71, phase: 0.55 },
  { x: 97, look: { ...LOOKS.boy, top: CLOTHES.red.top }, period: 0.39, phase: 0.8 },
] as const

/** たいこの めん(上)の たかさ。子どもの おなかの まえ */
const DRUM_TOP = 73
const DRUM_W = 9
/** 子の こし から たいこの まんなか までの よこの きょり(ひだり むき に たたく) */
const DRUM_DX = -10
/** たたく 手の たかさ。いちばん 下で たいこの めん に とどく */
const HAND_LOW = 69
const HAND_RISE = 6.5

/** 0〜1: 手が あがった 度合い。0 が たたいた しゅんかん */
function upAt(t: number, period: number, phase: number): number {
  return (1 - Math.cos(2 * Math.PI * (t / period + phase))) / 2
}

/** 子の たいこの 手の あがり。ばらばら → そろう */
function kidUp(t: number, kid: (typeof KIDS)[number]): number {
  const together = span(t, SYNC - 0.2, SYNC + 0.5)
  const chaos = upAt(t, kid.period, kid.phase)
  return mix(together, 0, 1, chaos, upAt(t, BEAT, 0))
}

/** しきしゃ の ふり。たたく しゅんかん(0)に 下へ ふりおろす */
function batonUp(t: number): number {
  const swing = span(t, RAISE + 0.3, SYNC + 0.1)
  const beat = upAt(t, BEAT, 0)
  // ふりはじめ の前は あげたまま(1)。そのあと ひとふり ごとに ふる
  return mix(swing, 0, 1, 1, beat)
}

function Drum({ x, hit }: { readonly x: number; readonly hit: number }) {
  // たたいた しゅんかん、めんが ほんの すこし へこむ
  const dent = (1 - hit) * 0.5
  return (
    <g>
      {/* あし(さんきゃく) */}
      <path d={`M${x - 3} ${DRUM_TOP + 8} L${x - 5.5} ${GROUND + 0.5} M${x + 3} ${DRUM_TOP + 8} L${x + 5.5} ${GROUND + 0.5} M${x} ${DRUM_TOP + 8} L${x} ${GROUND + 1}`} stroke="#6b6f78" strokeWidth="1" strokeLinecap="round" fill="none" />
      <rect x={x - DRUM_W / 2} y={DRUM_TOP + 1} width={DRUM_W} height="7.5" rx="1.4" fill="#e8534a" />
      <rect x={x - DRUM_W / 2} y={DRUM_TOP + 3.6} width={DRUM_W} height="1" fill="#f6d9d6" opacity="0.8" />
      <ellipse cx={x} cy={DRUM_TOP + 1 + dent} rx={DRUM_W / 2} ry="1.7" fill="#fff6e4" />
      <ellipse cx={x} cy={DRUM_TOP + 1 + dent} rx={DRUM_W / 2} ry="1.7" fill="none" stroke="#cfd3da" strokeWidth="0.5" />
    </g>
  )
}

/** 子ども 1人。ひだり(しきしゃ)を むいて、たいこを たたく */
function Kid({ t, index }: { readonly t: number; readonly index: number }) {
  const kid = KIDS[index]
  const up = kidUp(t, kid)
  const together = span(t, SYNC + 0.2, SYNC + 0.9)
  const looking = span(t, RAISE - 0.2, RAISE + 0.3)
  const face: Expression = together > 0.5 ? (index === 1 ? 'smile' : 'joy') : looking > 0.5 ? 'surprised' : 'normal'
  const hand: [number, number] = [kid.x + DRUM_DX, HAND_LOW - HAND_RISE * up]
  const handFar: [number, number] = [kid.x + DRUM_DX - 3, HAND_LOW - HAND_RISE * (1 - up * 0.6)]
  const props: PersonProps = {
    x: kid.x,
    y: GROUND,
    build: 'child',
    height: 44,
    facing: 'left',
    look: kid.look,
    face,
    // ばらばら の ときは たいこを みて、そろったら しきしゃを みる
    gazeY: 0.6 * (1 - looking),
    pose: { rightArm: { to: hand }, leftArm: { to: handFar }, head: 3 + 3 * (1 - looking) },
    tools: { right: { kind: 'stick', angle: 130, length: 7 }, left: { kind: 'stick', angle: 130, length: 7 } },
    lift: 0,
  }
  return (
    <>
      <Drum x={kid.x + DRUM_DX} hit={up} />
      <Person {...props} />
    </>
  )
}

/** しきしゃ(主役)。あるいてきて、こまって、タクトを ふって、にっこり */
function Conductor({ t }: { readonly t: number }) {
  const w = walk(t, { from: -22, to: CONDUCTOR_X, start: WALK_START, end: WALK_END, build: 'adult', height: CONDUCTOR_HEIGHT, armSwing: 20 })
  const raise = span(t, RAISE - 0.3, RAISE + 0.4, easeInOut)
  const up = batonUp(t)
  const glad = span(t, SYNC + 0.4, SYNC + 1.0)
  // てまえの うで(むきが みぎ の ときは ひだり)に タクト。はじめは たらして もつ
  const hang = { swing: 8, bend: 22 }
  const hand: [number, number] = [CONDUCTOR_X + 8, 55 - 8 * up]
  const arm = mixLimb(w.pose.leftArm ?? hang, mixLimb(hang, { to: hand }, raise), span(t, WALK_END - 0.1, WALK_END + 0.3))
  const angle = mix(raise, 0, 1, 100, mix(up, 0, 1, 20, -60))
  const face: Expression = t < WALK_END ? 'normal' : glad > 0.5 ? 'joy' : t < RAISE - 0.2 ? 'worried' : 'normal'
  const worry = t >= WALK_END ? wave(t, 0.9) * 5 * (1 - raise) : 0
  return (
    <>
      <Person
        {...w}
        y={GROUND}
        face={face}
        look={{ ...LOOKS.man, top: '#37506e', bottom: '#2c3447' }}
        gazeY={0}
        pose={{ ...w.pose, leftArm: arm, head: t < WALK_END ? 4 : worry + (1 - glad) * 2 }}
        tools={t >= WALK_START + 0.2 ? { left: { kind: 'stick', angle, length: 15 } } : undefined}
      />
      <Sweat t={t} x={CONDUCTOR_X - 4} y={39} show={during(t, WALK_END + 0.2, RAISE - 0.1, 0.2)} />
    </>
  )
}

/** ばらばらの ときの ぎざぎざ(音が ずれて うるさい しるし) */
function Noise({ t }: { readonly t: number }) {
  const show = during(t, WALK_END + 0.1, RAISE + 0.1, 0.25)
  if (show <= 0) return null
  const j = wave(t, 0.25) * 1.2
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${60 + j} 52 l3 -3 l-2 5 l3 -3`} />
      <path d={`M${76 - j} 49 l-3 -3 l2 5 l-3 -3`} />
      <path d={`M${90 + j} 54 l3 -3 l-2 5 l3 -3`} />
    </g>
  )
}

/** そろったら、たいこから おんぷが ふわふわ のぼる */
function Notes({ t }: { readonly t: number }) {
  const colors = ['#f07f9e', '#4f9be0', '#f0a43c'] as const
  return (
    <>
      {KIDS.map((kid, i) =>
        [0, 1].map((k) => {
          const born = SYNC + 0.4
          const cycle = 1.8
          const local = t - born - k * (cycle / 2) - i * 0.2
          if (local < 0) return null
          const p = (local % cycle) / cycle
          const fade = during(t, born, INK, 0.3) * Math.sin(Math.min(1, p) * Math.PI)
          if (fade <= 0) return null
          const nx = kid.x - 6 + Math.sin(p * 6 + i) * 3
          const ny = 62 - p * 30
          return (
            <g key={`${i}-${k}`} opacity={fade} fill={colors[i]} stroke={colors[i]}>
              <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" strokeWidth="0.8" />
              <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" stroke="none" />
              <ellipse cx={nx + 1.8} cy={ny - 0.8} rx="1.1" ry="0.8" stroke="none" />
            </g>
          )
        }),
      )}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const band = span(t, 0.0, 0.5, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={band}>
          {KIDS.map((_, i) => (
            <Kid key={i} t={t} index={i} />
          ))}
        </Layer>
        <Conductor t={t} />
        <Noise t={t} />
        <Notes t={t} />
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
    { at: 0, label: 'がくたいが まっている', sound: 'pop' },
    { at: WALK_START, label: 'しきしゃが あるいてくる' },
    { at: WALK_END + 0.2, label: 'たいこが ばらばらで こまる' },
    { at: RAISE, label: 'タクトを すっと あげる', sound: 'pop' },
    { at: SYNC, label: 'ひとふり ごとに ぴたっと そろう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '揮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
