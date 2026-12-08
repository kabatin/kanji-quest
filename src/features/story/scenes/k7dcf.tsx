/*
 * 総(すべる・まとめる): たくさんの いとを、ねもとで ぜんぶ たばねて、ふさに する。
 *
 * ほね(画と絵の対応)
 *   糸(1〜6画目)  … 左がわ。女の子の どう と あし(4画目)、わきに ひろげた いと の たば
 *   忩(7〜14画目) … 右がわ。7・8画目は ふさの ねもとから ひろがる 左右の いと、
 *                    9〜14画目は ふさの すそと、むすび目の 赤い ひも
 *   (絵は 女の子の かっこうを 守り、字の画は「だいたい 同じ 場所」に 重ねる)
 *
 * ながれ
 *   へやが できる → かべの くぎに かけた いろいろな いとが ばらばらに ひろがって いる
 *   → 女の子が あるいてきて こまる(あせ)
 *   → りょうてで いとを ひとつに あつめ、ねもとを 赤い ひもで ぎゅっと むすぶ
 *   → きれいな ふさ が できて、大よろこび(ふさが ゆれる)
 *   → ほね が ひかって、絵が うすくなり、字「総」が のこる
 *
 * 人は Person(あるきは walk)。手は { to } で ねもとへ とどかせる。
 * いと・くぎ・ひも・まど の 光 は この場面で 描く(1回きりの 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Room, Sweat, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '総'

/** くぎり の時間(秒) */
const ARRIVE = 1.0
const STOP = 3.0
const GATHER_FROM = 3.4
const GATHER_TO = 4.5
const TIE_FROM = 4.6
const TIE_TO = 5.5
const CHEER = 5.8
const INK = 7.2
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const FLOOR = 90
/** 女の子 */
const GIRL_X = 55
const GIRL_HEIGHT = 51
/** くぎ(いとの ねもと)の 場所 */
const PEG_X = 73
const PEG_Y = 35
/** むすぶ ひもの 高さ(くぎの すぐ下) */
const CORD_Y = PEG_Y + 9
/** 手が とどく ところ(ひもの すこし 上) */
const HAND_Y = CORD_Y - 2.5

/** いとの 色・ひろがり(-1〜1)・ながさ。ばらばらに ひろがる いと 7本 */
const THREADS: readonly { readonly color: string; readonly side: number; readonly length: number }[] = [
  { color: '#e5463b', side: -1, length: 47 },
  { color: '#f2a93b', side: -0.66, length: 41 },
  { color: '#ffd24a', side: -0.33, length: 50 },
  { color: '#55b86e', side: 0, length: 44 },
  { color: '#4f9be0', side: 0.33, length: 49 },
  { color: '#8f6bd1', side: 0.66, length: 42 },
  { color: '#f07f9e', side: 1, length: 46 },
]
/** ばらばら のとき の よこはば */
const SPREAD = 19
/** たばねた とき の よこはば と、ふさの すそ の よこはば */
const BUNDLE = 0.22
const FRINGE = 0.42

/** いと 1本の 形。ひろがり k(1 = ばらばら)と、ゆれ から 曲線 を 作る */
function threadPath(side: number, fullLength: number, k: number, wobble: number): string {
  const length = fullLength * 0.82
  const spread = SPREAD * k * side
  const top = PEG_Y + 6
  const endX = PEG_X + spread
  const endY = PEG_Y + 6 + length * (1 - 0.06 * k * Math.abs(side))
  return `M${PEG_X} ${top} C${(PEG_X + spread * 0.2).toFixed(2)} ${(top + length * 0.3).toFixed(2)} ${(PEG_X + spread * 1.1 + wobble).toFixed(2)} ${(top + length * 0.62).toFixed(2)} ${endX.toFixed(2)} ${endY.toFixed(2)}`
}

/** かべ・くぎ・いと・ひも。ふさ は 下の じゅんに 変わる(ばらばら → あつまる → ひもで むすぶ → すそが ひろがる) */
function Threads({ t }: SceneProps) {
  const appear = span(t, 0.3, 0.9, backOut)
  const gather = span(t, GATHER_FROM, GATHER_TO, easeInOut)
  const tie = span(t, TIE_FROM, TIE_TO, easeOut)
  const fringe = span(t, TIE_TO, TIE_TO + 0.5, easeOut)
  // むすぶまえ は 風で ゆれて、いとが ばらばら に うごく。むすぶと ぴたっと おさまる
  const loose = 1 - gather
  const k = mix(t, GATHER_FROM, GATHER_TO, 1, BUNDLE, easeInOut)
  // ふさ は ゆれながら おちつく
  const swing = wave(t, 1.3) * 3.2 * span(t, TIE_TO, TIE_TO + 0.3) * (1 - span(t, INK - 0.4, INK))
  return (
    <>
      <Layer scale={appear} origin={[PEG_X, PEG_Y]} rotate={swing}>
        {THREADS.map((th, i) => {
          const wobble = Math.sin(t * 1.7 + i * 1.9) * 4.5 * loose
          const droop = loose * 0.1
          // すそは、むすんだ あとに ふわっと ひろがる
          const tail = k + fringe * FRINGE
          return (
            <g key={th.color}>
              <path d={threadPath(th.side, th.length * (1 + droop * (i % 2)), tail, wobble)} fill="none" stroke={th.color} strokeWidth="1.9" strokeLinecap="round" />
              <path d={threadPath(th.side, th.length * (1 + droop * (i % 2)), tail, wobble)} fill="none" stroke="#ffffff" strokeWidth="0.45" strokeLinecap="round" opacity="0.4" transform="translate(-0.5 0)" />
            </g>
          )
        })}
        {/* むすび目の 赤い ひも */}
        {tie > 0 && <Cord progress={tie} />}
      </Layer>
      {/* くぎ(かべに うった もの) */}
      <circle cx={PEG_X} cy={PEG_Y + 1} r="3" fill={PALETTE.bark} />
      <circle cx={PEG_X - 0.8} cy={PEG_Y + 0.2} r="1.1" fill="#b98a5f" />
    </>
  )
}

