/*
 * 舎(しゃ): 雨の日、おおきな やねの 下に へやが ならぶ 校舎へ、子どもが はしって にげこむ。
 *
 * ほね(画と絵の対応)
 *   1・2画目(人)   … 校舎の おおきな やね(てっぺん から 左右へ ななめに さがる 2本)
 *   3画目(一)      … やねうらと 2かいを わける はり
 *   4画目(丨)      … 2かいの まんなかの はしら(はり の 上へも すこし のびる)
 *   5画目(一)      … 2かいの ゆか(1かい と 2かい の さかい)
 *   6・7・8画目(口)… 1かいの へや の いりぐち(左の かべ・うえ と みぎ・した の わく)
 *
 * ながれ
 *   雨。おおきな やね の 校舎が たつ
 *   → ずぶぬれの 子どもが はしってきて、やねの 下に とびこむ(雨は やね で とまる)
 *   → ぶるぶると 水を ふるい、ほっと する
 *   → 校舎を ふりむくと、まど と へや に あかりが ひとつずつ ともる
 *   → 子どもは 「ここで みんなと まなぶんだ」と 大よろこび でバンザイ
 *   → ほね が ひかって、絵が うすくなり、字「舎」が のこる
 *
 * 人は Person。はしりは run、ふりむきは turnAround、バンザイは posture。
 * 雨は やねの 下だけ ふらない ように、やねの 形の clipPath で くりぬく。校舎・あかり・水しぶき は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixPose, Person, posture, Rain, run, Sigh, turnAround } from '../sceneFigures'

const CHAR = '舎'

/** くぎり の時間(秒) */
const RUN_FROM = 0.9
const RUN_TO = 2.1
const SHAKE_FROM = 2.4
const SHAKE_TO = 3.4
const TURN = 3.5
const LIGHTS = 4.0
const CHEER = 5.4
const INK = 6.5
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 子どもが たつ x(やね の 下、校舎の かべ の 左) */
const KID_X = 21
const KID_HEIGHT = 44

const ROOF = '#c9573f'
const WALL = '#f6e7c8'
const GABLE = '#efd9b0'
const WOOD = '#9a6b45'
const LIGHT = '#ffe48a'
const GLASS = '#b9dcf0'
const DROP = '#8ec9ef'

/** あかりが ともる 時刻(まど 4つ と いりぐち) */
const LAMPS: readonly number[] = [LIGHTS, LIGHTS + 0.35, LIGHTS + 0.7, LIGHTS + 1.05, LIGHTS + 1.5]

/** 雨が ふらない 場所(やねの 下ぜんぶ)の 形 */
const DRY = 'M11.5 57 L50 10 L93 52 L93 100 L11.5 100 Z'

/** まど 1つ。あかりが つくと きいろく ひかる */
function Window({ x, y, w, h, lit }: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly lit: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="1" fill={GLASS} />
      <rect x={x} y={y} width={w} height={h} rx="1" fill={LIGHT} opacity={lit} />
      <path d={`M${x + w / 2} ${y} v${h}`} stroke={WALL} strokeWidth="0.9" opacity={0.9} />
    </>
  )
}

/** 校舎: 木の かべ・まど・いりぐち。ほね の 線は あとから かさねる */
function School({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  const lamp = LAMPS.map((from) => span(t, from, from + 0.3))
  return (
    <>
      <ellipse cx="52" cy="98" rx={34 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0, rise)} scaleX={0.9 + 0.1 * Math.min(1, rise)} origin={[52, 97]}>
        {/* やねうら(三角の かべ) と 1・2かい の かべ */}
        <path d="M50 14 L82 48 L20 48 Z" fill={GABLE} />
        <rect x="29" y="48" width="48" height="49" fill={WALL} />
        <rect x="29" y="92" width="48" height="5" fill="#d9c49a" />
        {/* 2かい の まど 4つ(はしら の 左右 に 2つずつ) */}
        <Window x={31} y={52} w={9} h={8} lit={lamp[0]} />
        <Window x={41} y={52} w={9} h={8} lit={lamp[1]} />
        <Window x={57} y={52} w={9} h={8} lit={lamp[2]} />
        <Window x={67} y={52} w={8} h={8} lit={lamp[3]} />
        {/* 1かい の いりぐち: なかに あかりが ともる */}
        <rect x="37" y="78" width="34" height="18" rx="1.2" fill="#8f7a5c" />
        <rect x="37" y="78" width="34" height="18" rx="1.2" fill={LIGHT} opacity={lamp[4]} />
        <path d="M54 78 v18" stroke={WALL} strokeWidth="1" opacity={lamp[4]} />
        <ellipse cx="54" cy="92" rx={13 * lamp[4]} ry="2.4" fill="#ffffff" opacity={0.35 * lamp[4]} />
        {/* ほね の 線: 3〜8画目 */}
        {[3, 4, 5, 6, 7, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD} width={n === 4 ? 3.4 : 2.8} />
        ))}
      </Layer>
      {/* やね(1・2画目): うえから ずしんと のる */}
      <Layer y={-mix(t, 0.1, 0.9, 38, 0, backOut)} opacity={span(t, 0.05, 0.3)}>
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={ROOF} width={7.2} />
        ))}
      </Layer>
    </>
  )
}

