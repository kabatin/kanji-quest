/*
 * 清(きよい・すきとおる): 雨あがりの にごった 池が、どろが しずんで、そこまで 青く すきとおる。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(氵)  … 水。左がわの 子の まわり から ひろがる みずぎわ
 *   4〜7画目      … 水面の ひかり(よこの すじ)
 *   8〜11画目(青) … 池の おくまで すきとおって 見える、そこ の 石 と 魚
 *   (字の 画は だいたい の 場所。絵は 現実の 形を 守り、ぴったり は 重ねない)
 *
 * ながれ
 *   雨が ふって 池が にごっている → 雨が やんで、子が あるいてくる。にごった 池に こまる
 *   → しゃがんで じっと まつ。どろ が ゆっくり しずむ
 *   → 水が すきとおって、そこの 石 と 魚が 見える。子が びっくり、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「清」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, mixColor, mixLimb, mixPose, PALETTE, Person, posture, Question, Rain, walk, LOOKS } from '../sceneFigures'

const CHAR = '清'

/** くぎり の時間(秒) */
const RAIN_END = 1.7
const WALK = 1.4
const ARRIVE = 2.8
/** どろ が しずみはじめる / すきとおる */
const SETTLE = 3.8
const CLEAR = 6.0
const JOY = 6.6
const INK = 7.4
const DONE = 10.4
const DURATION = 11

const GROUND = 93
const KID_X = 15
/** 池(水面の まんなか と 大きさ) */
const POND = { x: 62, y: 83, rx: 40, ry: 10 } as const
const MUD = '#b08d5c'
const MUD_DARK = '#8e6e42'

/** 池。どろの 色 から 青へ。すきとおると そこの 石 と 魚が 見える */
function Pond({ t }: SceneProps) {
  const clear = span(t, SETTLE, CLEAR, easeInOut)
  const fill = span(t, 0.2, 1.0, easeOut)
  const { x, y, rx, ry } = POND
  const water = mixColor(MUD, PALETTE.water, clear)
  const deep = mixColor(MUD_DARK, PALETTE.waterDark, clear)
  const see = Math.max(0, (clear - 0.45) / 0.55)
  // 魚: 池の なかを ゆっくり 行ったり きたり
  const swim = Math.sin(t * 0.9)
  const fx = x + swim * 22
  const fy = y + 1.5 + Math.sin(t * 1.7) * 1.2
  const dir = Math.cos(t * 0.9) >= 0 ? 1 : -1
  return (
    <g data-part="pond">
      <ellipse cx={x} cy={y + 0.8} rx={(rx + 2.6) * fill} ry={(ry + 1.8) * fill} fill={PALETTE.soil} />
      <ellipse cx={x} cy={y + 1} rx={rx * fill} ry={(ry + 0.4) * fill} fill={deep} />
      <ellipse cx={x} cy={y} rx={rx * fill} ry={ry * 0.92 * fill} fill={water} />
      {/* そこの 石 と みずくさ と 魚(すきとおった ときだけ 見える) */}
      <g opacity={see}>
        {[
          [-26, 3.4, 3.4],
          [-8, 4.6, 2.6],
          [14, 3.8, 3.2],
          [30, 2.8, 2.8],
        ].map(([dx, dy, r]) => (
          <ellipse key={dx} cx={x + dx} cy={y + dy} rx={r} ry={r * 0.6} fill={PALETTE.rockLight} />
        ))}
        <path d={`M${x + 4} ${y + 6} q-1 -4 1 -7 M${x + 7} ${y + 6} q2 -3 0 -6`} fill="none" stroke={PALETTE.leafDark} strokeWidth="1" strokeLinecap="round" />
        <g transform={`translate(${fx} ${fy}) scale(${dir} 1)`}>
          <path d="M-3 0 L-6 -2.2 L-6 2.2 Z" fill="#f08a3c" />
          <ellipse cx="0" cy="0" rx="4" ry="2.2" fill="#f59a4a" />
          <circle cx="2" cy="-0.5" r="0.55" fill="#2a2a2a" />
        </g>
      </g>
      {/* どろの つぶ: ゆらゆら しずんで きえる */}
      <g fill={MUD_DARK} opacity={(1 - clear) * 0.5 * span(t, 0.5, 1.0)}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const sink = span(t, SETTLE - 0.4 + (i % 4) * 0.1, CLEAR, easeInOut)
          const px = x - rx * 0.7 + ((i * 37) % 100) * 0.014 * rx + Math.sin(t * 1.3 + i) * 1.2
          const py = y - ry * 0.4 + sink * ry * 0.9 + ((i * 5) % 3) * 0.8
          return <circle key={i} cx={px} cy={py} r={1.1 + (i % 3) * 0.4} />
        })}
      </g>
      {/* 水面の ひかり */}
      <path d={`M${x - rx * 0.6} ${y - ry * 0.3} Q${x - rx * 0.35} ${y - ry * 0.7} ${x - rx * 0.05} ${y - ry * 0.72}`} fill="none" stroke={PALETTE.waterLight} strokeWidth="1" strokeLinecap="round" opacity={0.4 + clear * 0.6} />
      <RainRipples t={t} />
    </g>
  )
}

