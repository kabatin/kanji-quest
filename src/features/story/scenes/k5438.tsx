/*
 * 吸(すう): あつい日、のどが かわいた 子が ストローで ジュースを きゅーっと すう。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(口) … 子の くち(ストローを くわえる ところ)。さいごに ぱかっと「口」の形に
 *   4〜6画目(及) … ストローと コップ(ななめに のびる ストロー・ジュースの つつ)
 *   ※ 絵は 現実の 形を まもり、字の画とは だいたい 同じ 場所・同じ 向き
 *
 * ながれ
 *   あつくて あせを かいた 子が あるいてくる → 台の上の ジュースに 気づいて にっこり
 *   → コップを 手に とって ストローを くわえる → きゅーっと 3かい すうと ジュースが へる
 *   → 「ぷはー」と 大よろこび → ほね が ひかって、絵が うすくなり、字「吸」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Expression, type PersonPose, type Point } from '../sceneFigures'

const CHAR = '吸'

/** くぎり の時間(秒) */
const WALK = 0.6
const ARRIVE = 2.2
const NOTICE = 2.4
const PICK = 3.1
const SIP = 4.4
const GULP_END = 6.4
const INK = 7.0
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const KID_X = 27
const KID_HEIGHT = 44
/** 台(ざぶとん ほどの 小さな つくえ) */
const STAND_X = 43
const STAND_TOP = 74
/** コップ の 大きさ */
const CUP_W = 8
const CUP_H = 11
/** ジュース の 色 */
const JUICE = '#ff9a3c'
const JUICE_DARK = '#f07a1c'

