/*
 * 券(けん): 木の ふだに かたなで きざみを いれて、やくそくの しるし。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … ふだの 上の ふち あたり(ななめの 2本)
 *   3・4画目   … ふだの おもての 横の おび
 *   5・6画目   … 赤い「しるし」を おした あたり
 *   7画目      … おとなの どう と あし、まえへ のばした うで(かたなで ふだを きざむ)
 *   8画目      … きざんだ ときに おちる けずりくず の 通り道
 *   (ぴったり では なく、だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   木の ふだが たちあがる → 子どもが あるいてきて「なんだろう?」と ふしぎがる
 *   → おとなが かたなを もって あるいてきて、ふだの はしを ざく ざく と きざむ(けずりくず が おちる)
 *   → 赤い しるし を ぽん と おす → 子どもは「やくそくだ!」と とびあがって よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「券」が のこる
 *
 * 人は Person。あるきは walk。かたなは ここで 小さく 描き、おとなの 手に そえる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '券'

/** くぎり の時間(秒) */
const KID_IN = 0.9
const MAN_IN = 1.9
const CARVE = 3.3
const CARVE_END = 5.3
const STAMP = 5.5
const CHEER = 6.0
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const KID_X = 30
const MAN_X = 70

/* ふだ(2本の はしらに かかった 木の いた) */
const PLANK = { x: 22, y: 14, w: 68, h: 50 }
const PLANK_BOTTOM = PLANK.y + PLANK.h
const GRAIN = '#b98558'
const GROOVE = '#6b4a30'
const SEAL = '#e5463b'
const KNIFE_BLADE = '#cfd9e2'
const KNIFE_GRIP = '#7a4f2e'

/** きざみ の 場所(ふだの したの ふち。右から 左へ 3つ) */
const NOTCHES: readonly number[] = [53, 48.5, 44]
/** かたなの 先 は、手より 左へ この ぶん(手 = にぎり) */
const KNIFE_REACH: readonly [number, number] = [-8, 1.4]

type Pt = readonly [number, number]

/** ふだ と はしら。下から はしらが のび、いたが ぽん と はまる */
function Board({ t }: SceneProps) {
  const posts = span(t, 0, 0.5, backOut)
  const plank = span(t, 0.25, 0.8, backOut)
  const cuts = NOTCHES.map((_, i) => span(t, CARVE + 0.5 + i * 0.6, CARVE + 0.8 + i * 0.6, easeOut))
  const seal = span(t, STAMP, STAMP + 0.3, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[56, GROUND + 1]}>
        <rect x={PLANK.x + 2} y={PLANK.y + 6} width="5" height={GROUND + 1 - PLANK.y - 6} rx="1.2" fill={PALETTE.barkDark} />
        <rect x={PLANK.x + PLANK.w - 7} y={PLANK.y + 6} width="5" height={GROUND + 1 - PLANK.y - 6} rx="1.2" fill={PALETTE.barkDark} />
      </Layer>
      <Layer scale={plank} origin={[56, PLANK.y + PLANK.h / 2]}>
        <rect x={PLANK.x} y={PLANK.y} width={PLANK.w} height={PLANK.h} rx="3" fill={PALETTE.bark} />
        <rect x={PLANK.x + 2} y={PLANK.y + 2} width={PLANK.w - 4} height={PLANK.h - 4} rx="2" fill="#a77450" opacity="0.5" />
        <path d={`M${PLANK.x + 8} ${PLANK.y + 12} q10 -3 22 0 M${PLANK.x + 30} ${PLANK.y + 30} q14 3 26 -1 M${PLANK.x + 10} ${PLANK.y + 40} q8 -2 16 0`} fill="none" stroke={GRAIN} strokeWidth="1" strokeLinecap="round" />
      </Layer>
      {/* きざみ: ふだの したの ふちが V の 形に けずられる */}
      {NOTCHES.map((x, i) => (
        <path key={x} d={`M${x - 2.2 * cuts[i]} ${PLANK_BOTTOM} L${x} ${PLANK_BOTTOM - 4.2 * cuts[i]} L${x + 2.2 * cuts[i]} ${PLANK_BOTTOM} Z`} fill={GROOVE} />
      ))}
      {/* しるし(はんこ)。やくそくの あかし */}
      <Layer scale={seal} origin={[46, 30]} opacity={seal > 0 ? 1 : 0}>
        <circle cx="46" cy="30" r="7.5" fill={SEAL} />
        <circle cx="46" cy="30" r="5.2" fill="none" stroke="#ffffff" strokeWidth="0.9" opacity="0.8" />
        <path d="M43.4 30.4 l2 2 l3.6 -4.6" fill="none" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      </Layer>
    </>
  )
}

