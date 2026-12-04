/*
 * 秒(びょう): いねの ほの さきの、ちいさな ちいさな ひげ。ほんの すこし の じかん。
 *
 * ほね(画と絵の対応)
 *   1画目  … たれた いねの ほ(つぶが ならぶ)。さきの ほうに ちいさな ひげ
 *   2画目  … いねの よこに のびた は
 *   3画目  … いねの くき
 *   4・5画目 … くきから ななめに のびた は
 *   6〜9画目(少) … 子どもが 見つけた ひげを、ルーペの まるに うつして 見る(絵では 子どもの 右がわ)。
 *                     字の ほね は うすく ひかって、そのまま 字になる
 *
 * ながれ
 *   いねが そだつ → 女の子が あるいてくる → ほの さきを 見上げて「はっ」
 *   → ちいさな ひげが ルーペの まるに おおきく うつる
 *   → 指で「ほんの すこし」と つまんで にっこり
 *   → ほね が ひかって、絵が うすくなり、字「秒」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, Notice, personRig, walk, type PersonPose } from '../sceneFigures'

const CHAR = '秒'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.9
const LOOK = 3.0
const ZOOM = 3.7
const PINCH = 5.0
const INK = 6.4
const DONE = 9.4
const DURATION = 10.2

const GROUND = 96
const KID_X = 52
const KID_HEIGHT = 44

type Pt = readonly [number, number]

const GRAIN = '#e8c25c'
const GRAIN_DARK = '#c99a3a'
const STALK = '#8cc063'
const STALK_DARK = '#6fa54d'
const AWN = '#a97a2c'
const LENS_RIM = '#8a6a48'
/** ほの つぶが ならぶ 1画目の 通り道(はじまり → さき) */
const EAR: readonly Pt[] = [[43, 12.8], [40.4, 16.5], [36.5, 19], [32.4, 21.1], [28.2, 23], [23.9, 24.8], [19.5, 26.3], [15.1, 27.8]]
const EAR_TIP: Pt = [15.1, 27.8]
/** ルーペの まる */
const LENS: Pt = [82, 31]
const LENS_R = 18
/** 子どもの 指先(つまむ 場所)。ひげを つまむ ように 顔の 前 */
const PINCH_AT: Pt = [43.5, 56]

