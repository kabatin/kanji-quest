/*
 * 史(れきし): 手に ふで を もって、きょうの できごと を 木の ふだ に かき のこす 人。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 「口」の かたち = かき のこす 木の ふだ(わく)
 *   4画目(丨 から ノ) … ふだ を ささえる はしら(上から おりて、もとで 左へ のびる)
 *   5画目(乀)   … てまえ に のびた はしら の かげ(ふだ の 足もと)
 *   (かく人は 左がわ に 立つ。手 に ふで を もって、ふだ の 左がわ に かく)
 *
 * ながれ
 *   ふだ が たつ → きろくがかり が あくびを しながら やってくる
 *   → 男の子が 大きな 魚を つって、はしって くる(できごと)
 *   → 「はっ」と して、いそいで ふで で ふだ に かきはじめる → かけて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「史」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, posture, run, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '史'

/** くぎり の時間(秒) */
const WALK = 0.8
const ARRIVE = 2.0
const RUN = 2.3
const STOP = 3.9
const NOTICE = 4.0
const WRITE = 4.5
const WROTE = 7.0
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** かく人(こし)の x */
const SCRIBE_X = 21
/** ふだ(口)の わく。1〜3画目の 口 に だいたい 重なる */
const BOARD = { left: 29, right: 82, top: 31, bottom: 52 } as const
const BOY_X = 39

/** ふだ と はしら。ふだ は 下から ぽん と たつ */
function Board({ t, text }: { readonly t: number; readonly text: number }) {
  const grow = span(t, 0, 0.7, backOut)
  const w = BOARD.right - BOARD.left
  const h = BOARD.bottom - BOARD.top
  // かいた もじ: たてがき の れつ。れつ ごとに 上から 下へ
  const cols = [0, 1, 2].map((i) => {
    const p = Math.min(1, Math.max(0, text * 3 - i))
    return { x: BOARD.left + 6 + i * 6, p }
  })
  return (
    <Layer scaleY={grow} origin={[55, GROUND]}>
      <ellipse cx="54" cy="97.6" rx="14" ry="2.4" fill="#000000" opacity="0.1" />
      {/* はしら(4画目 の とおり みち) */}
      <rect x="51" y="14" width="5" height="82.5" rx="1.6" fill={PALETTE.bark} />
      <rect x="51" y="14" width="1.8" height="82.5" rx="0.9" fill={PALETTE.barkDark} opacity="0.35" />
      {/* ふだ */}
      <rect x={BOARD.left - 1.2} y={BOARD.top - 1.2} width={w + 2.4} height={h + 2.4} rx="2.4" fill={PALETTE.barkDark} />
      <rect x={BOARD.left} y={BOARD.top} width={w} height={h} rx="1.8" fill="#f3e3bd" />
      <path d={`M${BOARD.left + 2} ${BOARD.bottom - 2.5} h${w - 4}`} stroke="#e1cb9a" strokeWidth="0.8" strokeLinecap="round" />
      {cols.map((c, i) =>
        c.p > 0 ? (
          <g key={i} stroke="#3a2a22" strokeWidth="1.5" strokeLinecap="round" fill="none">
            {[0, 1, 2].map((k) => {
              const seg = Math.min(1, Math.max(0, c.p * 3 - k))
              if (seg <= 0) return null
              const y = BOARD.top + 4 + k * 5.2
              const dx = k % 2 === 0 ? 3.4 : 2.4
              return <path key={k} d={`M${c.x - 1} ${y} h${dx * seg}`} />
            })}
          </g>
        ) : null,
      )}
    </Layer>
  )
}

/** 男の子が つった 大きな 魚(両手で 頭の 上に かかげる) */
function Fish({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 0 Q-2 -4.6 5 -0.6 L9 -3.6 L9 3.6 L5 0.6 Q-2 4.6 -7 0 Z" fill="#6aa8d8" />
      <path d="M-5 0.6 Q-1 3.4 4 0.9 Q-1 1.6 -5 0.6 Z" fill="#dcecf8" />
      <circle cx="-4.2" cy="-0.7" r="0.8" fill="#2c2c3a" />
    </g>
  )
}

