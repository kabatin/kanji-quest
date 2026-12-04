/*
 * 代(かわる): リレーで、バトンを つぎの 人に わたして 走るのを かわる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 走りおえた 子の あたま の はねた かみ から、うしろ へ ほっと のばした うで
 *   2画目(丨)  … 走りおえた 子の どう と あし(亻 = ひと)
 *   3画目(一)  … バトンが わたされる 前へ のびた うで と バトン、
 *                  つぎの 子が 走りだす ほうこう(右 うえ へ)
 *   4・5画目   … つぎの 子が けりだして 走っていく 道すじ と、ちゅうこうの しるし(弋 = しき)
 *
 * ながれ
 *   リレーの コーナー。つぎの 子が バトンゾーンで まっている
 *   → はしってきた 子が、あせを かいて ぐったり。それでも バトンを にぎりしめて 走る(つかれた)
 *   → つぎの 子が うしろへ 手を さし出す。「はい!」と バトンを わたす(ほっ)
 *   → つぎの 子が 走りだして、とおくへ。はしった 子は うれしそうに 見おくる(かわった!)
 *   → ほね が ひかって、絵が うすくなり、字「代」が のこる
 *
 * 人は Person。はしりは run、バトンは tools の stick(手の 中 を 通る)。
 * わたす とき は、うけとる 子の 手 を personRig で もとめ、わたす 子の 手を そこへ とどかせる。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Hearts, LOOKS, CLOTHES, mixLimb, PALETTE, Person, personRig, run, Sigh, Sweat, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '代'

/** くぎり の時間(秒) */
const WAIT = 0.6
/** 走ってくる 子 */
const RUN_FROM = 0.9
const RUN_TO = 3.4
/** つぎの 子が 手を さし出す */
const OFFER = 2.4
const PASS = 3.5
const GO_FROM = 3.65
const GO_TO = 6.6
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 走る子(主役)の こし の x。どう と あし が 2画目の 線 */
const RUNNER_X = 26
const RUNNER_HEIGHT = 70
/** まっている 子 */
const NEXT_X = 62
const NEXT_HEIGHT = 54
const BATON_LENGTH = 11
/** 1画目の かきおわり(走りおえた 子が ほっと うしろへ のばした 手) */
const HAND_GOAL: readonly [number, number] = [10.5, 61.6]

/** バトンゾーン(この 中で わたす)の はば */
const ZONE: readonly [number, number] = [34, 80]

const KIT_RUNNER = { ...LOOKS.girl, top: CLOTHES.red.top }
const KIT_NEXT = { ...LOOKS.boy, hat: 'cap' as const }

