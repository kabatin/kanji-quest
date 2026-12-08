/*
 * 因(いん・もとになる こと): ふとんで 大の字に ねた子が、おなかを だして かぜを ひく。
 * 「ふとんで 大の字。それが かぜの 原因」(上から 見おろした 絵。ねている子は 正面むきの 人で あらわす)
 *
 * ほね(画と絵の対応)
 *   1画目(丨)  … ふとんの 左のふち
 *   2画目(┐)  … ふとんの まくら がわ(上)と 右のふち
 *   6画目(一)  … ふとんの 足もと がわ(下)
 *   3画目(一)  … 大の字に ひろげた りょううで
 *   4画目(ノ)  … あたま から どう、ひらいた 左の あし(画面の 左)
 *   5画目(＼)  … どう から、ひらいた 右の あし(画面の 右)
 *   (囗 = ふとん、大 = 大の字に ねた人)
 *
 * ながれ
 *   ふとんが しかれる → 子どもが ぴょんと とびこむ → もうふを かけて ぐっすり
 *   → ねぞうが わるくて もうふを けとばし、大の字に なって おなかが 出る
 *   → さむくて ぶるぶる → くしゅん! → かぜを ひいて ぼうっと あつい
 *   → ほね が ひかって、絵が うすくなり、字「因」が のこる
 *
 * 人は Person(正面)。上から 見た ねすがた も、手足を 左右に ひらいた 正面の 人で あらわす。
 * ふとん・まくら・もうふ・おなかの はだ・くしゃみ は この場面の中で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Dust, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, type PersonPose } from '../sceneFigures'

const CHAR = '因'

/** くぎり の時間(秒) */
const JUMP_FROM = 1.0
const LAND = 1.6
const COVER = 2.2
const SLEEP = 2.8
/** もうふを けとばして 大の字に なる */
const KICK_FROM = 4.2
const KICK_TO = 5.2
const SHIVER = 5.4
const SNEEZE = 6.5
const FEVER = 7.0
const INK = 8.0
const DONE = 11.2
const DURATION = 12

/** ふとん(1・2・6画目の わく)。まくら がわが 上 */
const FUTON = { left: 20.6, right: 89.2, top: 16, bottom: 94 } as const
/** ねている子の まんなか の x と、いちばん下の 足の y */
const SLEEPER_X = 54.5
const SLEEPER_Y = 83
const SLEEPER_HEIGHT = 47

/** 大の字に ひろげた 手足の 先(3・4・5画目の はし) */
const HAND_L: readonly [number, number] = [32.5, 45]
const HAND_R: readonly [number, number] = [78, 43]
const FOOT_L: readonly [number, number] = [30.5, 82]
const FOOT_R: readonly [number, number] = [77.5, 80.5]

const PAJAMA = { top: '#ffe08a', bottom: '#8fc7f0', sleeves: 'long' } as const
const FUTON_COLOR = '#b9dcf5'
const FUTON_EDGE = '#8fbfe3'
const PILLOW = '#ffffff'
const BLANKET = '#f08aa4'
const BLANKET_LIGHT = '#f9b6c7'
const FLOOR = '#e2c595'
const FLOOR_LINE = '#d2b280'
const MOON_LIGHT = '#fff7cf'
const FLUSH = '#ff7d7d'

/** 畳の ゆか と、まどから さす 月あかり */
function Floor() {
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill={FLOOR} />
      {[12, 30, 48, 66, 84, 102].map((y) => (
        <line key={y} x1="0" y1={y} x2="109" y2={y} stroke={FLOOR_LINE} strokeWidth="0.6" />
      ))}
      {/* 左の はしに まどの あかり。夜だと わかる */}
      <path d="M0 8 L14 12 L14 62 L0 58 Z" fill={MOON_LIGHT} opacity="0.7" />
      <path d="M0 8 L14 12 L14 62 L0 58 Z" fill="none" stroke={MOON_LIGHT} strokeWidth="0.4" />
    </>
  )
}

/** ふとん と まくら。ふとんは 上から ひろがるように しかれる */
function Futon({ t }: SceneProps) {
  const lay = span(t, 0, 0.9, easeOut)
  const pillow = span(t, 0.7, 1.1, backOut)
  const w = FUTON.right - FUTON.left
  const h = FUTON.bottom - FUTON.top
  return (
    <>
      <Layer scaleY={lay} origin={[SLEEPER_X, FUTON.top]}>
        <rect x={FUTON.left + 1} y={FUTON.top + 2} width={w} height={h} rx="4.5" fill="#000000" opacity="0.1" />
        <rect x={FUTON.left} y={FUTON.top} width={w} height={h} rx="4.5" fill={FUTON_COLOR} />
        <rect x={FUTON.left + 2.4} y={FUTON.top + 2.4} width={w - 4.8} height={h - 4.8} rx="3" fill="none" stroke={FUTON_EDGE} strokeWidth="0.9" />
      </Layer>
      <Layer scale={Math.max(0, pillow)} origin={[SLEEPER_X, 31]}>
        <rect x="41" y="24" width="27" height="14" rx="5" fill={PILLOW} stroke="#dfe9f2" strokeWidth="0.8" />
      </Layer>
    </>
  )
}

