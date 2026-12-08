/*
 * 制(おさえる): のびすぎた えだを、かたなで きって おさえる。
 *
 * ほね(画と絵の対応)
 *   1・2画目  … 木の うえの ほうの えだ(しげみに かくれて 見える)
 *   3画目(一) … 下の よこに のびた 大きな えだ。この さきが のびすぎて、きられる
 *   4・5画目  … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   6画目(丨) … 木の みき
 *   7画目(丨) … ふりあげた かたな(なた)の 刃
 *   8画目(丨) … 木のそばの 支え の ぼう
 *
 * ながれ
 *   木が そだつ → えだが ぐんぐん のびて、道に はみだす
 *   → にわし が あるいてきて「こまったな」と 見あげる
 *   → なた を ふりあげて、えいっ と ひとふり → のびすぎた えだが ぽとり と おちる
 *   → にわし が にっこり、えだが すっきり おさまる
 *   → ほね が ひかって、絵が うすくなり、字「制」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, mixLimb, PALETTE, LOOKS, Person, personRig, Sigh, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '制'

/** くぎり の時間(秒) */
const GROW = 0.9
const COME = 2.1
const STOP = 3.7
const RAISE = 4.5
const CUT = 5.5
const GLAD = 5.8
const INK = 7.4
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
/** にわし の 足もと の x と 背 */
const GARDENER_X = 83
const GARDENER_H = 56
/** きる ところ(3画目の 書きおわり の すぐ さき) */
const CUT_AT: readonly [number, number] = [60.5, 44.6]

/** なた の 角度(画面。0 = 右、90 = 下)。うえ むき から、左へ ふりおろす */
const BLADE_UP = -100
const BLADE_DOWN = -190

/** 木の みき・えだ・しげみ */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.5, backOut)
  const boughs = span(t, 0.25, 0.7, backOut)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="37" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[37, 96]}>
        <path d="M28 97 Q34 91 33.2 83 L41.8 83 Q41.2 91 47 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={9} />
        <path d="M35.2 62 q1.6 5 0 11 M39.6 76 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[37, 40]}>
        {[1, 2, 3].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 3 ? 5.6 : 5} />
        ))}
      </Layer>
      <Canopy x={37} y={15} r={25} grow={span(t, 0.4, 0.95)} sway={sway} />
    </>
  )
}

/** のびすぎた えだ の さき(3画目 の つづき)。のびて、さきに 葉の たば が つく */
function Overgrown({ t }: SceneProps) {
  const grow = span(t, GROW, COME + 1.2, easeOut)
  const fall = span(t, CUT, CUT + 1.0, easeIn)
  const tilt = fall * 38
  const sway = fall === 0 ? wave(t, 2.6) * 0.8 : 0
  // えだ は つけねから さきへ のびる(葉の たば は さきに ついて ゆく)
  const tip = pointOnBranch(grow)
  return (
    <g transform={`translate(${fall * 4} ${fall * fall * 46}) rotate(${tilt + sway} ${CUT_AT[0]} ${CUT_AT[1]})`}>
      <path d={BRANCH} fill="none" stroke={PALETTE.bark} strokeWidth="5.2" strokeLinecap="round" pathLength={1} strokeDasharray={`${grow} 2`} />
      {grow > 0.25 && (
        <g transform={`translate(${tip[0]} ${tip[1]}) scale(${Math.min(1, (grow - 0.25) / 0.5)})`}>
          <circle cx="0" cy="1" r="5.4" fill={PALETTE.leafDark} />
          <circle cx="-2" cy="-1.6" r="4" fill={PALETTE.leaf} />
          <circle cx="2" cy="3" r="3.2" fill={PALETTE.leaf} />
        </g>
      )}
    </g>
  )
}

/** のびた えだ の 道すじ(3画目の おわり から、右へ すこし さがる) */
const BRANCH = 'M60.5 44.6 Q66 44.4 69 47.6'

/** BRANCH の 上の 点(0〜1)。2次ベジェ を 計算する */
function pointOnBranch(p: number): readonly [number, number] {
  const a = [60.5, 44.6]
  const b = [66, 44.4]
  const c = [69, 47.6]
  const u = 1 - p
  return [u * u * a[0] + 2 * u * p * b[0] + p * p * c[0], u * u * a[1] + 2 * u * p * b[1] + p * p * c[1]]
}

/** 支えの ぼう(8画目) */
function Stake() {
  return (
    <>
      <Bone char={CHAR} n={8} color="#b58a5c" width={4.4} />
      <Bone char={CHAR} n={8} color="#cfa878" width={1.6} from={0.02} to={0.9} />
    </>
  )
}