/** ふってくる 雨(やね の 下は のぞく)。校舎が たったら、とちゅうで やむ */
function Weather({ t }: SceneProps) {
  const amount = 1 - span(t, LIGHTS + 0.3, LIGHTS + 1.6)
  return (
    <>
      <defs>
        <clipPath id="k820e-wet">
          <path clipRule="evenodd" d={`M-5 -10 H115 V115 H-5 Z ${DRY}`} />
        </clipPath>
      </defs>
      <g clipPath="url(#k820e-wet)">
        <Rain t={t} amount={amount} ground={98} />
      </g>
    </>
  )
}

/** 子どもの 体から とぶ 水しぶき(ぶるぶる の ときだけ) */
function Spray({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SHAKE_FROM, SHAKE_TO, 0.15)
  if (show <= 0) return null
  return (
    <g fill={DROP} opacity={show}>
      {[-1, 1, -1, 1, -1, 1].map((side, i) => {
        const p = (((t - SHAKE_FROM) * 1.6 + i * 0.17) % 1 + 1) % 1
        const r = 0.7 + (i % 3) * 0.25
        return <circle key={i} cx={x + side * (6 + p * 8 + i)} cy={y - 4 + (i % 3) * 3 + p * p * 10 - Math.sin(p * Math.PI) * 5} r={r} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  // 子ども: はしって とびこむ → ぶるぶる → ふりむく → バンザイ
  const dash = run(t, { from: -14, to: KID_X, start: RUN_FROM, end: RUN_TO, height: KID_HEIGHT, build: 'child' })
  const shake = during(t, SHAKE_FROM, SHAKE_TO, 0.1)
  const shiver = shake * wave(t, 0.18)
  const cheer = span(t, CHEER, CHEER + 0.45, easeInOut)
  const hop = cheer * Math.max(0, wave(t, 0.8, 0.25)) * 3.2
  const standFront = posture('stand', 'front')
  // バンザイは りょううでを 外がわ ななめ上へ まっすぐ のばす
  const upFront = { ...posture('banzai', 'front'), leftArm: { swing: 135, bend: 0 }, rightArm: { swing: 135, bend: 0 } }
  const turned = t >= TURN
  const pose = turned ? { ...mixPose(standFront, upFront, cheer), torso: shiver * 3, head: shiver * 7 } : { ...dash.pose, torso: t < RUN_TO ? 8 : shiver * 4, head: shiver * 8 }
  const face = t < SHAKE_TO ? 'worried' : t < LIGHTS ? 'normal' : t < CHEER ? 'smile' : 'joy'
  const look = turned ? turnAround(t, TURN, 'right', 'front') : { facing: dash.facing }
  // ふりかえる ときの 目線: 校舎(上) を 見あげる
  const gazeY = turned ? -0.8 * span(t, TURN + 0.2, LIGHTS) * (1 - cheer) : 0
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={1 - span(t, LIGHTS + 0.8, LIGHTS + 2)} />
        <Weather t={t} />
        <School t={t} />
        <Layer opacity={span(t, RUN_FROM - 0.3, RUN_FROM)}>
          <Person {...dash} {...look} y={GROUND} lift={hop} look={LOOKS.girl} face={face} gazeY={gazeY} pose={pose} />
          <Spray t={t} x={KID_X} y={GROUND - 24} />
          <Sigh x={KID_X + 8} y={GROUND - KID_HEIGHT + 8} p={span(t, SHAKE_TO, SHAKE_TO + 0.5, easeOut)} show={during(t, SHAKE_TO, SHAKE_TO + 0.5, 0.15)} />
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
    { at: 0, label: '雨の中に、おおきな やねの 校舎が たつ', sound: 'pop' },
    { at: RUN_FROM, label: '子どもが はしって、やねの 下へ' },
    { at: SHAKE_FROM, label: 'ぶるぶる。ほっと する', sound: 'pop' },
    { at: LIGHTS, label: 'へやに あかりが ともる' },
    { at: CHEER, label: 'ここで みんなと まなぶんだ!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '舎 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
