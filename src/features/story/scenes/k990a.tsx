/*
 * 養(やしなう): こどもが ひつじに えさを たべさせて、げんきに そだてる。
 *
 * ほね(画と絵の対応。だいたい 同じ 場所・同じ むき で よい)
 *   1・2画目(ソ)   … ひつじの あたまの 上の ひろがり(ひつじ の つの の ところ。ひつじ=羊)
 *   3〜6画目       … 羊 の 4本の よこ線。ひつじの ふかふかの せなか(毛)と、
 *                      ひつじが えさを たべる ところ の たかさ
 *   7・8画目(ハ)    … 食 の やね。こども が かごを さし出す うで と、ひつじ の くび
 *   9〜12画目       … かごの ぶぶん(えさの はいった かご)
 *   13〜15画目      … かごを ささえる 足もと。こども の からだ と 地面
 *
 * ながれ
 *   やせて ぐったりした ひつじが 草の上に いる(おなかが すいている)
 *   → こどもが えさの かごを もって あるいてくる。ひつじが 気づいて くびを のばす
 *   → かごから もぐもぐ(3かい)。1かい たべるたびに ひつじが ふっくら 大きくなる
 *   → げんきに なって ぴょんぴょん とびはねる。こどもも にっこり。ハート
 *   → ほね が ひかって、絵が うすくなり、字「養」が のこる
 *
 * 人は Person(あるきは walk、かごは holdPose の 'waist')。ひつじ は ここで 小さな 関数に して 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Flower, Hearts, holdPose, Notice, Person, Sigh, walk } from '../sceneFigures'

const CHAR = '養'

/** くぎり の時間(秒) */
const COME = 0.9
const OFFER = 2.5
/** もぐもぐ の はじまり(3かい) */
const BITES = [3.1, 3.95, 4.8] as const
const BITE_LEN = 0.6
const FED = 5.55
const JUMP = 5.65
const INK = 6.7
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const KID_X = 30
const KID_HEIGHT = 44
/** ひつじ の よこはば・たかさ の きじゅん(おなか の 下 が 地面) */
const SHEEP_X = 68
const WOOL = '#f8f3e6'
const WOOL_SHADE = '#e3d9c2'
const FACE = '#8a7469'
const FACE_DARK = '#6e5b52'
const LEG = '#5d4b44'
const GRASS = ['#7bc96f', '#5fb35a', '#8bd69a', '#6dbf62']

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const r2 = (n: number): number => Math.round(n * 100) / 100

/** なんかい たべたか(0〜3 の あいだを、1かい ごとに ふっくら ふくらむ) */
function fatness(t: number): number {
  return BITES.reduce((sum, at) => sum + span(t, at + 0.2, at + 0.55, easeOut), 0) / BITES.length
}

/** 何かい めの もぐもぐ の さいちゅう か(さげる ふかさ 0〜1) */
function biteDip(t: number): number {
  return Math.max(0, ...BITES.map((at) => Math.sin(span(t, at, at + BITE_LEN) * Math.PI)))
}