/** もうふ。足もとに たたんで ある → 引きあげて かける → けとばされて、ふとんの 右に まるまる */
function Blanket({ t }: SceneProps) {
  const pull = span(t, COVER - 0.4, COVER + 0.3, easeInOut)
  const kick = span(t, KICK_FROM, KICK_TO, easeInOut)
  if (t < 0.9) return null
  const appear = span(t, 0.8, 1.2)
  // かけると、あしもと から あごの したまで のびる
  const top = mix(pull, 0, 1, 78, 51)
  const fold = 1 - kick
  const sx = 1 - 0.72 * kick
  return (
    <Layer opacity={appear} x={21 * kick} y={-8 * kick} scaleX={sx} origin={[87, 73]}>
      <rect x="22" y={top} width="65" height={FUTON.bottom - 1 - top} rx="5" fill={BLANKET} />
      <rect x="22" y={top} width="65" height="6" rx="3" fill={BLANKET_LIGHT} />
      {[0.22, 0.5, 0.78].map((k) => (
        <path key={k} d={`M${22 + 65 * k} ${top + 8} v${FUTON.bottom - top - 12}`} stroke={BLANKET_LIGHT} strokeWidth="1.2" strokeLinecap="round" opacity={0.7 * fold + 0.3} />
      ))}
    </Layer>
  )
}

/** ねている子の かっこう。うで・あしは まっすぐ ならべた すがた → 大の字 */
function sleeperPose(t: number): { readonly pose: PersonPose; readonly lift: number } {
  const spread = span(t, KICK_FROM + 0.1, KICK_TO + 0.2, easeInOut)
  const down = { swing: 4, bend: 0 }
  const legDown = { swing: 3, bend: 0 }
  // とびこむ: 両手を 上に あげて とびあがり、おちる
  const jump = span(t, JUMP_FROM, LAND, easeIn2)
  const air = Math.sin(jump * Math.PI)
  const up = { swing: 150, bend: 10 }
  const arm = (side: 1 | -1) => {
    const goal = side === 1 ? HAND_R : HAND_L
    const base = mixLimb(down, up, air)
    return mixLimb(base, { to: goal }, spread)
  }
  const leg = (side: 1 | -1) => {
    const goal = side === 1 ? FOOT_R : FOOT_L
    return mixLimb(legDown, { to: goal }, spread)
  }
  // 体ぜんたい の とびあがり は lift で。ぶるぶる のときは 小さく ゆれる
  return {
    pose: { leftArm: arm(1), rightArm: arm(-1), leftLeg: leg(1), rightLeg: leg(-1) },
    lift: air * 7,
  }
}

function easeIn2(x: number): number {
  return x * x * (3 - 2 * x)
}

/** ねている子の かお */
function sleeperFace(t: number): 'smile' | 'sleepy' | 'closed' | 'worried' | 'strain' | 'sad' | 'joy' {
  if (t < LAND) return 'joy'
  if (t < COVER) return 'smile'
  if (t < SLEEP) return 'sleepy'
  if (t < SHIVER) return 'closed'
  if (t < SNEEZE - 0.3) return 'worried'
  if (t < SNEEZE + 0.35) return 'strain'
  return 'sad'
}

/** ぐうぐう の「z」 */
function Snore({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SLEEP + 0.1, KICK_FROM + 0.4, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.snore} fontWeight="700" fontFamily="inherit">
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = ((t - SLEEP + offset) % 1.8) / 1.8
        return (
          <text key={offset} x={x + p * 11 + Math.sin(p * 7) * 1.2} y={y - p * 11} fontSize={4.2 + i * 1.3 + p * 2} opacity={Math.sin(p * Math.PI)}>
            z
          </text>
        )
      })}
    </g>
  )
}

/** おなか: パジャマが まくれて 出た はだ。そこが ひえる */
function Belly({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <ellipse cx={x} cy={y} rx="4.2" ry="3.2" fill={PALETTE.skin} />
      <ellipse cx={x} cy={y + 0.4} rx="1" ry="0.7" fill={PALETTE.skinShade} />
    </g>
  )
}

/** ひえる しるし(ぞくぞく): おなかの よこに ふるえる 線 */
function Chill({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#6fb0e8" strokeWidth="0.9" strokeLinecap="round">
      {[-1, 1].map((side) =>
        [0, 1].map((i) => {
          const sx = x + side * (8.5 + i * 3.2)
          const sy = y - 3 + i * 4
          const w = wave(t + i * 0.2, 0.16) * 0.8
          return <path key={`${side}:${i}`} d={`M${sx + w} ${sy} q${side * 1.4} 2 ${w} 4 q${-side * 1.4} 2 0 4`} />
        }),
      )}
    </g>
  )
}

