/*
 * 映(うつる): 朝日が まどから さして、かがみに かおが うつる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(日)  … まど の わく(たて 2本・まんなか の よこぼう・した の わく)。まどの 中に 朝日 が のぼる
 *   5・6画目(央)  … かがみ の わく(ひだり の たて と、うえ から みぎ の たて)
 *   7画目         … かがみ の 下の つくえ の 天板(よこに ながい)
 *   8・9画目      … 絵には ださず、さいごに 字として だけ 書く(かがみ の まんなか から 下へ ひろがる 足)
 *
 * ながれ
 *   まだ くらい へや → 朝日が まどに のぼり、ねむそうな 子が へやに はいってくる
 *   → 光の すじが かがみに とどき、かがみが ぱっと かがやく → 子が はっと する
 *   → かがみの まんなかに 自分の かおが うつる(にっこり、手を ふる)
 *   → ほね が ひかって、絵が うすくなり、字「映」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Room, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '映'

/** くぎり の時間(秒) */
const SUNRISE = 0.4
const ENTER = 0.8
const STOP = 2.8
const BEAM = 2.2
const NOTICE = 3.1
const REFLECT = 3.5
const WAVE = 4.6
const INK = 6.4
const DONE = 9.2
const DURATION = 10

const GROUND = 96
const KID_X = 92
const KID_HEIGHT = 44

/** まどの ガラス(1〜4画目の わくの 中) */
const GLASS = { x: 14.6, y: 29.8, w: 17.6, h: 42.6 }
/** かがみの ガラス(5・6画目の わくの 中、7画目の 天板の 上) */
const MIRROR = { x: 49.4, y: 38.4, w: 31, h: 16.8 }
/** かがみの ガラス(わくが すこし ななめ なので、上の へりも ななめ) */
const GLASS_POLY = '49.6,39 80.6,34.6 79.4,54.8 49.6,55.6'
const MIRROR_C: readonly [number, number] = [64.9, 47]

/** まど: わく は 1〜4画目。中で 朝日が のぼる */
function WindowPane({ t }: SceneProps) {
  const rise = span(t, SUNRISE, STOP - 0.4, easeOut)
  const sky = mixColor('#6f7fb8', '#cfe9fb', rise)
  const sunY = mix(t, SUNRISE, STOP - 0.4, GLASS.y + GLASS.h + 6, 47, easeOut)
  return (
    <>
      <clipPath id="k6620-pane">
        <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} />
      </clipPath>
      <rect x={GLASS.x} y={GLASS.y} width={GLASS.w} height={GLASS.h} fill={sky} />
      <g clipPath="url(#k6620-pane)">
        <circle cx="23.4" cy={sunY} r={9 + rise * 0.6} fill={PALETTE.sun} opacity={0.35} />
        <circle cx="23.4" cy={sunY} r="6" fill={PALETTE.sun} />
      </g>
      {[1, 2, 3, 4].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={PALETTE.furniture} width={n <= 2 ? 2.6 : 2.2} />
      ))}
    </>
  )
}

/** つくえ と かがみ(5〜7画目) */
function Dresser() {
  return (
    <>
      <rect x="42" y="59" width="50" height="31" rx="1.5" fill={PALETTE.furnitureLight} />
      <rect x="42" y="59" width="50" height="31" rx="1.5" fill="none" />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={44.5 + i * 24} y="62" width="21.5" height="12" rx="1" fill={PALETTE.furniture} />
          <circle cx={55.2 + i * 24} cy="68" r="1.1" fill={PALETTE.furnitureDark} />
        </g>
      ))}
      <rect x="44.5" y="76.5" width="46" height="10.5" rx="1" fill={PALETTE.furniture} />
      <circle cx="67.5" cy="81.7" r="1.1" fill={PALETTE.furnitureDark} />
      <rect x="43" y="90" width="4" height="3.4" rx="0.8" fill={PALETTE.furnitureDark} />
      <rect x="87" y="90" width="4" height="3.4" rx="0.8" fill={PALETTE.furnitureDark} />
    </>
  )
}

