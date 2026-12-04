/*
 * 始(はじめる): 女の子が 台に のって、うたを うたいはじめる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(女)  … 台の まえに 立つ 女の子(はじめ は 左がわで、うごく まえの すがた)
 *   4・5画目(ム)     … 女の子の くちから とびだして のぼる 歌(おんぷ)の ゆくえ
 *   6・7・8画目(口)  … 女の子が のる 台(はこ)の かたち
 *   (女の子は 台の 上に のるので、字と ぴったり は かさならない。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   のはらに 木の台が ぽん と できる
 *   → 女の子が あるいてきて、台を 見あげて「どうしよう?」(こまった)
 *   → ぐっと ちからを ため、ぴょんと とびのる
 *   → 台の 上で むねを はり、にっこり うたいはじめる(おんぷ が とび、小鳥が きいてくれる)
 *   → ほね が ひかって、絵が うすくなり、字「始」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, LOOKS, mixLimb, mixPose, Person, personRig, posture, Question, shade, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '始'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
/** 台を 見あげて こまる */
const WORRY_TO = 3.3
/** ちからを ためる → とびのる → ちゃくち */
const CROUCH_TO = 3.65
const LAND = 4.3
/** うたいはじめる */
const SING = 4.7
const INK = 6.6
const DONE = 9.8
const DURATION = 10.6

const GROUND = 95
/** 台: x は 左はし と 右はし、前の 面 の 上 と 下、上の 面 の はば */
const BOX_L = 55
const BOX_R = 91
const BOX_FRONT_TOP = 77
const BOX_TOP = 73
/** 台の 上の 面 の まんなか(女の子の 足が つく ところ) */
const STAND_Y = 75.5
const STAND_X = 73
const GIRL_HEIGHT = 44
/** 台の 手前 の 立ちどまる ところ */
const WAIT_X = 33

const STAND = posture('stand', 'right')
const SQUAT = posture('squat', 'right')
const STAND_FRONT = posture('stand', 'front')
const SQUAT_FRONT = posture('squat', 'front')

const BOX_WOOD = '#e0a85f'
const BOX_TOP_WOOD = '#f4d093'
const BOX_EDGE = shade('#e0a85f', 0.82)
const NOTE_PINK = '#f07f9e'
const NOTE_BLUE = '#5aa0e0'

/** 台。ぽん と 地面から たちあがる */
function Stage({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.65, backOut)
  return (
    <Layer scaleY={grow} scaleX={0.85 + 0.15 * Math.min(1, grow)} origin={[(BOX_L + BOX_R) / 2, GROUND]}>
      <ellipse cx={(BOX_L + BOX_R) / 2 + 1} cy={GROUND + 1.8} rx={(BOX_R - BOX_L) / 2 + 3} ry="2.6" fill="#000000" opacity="0.1" />
      {/* まえ の 面 → 上 の 面 → ふち → いたの すじ */}
      <rect x={BOX_L} y={BOX_FRONT_TOP} width={BOX_R - BOX_L} height={GROUND - BOX_FRONT_TOP} rx="1.2" fill={BOX_WOOD} />
      <rect x={BOX_L + 1.6} y={BOX_FRONT_TOP + 8} width={BOX_R - BOX_L - 3.2} height="0.9" rx="0.45" fill={BOX_EDGE} opacity="0.7" />
      <path d={`M${BOX_L + 3} ${BOX_TOP} L${BOX_R - 3} ${BOX_TOP} L${BOX_R} ${BOX_FRONT_TOP} L${BOX_L} ${BOX_FRONT_TOP} Z`} fill={BOX_TOP_WOOD} />
      <rect x={BOX_L} y={BOX_FRONT_TOP - 0.7} width={BOX_R - BOX_L} height="1.4" rx="0.7" fill={BOX_EDGE} />
    </Layer>
  )
}