/** かたな(小がたな)。手 = にぎり。先は 左へ むく */
function Knife({ at }: { readonly at: Pt }) {
  const [x, y] = at
  const [dx, dy] = KNIFE_REACH
  return (
    <>
      <path d={`M${x + 0.6} ${y - 1.2} L${x + 5} ${y - 1.1} Q${x + 6} ${y} ${x + 5} ${y + 1.1} L${x + 0.6} ${y + 1.2} Z`} fill={KNIFE_GRIP} />
      <path d={`M${x + 0.4} ${y - 1.1} L${x + dx} ${y + dy} L${x + dx * 0.7} ${y + 1.3 + dy * 0.3} L${x + 0.4} ${y + 1.1} Z`} fill={KNIFE_BLADE} />
      <path d={`M${x} ${y - 1.1} L${x + dx * 0.9} ${y + dy * 0.9}`} stroke="#ffffff" strokeWidth="0.45" opacity="0.8" strokeLinecap="round" />
    </>
  )
}

/** けずりくず: きざむ たびに ふだの したの ふちから ひらひら おちる(8画目 の ほうこう) */
function Shavings({ t, x }: { readonly t: number; readonly x: number }) {
  if (t < CARVE + 0.4 || t > CARVE_END + 0.8) return null
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const start = CARVE + 0.5 + i * 0.5
        const p = span(t, start, start + 0.9)
        if (p <= 0 || p >= 1) return null
        const cx = x + 3 - p * 9 - i * 2 + Math.sin(p * 7 + i) * 1.5
        const cy = PLANK_BOTTOM + 1 + p * (GROUND - PLANK_BOTTOM - 2)
        return <ellipse key={i} cx="0" cy="0" rx="1.6" ry="0.7" fill="#e8c9a0" opacity={1 - p * 0.4} transform={`translate(${cx} ${cy}) rotate(${p * 160 + i * 30})`} />
      })}
    </>
  )
}

/** 子ども: あるいてきて ふしぎがり、きざみ を みつめ、しるしで とびあがる */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -20, to: KID_X, start: KID_IN, end: KID_IN + 1.4, build: 'child', height: 44 })
  const stand = posture('stand', 'right')
  const cheer = span(t, CHEER, CHEER + 0.35, easeInOut)
  const jump = Math.sin(span(t, CHEER, CHEER + 0.7) * Math.PI)
  const point: Limb = { to: [44, 63] }
  const pointing = mix(t, CARVE + 1.4, CARVE + 1.9, 0, 1) * (1 - span(t, STAMP + 0.6, STAMP + 0.9))
  const arm = mixLimb({ swing: 4, bend: 8 }, point, pointing)
  const up: Limb = { swing: 165, bend: 8 }
  const pose = t < KID_IN + 1.4 ? walking.pose : { ...stand, leftArm: mixLimb(arm, up, cheer), rightArm: mixLimb({ swing: 4, bend: 8 }, up, cheer), torso: 4 }
  const face = t >= STAMP + 0.3 ? 'joy' : t >= CARVE + 0.8 ? 'smile' : t >= KID_IN + 1.4 ? 'surprised' : 'normal'
  return { ...walking, y: GROUND, look: LOOKS.girl, face, lift: jump * 3.5, pose, hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + jump * wave(t, 0.36) * 12 }
}

