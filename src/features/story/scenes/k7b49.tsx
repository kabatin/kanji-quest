/*
 * 等(ひとしい・ならべる): お寺で、子が 竹の ふだを 1まいずつ きちんと そろえる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(竹) … 竹の ふだ(たけ の かたまり)。上の ほうに ならぶ 竹の ふだ の すがた
 *   7〜12画目(寺) … お寺。よこに ながい 屋根・かべ・はしら・えん(絵の 下の ほう)
 *   (子と ふだは 字の 画と だいたい 同じ あたりに おく。画の よこに にた 線は 描かない)
 *
 * ながれ
 *   お寺が たつ → 子が ふだを ならべようと するが、ふだが ばらばら でこぼこ(こまった顔・あせ)
 *   → 1まいずつ 手で たたいて まっすぐ に そろえる(ぐっと 力を 入れる)
 *   → ひもで むすんで ぴったり そろった。子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「等」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Person, Pillar, Sweat, TiledRoof, type Expression, type LimbAngles, type LimbMix } from '../sceneFigures'

const CHAR = '等'

/** くぎり の時間(秒) */
const TEMPLE = 0.9
const KID = 1.2
/** ふだを 1まいずつ そろえはじめる */
const SORT = 2.8
/** 1まい に かかる 時間 */
const PER = 0.62
const SLATS = 6
const TIED = SORT + PER * SLATS + 0.2
const CHEER = TIED + 0.7
const INK = 7.9
const DONE = 11.2
const DURATION = 12

/** 子の こし の x。つくえ の まんなか の うしろ */
const KID_X = 54
const KID_Y = 96
const KID_HEIGHT = 44
/** つくえ の 上の 面 */
const DESK_TOP = 87
const SLAT_H = 12
const SLAT_W = 4.4
const SLAT_GAP = 5.7
const SLAT_X0 = KID_X - (SLAT_GAP * (SLATS - 1)) / 2

/** はじめ の ふだ の かたむき(度)と よこの ずれ。ばらばら */
const MESSY = [
  { tilt: -16, dx: -1.2 },
  { tilt: 11, dx: 0.9 },
  { tilt: -9, dx: 1.4 },
  { tilt: 18, dx: -1.0 },
  { tilt: -13, dx: 0.6 },
  { tilt: 8, dx: -0.8 },
] as const

/** i ばんめ の ふだ を そろえる 時刻の まんなか(ここで まっすぐ に なる) */
function fixAt(i: number): number {
  return SORT + PER * i + PER * 0.45
}

/** i ばんめ の ふだ の いま の かたむき と ずれ */
function slatState(t: number, i: number) {
  const fixed = span(t, fixAt(i) - 0.1, fixAt(i) + 0.14, easeOut)
  const messy = MESSY[i]
  // はじめ、ふだ が ぽん と 出る(つくえ の 上に ならべる)
  const appear = span(t, KID + 0.2 + i * 0.1, KID + 0.6 + i * 0.1, backOut)
  const tilt = messy.tilt * (1 - fixed)
  const x = SLAT_X0 + SLAT_GAP * i + messy.dx * (1 - fixed)
  return { tilt, x, appear: Math.max(0, appear) }
}

/** ふだ の 上の はし の 画面の 場所 */
function slatTop(t: number, i: number): readonly [number, number] {
  const s = slatState(t, i)
  const rad = (s.tilt * Math.PI) / 180
  return [s.x + Math.sin(rad) * SLAT_H, DESK_TOP - Math.cos(rad) * SLAT_H]
}

/** 竹の ふだ 1まい。ねもと(つくえ の 上)を じくに かたむく */
function Slat({ t, i }: { readonly t: number; readonly i: number }) {
  const s = slatState(t, i)
  if (s.appear <= 0) return null
  const w = SLAT_W
  return (
    <Layer x={s.x} y={DESK_TOP} rotate={s.tilt} origin={[0, 0]} scale={s.appear}>
      <rect x={-w / 2} y={-SLAT_H} width={w} height={SLAT_H} rx="1" fill="#9bd07a" />
      <rect x={-w / 2} y={-SLAT_H} width={w * 0.4} height={SLAT_H} rx="1" fill="#b6e094" />
      {/* ふし */}
      <rect x={-w / 2} y={-SLAT_H * 0.62} width={w} height="0.9" fill="#5f9e45" />
      <rect x={-w / 2} y={-SLAT_H * 0.28} width={w} height="0.9" fill="#5f9e45" />
    </Layer>
  )
}

/** そろった ふだ を むすぶ ひも。2本 */
function Cord({ t }: SceneProps) {
  const p = span(t, TIED - 0.2, TIED + 0.45, easeOut)
  if (p <= 0) return null
  const left = SLAT_X0 - SLAT_W / 2 - 0.4
  const right = SLAT_X0 + SLAT_GAP * (SLATS - 1) + SLAT_W / 2 + 0.4
  const end = left + (right - left) * p
  return (
    <g stroke="#d9534f" strokeWidth="1.1" strokeLinecap="round">
      <path d={`M${left} ${DESK_TOP - SLAT_H * 0.78} H${end}`} />
      <path d={`M${left} ${DESK_TOP - SLAT_H * 0.4} H${end}`} />
    </g>
  )
}

