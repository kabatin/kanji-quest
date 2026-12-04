/*
 * 荷(に): くさの たばを あたまに かついで はこぶ。おもい にもつ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … かついだ くさの たば(よこに ながく のびる)
 *   2・3画目(丨) … たばから 上へ のびた くさの は
 *   4画目(ノ)    … はこぶ 人の せなか がわの ふくの すそ・かみ の ながれ(だいたい おなじ むき)
 *   5画目(丨)    … 人の どう と あし
 *   6〜10画目    … 人の まえに ある にもの(はこ)の かたち
 *
 * ながれ
 *   くさの たばを かついだ 人が、おもくて あせを かきながら あるいてくる
 *   → 目的地に ついて「ふう」と ためいき。たばを ぐっと ささえなおす
 *   → ぶじに はこべて にっこり → ほね が ひかって、絵が うすくなり、字「荷」が のこる
 */
import { during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Crate, holdPose, LOOKS, PALETTE, Person, Sigh, Sweat, walk, type Point } from '../sceneFigures'

const CHAR = '荷'

/** くぎり の時間(秒) */
const WALK = 0.6
const ARRIVE = 4.3
const SMILE = 5.4
const INK = 6.4
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 人(こし)の とまる x。どう と あし が 5画目に のる */
const STAND_X = 27.5
const HEIGHT = 58
/** たば の よこの ながさ(あたまの うしろ 側 / まえ 側) */
const BACK_LEN = 12
const FRONT_LEN = 62

/** くさの たば。まんなかを ひもで しばり、よこに ながく のびる */
function Bundle({ t, at, grow }: { readonly t: number; readonly at: Point; readonly grow: number }) {
  const [cx, cy] = at
  const x0 = cx - BACK_LEN * grow
  const x1 = cx + FRONT_LEN * grow
  // は の さき は かるく ゆれる
  const tipSway = wave(t, 1.3) * 0.8
  const blade = (x: number, up: number, lean: number) => `M${x} ${cy - 2.5} q${lean * 0.4 + tipSway} ${-up * 0.5} ${lean + tipSway} ${-up}`
  return (
    <g>
      <path d={`M${x0} ${cy + 3.4} Q${cx + 20} ${cy + 5.4} ${x1} ${cy + 3}`} fill="none" stroke={PALETTE.leafDark} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${x0 + 1} ${cy + 0.6} Q${cx + 20} ${cy + 2.2} ${x1 - 1} ${cy + 0.2}`} fill="none" stroke={PALETTE.leaf} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${x0 + 2} ${cy - 2.2} Q${cx + 20} ${cy - 0.8} ${x1 - 2} ${cy - 2.6}`} fill="none" stroke={PALETTE.leafLight} strokeWidth="3" strokeLinecap="round" />
      {/* 上へ のびた は */}
      <g fill="none" stroke={PALETTE.leaf} strokeWidth="1.8" strokeLinecap="round" opacity={span(t, 0.1, 0.8)}>
        <path d={blade(cx - 6, 10, -2)} />
        <path d={blade(cx + 12, 12, -1.5)} />
        <path d={blade(cx + 30, 11, 2)} />
        <path d={blade(cx + 48, 10, 1.5)} />
      </g>
      {/* しばった ひも */}
      <rect x={cx - 1.8} y={cy - 4.4} width="3.6" height="9.4" rx="1.4" fill="#c98a4b" />
      <rect x={cx + 24} y={cy - 4} width="3" height="8.4" rx="1.2" fill="#c98a4b" />
    </g>
  )
}

/** 人の 場所・かっこう・たば の 場所 */
function carrier(t: number) {
  const w = walk(t, { from: STAND_X - 15, to: STAND_X, start: WALK, end: ARRIVE - 0.1, build: 'adult', height: HEIGHT, armSwing: 6 })
  const base = { ...w, y: GROUND }
  const hold = holdPose(base, 'overhead', 14)
  // おもくて からだが ゆれる。ついた あとは ささえなおして ぐっと のびる
  const heavy = during(t, WALK, ARRIVE + 0.2, 0.2)
  const bob = wave(t, 0.5) * 1.4 * heavy
  const pose = { ...w.pose, ...hold.pose, head: 6 * heavy - 3 * span(t, SMILE, SMILE + 0.5) }
  const face = t < ARRIVE ? 'worried' : t < SMILE ? 'strain' : 'smile'
  const lift = Math.sin(span(t, ARRIVE + 0.5, ARRIVE + 1.1) * Math.PI) * 1.2
  return { person: { ...base, pose, face } as const, at: [hold.at[0], hold.at[1] + bob - lift] as Point }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const { person, at } = carrier(t)
  const grow = 1
  const head = [person.x + 4, GROUND - HEIGHT + 4] as const
  // とんでいく とり と、おちる は
  const birdP = span(t, 2.0, 6.0)
  const leafP = span(t, ARRIVE + 0.2, ARRIVE + 1.8)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* ゴール の にもつ: はこびさき に おいて ある はこ */}
        <Layer opacity={span(t, 0.5, 1.2)}>
          <Crate x={86} y={GROUND - 5} width={14} tape />
        </Layer>
        <Bird x={118 - birdP * 140} y={14 + Math.sin(birdP * 5) * 4} t={t} flying facing="left" />
        <Person {...person} look={LOOKS.boy} held={<Bundle t={t} at={at} grow={grow} />} />
        <Sweat t={t} x={head[0] - 8} y={head[1] + 2} show={during(t, WALK + 0.2, ARRIVE + 0.2, 0.2)} />
        <Sigh x={head[0] - 7} y={head[1] + 8} p={span(t, ARRIVE + 0.1, ARRIVE + 1.1, easeOut)} show={during(t, ARRIVE + 0.1, ARRIVE + 1.1, 0.2)} />
        {leafP > 0 && leafP < 1 ? (
          <path
            d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z"
            fill={PALETTE.leafLight}
            transform={`translate(${at[0] + 20 + Math.sin(leafP * 8) * 4} ${at[1] + 3 + leafP * (GROUND - at[1] - 6)}) rotate(${Math.sin(leafP * 8) * 50})`}
          />
        ) : null}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'くさの たばを かつぐ', sound: 'pop' },
    { at: WALK, label: 'おもくて あせを かきながら あるく' },
    { at: ARRIVE, label: 'ついた。ふう', sound: 'pop' },
    { at: SMILE, label: 'ぶじに はこべた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '荷 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
