/*
 * 蔵(ぞう・くら): とれた やさいを、草で おおって、ひんやり しまう。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … くらの やねに かぶせた 草の たば(よこに ながい)
 *   2・3画目(丶丿) … やねから ぴょこんと 出た 草の はっぱ
 *   4画目(丿)    … くらの 左の はしら(すこし ななめ)
 *   5画目(一)    … くらの うえの はり(よこぎ)
 *   6画目(丨)    … くらの なかの まんなかの はしら
 *   7・10・12画目 … たな いた(上・中・下)
 *   8画目(丨)    … たなから ぶらさがる たまねぎの ひも
 *   9画目         … たなの はこ(やさいを いれる)
 *   11画目(丨)   … たな の ささえ
 *   13・14画目   … 右がわの ななめの とびら いた と ささえ
 *   15画目(丶)   … やねの すみの かざり
 *
 * ながれ
 *   あつい 日。男の子が とれた やさいを かかえて、あせを かきながら くらへ はこんでくる
 *   → たなに 1本ずつ ならべる(下の たな → 上の たな)
 *   → おとうさんが 草の たばを かかえて やってきて、くらの やねに 草を かぶせる
 *   → ひんやりした 風が ふいて、男の子は ほっと にっこり 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「蔵」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, mixLimb, mixPose, PALETTE, Person, posture, Sigh, Sweat, walk, type Placement } from '../sceneFigures'

const CHAR = '蔵'

/** くぎり の時間(秒) */
const KID_WALK = 0.5
const KID_STOP = 2.4
/** やさいを たなへ ならべる(1本 ごと の はじまり) */
const SHELVE = [2.8, 3.75, 4.7] as const
const SHELVE_LEN = 0.95
const SHELVE_END = 5.65
/** おとうさん が 草を もって くる */
const DAD_WALK = 3.3
const DAD_STOP = 5.3
const LIFT = 5.5
const SPREAD = 6.1
const SPREAD_END = 6.9
const COOL = 7.0
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID_X = 32
const DAD_X = 90
/** おとうさん の 手(やねの 草に とどく ところ) */
const DAD_HAND: readonly [number, number] = [80, 29]

/** やさい の 色 */
const VEG = { daikon: '#fbfaf0', daikonShade: '#e4e3d0', carrot: '#f2872e', carrotShade: '#d56d1b', onion: '#e8b66a', onionShade: '#c98f3f' } as const
/** くらの なかの かべ(やさい が よく 見える くらい いろ)と 草の いろ */
const WALL_DARK = '#5e4332'
const GRASS = '#9ad45e'
const GRASS_DARK = '#6fb23f'

/** だいこん。rot=0 で よこ(はっぱ が 左)、rot=90 で はっぱ が 上 */
function Daikon({ x, y, rot = 0 }: { readonly x: number; readonly y: number; readonly rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M-8 -1.3 Q-4 -2.8 2 -2.4 Q6 -2 7 0 Q6 2 2 2.4 Q-4 2.8 -8 1.3 Z" fill={VEG.daikon} />
      <path d="M-8 0.4 Q-4 1.8 2 1.6 Q5 1.4 6.4 0.5 Q5 2 2 2.4 Q-4 2.8 -8 1.3 Z" fill={VEG.daikonShade} />
      <path d="M-8 0 Q-11 -3 -14 -3 M-8 0 Q-11.4 0 -14.6 0.4 M-8 0 Q-11 3 -14 3.4" fill="none" stroke={PALETTE.leaf} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  )
}