/** ちゅうこう の はき と しるし。地面に バトンゾーン の 白い 線を ひく */
function Zone({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  const [a, b] = ZONE
  const w = (b - a) * grow
  return (
    <g opacity={Math.min(1, grow * 2)}>
      <rect x={a} y={GROUND + 1.2} width={w} height="2.4" rx="0.8" fill="#f0d9a8" />
      <rect x={a} y={GROUND + 0.6} width="1.1" height="3.8" rx="0.4" fill="#ffffff" />
      <rect x={a + w - 1.1} y={GROUND + 0.6} width="1.1" height="3.8" rx="0.4" fill="#ffffff" opacity={grow >= 1 ? 1 : 0} />
    </g>
  )
}

/* ───── まっている 子 ───── */

const READY_LEGS = { leftLeg: { swing: -18, bend: 10 }, rightLeg: { swing: 24, bend: 30 } } as const

/** つぎの 子の 場所と かっこう。まつ → うしろへ 手を さし出す → バトンを うけて 走る */
function nextAt(t: number): PersonProps {
  const running = run(t, { from: NEXT_X, to: 138, start: GO_FROM, end: GO_TO, build: 'child', height: NEXT_HEIGHT, stride: 30 })
  const reach = span(t, OFFER, OFFER + 0.5, easeInOut)
  // まつ あいだは すこし まえかがみ で ひざを ふみこむ。手は うしろ(まっている 子の ほう)へ
  const back: Limb = mixLimb({ swing: 4, bend: 8 }, { swing: -74, bend: 6 }, reach)
  const waiting: PersonProps = {
    x: NEXT_X,
    y: GROUND,
    build: 'child',
    height: NEXT_HEIGHT,
    facing: 'right',
    pose: { ...READY_LEGS, leftArm: back, rightArm: { swing: 38, bend: 62 }, torso: 8 + reach * 4, head: -2 },
  }
  const go = t >= GO_FROM
  const face = go ? 'strain' : t >= OFFER ? 'normal' : 'smile'
  return { ...(go ? { ...running, y: GROUND } : waiting), look: KIT_NEXT, face, opacity: span(t, WAIT - 0.1, WAIT + 0.15) }
}

/* ───── 走ってくる 子(主役) ───── */

/** 主役の 場所と かっこう。つかれて 走ってくる → バトンを わたす → ほっ と する */
function runnerAt(t: number, receive: readonly [number, number]): PersonProps {
  const running = run(t, { from: -26, to: RUNNER_X, start: RUN_FROM, end: RUN_TO, build: 'child', height: RUNNER_HEIGHT, stride: 24, armSwing: 32 })
  const offer = span(t, RUN_TO - 0.9, RUN_TO - 0.15, easeInOut)
  // バトンを もつ 手は うけとる 子の 手の 少し てまえ。わたしたら ぶらん と おろす
  const give: Limb = { to: [receive[0] - 7, receive[1] + 0.5] }
  const relax: Limb = { swing: 8, bend: 14 }
  const done = span(t, PASS + 0.15, PASS + 0.7, easeInOut)
  const near: Limb = t < PASS ? mixLimb(running.pose.leftArm ?? relax, give, offer) : mixLimb(give, relax, done)
  // ほっと して、もう一方の うでを うしろへ のばして いきを つく(1画目)
  const breath = span(t, PASS + 0.5, PASS + 1.9, easeInOut)
  const farBase: Limb = running.pose.rightArm ?? relax
  const far: Limb = t < PASS + 0.5 ? mixLimb(farBase, relax, span(t, RUN_TO - 0.5, RUN_TO, easeInOut)) : mixLimb(relax, { to: HAND_GOAL }, breath)
  const tired = t < PASS - 0.1
  const lean = tired ? 6 : 6 * (1 - span(t, PASS, PASS + 0.8))
  const face = t < RUN_TO - 0.7 ? 'worried' : t < PASS ? 'strain' : t < PASS + 0.5 ? 'surprised' : 'joy'
  return {
    ...running,
    y: GROUND,
    look: KIT_RUNNER,
    face,
    hairSway: wave(t, 0.34) * (running.moving ? 12 : 3),
    lean,
    pose: { ...running.pose, leftArm: near, rightArm: t < RUN_FROM ? relax : far, torso: tired ? 12 : 12 * (1 - span(t, PASS, PASS + 0.8)), head: tired ? 6 : 0 },
    opacity: span(t, RUN_FROM - 0.05, RUN_FROM + 0.1),
  }
}

/** バトン: 走る子の 手 → (PASS で)つぎの 子の 手。手の 中の 色 つき */
const BATON_RUNNER = { kind: 'stick' as const, angle: 0, length: BATON_LENGTH }
const BATON_NEXT = { kind: 'stick' as const, angle: -22, length: BATON_LENGTH }

/** わたす しゅんかん の ぱっと ひかる しるし */
function Flash({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  const rays = [0, 60, 120, 180, 240, 300]
  return (
    <g opacity={show} stroke="#ffb02e" strokeWidth="1" strokeLinecap="round">
      {rays.map((a) => {
        const r = (a * Math.PI) / 180
        return <path key={a} d={`M${(x + Math.cos(r) * 4).toFixed(2)} ${(y + Math.sin(r) * 4).toFixed(2)} L${(x + Math.cos(r) * (6.4 + show * 1.6)).toFixed(2)} ${(y + Math.sin(r) * (6.4 + show * 1.6)).toFixed(2)}`} />
      })}
    </g>
  )
}

/** 空を とぶ 小鳥(にぎやかし)。リレーを 見おくる */
function Watcher({ t }: SceneProps) {
  const p = span(t, 4.2, 8.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 2.5} t={t} flying />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const next = nextAt(t)
  const nextRig = personRig(next)
  const nextHand = nextRig.world.arms.left.end
  const runner = runnerAt(t, nextHand)
  const runnerRig = personRig(runner)
  const head = runnerRig.world.head
  const runnerHand = runnerRig.world.arms.left.end
  const before = t < PASS
  const nextHandNow = nextRig.world.arms.left.end
  const batonRunner = before ? { left: BATON_RUNNER } : undefined
  const batonNext = before ? undefined : { left: BATON_NEXT }
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Zone t={t} />
        <Layer opacity={span(t, WAIT - 0.1, WAIT + 0.15)}>
          <Person {...next} tools={batonNext} />
          <Dust x={NEXT_X - 2} y={GROUND + 1} p={span(t, GO_FROM, GO_FROM + 0.7)} />
        </Layer>
        <Person
          {...runner}
          tools={batonRunner}
          headwear={<path d="M-0.39 -0.83 Q-0.48 -1.17 -0.67 -0.95 Q-0.8 -1.24 -0.89 -0.9" fill="none" stroke={PALETTE.hair} strokeWidth="0.21" strokeLinecap="round" strokeLinejoin="round" />}
        />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 4} show={during(t, RUN_FROM + 0.7, PASS - 0.1, 0.25)} />
        <Sigh x={head[0] - 6} y={head[1] + 5} p={span(t, PASS + 0.3, PASS + 1.2, easeOut)} show={during(t, PASS + 0.3, PASS + 1.2, 0.2)} />
        <Hearts t={t} x={head[0] + 7} y={head[1] - 15} show={during(t, PASS + 1.0, PASS + 3.2, 0.3)} />
        <Flash x={(runnerHand[0] + nextHandNow[0]) / 2 + 2} y={runnerHand[1] - 1} show={during(t, PASS - 0.05, PASS + 0.35, 0.1)} />
        <Watcher t={t} />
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
    { at: 0, label: 'リレーの バトンゾーン', sound: 'pop' },
    { at: RUN_FROM, label: 'つかれた 子が バトンを もって 走ってくる' },
    { at: OFFER, label: 'つぎの 子が 手を さし出す' },
    { at: PASS, label: 'バトンを わたす', sound: 'pop' },
    { at: GO_FROM, label: 'つぎの 子に かわって 走りだす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '代 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