/** ねもとを ぎゅっと むすぶ 赤い ひも(ぐるっと まいて、さいごに ちょうちょ むすび) */
function Cord({ progress }: { readonly progress: number }) {
  const wrap = Math.min(1, progress / 0.7)
  const knot = Math.max(0, (progress - 0.6) / 0.4)
  const w = 6 * wrap
  return (
    <g>
      <rect x={PEG_X - w / 2} y={CORD_Y - 1.6} width={Math.max(0, w)} height="3.2" rx="1.5" fill="#d93a30" />
      <rect x={PEG_X - w / 2} y={CORD_Y - 1.6} width={Math.max(0, w)} height="1.1" rx="0.6" fill="#f0766d" />
      {knot > 0 && (
        <g transform={`translate(${PEG_X + 1.8} ${CORD_Y}) scale(${Math.min(1, knot)})`}>
          <path d="M0 0 Q3.4 -3 4.6 -0.6 Q3.4 1.6 0 0 Z M0 0 Q3.4 3.2 4.8 1.6 Q3.6 -0.2 0 0 Z" fill="#d93a30" />
          <path d="M0 0 L-1.4 4 M0 0 L1 4.6" stroke="#d93a30" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

/** 女の子の 場所と かっこう */
function girlAt(t: number) {
  const walking = walk(t, { from: -14, to: GIRL_X, start: ARRIVE, end: STOP - 0.2, build: 'teen', height: GIRL_HEIGHT, armSwing: 12 })
  const gather = span(t, GATHER_FROM, GATHER_TO, easeInOut)
  const reachUp = span(t, STOP, GATHER_FROM, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const hang: Limb = { swing: 4, bend: 8 }
  // てを くぎの 下の ひもの 高さまで のばす。あつめる ときは すこし 下から 上へ
  const low: Limb = { to: [PEG_X - 3, HAND_Y + 12] }
  const root: Limb = { to: [PEG_X - 1.5, HAND_Y + 1] }
  const rootBack: Limb = { to: [PEG_X + 1.5, HAND_Y + 1] }
  const pull = mixLimb(low, root, gather)
  const tying = t >= TIE_FROM
  const near = tying ? root : mixLimb(hang, pull, reachUp)
  const hold: Limb = t < TIE_TO ? near : mixLimb(root, { swing: 105, bend: 15 }, cheer)
  const far: Limb = t < TIE_TO ? mixLimb(hang, mixLimb({ to: [PEG_X + 1.5, HAND_Y + 11] }, rootBack, gather), reachUp) : mixLimb(rootBack, { swing: 105, bend: 15 }, cheer)
  const rightArm = t < TIE_TO ? far : mixLimb(rootBack, { swing: 105, bend: 15 }, cheer)
  const leftArm = hold
  const walkingNow = t < STOP
  const pose: PersonPose = walkingNow ? walking.pose : { leftArm, rightArm, torso: 2 + 4 * reachUp * (1 - cheer), head: -6 * reachUp }
  const face = t >= CHEER ? 'joy' : t >= TIE_FROM ? 'strain' : t >= STOP + 0.6 ? 'normal' : 'worried'
  return { ...walking, y: GROUND, look: LOOKS.girl, face, lift: Math.abs(wave(t, 0.5)) * 2.4 * span(t, CHEER + 0.2, CHEER + 0.3) * (1 - span(t, INK - 0.6, INK - 0.3)), gazeY: -0.6 * reachUp, pose, hairSway: wave(t, 0.4) * (walkingNow ? 6 : 0) } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const girl = girlAt(t)
  const head = personRig(girl).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Layer opacity={span(t, 0, 0.4)}>
          <Room floor={FLOOR} window={[10, 16, 24, 24]} />
        </Layer>
        <Threads t={t} />
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...girl} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 6} show={during(t, ARRIVE + 0.6, STOP + 0.5, 0.25)} />
          <Hearts t={t} x={head[0] - 9} y={head[1] - 8} show={during(t, CHEER + 0.3, INK - 0.3, 0.2)} />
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
    { at: 0, label: 'へやが できる。いろいろな いとが ばらばら', sound: 'pop' },
    { at: ARRIVE, label: '女の子が きて、こまる' },
    { at: GATHER_FROM, label: 'いとを ぜんぶ ひとつに あつめる' },
    { at: TIE_FROM, label: 'ねもとを 赤い ひもで ぎゅっと むすぶ', sound: 'pop' },
    { at: CHEER, label: 'ふさが できて 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '総 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