/** 女の子の 場所と かっこう。あるく → こまる → ためる → とびのる → うたう */
function girlAt(t: number): PersonProps {
  const w = walk(t, { from: -14, to: WAIT_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: GIRL_HEIGHT })
  const base: PersonProps = { ...w, y: GROUND, look: LOOKS.girl, hairSway: wave(t, 0.4) * (w.moving ? 6 : 0) }
  // 1. あるく・こまって 立ちどまる(あたまを 上げて 台を 見る)
  if (t < WORRY_TO) {
    const look = span(t, WALK_TO - 0.2, WALK_TO + 0.3, easeInOut)
    return { ...base, face: t < WALK_TO - 0.1 ? 'smile' : 'worried', pose: { ...w.pose, head: -9 * look } }
  }
  // 2. ぐっと しゃがんで ちからを ためる(手は ぎゅっと した ほうへ)
  if (t < CROUCH_TO) {
    const k = span(t, WORRY_TO, CROUCH_TO, easeInOut)
    const swung = mixLimb({ swing: 5, bend: 8 }, { swing: -32, bend: 20 }, k)
    return { ...base, face: 'strain', pose: { ...mixPose(STAND, SQUAT, k), leftArm: swung, rightArm: swung, torso: 8 * k, head: -6 * (1 - k) } }
  }
  // 3. とびのる(空中は ひざを まげて、うで を 上へ)
  if (t < LAND) {
    const p = span(t, CROUCH_TO, LAND)
    const rise = easeOut(span(t, CROUCH_TO, LAND - 0.18))
    const arch = Math.sin(span(t, CROUCH_TO, LAND - 0.08) * Math.PI)
    const fold = Math.sin(span(t, CROUCH_TO + 0.05, LAND - 0.1) * Math.PI)
    const arm = { swing: 150 * arch, bend: 10 }
    const tuck = { swing: 55 * fold, bend: 85 * fold }
    const land = span(t, LAND - 0.18, LAND, easeInOut)
    return {
      ...base,
      x: mix(t, CROUCH_TO, LAND - 0.12, WAIT_X, STAND_X, easeInOut),
      y: GROUND + (STAND_Y - GROUND) * rise,
      lift: arch * 11,
      face: 'joy',
      ...turnAround(t, LAND - 0.3, 'right', 'front'),
      pose: { ...mixPose(STAND, SQUAT, (1 - p) * 0.4), leftArm: arm, rightArm: arm, leftLeg: tuck, rightLeg: mixLimb(tuck, { swing: 5, bend: 8 }, land) },
    }
  }
  // 4. 台の 上で むねを はって うたう(うたうとき 手を ひろげる)
  const dip = 1 - span(t, LAND, LAND + 0.28, easeOut)
  const open = span(t, SING, SING + 0.5, easeInOut)
  const beat = wave(t, 0.9)
  const arm = mixLimb({ swing: 6, bend: 10 }, { swing: 52 + beat * 6, bend: 14 }, open)
  const mouth = wave(t, 0.55) > -0.25 ? 'joy' : 'smile'
  return {
    ...base,
    x: STAND_X,
    y: STAND_Y,
    facing: 'front',
    face: t < SING ? 'smile' : mouth,
    gaze: 0,
    pose: { ...mixPose(STAND_FRONT, SQUAT_FRONT, dip * 0.55), leftArm: arm, rightArm: arm, torso: open * beat * 2, head: open * beat * 2 },
  }
}

/** おんぷ。くちの よこ から とびだして、右うえへ ふわふわ のぼる */
function Notes({ t, from }: { readonly t: number; readonly from: readonly [number, number] }) {
  if (t < SING) return null
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const born = SING + 0.15 + i * 0.55
        const p = span(t, born, born + 2.2)
        if (p <= 0 || p >= 1) return null
        const side = i % 2 === 0 ? 1 : -1
        const x = from[0] + side * (6 + p * 15) + Math.sin(p * 7 + i) * 2.2
        const y = from[1] - 2 - p * (34 + (i % 3) * 3)
        const color = i % 2 === 0 ? NOTE_PINK : NOTE_BLUE
        const size = Math.max(0, Math.sin(Math.min(1, p * 5) * Math.PI * 0.5))
        const fade = Math.min(1, (1 - p) * 3)
        return (
          <g key={i} opacity={fade} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(size * 1.2).toFixed(3)}) rotate(${(Math.sin(p * 6 + i) * 12).toFixed(1)})`}>
            <path d="M1.5 0 v-6.4 l3 1.1" fill="none" stroke={color} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="0" cy="0" rx="1.9" ry="1.4" fill={color} transform="rotate(-18)" />
          </g>
        )
      })}
    </>
  )
}

/** 小鳥: 台の はしに とまって、うたを きく(うたうと ぴょこぴょこ ゆれる) */
function Listener({ t }: SceneProps) {
  const arrive = span(t, LAND + 0.1, LAND + 0.9, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const bob = landed && t >= SING ? Math.abs(wave(t, 0.9)) * 1.1 : 0
  const x = 122 - arrive * 30
  const y = 14 + arrive * (BOX_TOP - 3 - 14) - Math.sin(arrive * Math.PI) * 10 - bob
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" />
}

/** 左の 草はら の 花(女の子が 立つ あたり。にぎやかし) */
function Flowers({ t }: SceneProps) {
  return (
    <>
      <Flower x={10} y={GROUND + 1} grow={span(t, 0.3, 0.8)} sway={wave(t, 2.2) * 1.5} />
      <Flower x={48} y={GROUND + 2.5} color="#ffd24a" grow={span(t, 0.4, 0.9)} sway={wave(t, 2.6, 1) * 1.5} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const girl = girlAt(t)
  const rig = personRig(girl)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[6, 100]} />
        <Flowers t={t} />
        <Stage t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...girl} />
        </Layer>
        <Question x={head[0] + headR * 1.3} y={head[1] - headR * 1.4} show={during(t, WALK_TO + 0.2, WORRY_TO, 0.2)} t={t} size={7} />
        <Notes t={t} from={[head[0] + headR * 1.1, head[1] + headR * 0.3]} />
        <Listener t={t} />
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
    { at: 0, label: '木の台が ぽん と できる', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてくる' },
    { at: WALK_TO + 0.2, label: '台を 見あげて「どうしよう?」' },
    { at: WORRY_TO, label: 'ぐっと ちからを ためて…' },
    { at: CROUCH_TO, label: 'ぴょん! 台に とびのる', sound: 'pop' },
    { at: SING, label: 'うたを うたいはじめる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '始 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

