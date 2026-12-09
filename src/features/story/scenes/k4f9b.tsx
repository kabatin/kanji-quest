/*
 * 供(そなえる): お月見の 夜、男の子が 両手で おだんごを そなえる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 男の子の あたまの うしろの 線(せなか がわ の かみ)から つづく 体の ななめ
 *   2画目(丨)  … 男の子の どう と あし
 *   3画目(一)  … 月の まえを よこぎる、細い 夜の 雲
 *   4・5画目   … 台の うしろに かざった すすき 2本
 *   6画目(一)  … おそなえ台の 上の いた(おだんごの おぼん が のる)
 *   7・8画目   … 台の 左右に ひらく 足(男の子が 台に とどく ように ひらいた「ハ」)
 *
 * ながれ
 *   夜、月が 出て、おそなえ台と すすきが できる
 *   → 男の子が おだんごの おぼんを 両手で もって、そっと あるいてくる
 *   → 月を 見あげて にっこり → おぼんを 両手で さしあげ → 台の 上に そっと おく
 *   → ぺこりと おじぎ → にっこり。ほね が ひかって、絵が うすくなり、字「供」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, holdPose, LOOKS, mixLimb, Person, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '供'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 3.0
const LOOK_END = 3.9
const LIFT = 4.7
const SET = 5.5
const BOW = 6.1
const UP = 6.9
const INK = 7.6
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
const STAND_X = 27
const HEIGHT = 46
/** 台の いた(6画目)の 上の たかさ と、おぼんを おく はば・まんなか */
const TABLE_TOP = 61
const TRAY_X = 45
const TRAY_W = 13

const WOOD = '#a5764b'
const WOOD_LIGHT = '#c99765'
const DANGO = '#fffaf0'
const DANGO_SHADE = '#e8dcc4'
const STRAW = '#d9c27a'
const STRAW_DARK = '#b79b52'
const BOY = { ...LOOKS.boy }