/** おとな: かたなを もって あるいてきて、ふだを きざむ。手の 先は きざみ の 場所を ゆっくり 左へ */
function manAt(t: number): { readonly person: PersonProps; readonly tip: Pt; readonly carving: boolean } {
  const walking = walk(t, { from: 126, to: MAN_X, start: MAN_IN, end: MAN_IN + 1.2, build: 'adult', height: 58, armSwing: 14 })
  const carving = t >= CARVE && t < CARVE_END + 0.3
  // ざく ざく と ひく うごき。きざみ の 場所に 合わせて 少しずつ 左へ すすむ
  const tip: Pt = [mix(t, CARVE, CARVE_END, 54.5, 42), PLANK_BOTTOM + 1 - Math.abs(wave(t, 0.55)) * 1.8]
  const ready: Limb = { to: [MAN_X - 10, 62] }
  const reach = mix(t, MAN_IN + 1.2, CARVE, 0, 1, easeInOut) * (1 - span(t, CARVE_END + 0.3, CARVE_END + 0.7))
  const hand: Pt = [tip[0] - KNIFE_REACH[0], tip[1] - KNIFE_REACH[1]]
  const arm = mixLimb({ swing: 4, bend: 8 }, t < CARVE ? ready : { to: hand }, reach)
  const stamp = during(t, STAMP - 0.1, STAMP + 0.35, 0.1)
  const face = t >= STAMP ? 'smile' : t >= CARVE ? 'normal' : 'smile'
  const person: PersonProps = {
    ...walking,
    y: GROUND,
    look: { ...LOOKS.man },
    face,
    pose: t < MAN_IN + 1.2 ? { ...walking.pose, rightArm: { swing: 4, bend: 20 } } : { rightArm: arm, leftArm: { swing: 6, bend: 10 }, torso: carving ? 7 + stamp * 3 : 0, head: carving ? 8 : 0 },
  }
  return { person, tip, carving: t >= MAN_IN + 1.2 && t < CARVE_END + 0.7 }
}

/** ふだの はしに とまる 小鳥(のんびり みている) */
function Watcher({ t }: SceneProps) {
  const arrive = span(t, 2.6, 3.3, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 30} y={4 + arrive * 6 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const man = manAt(t)
  const kidHead = personRig(kid).world.head
  const manHand = personRig(man.person).world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const knifeShow = t >= MAN_IN + 0.4 && t < CARVE_END + 0.7
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Board t={t} />
        <Watcher t={t} />
        <Shavings t={t} x={man.tip[0]} />
        <Layer opacity={span(t, KID_IN - 0.1, KID_IN + 0.15)}>
          <Person {...kid} />
          <Question x={kidHead[0] + 2} y={kidHead[1] - 12} show={during(t, KID_IN + 1.4, CARVE + 0.4, 0.2)} t={t} size={7} />
          <Hearts t={t} x={kidHead[0] + 9} y={kidHead[1] - 6} show={during(t, STAMP + 0.4, INK, 0.3)} />
        </Layer>
        <Layer opacity={span(t, MAN_IN - 0.1, MAN_IN + 0.15)}>
          <Person {...man.person} />
          {knifeShow && <Knife at={t >= MAN_IN + 1.2 ? manHand : [manHand[0] - 3, manHand[1] + 1]} />}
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
    { at: 0, label: '木の ふだが たちあがる', sound: 'pop' },
    { at: KID_IN, label: '子どもが ふしぎそうに やってくる' },
    { at: MAN_IN, label: 'おとなが かたなを もって やってくる' },
    { at: CARVE, label: 'かたなで ふだに きざみを いれる', sound: 'pop' },
    { at: STAMP, label: 'しるしを おして、やくそく', sound: 'pop' },
    { at: CHEER, label: 'やくそくだ! とびあがって よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '券 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