/** 子 の 場所 と かっこう(あるく → たちどまる) */
function kidAt(t: number) {
  return walk(t, { from: KID_X - 44, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
}

/** コップ の 場所。台の上 → 手 → くち の 近く */
function cupCenter(t: number, head: Point, radius: number): Point {
  const onStand: Point = [STAND_X, STAND_TOP - CUP_H / 2]
  const drinking: Point = [head[0] + radius * 1.55, head[1] + radius * 2.15]
  const k = span(t, PICK, PICK + 0.8, easeInOut)
  return [mix(k, 0, 1, onStand[0], drinking[0]), mix(k, 0, 1, onStand[1], drinking[1]) - Math.sin(k * Math.PI) * 4]
}

/** ジュース の のこり(1 → 0.25)。3かい に 分けて すう */
function juiceLevel(t: number): number {
  const sips = [span(t, SIP, SIP + 0.6), span(t, SIP + 0.7, SIP + 1.3), span(t, SIP + 1.4, SIP + 2.0)]
  return 1 - 0.25 * sips[0] - 0.25 * sips[1] - 0.25 * sips[2]
}

/** ストロー つき の コップ。ストローの さき(tip)は 手前から くちへ */
function Cup({ t, c, tip }: { readonly t: number; readonly c: Point; readonly tip: Point }) {
  const level = juiceLevel(t)
  const top = c[1] - CUP_H / 2
  const bottom = c[1] + CUP_H / 2
  const halfTop = CUP_W / 2
  const halfBottom = CUP_W / 2 - 0.9
  const juiceTop = bottom - (CUP_H - 1.2) * level
  const edge = (y: number): number => halfBottom + ((halfTop - halfBottom) * (bottom - y)) / CUP_H
  const sipping = during(t, SIP, SIP + 2.0, 0.05) > 0 && ((t - SIP) % 0.7) < 0.6
  const flow = ((t - SIP) * 5) % 4
  const strawBase: Point = [c[0] + 0.5, top + 1]
  return (
    <g>
      {/* ストロー(コップの中も すけて 見える) */}
      <path d={`M${strawBase[0]} ${bottom - 2} L${strawBase[0]} ${top}`} stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <path d={`M${strawBase[0]} ${bottom - 2} L${strawBase[0]} ${top}`} stroke="#e85a6b" strokeWidth="0.5" strokeLinecap="round" strokeDasharray="1.2 1.2" opacity="0.9" />
      {/* コップ と ジュース */}
      <path d={`M${c[0] - halfTop} ${top} L${c[0] + halfTop} ${top} L${c[0] + halfBottom} ${bottom} L${c[0] - halfBottom} ${bottom} Z`} fill="#dff1fb" opacity="0.8" />
      <path d={`M${c[0] - edge(juiceTop)} ${juiceTop} L${c[0] + edge(juiceTop)} ${juiceTop} L${c[0] + halfBottom} ${bottom} L${c[0] - halfBottom} ${bottom} Z`} fill={JUICE} />
      <ellipse cx={c[0]} cy={juiceTop} rx={edge(juiceTop)} ry="0.8" fill={JUICE_DARK} />
      <path d={`M${c[0] - halfTop + 1} ${top + 1.5} L${c[0] - halfBottom + 0.9} ${bottom - 1.5}`} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.7" />
      {/* のびた ストロー: コップ から くち へ(上の はんぶん) */}
      <path d={`M${strawBase[0]} ${top} L${tip[0]} ${tip[1]}`} stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" />
      <path d={`M${strawBase[0]} ${top} L${tip[0]} ${tip[1]}`} stroke="#e85a6b" strokeWidth="0.55" strokeLinecap="round" strokeDasharray="1.3 1.3" />
      {/* すうと ジュースが ストローを のぼる */}
      {sipping ? (
        <path d={`M${strawBase[0]} ${top} L${tip[0]} ${tip[1]}`} stroke={JUICE} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="2 2.2" strokeDashoffset={-flow} />
      ) : null}
    </g>
  )
}

/** 台(ジュース を のせる 小さな つくえ) */
function Stand({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.7, backOut)
  return (
    <Layer scale={grow} origin={[STAND_X, GROUND]}>
      <rect x={STAND_X - 8} y={STAND_TOP} width="16" height="3" rx="1.2" fill={PALETTE.bark} />
      <rect x={STAND_X - 6.5} y={STAND_TOP + 3} width="2.6" height={GROUND - STAND_TOP - 3} fill={PALETTE.barkDark} />
      <rect x={STAND_X + 3.9} y={STAND_TOP + 3} width="2.6" height={GROUND - STAND_TOP - 3} fill={PALETTE.barkDark} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const base = kidAt(t)
  const walking = t < ARRIVE
  const rig = personRig({ ...base, y: GROUND, build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  const radius = rig.body.headR * rig.scale
  const cup = cupCenter(t, head, radius)
  const hold = span(t, PICK, PICK + 0.8, easeInOut)
  const mouth: Point = [head[0] + radius * 0.95, head[1] + radius * 0.35]
  // ストローの さき: はじめは 上へ ぴんと、くわえると くち へ
  const bite = span(t, PICK + 0.6, PICK + 1.2, easeInOut)
  const idleTip: Point = [cup[0] + 1.5, cup[1] - CUP_H / 2 - 7]
  const tip: Point = [mix(bite, 0, 1, idleTip[0], mouth[0]), mix(bite, 0, 1, idleTip[1], mouth[1])]

  // うで: おろす → コップの よこへ のばす → いっしょに くちの ほうへ
  const hang = { swing: 4, bend: 8 }
  const reachNear = span(t, NOTICE + 0.3, PICK + 0.2, easeInOut)
  const holdAt: Point = [cup[0] - 2.2, cup[1] + 1.5]
  const holdAt2: Point = [cup[0] + 0.6, cup[1] + 2.5]
  const grip = Math.max(reachNear, hold)
  const pose: PersonPose = walking
    ? { ...base.pose, torso: 3, head: 4 }
    : {
        rightArm: mixLimb(hang, { to: holdAt }, grip),
        leftArm: mixLimb(hang, { to: holdAt2 }, grip),
        torso: -2 * hold + wave(t, 0.7) * (t >= SIP && t < GULP_END ? 1 : 0),
        head: t < NOTICE ? 4 : t >= SIP && t < GULP_END ? -3 : 0,
      }
  const face: Expression =
    t < ARRIVE ? 'worried' : t < NOTICE + 0.5 ? 'surprised' : t < SIP ? 'smile' : t < GULP_END ? 'closed' : 'joy'
  const standCup = hold < 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[88, 16]} />
        <Stand t={t} />
        {/* 台の上の ジュース(まだ 手に とる まえ) */}
        {standCup ? (
          <Layer opacity={span(t, 0.7, 0.95)}>
            <Cup t={t} c={cup} tip={tip} />
          </Layer>
        ) : null}
        <Person {...base} y={GROUND} build="child" height={KID_HEIGHT} look={LOOKS.girl} face={face} pose={pose} />
        {!standCup ? <Cup t={t} c={cup} tip={tip} /> : null}
        <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, WALK + 0.1, NOTICE + 0.2, 0.2)} />
        <Sigh x={head[0] + 8} y={head[1] + 3} p={span(t, GULP_END, GULP_END + 0.6, easeOut)} show={during(t, GULP_END, GULP_END + 0.7, 0.2)} dir={1} />
        <Bird x={118 - span(t, 1.0, 5.0) * 60} y={32 + Math.sin(t * 2) * 2} t={t} flying facing="left" size={0.8} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'あつい日', sound: 'pop' },
    { at: WALK, label: 'あせを かいた 子が あるいてくる' },
    { at: NOTICE, label: 'ジュースを 見つけた', sound: 'pop' },
    { at: PICK, label: 'コップを とって ストローを くわえる' },
    { at: SIP, label: 'きゅーっと すう' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '吸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
