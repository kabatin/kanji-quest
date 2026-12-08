/*
 * 格(かく): 木の かんばんに 自分の 番号。合格の 格。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木) … 左に 立つ 木(みき・よこえだ・左右に たれた えだ)。かんばんを 立てた 木
 *   5〜7画目(夂) … かんばんの 上の ほう(ばんごうの ふだ の ならび)
 *   8〜10画目(口) … 子が もっている ばんごうの ふだ(と おなじ ばしょ の しかく)
 *   (字と ぴったり 重ねるより、人と 物の 正しい形を えらんだ。だいたい 同じ ばしょ)
 *
 * ながれ
 *   木が そだち、木の かんばんに ばんごうの ふだが ならぶ
 *   → 子が ふだを もって あるいてくる。上を 見あげて、ひとつずつ さがす(こまった顔)
 *   → あった! ふだの ばんごうが ぴったり。ぴょんぴょん はねて ふだを かかげる
 *   → ほね が ひかって、絵が うすくなり、字「格」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Question, Sweat, walk, type Expression, type Limb, type LimbMix } from '../sceneFigures'

const CHAR = '格'

/** くぎり の時間(秒) */
const WALK = 1.0
const STOP = 2.6
const SEARCH = 3.0
/** 1つ 見るのに かける 時間 */
const LOOK = 0.42
const FOUND = SEARCH + LOOK * 4 + 0.3
const JOY = FOUND + 0.5
const INK = 7.0
const DONE = 9.8
const DURATION = 10.4

const GROUND = 96
const KID_X = 76
const KID_HEIGHT = 44
/** 子が もっている ふだ の 番号(さいころ の 目)。かんばんの 5ばん目 と おなじ */
const MY_NUMBER = 5
const TARGET = MY_NUMBER - 1

/** かんばん(板)の 場所。たて 2だん・よこ 3れつ の ふだ */
const BOARD = { x: 47, y: 16.5, w: 52, h: 34 }
const TILE = { w: 15, h: 12, gap: 2, pad: 2 }

function tileAt(index: number): { readonly x: number; readonly y: number } {
  const col = index % 3
  const row = Math.floor(index / 3)
  return { x: BOARD.x + TILE.pad + col * (TILE.w + TILE.gap), y: BOARD.y + TILE.pad + row * (TILE.h + TILE.gap) }
}

/** さいころ の 目(-1〜1 の 点) */
const PIPS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

function Pips({ n, cx, cy, spread, r, color }: { readonly n: number; readonly cx: number; readonly cy: number; readonly spread: number; readonly r: number; readonly color: string }) {
  return (
    <>
      {PIPS[n].map(([px, py], i) => (
        <circle key={i} cx={cx + px * spread} cy={cy + py * spread * 0.8} r={r} fill={color} />
      ))}
    </>
  )
}

/** 木。みき が のびて、えだ が ひろがり、葉が しげる */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="31.4" cy="97.6" rx={16 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[31.4, 96]}>
        <path d="M22.5 97 Q28 91 27.2 83 L35.6 83 Q35 91 40.5 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9} />
        <path d="M29.6 56 q1.4 5 0 11 M33.4 70 q-1.2 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[31, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5.6 : 5} />
        ))}
      </Layer>
      <Canopy x={30} y={14} r={20} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** 木の かんばん。ふだが 1まいずつ ぽん ぽん と ならぶ。見つかった ふだは 光る */