/** くしゃみ: 口から しぶき が ぱっと とぶ */
function Sneeze({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  return (
    <g fill="#d7efff" opacity={1 - p} stroke="#8fc7f0" strokeWidth="0.3">
      {[-40, -15, 15, 40].map((deg) => {
        const a = ((90 + deg) * Math.PI) / 180
        const d = 3 + p * 9
        return <circle key={deg} cx={x + Math.cos(a) * d * 0.7} cy={y + Math.sin(a) * d} r={1.1 + (1 - Math.abs(deg) / 80) * 0.7} />
      })}
    </g>
  )
}

/** ねつ: あたまの 上に ゆらゆら のぼる ゆげ */
function Heat({ t, x, y, show }: { readonly t: number; readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f26a5a" strokeWidth="1" strokeLinecap="round">
      {[-6, 0, 6].map((dx, i) => {
        const sway = wave(t + i * 0.3, 1.1) * 1.2
        return <path key={dx} d={`M${x + dx} ${y} q${2 + sway} -3 0 -6 q${-2 - sway} -3 0 -6`} opacity={0.6 + 0.4 * Math.abs(wave(t + i * 0.4, 0.9))} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const { pose, lift } = sleeperPose(t)
  const shiverK = during(t, SHIVER, SNEEZE - 0.25, 0.2)
  const shake = shiverK * wave(t, 0.1) * 0.5
  // くしゃみ で ぐっと のけぞる(体が はねる)
  const sneezeJolt = Math.sin(span(t, SNEEZE - 0.25, SNEEZE + 0.3) * Math.PI) * 2.2
  const person = {
    x: SLEEPER_X + shake,
    y: SLEEPER_Y,
    build: 'child' as const,
    height: SLEEPER_HEIGHT + sneezeJolt * 1.2,
    facing: 'front' as const,
    look: { ...PAJAMA },
    face: sleeperFace(t),
    lift,
    pose,
    shadow: false,
  }
  const rig = personRig(person)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const appear = span(t, JUMP_FROM - 0.2, JUMP_FROM + 0.1)
  const belly = span(t, KICK_TO - 0.4, KICK_TO + 0.3)
  const fever = span(t, SNEEZE + 0.3, FEVER)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Floor />
        <Futon t={t} />
        <Layer opacity={appear} y={(1 - span(t, JUMP_FROM, LAND, easeOut)) * -1.5}>
          <Person {...person} />
          {/* ほっぺ と はな が あかく なる(かぜ) */}
          {fever > 0 && (
            <g opacity={fever * 0.85} fill={FLUSH}>
              <ellipse cx={head[0] - headR * 0.5} cy={head[1] + headR * 0.28} rx={headR * 0.22} ry={headR * 0.14} />
              <ellipse cx={head[0] + headR * 0.5} cy={head[1] + headR * 0.28} rx={headR * 0.22} ry={headR * 0.14} />
              <circle cx={head[0]} cy={head[1] + headR * 0.28} r={headR * 0.1} />
            </g>
          )}
        </Layer>
        <Belly x={SLEEPER_X + shake} y={SLEEPER_Y - 25} show={belly} />
        <Blanket t={t} />
        <Dust x={SLEEPER_X} y={SLEEPER_Y - 4} p={span(t, LAND, LAND + 0.5)} reach={20} />
        <Snore t={t} x={head[0] + 10} y={head[1] - 6} />
        <Chill t={t} x={SLEEPER_X} y={SLEEPER_Y - 26} show={during(t, KICK_TO, SNEEZE - 0.2, 0.2)} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, FEVER - 0.3, INK - 0.2, 0.3)} dir={-1} />
        <Sneeze x={head[0]} y={head[1] + headR * 0.55} p={span(t, SNEEZE - 0.05, SNEEZE + 0.5)} />
        <Sigh x={head[0] + 3} y={head[1] + headR * 0.6} p={span(t, SNEEZE + 0.6, SNEEZE + 1.3, easeOut)} show={during(t, SNEEZE + 0.6, SNEEZE + 1.3, 0.2)} dir={1} />
        <Heat t={t} x={head[0]} y={head[1] - headR - 2} show={fever} />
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
    { at: 0, label: 'ふとんが しかれる', sound: 'pop' },
    { at: JUMP_FROM, label: 'ぴょんと とびこむ', sound: 'pop' },
    { at: COVER, label: 'もうふを かけて ぐっすり' },
    { at: KICK_FROM, label: 'もうふを けとばして 大の字' },
    { at: SHIVER, label: 'おなかが ひえて ぶるぶる' },
    { at: SNEEZE, label: 'くしゅん! かぜを ひく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '因 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