/** かく人 の 場所と かっこう */
function scribeAt(t: number) {
  const walking = walk(t, { from: -16, to: SCRIBE_X, start: WALK, end: ARRIVE, build: 'adult', height: 58, armSwing: 16 })
  // かく: ふで の 先 が、れつ ごとに 上から 下へ すすむ
  const text = span(t, WRITE, WROTE)
  const col = Math.min(2, Math.floor(text * 3))
  const colP = text * 3 - col
  const segP = (colP * 3) % 1
  const tipX = BOARD.left + 5 + col * 6 + (Math.floor(colP * 3) % 2 === 0 ? 3.4 : 2.4) * segP
  const tipY = BOARD.top + 4 + Math.min(2, Math.floor(colP * 3)) * 5.2 + (text >= 1 ? 10 : 0)
  const tip: [number, number] = [tipX + 1, tipY]
  const hand: [number, number] = [tipX - 4.5, tipY - 3]
  const writing = t >= WRITE
  const raise = span(t, NOTICE + 0.1, WRITE, easeOut)
  const hang = { swing: 6, bend: 12 }
  const pose: PersonPose = t < ARRIVE
    ? { ...walking.pose, torso: 4, head: 4 }
    : { leftArm: mixLimb(hang, { to: hand }, writing ? 1 : raise), rightArm: { swing: 5, bend: 16 }, torso: writing ? 5 : 0, head: writing ? 4 : 0 }
  const face = t < ARRIVE ? 'sleepy' : t < NOTICE ? 'normal' : t < NOTICE + 0.5 ? 'surprised' : t < WROTE ? 'strain' : 'smile'
  return { ...walking, y: GROUND, pose, face, tip, text } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const s = scribeAt(t)
  const head = personRig(s).world.head
  // 男の子: 右から はしって きて、魚を かかげる
  const r = run(t, { from: 118, to: BOY_X, start: RUN, end: STOP, build: 'child', height: 40 })
  const cheer = span(t, STOP - 0.2, STOP + 0.4, easeOut)
  const boyPose = t < STOP ? r.pose : mixBoy(cheer)
  const boyFace = t < STOP ? {} : turnAround(t, STOP, 'left', 'front')
  const boyHead = personRig({ ...r, ...boyFace, y: GROUND + 2, pose: boyPose }).world.head
  const boyOn = t >= RUN - 0.4
  const bounce = t >= STOP ? Math.abs(wave(t, 0.6)) * 1.2 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Board t={t} text={s.text} />
        <Bird x={96 - span(t, 0.2, 3, easeOut) * 4} y={24 + wave(t, 2) * 1.2} t={t} flying={false} size={0.9} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...s} look={LOOKS.elder} tools={{ left: t >= WRITE - 0.2 ? { kind: 'brush', tip: s.tip } : { kind: 'brush', angle: -75, length: 13 } }} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, WRITE + 0.8, WROTE, 0.3) * 0.8} />
          <Notice x={head[0] + 6} y={head[1] - 8} r={4.2} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
        </Layer>
        {boyOn && (
          <>
            <Person {...r} {...boyFace} y={GROUND + 2} lift={r.lift + (t >= STOP ? bounce : 0)} pose={boyPose} face={t < STOP ? 'strain' : 'joy'} look={LOOKS.boy} />
            <Fish x={boyHead[0] - 0.5} y={boyHead[1] - 8 - bounce} />
          </>
        )}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

/** はしる ポーズ から 両手を かかげる ポーズ へ(魚を もちあげる) */
function mixBoy(k: number): PersonPose {
  const up = posture('banzai', 'front')
  const down = { swing: 20, bend: 20 }
  return { leftArm: mixLimb(down, up.leftArm ?? down, k), rightArm: mixLimb(down, up.rightArm ?? down, k) }
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木の ふだ が たつ', sound: 'pop' },
    { at: WALK, label: 'きろくがかり が あくびを しながら やってくる' },
    { at: RUN, label: '男の子が 大きな 魚を もって はしってくる', sound: 'pop' },
    { at: NOTICE, label: '「はっ」と して、ふで を とる' },
    { at: WRITE, label: 'できごとを ふだ に かき のこす', sound: 'stroke' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '史 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