function Signboard({ t }: SceneProps) {
  const rise = span(t, 0.6, 1.3, backOut)
  if (rise <= 0) return null
  const found = span(t, FOUND, FOUND + 0.3, easeOut)
  const glow = during(t, FOUND, INK, 0.2)
  const target = tileAt(TARGET)
  const sweep = Math.min(3, Math.max(0, Math.floor((t - SEARCH) / LOOK)))
  const cursor = t < FOUND ? tileAt(sweep) : target
  const cursorOn = during(t, SEARCH, FOUND + 0.2, 0.15)
  return (
    <Layer scale={rise} origin={[73, GROUND]}>
      {/* 2本の あし(うしろ の ぼう) */}
      <rect x={BOARD.x + 6} y={BOARD.y + BOARD.h - 2} width="3.6" height={GROUND - BOARD.y - BOARD.h + 2} rx="1" fill={PALETTE.barkDark} />
      <rect x={BOARD.x + BOARD.w - 10} y={BOARD.y + BOARD.h - 2} width="3.6" height={GROUND - BOARD.y - BOARD.h + 2} rx="1" fill={PALETTE.barkDark} />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx="2.4" fill={PALETTE.bark} />
      <rect x={BOARD.x + 1.2} y={BOARD.y + 1.2} width={BOARD.w - 2.4} height={BOARD.h - 2.4} rx="1.8" fill="#b98558" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = tileAt(i)
        const pop = span(t, 0.9 + i * 0.1, 1.3 + i * 0.1, backOut)
        const isTarget = i === TARGET
        return (
          <Layer key={i} scale={Math.max(0, pop)} origin={[p.x + TILE.w / 2, p.y + TILE.h / 2]}>
            <rect x={p.x} y={p.y} width={TILE.w} height={TILE.h} rx="1.6" fill={isTarget && found > 0 ? '#fff0a8' : '#fffaf0'} />
            <Pips n={i + 1} cx={p.x + TILE.w / 2} cy={p.y + TILE.h / 2} spread={3.6} r={1.05} color="#5a3b2a" />
          </Layer>
        )
      })}
      {cursorOn > 0 && <rect x={cursor.x - 0.8} y={cursor.y - 0.8} width={TILE.w + 1.6} height={TILE.h + 1.6} rx="2.2" fill="none" stroke={t < FOUND ? '#f0a43c' : '#ffd24a'} strokeWidth="1.1" opacity={cursorOn} />}
      {glow > 0 && (
        <g opacity={glow * 0.9} stroke="#ffd24a" strokeWidth="0.9" strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const a = (k / 6) * Math.PI * 2 + 0.3
            const cx = target.x + TILE.w / 2
            const cy = target.y + TILE.h / 2
            const r1 = 10 + found * 1.5
            return <line key={k} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1 * 0.8} x2={cx + Math.cos(a) * (r1 + 3)} y2={cy + Math.sin(a) * (r1 + 3) * 0.8} />
          })}
        </g>
      )}
    </Layer>
  )
}

/** 子の うで。もちながら あるく → 目の 高さで くらべる → 見つけて 高く かかげる */
function armFor(t: number, base: Limb | undefined): LimbMix {
  const carry: Limb = { swing: 60, bend: 60 }
  const compare = { to: [61, 74] } as const
  const raise = { to: [60, 50] } as const
  const idle = base ?? { swing: 4, bend: 8 }
  const hold = mixLimb(idle, carry, span(t, WALK - 0.2, WALK + 0.3))
  const toCompare = mixLimb(hold, compare, span(t, STOP, STOP + 0.4))
  return mixLimb(toCompare, raise, span(t, JOY, JOY + 0.35, easeOut))
}

/** 主役の 子。ふだを もって あるいてくる → さがす → あった! */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: 130, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT })
  const searching = t >= STOP && t < FOUND
  const face: Expression = t < STOP ? 'normal' : t < FOUND ? 'worried' : t < JOY ? 'surprised' : 'joy'
  // はねる(ぴょんぴょん)
  const hop = Math.abs(wave(t - JOY, 0.55)) * 3 * during(t, JOY + 0.1, INK - 0.4, 0.2)
  // 上を 見あげて さがす → 見つけた ふだ を まっすぐ 見る
  const look = t < STOP ? 0 : mix(t, STOP, STOP + 0.4, 0, -9)
  const head = searching ? look + wave(t, 1.3) * 3 : t >= JOY ? -4 : look
  const props = {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: hop,
    pose: { ...w.pose, rightArm: armFor(t, w.pose.rightArm), head: t < STOP ? w.pose.head : head },
  }
  const rig = personRig(props)
  const [hx, hy] = rig.world.arms.right.end
  const headPos = rig.world.head
  const cardLift = t < STOP ? 0 : 1
  return (
    <>
      <Person {...props} />
      {/* ばんごうの ふだ(手の中) */}
      <g opacity={span(t, WALK - 0.2, WALK + 0.1)}>
        <rect x={hx - 4.2 - cardLift * 0.4} y={hy - 6.4} width="8.4" height="6.6" rx="1.2" fill="#fffaf0" stroke="#d9c7a4" strokeWidth="0.5" />
        <Pips n={MY_NUMBER} cx={hx - cardLift * 0.4} cy={hy - 3.1} spread={2.1} r={0.65} color="#5a3b2a" />
      </g>
      <Question x={headPos[0] - 6} y={headPos[1] - 10} show={during(t, SEARCH + 0.2, FOUND - 0.1, 0.2)} t={t} size={0.9} />
      <Sweat t={t} x={headPos[0] + 8} y={headPos[1] - 5} show={during(t, SEARCH + 0.9, FOUND - 0.2, 0.2)} />
      <Notice x={headPos[0] - 2} y={headPos[1] - 9} r={4} show={during(t, FOUND, JOY + 0.2, 0.1)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Signboard t={t} />
        <Kid t={t} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: 0.9, label: '木の かんばんに ばんごうの ふだ' },
    { at: WALK, label: 'ばんごうの ふだを もった 子が くる' },
    { at: SEARCH, label: '自分の ばんごうを さがす' },
    { at: FOUND, label: 'あった! ごうかく!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '格 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