/** にんじん。rot=0 で よこ(はっぱ が 左、先 が 右) */
function Carrot({ x, y, rot = 0 }: { readonly x: number; readonly y: number; readonly rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M-5 -1.5 Q0 -2 6.5 0 Q0 2 -5 1.5 Z" fill={VEG.carrot} />
      <path d="M-5 0.5 Q0 1 6 0.2 Q0 2 -5 1.5 Z" fill={VEG.carrotShade} />
      <path d="M-5 0 Q-7.6 -2 -9.6 -1.6 M-5 0 Q-7.8 0.2 -10 1.2" fill="none" stroke={PALETTE.leaf} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/** たなに ならべる やさい 3つ。どれを どこへ おくか */
const SHELF_ITEMS = [
  { at: [43, 83.8] as const, node: (x: number, y: number, rot: number) => <Daikon x={x} y={y} rot={rot} /> },
  { at: [57, 83.8] as const, node: (x: number, y: number, rot: number) => <Daikon x={x} y={y} rot={rot} /> },
  { at: [48, 72.2] as const, node: (x: number, y: number, rot: number) => <Carrot x={x} y={y} rot={rot} /> },
] as const

/** くら。ゆかから せりあがる 木の たな。(1〜15画 に そって つくる) */
function Kura({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  const woodW = (n: number, w: number, dark = false) => <Bone key={n} char={CHAR} n={n} color={dark ? PALETTE.barkDark : PALETTE.bark} width={w} />
  return (
    <>
      <ellipse cx="56" cy="97.6" rx={44 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[56, 97]}>
        {/* なかの かべ: やねの 下 から ゆか まで */}
        <rect x="24.5" y="29" width="58" height="68" fill={WALL_DARK} />
        <path d="M24.5 62 H82.5 M24.5 80 H82.5" stroke="#4d3628" strokeWidth="0.8" />
        {/* 右がわ の ななめ の とびら(13・14・15画) */}
        {woodW(13, 5.4)}
        {woodW(14, 3.4, true)}
        {woodW(15, 2.8, true)}
        {/* はしら と はり(4・5・6画) */}
        {woodW(4, 5.2)}
        {woodW(5, 4.2)}
        {woodW(6, 3.6)}
        {/* たな いた(7・10・12画)と ささえ(11画) */}
        {woodW(7, 3, true)}
        {woodW(10, 3, true)}
        {woodW(12, 3, true)}
        {woodW(11, 2.4)}
        {/* 9画目: やさい ばこ(中の たなに のった はこ) */}
        <Bone char={CHAR} n={9} color={PALETTE.soil} width={2.6} />
      </Layer>
      {/* 8画目: たまねぎ を つるした ひも(たなから ぶらさがる) */}
      <Layer opacity={rise}>
        <Bone char={CHAR} n={8} color="#c9a66b" width={1.1} />
        <ellipse cx="48.4" cy="60.6" rx="2.9" ry="2.4" fill={VEG.onion} />
        <ellipse cx="48.4" cy="60.9" rx="2.9" ry="1.5" fill={VEG.onionShade} />
        <path d="M48.4 58.4 q-0.6 -1.6 0 -2.4" stroke={VEG.onionShade} strokeWidth="0.8" fill="none" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** 草を かぶせた やね(1・2・3画)。てまえ(右)から ひろがる */
function Thatch({ t }: SceneProps) {
  const p = span(t, SPREAD, SPREAD_END, easeOut)
  if (p <= 0) return null
  // くらの 右はし(おとうさん の 手)から 左へ 草が ひろがる。ぜんぶ おおうまで はっぱ は のぞかない
  const sprigs = span(t, SPREAD_END - 0.3, SPREAD_END + 0.2, backOut)
  return (
    <>
      <Layer scaleX={Math.max(p, 0.001)} origin={[85, 22]}>
        <Bone char={CHAR} n={1} color={GRASS_DARK} width={10.5} />
        <Bone char={CHAR} n={1} color={GRASS} width={7.6} />
        {/* ほそい すじ(草 の たば らしく) */}
        <path d="M20 21.4 H82 M22 24.2 H80" stroke={GRASS_DARK} strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
      </Layer>
      <Layer scale={Math.max(sprigs, 0.001)} origin={[38, 24]}>
        <Bone char={CHAR} n={2} color={GRASS} width={3.4} />
      </Layer>
      <Layer scale={Math.max(sprigs, 0.001)} origin={[61.5, 24]}>
        <Bone char={CHAR} n={3} color={GRASS} width={3.4} />
      </Layer>
    </>
  )
}

/** 草の たば(よこに ながい)。x, y は まんなか */
function GrassBundle({ x, y, p = 1 }: { readonly x: number; readonly y: number; readonly p?: number }) {
  if (p <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={p}>
      <path d="M-11 -2 Q0 -4.4 11 -2.4 L12 0 Q0 1.6 -12 0.4 Z" fill={GRASS} />
      <path d="M-12 0.4 Q0 1.6 12 0 Q10 2.6 0 3.2 Q-10 3.2 -12 0.4 Z" fill={GRASS_DARK} />
      <path d="M-12 0.2 q-3 -1 -4.4 -3 M-12 1.2 q-3.4 0.6 -5 -0.6 M12 -0.4 q3 -1.4 4.4 -3.4 M12 0.8 q3.6 0.2 5 -1.2" fill="none" stroke={GRASS} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M-2 -3.4 q-0.6 3.6 0 6.8" stroke="#c9a66b" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** 男の子の かっこう と やさいを ならべる うごき */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: KID_WALK, end: KID_STOP, build: 'child', height: 44, armSwing: 14 })
  // やさい が ひくい たな(1・2本め)では しゃがんで、中の たな(3本め)では たつ
  const squat = span(t, SHELVE[0] - 0.4, SHELVE[0], easeInOut) * (1 - span(t, SHELVE[2] - 0.3, SHELVE[2] + 0.1, easeInOut))
  const stand = posture('stand', 'right')
  const body = t < KID_STOP ? walking.pose : mixPose(stand, posture('squat', 'right'), squat)
  const place: Placement = { ...walking, y: GROUND, pose: { ...body, torso: (body.torso ?? 0) + (t < KID_STOP ? 8 : 0) } }
  const hold = holdPose(place, 'chest', 11)
  return { walking, place, hold, squat }
}

function Kid({ t }: SceneProps) {
  const { walking, place, hold } = kidAt(t)
  // いま 手に もっている やさい の かず
  const grabbed = SHELVE.filter((s) => t >= s + SHELVE_LEN * 0.22).length
  const remaining = 3 - grabbed
  // 1本ずつ はこぶ: 手が たば へ のびて、つかんで、たなへ おいて、もどる
  let arm: ReturnType<typeof mixLimb> | undefined
  let carried: { readonly x: number; readonly y: number; readonly rot: number; readonly i: number } | undefined
  SHELVE.forEach((s, i) => {
    const u = span(t, s, s + SHELVE_LEN)
    if (u <= 0 || u >= 1) return
    const reach = span(u, 0, 0.22) * (1 - span(u, 0.82, 1))
    const move = span(u, 0.22, 0.66, easeInOut)
    const [tx, ty] = SHELF_ITEMS[i].at
    const px = mix(move, 0, 1, hold.at[0], tx)
    const py = mix(move, 0, 1, hold.at[1], ty) - Math.sin(move * Math.PI) * 5
    arm = mixLimb(hold.pose.leftArm ?? { swing: 20, bend: 40 }, { to: [px, py] }, reach)
    if (u > 0.22 && u < 0.82) carried = { x: px, y: py, rot: mix(move, 0, 1, 80, 0), i }
  })
  const done = t >= SHELVE_END
  const cheer = span(t, COOL + 0.6, COOL + 1.0, easeOut)
  const hop = Math.abs(wave(t - COOL - 1, 0.5)) * 2.2 * during(t, COOL + 1.1, COOL + 2.3, 0.15)
  const holdPoseNow = t < SHELVE_END ? { ...place.pose, ...hold.pose, ...(arm ? { leftArm: arm } : {}) } : place.pose
  const finalPose = cheer > 0 ? mixPose({ ...holdPoseNow, leftArm: undefined, rightArm: undefined }, { ...place.pose, ...posture('banzai', 'right') }, cheer) : holdPoseNow
  const face = t < SHELVE[0] ? 'worried' : done ? (t < COOL + 0.3 ? 'normal' : 'joy') : 'normal'
  const bundle = remaining > 0 && t < SHELVE_END
  return (
    <>
      <Person
        {...place}
        {...(t < KID_STOP ? {} : { facing: 'right' as const })}
        lift={hop}
        look={{ hat: 'straw' }}
        face={t < KID_STOP ? 'worried' : face}
        pose={t < KID_STOP ? { ...place.pose, ...hold.pose, torso: 6 } : finalPose}
        held={bundle ? <Bundle x={hold.at[0]} y={hold.at[1]} count={remaining} /> : undefined}
      />
      {carried && SHELF_ITEMS[carried.i].node(carried.x, carried.y, carried.rot)}
      <Sweat t={t} x={walking.x - 5} y={GROUND - 44} show={during(t, 0.5, SHELVE[1], 0.3)} />
      <Sigh x={walking.x + 6} y={GROUND - 40} p={span(t, SHELVE_END, SHELVE_END + 0.8, easeOut)} show={during(t, SHELVE_END, SHELVE_END + 0.9, 0.2)} />
    </>
  )
}

/** うでに かかえた やさい の たば(はっぱ が 上)。x, y は むね の まんなか */
function Bundle({ x, y, count }: { readonly x: number; readonly y: number; readonly count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, k) => {
        const spread = (k - (count - 1) / 2) * 3.2
        return k % 2 === 0 ? <Daikon key={k} x={x + spread} y={y} rot={90} /> : <Carrot key={k} x={x + spread} y={y} rot={90} />
      })}
    </>
  )
}

/** おとうさん。草の たばを かかえて きて、やねへ のせる */
function Dad({ t }: SceneProps) {
  if (t < DAD_WALK - 0.2) return null
  const w = walk(t, { from: 122, to: DAD_X, start: DAD_WALK, end: DAD_STOP, build: 'adult', height: 58, armSwing: 10 })
  const base: Placement = { ...w, y: GROUND, pose: w.pose }
  const hold = holdPose(base, 'chest', 20)
  const lift = span(t, LIFT, SPREAD, easeInOut)
  const lower = span(t, SPREAD_END, SPREAD_END + 0.6, easeInOut)
  const arms = (side: 'leftArm' | 'rightArm') => {
    const carry = hold.pose[side] ?? { swing: 20, bend: 40 }
    const up = mixLimb(carry, { to: DAD_HAND }, lift)
    return lower > 0 ? mixLimb({ to: DAD_HAND }, { swing: 6, bend: 10 }, lower) : lift > 0 ? up : carry
  }
  const at = [mix(lift, 0, 1, hold.at[0], 82), mix(lift, 0, 1, hold.at[1], 27)] as const
  const bundleShown = t < SPREAD + 0.25 ? 1 : 0
  return (
    <>
      <Person
        {...base}
        look={{ ...{ hair: PALETTE.hairDark, top: '#59b88a', bottom: '#4b5f86' }, hat: 'straw' }}
        face={t < SPREAD_END ? 'smile' : 'joy'}
        pose={{ ...w.pose, ...(t >= DAD_STOP - 0.2 ? { leftArm: arms('leftArm'), rightArm: arms('rightArm') } : { ...hold.pose, torso: 0 }) }}
        held={bundleShown ? <GrassBundle x={at[0]} y={at[1]} /> : undefined}
      />
    </>
  )
}

/** ひんやり した 風。くらの 中から 左へ ながれる 水いろの すじ と ちいさな ひかり */
function CoolAir({ t }: SceneProps) {
  const show = during(t, COOL, INK - 0.3, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#9fd8f7" strokeWidth="1.2" strokeLinecap="round">
      {[0, 0.34, 0.68].map((offset, i) => {
        const p = ((t - COOL) * 0.7 + offset) % 1
        const x = 42 - p * 30
        const y = 66 + i * 11
        return <path key={offset} d={`M${x} ${y} q-3 -2.4 -6 0 t-6 0`} opacity={Math.sin(p * Math.PI)} />
      })}
      {[0, 0.5].map((offset) => {
        const p = ((t - COOL) * 0.6 + offset) % 1
        const x = 52 - p * 36
        const y = 54 + offset * 24 + Math.sin(p * 8) * 1.6
        return (
          <path key={offset} d={`M${x - 1.6} ${y} H${x + 1.6} M${x} ${y - 1.6} V${y + 1.6}`} stroke="#e8f6ff" strokeWidth="0.9" opacity={Math.sin(p * Math.PI)} />
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const fly = span(t, 0.4, 4.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Kura t={t} />
        <Thatch t={t} />
        <Bird x={118 - fly * 134} y={9 + Math.sin(fly * 6) * 2.4} t={t} flying facing="left" />
        {/* たなに ならんだ やさい */}
        {SHELF_ITEMS.map((item, i) => {
          if (t < SHELVE[i] + SHELVE_LEN * 0.82) return null
          return <g key={i}>{item.node(item.at[0], item.at[1], 0)}</g>
        })}
        <CoolAir t={t} />
        <Layer opacity={span(t, KID_WALK - 0.1, KID_WALK + 0.1)}>
          <Kid t={t} />
        </Layer>
        <Dad t={t} />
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
    { at: 0, label: 'くらが たつ', sound: 'pop' },
    { at: KID_WALK, label: 'あつい 日。やさいを かかえて はこんでくる' },
    { at: SHELVE[0], label: 'たなに 1本ずつ ならべる', sound: 'pop' },
    { at: DAD_WALK, label: 'おとうさんが 草を もってくる' },
    { at: SPREAD, label: 'やねに 草を かぶせる', sound: 'pop' },
    { at: COOL, label: 'ひんやり! 男の子は 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '蔵 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