/** おだんごを のせた おぼん。(x, y) は まんなか、したが y + 4 */
function Tray({ x, y }: { readonly x: number; readonly y: number }) {
  const base = y + 4
  const balls: readonly (readonly [number, number, number])[] = [
    [-3.6, 0, 2.6],
    [0, 0, 2.6],
    [3.6, 0, 2.6],
    [-1.8, -3.9, 2.5],
    [1.8, -3.9, 2.5],
    [0, -7.4, 2.4],
  ]
  return (
    <g>
      <path d={`M${x - TRAY_W / 2} ${base - 1.6} L${x + TRAY_W / 2} ${base - 1.6} L${x + TRAY_W / 2 - 1.2} ${base} L${x - TRAY_W / 2 + 1.2} ${base} Z`} fill={WOOD_LIGHT} />
      {balls.map(([dx, dy, r]) => (
        <g key={`${dx}:${dy}`}>
          <circle cx={x + dx} cy={base - 1.6 - r + dy} r={r} fill={DANGO} />
          <path d={`M${x + dx - r * 0.6} ${base - 1.6 + dy - r * 0.5} a${r} ${r} 0 0 0 ${r * 1.4} ${r * 0.9}`} fill="none" stroke={DANGO_SHADE} strokeWidth="0.7" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

/** すすき 1本(4・5画目)。ほね が くき、先に ふさふさの ほ */
function Susuki({ n, top, show, sway }: { readonly n: number; readonly top: readonly [number, number]; readonly show: number; readonly sway: number }) {
  return (
    <Layer scaleY={show} origin={[top[0], TABLE_TOP]} rotate={sway}>
      <Bone char={CHAR} n={n} color={STRAW_DARK} width={1.5} />
      <ellipse cx={top[0]} cy={top[1] + 4} rx="2.6" ry="7.5" fill={STRAW} transform={`rotate(${n === 4 ? -6 : 6} ${top[0]} ${top[1] + 4})`} />
      <path d={`M${top[0]} ${top[1] - 2} q${n === 4 ? -1 : 1} 7 0 13`} fill="none" stroke="#fff4cc" strokeWidth="0.8" strokeLinecap="round" />
    </Layer>
  )
}

/** おそなえ台: 左右に ひらく 足(7・8画目)と、上の いた(6画目) */
function Table({ show }: { readonly show: number }) {
  return (
    <Layer scale={show} origin={[67, 96]}>
      <ellipse cx="67" cy="97" rx="32" ry="2.6" fill="#000000" opacity="0.18" />
      {/* いたの したに はば の ひろい まくいた。足は その したから ひらく */}
      <rect x="51" y="62" width="30" height="10" rx="1.5" fill={WOOD} />
      <rect x="36" y="59.6" width="63" height="4.2" rx="1.6" fill={WOOD_LIGHT} />
      <Bone char={CHAR} n={7} color={WOOD} width={4.2} />
      <Bone char={CHAR} n={8} color={WOOD} width={4.2} />
      <Bone char={CHAR} n={6} color={WOOD_LIGHT} width={3.4} />
    </Layer>
  )
}

/** 月の まえを ゆっくり よこぎる 細い 雲(3画目) */
function NightCloud({ t, show }: { readonly t: number; readonly show: number }) {
  const drift = wave(t, 6) * 1.2
  return (
    <Layer opacity={show} x={drift}>
      <Bone char={CHAR} n={3} color="#8fa0c8" width={3.2} />
      <ellipse cx="83" cy="33.6" rx="9" ry="3" fill="#8fa0c8" opacity="0.55" />
    </Layer>
  )
}

/** 男の子の 場所と かっこう と おぼんの 場所 */
function boyAt(t: number): { readonly person: Placement & { readonly face: 'normal' | 'joy' | 'smile'; readonly pose: PersonPose }; readonly tray: readonly [number, number]; readonly held: boolean } {
  const walking = walk(t, { from: STAND_X - 48, to: STAND_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 8 })
  const standing = { ...walking, y: GROUND }
  const hold = holdPose(standing, 'chest', TRAY_W)
  const moving = t < ARRIVE
  const trayAt = hold.at
  // さしあげる → おく: おぼんの 場所を 時間で うごかす
  const lift = span(t, LOOK_END, LIFT, easeInOut)
  const set = span(t, LIFT, SET, easeInOut)
  const rest: readonly [number, number] = [TRAY_X, TABLE_TOP - 4.2]
  const high: readonly [number, number] = [TRAY_X - 4, rest[1] - 5]
  const raised: readonly [number, number] = [trayAt[0] + (high[0] - trayAt[0]) * lift, trayAt[1] + (high[1] - trayAt[1]) * lift]
  const tray: readonly [number, number] = t < LIFT ? raised : [high[0] + (rest[0] - high[0]) * set, high[1] + (rest[1] - high[1]) * set]
  const released = span(t, SET, SET + 0.5, easeInOut)
  const bow = span(t, BOW - 0.4, BOW, easeInOut) * (1 - span(t, UP - 0.4, UP, easeInOut))
  const hang = { swing: 4, bend: 8 }
  const hands = { to: [tray[0] + 2, tray[1] + 4.2] as readonly [number, number] }
  const arm = moving ? hold.pose.rightArm : mixLimb(hands, hang, released)
  const farArm = moving ? hold.pose.leftArm : mixLimb(hands, hang, released)
  const look = span(t, ARRIVE + 0.1, ARRIVE + 0.5, easeOut) * (1 - span(t, LOOK_END - 0.1, LOOK_END + 0.3))
  const face = t < ARRIVE ? 'normal' : t < LOOK_END ? 'joy' : t < UP ? 'normal' : 'smile'
  const pose: PersonPose = {
    rightArm: arm,
    leftArm: farArm,
    torso: bow * 24,
    head: moving ? 4 : -9 * look + bow * 8 + 3 * (1 - look) * (1 - released),
  }
  return { person: { ...standing, pose, face }, tray, held: released < 1 && t < SET + 0.5 }
}

/** あたまの うしろから 月へ むかう ひかり(月を 見あげた しゅんかん の よろこび) */
function MoonGlow({ t }: SceneProps) {
  const p = during(t, ARRIVE + 0.1, LOOK_END + 0.3, 0.3)
  if (p <= 0) return null
  return <circle cx="88" cy="16" r={9 + p * 3} fill="#fff6c8" opacity={0.28 * p} />
}

/** 夜の ほたる(にぎやかし) */
function Fireflies({ t }: SceneProps) {
  const show = span(t, 1.2, 2.0)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[
        [78, 84, 0],
        [94, 76, 2],
        [60, 88, 4],
      ].map(([x, y, ph]) => {
        const glow = 0.5 + 0.5 * wave(t + ph, 1.7)
        return <circle key={ph} cx={x + wave(t + ph, 2.6) * 3} cy={y + wave(t + ph, 3.1, 1) * 2.4} r="0.9" fill="#f6f28a" opacity={0.35 + glow * 0.6} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const { person, tray, held } = boyAt(t)
  const sway = wave(t, 3.2) * 1.2
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} clouds={[]} moon={[88, 16]} />
        <MoonGlow t={t} />
        <NightCloud t={t} show={span(t, 0.2, 0.9)} />
        <Susuki n={4} top={[53.4, 19]} show={span(t, 0.4, 1.0, backOut)} sway={sway} />
        <Susuki n={5} top={[77.8, 14.6]} show={span(t, 0.5, 1.1, backOut)} sway={-sway} />
        <Table show={span(t, 0.3, 0.9, backOut)} />
        <Fireflies t={t} />
        {!held && <Tray x={tray[0]} y={tray[1]} />}
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...person} look={BOY} held={held ? <Tray x={tray[0]} y={tray[1]} /> : undefined} />
        </Layer>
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
    { at: 0, label: 'お月見の 夜。月が 出る', sound: 'pop' },
    { at: WALK, label: '男の子が おだんごを もって あるいてくる' },
    { at: ARRIVE + 0.1, label: '月を 見あげて にっこり', sound: 'pop' },
    { at: LOOK_END, label: '両手で おだんごを さしあげる' },
    { at: SET, label: '台の 上に そっと そなえる', sound: 'pop' },
    { at: BOW, label: 'ぺこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '供 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