/** いね: くきが のびて、は が ひらき、さいごに ほ が たれる */
function Rice({ t }: SceneProps) {
  const stalk = span(t, 0, 0.55, backOut)
  const leaves = span(t, 0.3, 0.8, backOut)
  const ear = span(t, 0.6, 1.0, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="34.5" cy="98" rx={13 * stalk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.5 + 0.5 * stalk} scaleY={stalk} origin={[34.5, 98]}>
        <Bone char={CHAR} n={3} color={STALK} width={3.4} />
      </Layer>
      <Layer scale={leaves} origin={[34.5, 70]}>
        <Bone char={CHAR} n={2} color={STALK_DARK} width={2.8} />
        <Bone char={CHAR} n={4} color={STALK_DARK} width={3} />
        <Bone char={CHAR} n={5} color={STALK} width={2.4} />
      </Layer>
      {/* ほ: 1画目に そって つぶが ならび、さきに ちいさな ひげ */}
      <Layer scale={ear} origin={[43, 13]} rotate={sway}>
        <Bone char={CHAR} n={1} color={GRAIN_DARK} width={1.6} />
        {EAR.slice(1).map(([x, y], i) => {
          const [px, py] = EAR[i]
          const angle = (Math.atan2(y - py, x - px) * 180) / Math.PI
          return (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <ellipse cx="0" cy="-1.2" rx="2.6" ry="1.35" fill={GRAIN} />
              <ellipse cx="0.4" cy="1.2" rx="2.6" ry="1.35" fill={GRAIN_DARK} />
            </g>
          )
        })}
        <path d={`M${EAR_TIP[0] - 1} ${EAR_TIP[1]} l-4 1.2 M${EAR_TIP[0] - 1} ${EAR_TIP[1] - 1.2} l-3.6 -0.6 M${EAR_TIP[0] - 1} ${EAR_TIP[1] + 1.2} l-3.4 2.2`} fill="none" stroke={AWN} strokeWidth="0.45" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** ルーペの まる: 中に、ほの さきの つぶと ひげが おおきく うつる */
function Lens({ t }: SceneProps) {
  const pop = span(t, ZOOM, ZOOM + 0.45, backOut)
  if (pop <= 0) return null
  const r = Math.max(0, LENS_R * pop)
  const bob = wave(t, 1.6) * 0.5
  const link = span(t, ZOOM - 0.2, ZOOM + 0.2)
  return (
    <g>
      {/* ほの さき から まるへ のびる あいず */}
      <path d={`M${EAR_TIP[0] + 4} ${EAR_TIP[1] - 3} Q40 6 ${LENS[0] - LENS_R * 0.95} ${LENS[1] - 8}`} fill="none" stroke={LENS_RIM} strokeWidth="0.6" strokeDasharray="1.6 1.6" opacity={0.7 * link} />
      <circle cx={EAR_TIP[0]} cy={EAR_TIP[1]} r={4.4 + wave(t, 1.2) * 0.4} fill="none" stroke={LENS_RIM} strokeWidth="0.7" opacity={link} />
      <clipPath id="lens-clip">
        <circle cx={LENS[0]} cy={LENS[1]} r={r} />
      </clipPath>
      <circle cx={LENS[0]} cy={LENS[1]} r={r} fill="#fdf6df" />
      <g clipPath="url(#lens-clip)">
        {/* おおきく うつった つぶ 3つ と ひげ */}
        <g transform={`translate(${LENS[0] + 1} ${LENS[1] + bob})`}>
          <ellipse cx="-9" cy="-2" rx="7.2" ry="3.6" transform="rotate(-18 -9 -2)" fill={GRAIN_DARK} />
          <ellipse cx="-7" cy="4" rx="7.2" ry="3.6" transform="rotate(-10 -7 4)" fill={GRAIN} />
          <ellipse cx="2" cy="2" rx="7.4" ry="3.7" transform="rotate(-4 2 2)" fill="#f3d27a" />
          <path d="M9 1.4 Q14 -0.6 19 -2.6" fill="none" stroke={AWN} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M9 3 Q14 3.4 19 5.4" fill="none" stroke={AWN} strokeWidth="0.9" strokeLinecap="round" />
          <path d="M9 2.2 Q14.6 1.6 20 1.4" fill="none" stroke={AWN} strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </g>
      <circle cx={LENS[0]} cy={LENS[1]} r={r} fill="none" stroke={LENS_RIM} strokeWidth="1.5" />
      <path d={`M${LENS[0] - r * 0.6} ${LENS[1] - r * 0.4} Q${LENS[0] - r * 0.4} ${LENS[1] - r * 0.7} ${LENS[0] - r * 0.1} ${LENS[1] - r * 0.78}`} fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
    </g>
  )
}

/** 女の子の 場所と かっこう。あるいてきて、見上げて、指で つまむ */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const hang = { swing: 3, bend: 8 }
  const pinch = span(t, PINCH, PINCH + 0.5, easeInOut)
  const up = span(t, LOOK, LOOK + 0.3, easeOut) * (1 - span(t, PINCH, PINCH + 0.4))
  const bring = pinch * (1 - span(t, INK - 0.2, INK + 0.2))
  const pose: PersonPose = t < STOP ? { ...walking.pose, head: 4 } : { rightArm: mixLimb(hang, { to: PINCH_AT }, bring), leftArm: hang, head: -9 * up, torso: -2 * up }
  const face = t >= PINCH + 0.2 ? 'smile' : t >= LOOK ? 'surprised' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    gazeY: -1 * up * (1 - pinch),
    hairSway: walking.moving ? wave(t, 0.4) * 6 : 0,
    pose,
  } as const
}

/** ちいさな ひらひら: 空を ちょうちょが とおる */
function Flutter({ t }: SceneProps) {
  const p = span(t, 1.2, 5.5)
  if (p <= 0 || p >= 1) return null
  const x = 118 - p * 130
  const y = 84 + Math.sin(p * 11) * 5
  const flap = Math.abs(wave(t, 0.25))
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-1.3" cy="-0.6" rx="1.4" ry={0.4 + flap * 1.3} fill="#f6a8c4" />
      <ellipse cx="1.3" cy="-0.6" rx="1.4" ry={0.4 + flap * 1.3} fill="#f6a8c4" />
      <ellipse cx="0" cy="0.4" rx="0.35" ry="1.1" fill="#6b4a3a" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const arrive = span(t, ARRIVE - 0.05, ARRIVE + 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Rice t={t} />
        <Layer opacity={arrive}>
          <Person {...kid} />
        </Layer>
        <Notice x={head[0] + 7} y={head[1] - 10} r={4.2} show={during(t, LOOK, ZOOM + 0.3, 0.12)} dir={-1} />
        <Lens t={t} />
        <Flutter t={t} />
        <Bird x={122 - span(t, 0.2, 4.2, easeInOut) * 140} y={8 + Math.sin(span(t, 0.2, 4.2) * Math.PI) * 3} t={t} flying={t < 4.3} facing="left" />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: ARRIVE, label: '女の子が あるいてくる' },
    { at: LOOK, label: 'ほの さきを 見上げて「はっ」', sound: 'pop' },
    { at: ZOOM, label: 'ちいさな ひげが おおきく うつる' },
    { at: PINCH, label: '「ほんの すこし」と 指で つまむ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '秒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