/** かがみ の 中に うつる かお(子の かおと おなじ ようす) */
function Reflection({ t, wave: hand }: { readonly t: number; readonly wave: number }) {
  const pop = span(t, REFLECT, REFLECT + 0.6, backOut)
  if (pop <= 0) return null
  const [cx, cy] = MIRROR_C
  const smile = span(t, REFLECT + 0.5, REFLECT + 0.9)
  const bob = Math.sin(span(t, REFLECT + 0.2, REFLECT + 0.8) * Math.PI) * 0.8
  return (
    <g clipPath="url(#k6620-glass)" opacity={Math.min(1, pop)}>
      <Layer scale={Math.max(0.01, pop)} origin={[cx, MIRROR.y + MIRROR.h]}>
        {/* かた と おなかの うえ(かがみ の 下で 切れる) */}
        <path d={`M${cx - 12} ${MIRROR.y + MIRROR.h + 1} Q${cx - 11} ${cy + 7.5} ${cx} ${cy + 7.5} Q${cx + 11} ${cy + 7.5} ${cx + 12} ${MIRROR.y + MIRROR.h + 1} Z`} fill={LOOKS.girl.top} />
        <circle cx={cx} cy={cy - 0.8 + bob} r="7" fill={PALETTE.skin} />
        {/* かみ(上と よこ) */}
        <path d={`M${cx - 7.4} ${cy - 0.6 + bob} Q${cx - 8.2} ${cy - 9 + bob} ${cx} ${cy - 8.6 + bob} Q${cx + 8.2} ${cy - 9 + bob} ${cx + 7.4} ${cy - 0.6 + bob} Q${cx + 5.5} ${cy - 5 + bob} ${cx} ${cy - 5.4 + bob} Q${cx - 5.5} ${cy - 5 + bob} ${cx - 7.4} ${cy - 0.6 + bob} Z`} fill={PALETTE.hair} />
        <circle cx={cx - 2.7} cy={cy - 1 + bob} r="0.85" fill="#3a2a22" />
        <circle cx={cx + 2.7} cy={cy - 1 + bob} r="0.85" fill="#3a2a22" />
        <circle cx={cx - 4.3} cy={cy + 1.3 + bob} r="1.2" fill={PALETTE.cheek} opacity="0.7" />
        <circle cx={cx + 4.3} cy={cy + 1.3 + bob} r="1.2" fill={PALETTE.cheek} opacity="0.7" />
        <path d={`M${cx - 1.9} ${cy + 2.1 + bob} Q${cx} ${cy + 2.1 + 1.9 * smile + bob} ${cx + 1.9} ${cy + 2.1 + bob}`} fill="none" stroke="#a5584a" strokeWidth="0.7" strokeLinecap="round" />
        {/* ふっている 手(かがみ の すみ) */}
        {hand > 0 && <circle cx={cx + 10.5 + hand * 1.2} cy={cy + 1.5 - hand * 0.6} r="2" fill={PALETTE.skin} opacity={Math.abs(hand)} />}
      </Layer>
    </g>
  )
}

/** まど から かがみへ とどく 朝日の すじ */
function Beam({ t }: SceneProps) {
  const reach = span(t, BEAM, BEAM + 0.6, easeOut)
  if (reach <= 0) return null
  const flicker = 0.5 + wave(t, 2.2) * 0.04
  const endX = 33.4 + (MIRROR.x - 33.4) * reach
  return <path d={`M33.4 36 L${endX} ${MIRROR.y + 1} L${endX} ${MIRROR.y + MIRROR.h - 1} L33.4 66 Z`} fill="#fff3b0" opacity={flicker} />
}

/** 子の 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: 130, to: KID_X, start: ENTER, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const surprise = during(t, NOTICE, REFLECT + 0.9, 0.15)
  const joy = span(t, REFLECT + 0.9, REFLECT + 1.3)
  const waving = span(t, WAVE, WAVE + 0.4) * (1 - span(t, WAVE + 1.4, WAVE + 1.8))
  const hang = { swing: 4, bend: 8 }
  const up = { swing: 120 + wave(t, 0.5) * 22, bend: 40 }
  const stopped: PersonPose = { rightArm: mixLimb(hang, up, waving), leftArm: hang, head: -6 * span(t, STOP, STOP + 0.4) }
  const pose = t < STOP ? { ...w.pose, head: 4 } : stopped
  const face = t < NOTICE ? 'sleepy' : surprise > 0.01 && joy < 0.5 ? 'surprised' : 'smile'
  return { ...w, ...turnAround(t, 0, 'left', 'left'), y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const glow = span(t, BEAM + 0.3, REFLECT, easeInOut)
  const handWave = span(t, WAVE, WAVE + 0.4) * (1 - span(t, WAVE + 1.4, WAVE + 1.8)) * wave(t, 0.5)
  const glassColor = mixColor('#9fb2c4', '#e4f6ff', glow)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={78} time={mix(t, SUNRISE, STOP, 1.6, 0, easeInOut)} window={null} />
        <WindowPane t={t} />
        <Beam t={t} />
        <Dresser />
        <clipPath id="k6620-glass">
          <polygon points={GLASS_POLY} />
        </clipPath>
        <polygon points={GLASS_POLY} fill={glassColor} />
        <Reflection t={t} wave={handWave} />
        {/* かがみ の かがやき(ひかった ガラスの すじ) */}
        <path d={`M${MIRROR.x + 4} ${MIRROR.y + MIRROR.h - 1} L${MIRROR.x + 10} ${MIRROR.y + 1} h3 L${MIRROR.x + 7} ${MIRROR.y + MIRROR.h - 1} Z`} fill="#ffffff" opacity={0.55 * during(t, BEAM + 0.3, REFLECT + 0.8, 0.3)} />
        {[5, 6].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.furnitureDark} width={3.2} />
        ))}
        <Bone char={CHAR} n={7} color={PALETTE.furnitureDark} width={3.4} />
        <Person {...kid} look={LOOKS.girl} />
        <Notice x={head[0] - 2} y={head[1] - 9} r={4} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} dir={-1} />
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
    { at: 0, label: 'まだ くらい へや。朝日が のぼる', sound: 'pop' },
    { at: ENTER, label: 'ねむそうな 子が はいってくる' },
    { at: BEAM, label: '朝日が かがみに さす', sound: 'pop' },
    { at: REFLECT, label: 'かがみに かおが うつる' },
    { at: WAVE, label: 'にっこり 手を ふる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '映 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
