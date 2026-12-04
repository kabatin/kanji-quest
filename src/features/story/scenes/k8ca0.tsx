/*
 * 負(まける・おう): たからを せおって はしったら、ぬかされた。
 *
 * ほね(画と絵の対応)  部位: 𠂊(ひと)= 1・2画目 / 貝(かい)= 3〜9画目
 *   1・2画目 … たからの 上で むすんだ ひもの はし(ひとが せおう ための ひも)
 *   3〜7画目 … せおった たからばこ(わく と、よこの 木の おび)
 *   8・9画目 … はこの 下から ふんばる ひとの 足(だいたい この あたり)
 *
 * ながれ
 *   おとなが おもい たからばこを せおって、にこにこ はしりだす
 *   → だんだん おもくて くるしくなる(あせ・ぐっと 力を 入れる)
 *   → うしろから かるい 子が ぬいていく。「はっ」と びっくり
 *   → ぬかされて しょんぼり(ためいき)。まけた
 *   → ほね が ひかって、絵が うすくなり、字「負」が のこる
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, Notice, PALETTE, Person, personRig, run, Sigh, Sweat, type Placement } from '../sceneFigures'

const CHAR = '負'

/** くぎり の時間(秒) */
const START = 0.5
const TIRED = 1.8
const PASSED = 3.3
const STOP = 3.9
const INK = 6.4
const DONE = 9.4
const DURATION = 10.4

const GROUND = 96
/** かるい 子は てまえの 道を はしる(足もとの y が 大きい ほど てまえ) */
const RIVAL_GROUND = 100

const CARRIER_FROM = 35
const CARRIER_TO = 72
const CARRIER_HEIGHT = 58
const RIVAL_HEIGHT = 46

/** せおう はこ の 大きさ(せなかに のる くらい) */
const CHEST_W = 28
const CHEST_H = 26

/** せおって はしる おとな。おもくて 歩幅が せまく、うでは はこを ささえる */
function carrierAt(t: number): Placement & { readonly face: 'smile' | 'strain' | 'surprised' | 'sad' } {
  const r = run(t, { from: CARRIER_FROM, to: CARRIER_TO, start: START, end: STOP, build: 'adult', height: CARRIER_HEIGHT, stride: 17, armSwing: 20, footLift: 9 })
  const slump = span(t, STOP, STOP + 0.6, easeOut)
  const bend = 14 + span(t, TIRED, PASSED, easeOut) * 8 + slump * 6
  const face = t < TIRED ? 'smile' : t < PASSED - 0.2 ? 'strain' : t < STOP + 0.1 ? 'surprised' : 'sad'
  const chest = chestAt(r.x)
  // うで は うしろへ まわして、はこの 下を ささえる(うで の 長さ は かえない)
  const support = { to: [chest.x + 2, chest.y + CHEST_H / 2 - 2] as const }
  return {
    ...r,
    y: GROUND,
    pose: { ...r.pose, torso: bend, head: slump * 8 - 4, leftArm: support, rightArm: support },
    face,
  }
}

/** はこの 中心。ひとの こし の すこし うしろ、かたの 高さに のる */
function chestAt(hipX: number): { readonly x: number; readonly y: number } {
  return { x: hipX - 13, y: 61 }
}

/** せおった たからばこ。ふたの 金色の ふち と、ひもを むすんだ 上の はし */
function Chest({ x, y, t }: { readonly x: number; readonly y: number; readonly t: number }) {
  const left = x - CHEST_W / 2
  const top = y - CHEST_H / 2
  const glint = Math.max(0, wave(t, 1.6))
  return (
    <g data-part="chest">
      {/* ひも: はこの 上で むすんだ はし(1・2画目に あたる) */}
      <path d={`M${x + 2} ${top} q-4 -6 -9 -9 M${x + 2} ${top} q5 -4 9 -3 q2 2 0 5`} fill="none" stroke="#c9a064" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={left} y={top} width={CHEST_W} height={CHEST_H} rx="3" fill="#a8683a" />
      {/* よこの 木の おび */}
      {[0.3, 0.55, 0.8].map((k) => (
        <path key={k} d={`M${left + 1} ${top + CHEST_H * k} h${CHEST_W - 2}`} stroke="#7a4524" strokeWidth="1" strokeLinecap="round" />
      ))}
      {/* ふた と ふち(金色) */}
      <rect x={left} y={top} width={CHEST_W} height="8" rx="3" fill="#c78443" />
      <rect x={left - 0.6} y={top + 7} width={CHEST_W + 1.2} height="1.8" rx="0.8" fill={PALETTE.sun} />
      <rect x={x - 2.2} y={top + 6} width="4.4" height="5" rx="1" fill={PALETTE.sun} />
      <circle cx={x} cy={top + 8.6} r="0.9" fill="#7a4524" />
      {/* きらり */}
      <path d={`M${left + 5} ${top + 3} l1.6 -2.6 l1.6 2.6 l-1.6 2.6 Z`} fill="#fff7c8" opacity={0.4 + glint * 0.6} />
    </g>
  )
}

/** ぬいていく かるい 子。にこにこ、てぶらで はやい */
function rivalAt(t: number): Placement & { readonly face: 'joy' | 'normal' } {
  const r = run(t, { from: -24, to: 128, start: 1.5, end: 5.2, build: 'child', height: RIVAL_HEIGHT })
  return { ...r, y: RIVAL_GROUND, face: 'joy' }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const carrier = carrierAt(t)
  const rival = rivalAt(t)
  const head = personRig(carrier).world.head
  const chest = chestAt(carrier.x)
  // ぬかれる しゅんかん に、ぬいた 子の あしもとから ほこり
  const dustP = span(t, PASSED - 0.3, PASSED + 0.5)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* はこ は せなかがわ(ひとの うしろ)に なるので さきに 描く */}
        <Chest x={chest.x} y={chest.y} t={t} />
        <Person {...carrier} look={LOOKS.man} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, TIRED, STOP + 0.2, 0.3)} />
        <Notice x={head[0] + 3} y={head[1] - 11} r={4} show={during(t, PASSED - 0.2, PASSED + 0.5, 0.15)} />
        <Sigh x={head[0] + 8} y={head[1] + 4} p={span(t, STOP + 0.2, STOP + 1.4, easeOut)} show={during(t, STOP + 0.2, STOP + 1.6, 0.3)} dir={1} />
        <Dust x={Math.min(rival.x - 8, 100)} y={RIVAL_GROUND} p={dustP} />
        <Person {...rival} look={LOOKS.boy} />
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
    { at: 0, label: 'おもい たからばこを せおって はしりだす', sound: 'pop' },
    { at: TIRED, label: 'おもくて くるしい' },
    { at: PASSED, label: 'かるい 子に ぬかされる', sound: 'pop' },
    { at: STOP, label: 'まけちゃった' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '負 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
