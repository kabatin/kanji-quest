/*
 * 宿(やど): たびの人が、やねの ある やどに ついて、ござを しいて ねむる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やねの てっぺんの えんとつ(けむり が のぼる)
 *   2画目(ノ)    … やねの ひだりの のき
 *   3画目(一…)  … やねの 大きな よこの ひさし
 *   4・5画目     … たびの人が やどに ついた ところ(ひだりの 人。あし・どう)
 *   6〜11画目    … ござの うえの ねどこ(右がわ の 四角)
 *   (人は ねむる ときは よこに なるので、字の「人」には 重ならない。だいたい 同じ ばしょ で よい)
 *
 * ながれ
 *   やどの やねが たつ → つかれた たびの人が にもつを せおって あるいてくる(あせ)
 *   → やどに ついて にもつを おろし、ほっと ひと息 → ござを くるくる しく
 *   → ござに すわって、ごろんと よこに なる → ひが くれて あかりが ともり、ぐうぐう ねむる
 *   → ほね が ひかって、絵が うすくなり、字「宿」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixPose, PALETTE, Person, personRig, Sigh, Sweat, TiledRoof, Pillar, lieDown, posture, walk, type Placement } from '../sceneFigures'

const CHAR = '宿'

/** くぎり の時間(秒) */
const HOUSE = 1.0
const COME = 0.9
const ARRIVE = 3.0
/** にもつを おろす */
const DROP = 3.3
const ROLL = 3.6
const STEP2 = 4.4
const STOP2 = 5.2
const SIT = 5.9
const LIE = 6.7
const SLEEP = 7.5
const INK = 8.4
const DONE = 11.3
const DURATION = 12

const GROUND = 95.5
/** ござの うえ(ねる ときの 地面) */
const MAT_TOP = 93.6
const HEIGHT = 54
const STAND_X = 36
const SIT_X = 50
/** ねた ときの こし の x(あたま は ひだり) */
const LIE_X = 62
const MAT_FROM = 34
const MAT_TO = 88

const NIGHT = SLEEP - 0.5

/** やど: おく の かべ・ゆか・はしら・やね・えんとつ・つるした あかり */
function Inn({ t, time }: { readonly t: number; readonly time: number }) {
  const rise = span(t, 0, HOUSE, backOut)
  const lamp = span(t, SIT, SLEEP, easeOut)
  const smoke = span(t, HOUSE, DONE)
  return (
    <Layer scaleY={rise} origin={[56, GROUND + 3]} opacity={Math.min(1, rise * 2)}>
      <rect x="22" y="31" width="67" height={GROUND - 31} fill={time < 1.5 ? PALETTE.wallRoom : PALETTE.wallRoomNight} />
      <rect x="22" y="31" width="67" height="3" fill="#000000" opacity="0.08" />
      {/* ゆか(えん) */}
      <rect x="14" y={GROUND} width="84" height="4" rx="1" fill={PALETTE.floorWood} />
      <rect x="14" y={GROUND + 2.4} width="84" height="1.6" rx="0.8" fill={PALETTE.floorWoodDark} />
      <Pillar x={22} top={31} bottom={GROUND + 0.4} width={4.4} />
      <Pillar x={89} top={31} bottom={GROUND + 0.4} width={4.4} />
      {/* つるした あかり(夜に ともる) */}
      <path d="M76 31 V40" stroke={PALETTE.pillarDark} strokeWidth="0.6" />
      <ellipse cx="76" cy="43.4" rx="9" ry="9" fill="#ffd96b" opacity={0.35 * lamp} />
      <rect x="73" y="40" width="6" height="7" rx="1.8" fill={lamp > 0.3 ? '#ffd24a' : '#e8e0d0'} stroke={PALETTE.pillarDark} strokeWidth="0.6" />
      {/* えんとつ(1画目)と けむり */}
      <rect x="52.6" y="12" width="4.6" height="12" rx="1" fill={PALETTE.roofTileDark} />
      <rect x="51.8" y="10.6" width="6.2" height="2.6" rx="1" fill={PALETTE.roofTileLight} />
      <TiledRoof x={56} y={31} width={80} height={9} />
      {smoke > 0 && smoke < 1 && (
        <g fill="#ffffff" opacity="0.8">
          {[0, 0.5].map((o) => {
            const p = (smoke * 3 + o) % 1
            return <circle key={o} cx={55 + p * 6 + Math.sin(p * 6) * 1.2} cy={9 - p * 8} r={1.4 + p * 1.6} opacity={1 - p} />
          })}
        </g>
      )}
    </Layer>
  )
}