/** 雨の わ: 雨が ふっている あいだ だけ、水面に ひろがる */
function RainRipples({ t }: SceneProps) {
  const show = 1 - span(t, RAIN_END - 0.6, RAIN_END)
  if (show <= 0) return null
  const { x, y, rx, ry } = POND
  return (
    <g fill="none" stroke={PALETTE.waterLight} strokeWidth="0.7" opacity={show}>
      {[0, 1, 2, 3].map((i) => {
        const p = (((t * 1.6 + i * 0.27) % 1) + 1) % 1
        const cx = x + (((i * 53) % 61) - 30) * (rx / 40)
        const cy = y + (((i * 29) % 11) - 5) * (ry / 12)
        return <ellipse key={i} cx={cx} cy={cy} rx={0.8 + p * 4} ry={0.4 + p * 1.8} opacity={1 - p} />
      })}
    </g>
  )
}

/** 主役の 子。あるいてきて、しゃがんで みつめ、おどろいて、よろこぶ */
function Kid({ t }: SceneProps) {
  if (t < WALK) return null
  const walking = walk(t, { from: -16, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: 44 })
  const squat = span(t, ARRIVE + 0.1, ARRIVE + 0.6, easeInOut)
  const crouch = posture('squat', 'right')
  const base = squat > 0 ? mixPose(walking.pose, crouch, squat) : walking.pose
  // 見えた! うれしくて 池へ うでを のばす
  const reach = span(t, CLEAR + 0.3, JOY + 0.3, easeOut)
  const rightArm = mixLimb(base.rightArm ?? { swing: 0, bend: 0 }, { to: [34, 84] }, reach)
  const face = t < ARRIVE ? 'normal' : t < CLEAR - 0.6 ? 'worried' : t < JOY ? 'surprised' : 'joy'
  const bob = t > JOY + 0.4 ? Math.abs(wave(t - JOY, 0.5)) * 0.6 : 0
  return <Person {...walking} y={GROUND} look={LOOKS.girl} face={face} gazeY={1} pose={{ ...base, rightArm, head: mix(t, ARRIVE, ARRIVE + 0.6, 0, 12) }} lift={bob} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const rain = 1 - span(t, 0.9, RAIN_END)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={rain} />
        <Pond t={t} />
        <Kid t={t} />
        <Rain t={t} amount={rain} ground={GROUND} />
        <Question x={KID_X + 8} y={GROUND - 42} show={during(t, ARRIVE + 0.3, SETTLE + 0.3, 0.3)} t={t} />
        <Hearts t={t} x={KID_X + 10} y={GROUND - 38} show={during(t, JOY, INK, 0.3)} />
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
    { at: 0, label: '雨で 池が にごる', sound: 'pop' },
    { at: WALK, label: '雨が やんで、子が あるいてくる' },
    { at: ARRIVE, label: 'しゃがんで じっと まつ' },
    { at: SETTLE, label: 'どろが しずんで いく' },
    { at: CLEAR, label: 'そこまで すきとおった!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '清 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