/** ふだを のせる つくえ(前から 見た 形) */
function Desk() {
  return (
    <g>
      <rect x="30" y={DESK_TOP + 2.6} width="3" height={KID_Y - DESK_TOP - 2.6} rx="0.8" fill={PALETTE.barkDark} />
      <rect x="75" y={DESK_TOP + 2.6} width="3" height={KID_Y - DESK_TOP - 2.6} rx="0.8" fill={PALETTE.barkDark} />
      <rect x="27" y={DESK_TOP} width="54" height="3.6" rx="1.4" fill={PALETTE.bark} />
      <rect x="27" y={DESK_TOP} width="54" height="1.2" rx="0.6" fill="#b07a52" />
    </g>
  )
}

/** お寺。やね・かべ・はしら・えん。子と ふだの うしろに ある */
function Temple({ t }: SceneProps) {
  const up = span(t, 0, TEMPLE, backOut)
  const rise = Math.max(0, up)
  return (
    <Layer scaleY={rise} origin={[54, 92]} opacity={Math.min(1, rise * 2)}>
      <rect x="8" y="46" width="92" height="46" fill="#f3e6cf" />
      <rect x="8" y="46" width="92" height="2.4" fill="#e4d2b0" />
      <rect x="8" y="90" width="92" height="3.4" fill={PALETTE.pillarDark} />
      <Pillar x={11} top={44} bottom={93} width={4.4} />
      <Pillar x={97} top={44} bottom={93} width={4.4} />
      <TiledRoof x={54} y={45} width={106} height={15} />
    </Layer>
  )
}

/** 子の うで。やくめ ごとに 左右 と ふだ を えらぶ */
function armsAt(t: number): { readonly right: LimbMix; readonly left: LimbMix } {
  const rest: LimbAngles = { swing: 14, bend: 28 }
  const sorting = t >= SORT - 0.2 && t < SORT + PER * SLATS + 0.1
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  if (!sorting) {
    const up: LimbAngles = { swing: 150, bend: 14 + wave(t, 0.4) * 10 }
    return { right: mixLimb(rest, up, cheer), left: mixLimb(rest, up, cheer) }
  }
  const k = Math.min(SLATS - 1, Math.max(0, Math.floor((t - SORT) / PER)))
  const phase = Math.min(1, Math.max(0, (t - SORT - PER * k) / PER))
  // 手を のばして ふだの 上を ぽんと たたき、もどす
  const reach = Math.sin(phase * Math.PI)
  const top = slatTop(t, k)
  const target = { to: [top[0], top[1] + 1.5] as const, depth: 5 }
  const useRight = k < SLATS / 2
  const active = mixLimb(rest, target, reach)
  const still = mixLimb(rest, rest, 0)
  return { right: useRight ? active : still, left: useRight ? still : active }
}

function Kid({ t }: SceneProps) {
  const pop = Math.max(0, span(t, KID - 0.2, KID + 0.5, backOut))
  if (pop <= 0) return null
  const sorting = t >= SORT - 0.2 && t < TIED
  const face: Expression = t < SORT - 0.2 ? 'worried' : sorting ? 'strain' : t < CHEER ? 'smile' : 'joy'
  const arms = armsAt(t)
  const hop = Math.abs(wave(t - CHEER, 0.55)) * 2.2 * during(t, CHEER, INK - 0.3, 0.15)
  return (
    <Layer scale={pop} origin={[KID_X, KID_Y]}>
      <Person
        x={KID_X}
        y={KID_Y}
        build="child"
        height={KID_HEIGHT}
        facing="front"
        look={LOOKS.boy}
        face={face}
        gaze={t < SORT - 0.2 ? Math.sin(t * 2.2) * 0.6 : 0}
        gazeY={sorting ? 1 : 0}
        lift={hop}
        pose={{ rightArm: arms.right, leftArm: arms.left, head: sorting ? 6 : 0 }}
        held={
          <>
            <Desk />
            {Array.from({ length: SLATS }, (_, i) => (
              <Slat key={i} t={t} i={i} />
            ))}
            <Cord t={t} />
          </>
        }
      />
    </Layer>
  )
}

/** 1まい そろうたびに、ふだの 上で ちいさな きらっ */
function Pops({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: SLATS }, (_, i) => {
        const p = span(t, fixAt(i), fixAt(i) + 0.4)
        if (p <= 0 || p >= 1) return null
        const x = SLAT_X0 + SLAT_GAP * i
        const y = DESK_TOP - SLAT_H - 1.5
        return (
          <g key={i} opacity={1 - p} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round">
            <path d={`M${x} ${y - 1 - p * 2} v-1.6 M${x - 2.4 - p * 1.2} ${y - p} l-1.4 -0.6 M${x + 2.4 + p * 1.2} ${y - p} l1.4 -0.6`} />
          </g>
        )
      })}
    </>
  )
}

/** お寺の やねの 小鳥 */
function RoofBird({ t }: SceneProps) {
  const arrive = span(t, 3.4, 4.2, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 30} y={14 + arrive * 18 - Math.sin(arrive * Math.PI) * 8} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, KID + 0.5, SORT, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Temple t={t} />
        <RoofBird t={t} />
        <Kid t={t} />
        <Sweat t={t} x={64} y={58} show={sweat} />
        <Pops t={t} />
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
    { at: 0, label: 'お寺が たつ', sound: 'pop' },
    { at: KID, label: '子が 竹の ふだを ならべる。ばらばらで こまった', sound: 'pop' },
    { at: SORT, label: '1まいずつ、きちんと そろえる', sound: 'pop' },
    { at: TIED, label: 'ひもで むすんで ぴったり' },
    { at: CHEER, label: '大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '等 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