/** にわし の かっこう(あるく → 見あげる → ふりあげる → ふりおろす → ほっと) */
function gardenerAt(t: number) {
  const w = walk(t, { from: 132, to: GARDENER_X, start: COME, end: STOP, build: 'adult', height: GARDENER_H, step: 17, armSwing: 14 })
  const carry = { swing: 22, bend: 62 }
  const raised = { to: [74, 37] as const }
  const chop = { to: [65, 49] as const }
  const lift = span(t, RAISE, RAISE + 0.55, easeInOut)
  const swing = span(t, CUT - 0.3, CUT, easeIn)
  const arm = mixLimb(mixLimb(carry, raised, lift), chop, swing)
  const bladeAngle = mix(t, CUT - 0.3, CUT, BLADE_UP, BLADE_DOWN, easeIn)
  const done = t >= GLAD
  const face: Expression = t < COME ? 'normal' : t < STOP ? 'normal' : t < RAISE ? 'worried' : t < GLAD ? 'strain' : 'smile'
  const pose: PersonPose = t < STOP ? { ...w.pose, rightArm: carry, torso: 3 } : { rightArm: arm, leftArm: { swing: -8, bend: 20 }, torso: 4 - lift * 5 + swing * 9, head: t < RAISE ? -10 : -4 }
  const relax: PersonPose = done ? { rightArm: mixLimb(chop, { swing: 12, bend: 30 }, span(t, GLAD + 0.2, GLAD + 0.9, easeInOut)), leftArm: { swing: -8, bend: 20 }, torso: 0, head: 3 } : pose
  return { place: { ...w, y: GROUND, pose: relax }, face, bladeAngle: done ? mix(t, GLAD + 0.2, GLAD + 0.9, BLADE_DOWN, -150, easeInOut) : bladeAngle }
}

/** なた の 刃。手の すぐ さきから のびる(うらは 木の えだ に あたる がわ) */
function Blade({ x, y, angle, snap }: { readonly x: number; readonly y: number; readonly angle: number; readonly snap: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M2 -0.6 L18.5 -1.4 Q22 -1.4 22 -4.4 L22 -9 Q19 -9.6 16 -8.6 L2 -2.4 Z" fill="#cdd8de" />
      <path d="M2 -2.4 L16 -8.6 Q19 -9.6 22 -9 L22 -7.6 Q19 -8 16 -7 Z" fill="#f2f6f8" />
      <path d="M2 -0.6 L2 -2.4" stroke="#8a97a0" strokeWidth="0.6" />
      <path d="M17 -1.2 L22 -1.4" stroke="#ffffff" strokeWidth="0.7" opacity={snap} strokeLinecap="round" />
    </g>
  )
}

/** えだ を きった ときの ぱっと ちる 葉 */
function Chips({ t }: SceneProps) {
  const p = span(t, CUT, CUT + 0.9)
  if (p <= 0 || p >= 1) return null
  return (
    <g opacity={1 - p}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d="M0 -2.2 Q2 0 0 2.2 Q-2 0 0 -2.2 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.4" transform={`translate(${CUT_AT[0] + 4 + i * 3.4 + p * (4 + i * 3)} ${CUT_AT[1] - 4 + p * (12 + i * 5) - Math.sin(p * Math.PI) * 6}) rotate(${p * 200 + i * 60})`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const g = gardenerAt(t)
  const rig = personRig({ ...g.place, build: 'adult', height: GARDENER_H })
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const handle = { right: { kind: 'stick' as const, angle: g.bladeAngle + 180, length: 12 } }
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const appear = span(t, COME - 0.1, COME + 0.1)
  const bladeSnap = during(t, CUT - 0.1, CUT + 0.3, 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer scaleY={span(t, 0.1, 0.8, backOut)} origin={[91, 98]}>
          <Stake />
        </Layer>
        <Tree t={t} />
        <Overgrown t={t} />
        <Chips t={t} />
        <Layer opacity={span(t, 0.7, 0.95)}>
          <Bird x={52 + (t >= CUT ? span(t, CUT, CUT + 1.3, easeOut) * 60 : 0)} y={t >= CUT ? 36 - span(t, CUT, CUT + 1.3, easeOut) * 20 : 36} t={t} flying={t >= CUT} facing={t >= CUT ? 'right' : 'left'} size={0.8} />
        </Layer>
        <Layer opacity={appear}>
          <Person {...g.place} build="adult" height={GARDENER_H} face={g.face} tools={handle} look={GARDENER} />
          <Blade x={hand[0]} y={hand[1]} angle={g.bladeAngle} snap={bladeSnap} />
          <Sweat t={t} x={head[0] - 2} y={head[1] - 9} show={during(t, STOP + 0.1, RAISE, 0.2)} />
          <Sigh x={head[0] + 5} y={head[1] + 4} p={span(t, GLAD + 0.2, GLAD + 1.1, easeOut)} show={during(t, GLAD + 0.2, GLAD + 1.1, 0.2)} dir={1} />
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

const GARDENER = { ...LOOKS.man, hat: 'straw' as const }

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: GROW, label: 'えだが のびすぎて はみだす' },
    { at: COME, label: 'にわしが なたを もって やってくる' },
    { at: STOP, label: 'のびすぎた えだを 見あげて こまる' },
    { at: RAISE, label: 'なたを ふりあげる' },
    { at: CUT, label: 'えいっ! えだを きって おさえる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '制 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