/** ひつじ。x は おなか の まんなか、y は 地面。head は あたまの まんなか(画面の 座標)。左むき */
function Sheep({ x, y, s, fat, head, chew, happy, lift }: { readonly x: number; readonly y: number; readonly s: number; readonly fat: number; readonly head: Pt; readonly chew: number; readonly happy: number; readonly lift: number }) {
  const rx = 11 + 5 * fat
  const ry = 6.5 + 3.8 * fat
  const legH = 8.5
  const cy = -legH - ry + 2
  const hx = (head[0] - x) / s
  const hy = (head[1] - y) / s
  const puffR = 3.6 + 1.8 * fat
  // 毛の ふくらみ: 体の まわりに 丸を ならべる(やせている ときは 少なく ぺたん)
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2
    return { cx: Math.cos(a) * rx * 0.86, cy: cy + Math.sin(a) * ry * 0.82, k: 0.85 + 0.15 * Math.sin(i * 2.1) }
  })
  const mouthOpen = chew * 1.1
  const eyeClosed = happy > 0.5
  return (
    <g transform={`translate(${r2(x)} ${r2(y - lift)}) scale(${r2(s)})`}>
      {/* 足(むこうの 2本 は 少し くらい) */}
      {[-0.5, -0.22, 0.34, 0.6].map((k, i) => (
        <rect key={k} x={r2(rx * k - 1.4)} y={r2(-legH - 1)} width="2.8" height={legH + 1} rx="1.2" fill={i % 2 === 0 ? LEG : '#4a3b36'} />
      ))}
      {/* しっぽ と 体の 毛 */}
      <circle cx={r2(rx * 0.98)} cy={r2(cy - ry * 0.3)} r={r2(2.8 + fat)} fill={WOOL_SHADE} />
      <ellipse cx="0" cy={r2(cy + 1)} rx={r2(rx)} ry={r2(ry)} fill={WOOL_SHADE} />
      {puffs.map((p, i) => (
        <circle key={i} cx={r2(p.cx)} cy={r2(p.cy)} r={r2(puffR * p.k)} fill={WOOL_SHADE} />
      ))}
      <ellipse cx="0" cy={r2(cy)} rx={r2(rx)} ry={r2(ry)} fill={WOOL} />
      {puffs.slice(0, 7).map((p, i) => (
        <circle key={i} cx={r2(p.cx)} cy={r2(p.cy - 0.8)} r={r2(puffR * p.k)} fill={WOOL} />
      ))}
      {/* くび: 毛 で ふくらんで、体 から あたま へ のびる */}
      <path d={`M${r2(-rx * 0.72)} ${r2(cy - ry * 0.35)} L${r2(hx + 3)} ${r2(hy + 1)}`} stroke={WOOL} strokeWidth={r2(7 + 2.5 * fat)} strokeLinecap="round" fill="none" />
      {/* あたま */}
      <ellipse cx={r2(hx + 4.2)} cy={r2(hy - 1.6)} rx="3.2" ry="1.7" fill={FACE_DARK} transform={`rotate(${r2(28 - happy * 18)} ${r2(hx + 4.2)} ${r2(hy - 1.6)})`} />
      <ellipse cx={r2(hx)} cy={r2(hy)} rx="5" ry="5.8" fill={FACE} />
      <ellipse cx={r2(hx - 2.4)} cy={r2(hy + 2.4 + mouthOpen * 0.5)} rx="3.1" ry={r2(2.5 + mouthOpen * 0.6)} fill="#b39d90" />
      <circle cx={r2(hx + 0.6)} cy={r2(hy - 5.4)} r="3" fill={WOOL} />
      <circle cx={r2(hx - 1.6)} cy={r2(hy - 4.8)} r="2.2" fill={WOOL} />
      <circle cx={r2(hx - 4.6)} cy={r2(hy + 2.4)} r="0.5" fill={FACE_DARK} />
      {eyeClosed ? (
        <path d={`M${r2(hx - 2.9)} ${r2(hy - 1)} q1.2 -1.6 2.4 0`} stroke="#3a2e2a" strokeWidth="0.7" fill="none" strokeLinecap="round" />
      ) : (
        <circle cx={r2(hx - 1.6)} cy={r2(hy - 1)} r="0.95" fill="#2e2421" />
      )}
      {happy > 0.5 && <ellipse cx={r2(hx - 0.4)} cy={r2(hy + 1.4)} rx="1.1" ry="0.7" fill="#ff9aa8" opacity="0.8" />}
      {chew === 0 && happy < 0.5 && fat < 0.3 && <path d={`M${r2(hx - 2.7)} ${r2(hy - 2.6)} l2.2 0.6`} stroke="#3a2e2a" strokeWidth="0.5" strokeLinecap="round" />}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)

  // ───── こども ─────
  const w = walk(t, { from: -18, to: KID_X, start: COME, end: OFFER - 0.1, build: 'child', height: KID_HEIGHT })
  const place = { ...w, y: GROUND }
  const hold = holdPose(place, 'waist', 12)
  const joy = span(t, FED, FED + 0.3)
  const items = GRASS.slice(0, Math.max(1, GRASS.length - BITES.filter((at) => t >= at + 0.25).length))
  const kid = (
    <Person
      {...place}
      look={{ top: '#4f9be0' }}
      face={joy > 0.5 ? 'joy' : t > OFFER ? 'smile' : 'normal'}
      gaze={0}
      pose={{ ...w.pose, ...hold.pose }}
      held={<Basket x={hold.at[0]} y={hold.at[1]} width={12} items={items} />}
    />
  )
  const basketTop: Pt = [hold.at[0] + 1, hold.at[1] - 3]

  // ───── ひつじ ─────
  const fat = fatness(t)
  const s = 0.95 + 0.17 * fat
  const pop = span(t, 0.1, 0.5, backOut)
  const rx = 11 + 5 * fat
  const ry = 6.5 + 3.8 * fat
  const cyLocal = -8.5 - ry + 2
  const noticed = span(t, COME + 1.0, COME + 1.3)
  const reach = span(t, OFFER, OFFER + 0.5, easeInOut) * (1 - span(t, FED, FED + 0.4, easeInOut))
  const happy = span(t, FED + 0.05, FED + 0.3)
  // あたまの 場所(ローカル): 元気が ない ときは 下を むき、元気に なると 上を むく
  const sadHead: Pt = [-(rx + 1.5), -9 - noticed * 5 + wave(t, 3.2) * 0.3]
  const happyHead: Pt = [-(rx + 1.5), cyLocal - 5]
  const restHead: Pt = [lerp(sadHead[0], happyHead[0], happy), lerp(sadHead[1], happyHead[1], happy)]
  const dip = biteDip(t)
  const sx = SHEEP_X - 7 * reach + 3 * happy
  const mouthWorld: Pt = [basketTop[0] + 1.5 - 0.2 * dip, basketTop[1] + 1 + dip * 3.2]
  const mouthLocal: Pt = [(mouthWorld[0] - sx) / s, (mouthWorld[1] - GROUND) / s]
  const headWorld: Pt = [sx + lerp(restHead[0], mouthLocal[0], reach) * s, GROUND + lerp(restHead[1], mouthLocal[1], reach) * s]
  const chewing = BITES.reduce((m, at) => Math.max(m, t > at + 0.1 && t < at + 0.85 ? Math.abs(Math.sin((t - at) * 14)) : 0), 0) * reach
  const hop = span(t, JUMP, JUMP + 1.7)
  const lift = hop > 0 && hop < 1 ? Math.abs(Math.sin(hop * Math.PI * 3)) * 5 * (1 - hop * 0.3) : 0

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[28, 14, 0.8], [88, 22, 0.6]]} tufts={[8, 44, 96]} />
        <Flower x={88} y={100} color="#f7b6c8" grow={span(t, 0.2, 0.6, backOut)} />
        <Flower x={12} y={101} color="#ffd24a" grow={span(t, 0.3, 0.7, backOut)} />
        <Layer scale={pop} origin={[sx, GROUND]} opacity={span(t, 0.1, 0.25)}>
          <Sheep x={sx} y={GROUND} s={s} fat={fat} head={headWorld} chew={chewing} happy={happy} lift={lift} />
        </Layer>
        <Sigh x={headWorld[0] - 4} y={headWorld[1] - 3} dir={-1} p={span(t, 0.7, 1.9, easeOut)} show={during(t, 0.7, 1.9, 0.25)} />
        <Notice x={headWorld[0] - 2} y={headWorld[1] - 9 * s} r={3.6} show={during(t, COME + 1.0, COME + 1.5, 0.1)} dir={-1} />
        {kid}
        <Hearts t={t} x={sx - 8} y={GROUND - 36 * s} show={during(t, JUMP, DONE - 1.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'やせた ひつじが おなかを すかせている', sound: 'pop' },
    { at: COME, label: 'こどもが えさの かごを もってくる' },
    { at: BITES[0], label: 'もぐもぐ。たべるたびに ふっくら', sound: 'pop' },
    { at: JUMP, label: 'げんきに なって とびはねる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '養 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