/** ござ: ひだり から くるくる ころがして しく。さきに ま いた ところ が まるく のこる */
function Goza({ t }: SceneProps) {
  const p = span(t, ROLL, ROLL + 0.8, easeInOut)
  if (p <= 0) return null
  const end = MAT_FROM + (MAT_TO - MAT_FROM) * p
  const roll = (1 - p) * 2.6
  return (
    <g>
      <rect x={MAT_FROM} y={MAT_TOP} width={end - MAT_FROM} height={GROUND - MAT_TOP + 0.2} rx="0.6" fill="#98b04e" />
      <rect x={MAT_FROM} y={MAT_TOP + 1} width={end - MAT_FROM} height="0.5" fill="#7f9444" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${MAT_FROM + 6 + i * 9} ${MAT_TOP} v1.2`} stroke="#7f9444" strokeWidth="0.4" opacity={end > MAT_FROM + 6 + i * 9 ? 1 : 0} />
      ))}
      {p < 1 && <circle cx={end} cy={GROUND - roll} r={roll + 0.2} fill="#93a652" />}
    </g>
  )
}

/** ぬいだ にもつ(せおいかばん) */
function Bundle({ t }: SceneProps) {
  const p = span(t, DROP, DROP + 0.35, easeOut)
  if (p <= 0) return null
  const x = 26
  return (
    <>
      <g transform={`translate(${x} ${GROUND - 3.4 - (1 - p) * 8})`}>
        <rect x="-4.6" y="-3.6" width="9.2" height="7" rx="2.4" fill="#4f9be0" />
        <rect x="-4" y="-3.2" width="8" height="3" rx="1.4" fill="#7bb6ea" />
        <path d="M-2 0 h4" stroke="#2f6fb2" strokeWidth="0.6" strokeLinecap="round" />
        {/* ぬいだ むぎわらぼうし を うえに のせる */}
        <ellipse cx="0" cy="-3.8" rx="5.6" ry="1.1" fill="#e6c36a" />
        <path d="M-2.8 -3.8 Q-2.6 -7 0 -7 Q2.6 -7 2.8 -3.8 Z" fill="#f0d27e" />
      </g>
      <Dust x={x + 3} y={GROUND} p={span(t, DROP + 0.2, DROP + 0.8)} reach={6} />
    </>
  )
}

/** ねむる ときの「ぐうぐう」。あたまの 上へ のぼる */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SLEEP, INK + 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - SLEEP + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x - p * 9} y={y - p * 13} fontSize={4.2 + i * 1.2 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** たびの人の 場所と かっこう: あるく → ちょっと 休む → あるく → すわる → よこに なる */
function travelerAt(t: number): Placement & { readonly face: 'sad' | 'normal' | 'smile' | 'sleepy' | 'closed' } {
  const first = walk(t, { from: -20, to: STAND_X, start: COME, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 16 })
  const second = walk(t, { from: STAND_X, to: SIT_X, start: STEP2, end: STOP2, build: 'adult', height: HEIGHT, armSwing: 14 })
  const walking = t < STEP2 ? first : second
  const standPose = { ...walking.pose }
  const sitK = span(t, STOP2 + 0.1, SIT, easeInOut)
  const sit = { ...posture('sitFloor', 'right'), torso: 4 }
  const lying = lieDown({ x: LIE_X, y: MAT_TOP, build: 'adult', height: HEIGHT, headTo: 'left' })
  const lieK = span(t, SIT + 0.2, LIE, easeInOut)
  const breath = t >= SLEEP ? wave(t - SLEEP, 1.8) : 0
  const base = { ...walking, y: GROUND }
  const face = t < ARRIVE ? 'sad' : t < STEP2 ? 'sleepy' : t < LIE ? 'normal' : t < SLEEP ? 'sleepy' : 'closed'
  const pack = t < DROP ? { pack: 'rucksack' as const } : {}
  if (t < STOP2 + 0.1) {
    return { ...base, ...pack, pose: t < ARRIVE ? { ...standPose, torso: 6, head: 6 } : t < STEP2 ? { ...standPose, torso: t < DROP ? 6 : 0 } : standPose, face }
  }
  if (lieK <= 0) {
    return { ...base, x: SIT_X, pose: mixPose(standPose, sit, sitK), face }
  }
  return {
    ...base,
    x: mix(lieK, 0, 1, SIT_X, lying.x),
    y: mix(lieK, 0, 1, GROUND, MAT_TOP),
    lean: lying.lean * lieK,
    lift: lying.lift * lieK,
    pose: { ...mixPose(sit, lying.pose, lieK), torso: breath * 1.2 },
    face,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const time = mix(t, 1.5, NIGHT, 0, 2)
  const person = travelerAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={time > 0.6 ? [92, 74] : [13, 13]} moon={[100, 14]} />
        <Inn t={t} time={time} />
        <Goza t={t} />
        <Bundle t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Person {...person} look={t < DROP ? { ...LOOKS.man, hat: 'straw' } : LOOKS.man} />
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, COME + 0.4, ARRIVE, 0.2)} />
          <Sigh x={head[0] - 5} y={head[1] + 4} p={span(t, DROP, DROP + 1, easeOut)} show={during(t, DROP, DROP + 1, 0.2)} />
          <Snore t={t} x={head[0] - 3} y={head[1] - 6} />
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
    { at: 0, label: 'やどの やねが たつ', sound: 'pop' },
    { at: COME, label: 'つかれた たびの人が あるいてくる' },
    { at: DROP, label: 'やどに ついて にもつを おろす', sound: 'pop' },
    { at: ROLL, label: 'ござを しく' },
    { at: SIT, label: 'ござに ごろんと よこに なる' },
    { at: SLEEP, label: 'あかりが ともり、ぐうぐう ねむる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '宿 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
