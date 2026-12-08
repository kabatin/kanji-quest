/*
 * 誌(し): 宇宙飛行士の 夢を ノートに 書いたら、雑誌に のった。
 *
 * ほね(画と絵の対応)
 *   言(いう) … 左の 雑誌の ひょうし(ひょうし を ささえる 立て札)
 *     1画目      … ひょうしの かどに かかった 赤い リボン
 *     2・3・4画目 … ひょうしの 題の 3ぎょう(子どもが 書いた 文)
 *     5・6・7画目 … ひょうしの 写真の わく(中に ロケット)
 *   志(こころざし) … 右の 子どもの 夢
 *     8画目      … 夢の 中の わっか(星の まわりの リング)
 *     9画目      … 夢の 中を とぶ ロケット
 *     10画目     … 夢の 中の 月の 地面
 *     11〜14画目 … 子どもが すわる まるい いす(12画目)と、うれしさの ほし(11・13・14画目)
 *
 * ながれ
 *   女の子が まるい いすで ノートを ひらく。何を 書こう…と こまる
 *   → 「はっ」と 思いついて、あたまの 上に 夢(宇宙飛行士の ロケット)が ふくらむ
 *   → むちゅうで 夢を ノートに 書く
 *   → 書いた ページが とんでいって、雑誌の ひょうし に のる(雑誌が ぽん と 立つ)
 *   → 女の子は びっくり → 大よろこび。ほね が ひかって、字「誌」が のこる
 *
 * 人は Person(すわりは posture('sitFloor'))、えんぴつは tools。
 * ロケット・まるい いす・雑誌は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Hearts, LOOKS, mixLimb, mixPose, Notice, personRig, Person, posture, Question, Room, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '誌'

/** くぎり の時間(秒) */
const SIT = 0.5
const THINK = 1.0
/** 「はっ」と 思いつく */
const IDEA = 2.0
const BUBBLE = 2.3
const LAUNCH = 3.0
const WRITE_FROM = 4.4
const WRITE_TO = 5.9
const FLY_FROM = 5.9
const FLY_TO = 6.9
const PRINT = 6.7
const SURPRISE = 7.0
const CHEER = 7.5
const INK = 8.4
const DONE = 11.4
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const GROUND = 96
/** 子どもの こし の x と、すわる 高さ(まるい いす の 中) */
const KID_X = 66
const KID_SEAT = 89
const KID_HEIGHT = 48
/** ノート(ひざの 上) */
const NOTE: Pt = [79, 81]

const NAVY = '#26356b'
const NAVY_LIGHT = '#4a5fa8'
const STAR = '#fff2a8'
const RED = '#e5463b'
const INK_DARK = '#2b3a67'
const CHAIR = '#e8955a'
const PAPER = '#fffdf6'

/** まるい いす(12画目)。うしろ(左)が たかく、まえ(右)が ひくい */
function BowlChair({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.55, backOut)
  return (
    <Layer scale={pop} origin={[74, GROUND]} opacity={span(t, 0.05, 0.2)}>
      <ellipse cx="74" cy="97.2" rx="22" ry="2.4" fill="#000000" opacity="0.12" />
      <Bone char={CHAR} n={12} color={CHAIR} width={6.4} />
      <Bone char={CHAR} n={12} color="#f2b27c" width={2.4} from={0.1} to={0.7} />
    </Layer>
  )
}

/** ロケット。(x, y) は 下の はし、s は 大きさ。ほのお は fire(0〜1) */
function Rocket({ x, y, s, fire, t }: { readonly x: number; readonly y: number; readonly s: number; readonly fire: number; readonly t: number }) {
  const flick = 1 + wave(t, 0.14) * 0.18
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {fire > 0 && (
        <>
          <path d={`M-2.6 0 Q0 ${10 * fire * flick} 2.6 0 Z`} fill="#ff9d3a" />
          <path d={`M-1.3 0 Q0 ${5.4 * fire * flick} 1.3 0 Z`} fill="#ffe27a" />
        </>
      )}
      <path d="M-4.2 -6 L-8 1 L-3.4 -1 Z M4.2 -6 L8 1 L3.4 -1 Z" fill={RED} />
      <path d="M-3.8 0 V-16 Q-3.8 -25 0 -30 Q3.8 -25 3.8 -16 V0 Z" fill="#f4f6fb" />
      <path d="M1.2 0 V-16 Q1.2 -24 0 -30 Q3.8 -25 3.8 -16 V0 Z" fill="#d6dcec" />
      <path d="M-3.2 -20 Q-3 -26 0 -30 Q3 -26 3.2 -20 Z" fill={RED} />
      <circle cx="0" cy="-13" r="2.1" fill="#7cc4f2" stroke="#9aa6c8" strokeWidth="0.6" />
    </g>
  )
}

/** あたまの 上に ふくらむ 夢の ふきだし。中は 宇宙。ロケットが 月の 地面から とびたつ */
function Dream({ t }: SceneProps) {
  const grow = span(t, BUBBLE, BUBBLE + 0.55, backOut)
  if (grow <= 0) return null
  // ロケット: まず 地面で ふるえ、ほのおを 出して、のぼって 空に うかぶ
  const lift = span(t, LAUNCH + 0.5, LAUNCH + 2.0, easeInOut)
  const shake = during(t, LAUNCH, LAUNCH + 0.5, 0.1) * wave(t, 0.08) * 0.5
  const rocketY = lerp(49, 41, lift) + wave(t, 2.2) * 0.4 * lift
  const fire = Math.max(span(t, LAUNCH + 0.2, LAUNCH + 0.7), 0) * 0.9
  const smoke = during(t, LAUNCH + 0.3, LAUNCH + 1.8, 0.4)
  return (
    <Layer scale={grow} origin={[69, 51]} opacity={Math.min(1, grow * 1.4)}>
      {/* あたまへ つづく 小さな ふきだし */}
      <circle cx="64" cy="53.6" r="1.5" fill="#ffffff" stroke={NAVY_LIGHT} strokeWidth="0.5" />
      <circle cx="66.5" cy="56.4" r="1" fill="#ffffff" stroke={NAVY_LIGHT} strokeWidth="0.5" />
      <clipPath id="k8a8c-dream">
        <rect x="47" y="7" width="43" height="44" rx="9" />
      </clipPath>
      <rect x="46" y="6" width="45" height="46" rx="10" fill="#ffffff" />
      <g clipPath="url(#k8a8c-dream)">
        <rect x="47" y="7" width="43" height="44" fill={NAVY} />
        {/* 星(ロケットが のぼると ゆっくり 下へ ながれる) */}
        {[[52, 14], [84, 16], [57, 26], [86, 40], [53, 38], [80, 9], [62, 12]].map(([sx, sy], i) => {
          const drift = (lift * 5 + t * 0.6) % 40
          const y = ((sy - 7 + drift * (0.4 + (i % 3) * 0.3)) % 44) + 7
          return <circle key={i} cx={sx} cy={y} r={0.7 + (i % 2) * 0.3} fill={STAR} opacity={0.6 + wave(t + i, 1.1) * 0.3} />
        })}
        {/* 8画目: 星の わっか(うしろ)、9画目の ロケットの うしろに 星 */}
        <Bone char={CHAR} n={8} color="#f3c98b" width={3.2} />
        <circle cx="68.5" cy="31.4" r="8" fill="#e9855f" />
        <path d="M61.2 34.6 Q68.5 40 75.8 34.6 Q74 38.8 68.5 39.4 Q63 38.8 61.2 34.6 Z" fill="#c96a48" />
        <Bone char={CHAR} n={8} color="#f3c98b" width={3.2} from={0} to={0.3} />
        <Bone char={CHAR} n={8} color="#f3c98b" width={3.2} from={0.7} to={1} />
        {/* 10画目: 月の 地面 */}
        <Bone char={CHAR} n={10} color="#c9ccd8" width={4.4} />
        <circle cx="60" cy="49.6" r="1.1" fill="#a9adbd" />
        <circle cx="79" cy="49.4" r="1.4" fill="#a9adbd" />
        {/* けむり */}
        <g opacity={smoke * 0.85} fill="#ffffff">
          <circle cx="63.6" cy="47.6" r={2 + smoke * 3} />
          <circle cx="73.4" cy="47.6" r={2 + smoke * 3} />
          <circle cx="68.5" cy="48.2" r={2.6 + smoke * 3.4} />
        </g>
        <Rocket x={68.5 + shake} y={rocketY} s={1} fire={fire} t={t} />
      </g>
    </Layer>
  )
}

/** ひざの 上の ノート。書いた 字(線)が ふえていく */
function Notebook({ t, pagesOut }: { readonly t: number; readonly pagesOut: boolean }) {
  const written = span(t, WRITE_FROM, WRITE_TO)
  const rows = [0, 1, 2, 3]
  return (
    <g transform={`translate(${NOTE[0]} ${NOTE[1]}) rotate(-6)`}>
      <rect x="-8" y="-4" width="16" height="9" rx="1" fill="#6fa8e0" />
      {!pagesOut && <rect x="-7.2" y="-3.4" width="14.4" height="8" rx="0.8" fill={PAPER} />}
      {!pagesOut &&
        rows.map((r) => {
          const w = Math.max(0, Math.min(1, written * 4 - r)) * 11
          return w > 0 ? <path key={r} d={`M-5.4 ${-1.6 + r * 1.9} h${w.toFixed(2)}`} stroke={INK_DARK} strokeWidth="0.6" strokeLinecap="round" /> : null
        })}
    </g>
  )
}

/** 書いた ページが ノートから とびだして、雑誌へ とんでいく */
function FlyingPage({ t }: SceneProps) {
  const p = span(t, FLY_FROM, FLY_TO, easeInOut)
  if (p <= 0 || p >= 1) return null
  const x = lerp(NOTE[0], 26, p)
  const y = lerp(NOTE[1], 52, p) - Math.sin(p * Math.PI) * 24
  const s = lerp(1.1, 0.8, p)
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(-6 + p * 24 + Math.sin(p * 9) * 8).toFixed(1)}) scale(${s.toFixed(2)})`} opacity={1 - span(t, FLY_TO - 0.15, FLY_TO)}>
      <rect x="-5.4" y="-4" width="10.8" height="8" rx="0.8" fill={PAPER} stroke="#d9d4c4" strokeWidth="0.4" />
      <path d="M-3.6 -2 h7 M-3.6 0 h7 M-3.6 2 h5" stroke={INK_DARK} strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** 雑誌の ひょうし。ページが とどくと、題の 3ぎょう と 写真が あらわれる */
function Magazine({ t }: SceneProps) {
  const pop = span(t, PRINT - 0.3, PRINT + 0.3, backOut)
  if (pop <= 0) return null
  const line = (k: number): number => span(t, PRINT + 0.1 + k * 0.22, PRINT + 0.55 + k * 0.22)
  const photo = span(t, PRINT + 0.6, PRINT + 0.95, backOut)
  return (
    <Layer scale={pop} origin={[25.5, GROUND]}>
      <ellipse cx="25.5" cy="97.4" rx="19" ry="2" fill="#000000" opacity="0.12" />
      <rect x="9" y="94" width="5" height="3" rx="0.8" fill="#8c5b3c" />
      <rect x="37" y="94" width="5" height="3" rx="0.8" fill="#8c5b3c" />
      <rect x="6.5" y="6.5" width="38" height="88.5" rx="2.4" fill="#e9eefb" />
      <rect x="8" y="8" width="35" height="85.5" rx="1.8" fill={PAPER} />
      <rect x="8" y="8" width="35" height="3.4" rx="1.2" fill={NAVY_LIGHT} opacity="0.5" />
      <Bone char={CHAR} n={1} color={RED} width={3.8} from={0} to={span(t, PRINT, PRINT + 0.4)} />
      {[2, 3, 4].map((n, i) => (
        <Bone key={n} char={CHAR} n={n} color={INK_DARK} width={3.2} from={0} to={line(i)} />
      ))}
      <Layer scale={photo} origin={[26.5, 82]}>
        <rect x="16.4" y="74.6" width="20" height="14.6" fill={NAVY} />
        <circle cx="20" cy="78" r="0.6" fill={STAR} />
        <circle cx="32.6" cy="80" r="0.7" fill={STAR} />
        <circle cx="21.4" cy="85" r="0.5" fill={STAR} />
        <Rocket x={27} y={87.4} s={0.4} fire={0.7} t={t} />
        {[5, 6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color="#8c5b3c" width={2.2} />
        ))}
      </Layer>
    </Layer>
  )
}

/** 11・13・14画目: うれしさの ほし。女の子が よろこぶと はじける */
function JoyStars({ t }: SceneProps) {
  const p = span(t, CHEER, CHEER + 0.5, backOut)
  if (p <= 0) return null
  return (
    <g opacity={Math.min(1, p) * (0.7 + wave(t, 0.5) * 0.3)}>
      {[11, 13, 14].map((n) => (
        <Bone key={n} char={CHAR} n={n} color="#ffd24a" width={2.6 * Math.min(1, p)} />
      ))}
    </g>
  )
}

const SIT_POSE = posture('sitFloor', 'right')

/** 女の子の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const writing = t >= WRITE_FROM - 0.1 && t < WRITE_TO
  const w = span(t, WRITE_FROM, WRITE_TO)
  const tip: Pt = [NOTE[0] - 4 + w * 8 + Math.sin(t * 22) * 0.9, NOTE[1] - 1 + Math.cos(t * 17) * 0.5 + Math.floor(w * 4) * 0.4]
  const hold: Limb = { to: [NOTE[0] - 6, NOTE[1] - 6] }
  const penHand: Limb = { to: [tip[0] - 1, tip[1] - 4.2] }
  const rest = SIT_POSE.leftArm ?? { swing: 40, bend: 30 }
  // うで: 書く とき だけ ノートへ。「はっ」と したとき は あたまの うしろへ
  const left = mixLimb(rest, penHand, span(t, WRITE_FROM - 0.4, WRITE_FROM) * (1 - span(t, WRITE_TO, WRITE_TO + 0.3)))
  const cheer = span(t, CHEER, CHEER + 0.3, easeOut)
  const arm = mixLimb(left, { swing: 150, bend: 20 }, cheer)
  const down = during(t, THINK, IDEA, 0.2)
  const look = t >= IDEA + 0.4 && t < WRITE_FROM - 0.2 ? -9 : down * 6
  const face = t >= CHEER ? 'joy' : t >= SURPRISE ? 'surprised' : t >= IDEA + 0.5 ? 'smile' : t >= IDEA ? 'surprised' : t >= THINK ? 'worried' : 'sleepy'
  return {
    x: KID_X,
    y: KID_SEAT,
    build: 'teen',
    height: KID_HEIGHT,
    facing: 'right',
    look: LOOKS.studentGirl,
    face,
    gazeY: writing ? 1 : t >= IDEA + 0.4 && t < WRITE_FROM ? -0.8 : t < IDEA ? 0.7 : 0,
    opacity: span(t, SIT - 0.2, SIT),
    hairSway: wave(t, 0.5) * 3 + cheer * wave(t, 0.3) * 6,
    pose: { ...mixPose(SIT_POSE, SIT_POSE, 0), leftArm: arm, rightArm: cheer > 0 ? mixLimb(SIT_POSE.rightArm ?? hold, { swing: 120, bend: 25 }, cheer) : SIT_POSE.rightArm, head: look, torso: writing ? 8 : SIT_POSE.torso },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const tip: Pt = [NOTE[0] - 4 + span(t, WRITE_FROM, WRITE_TO) * 8, NOTE[1] - 1]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const writing = t >= WRITE_FROM && t < WRITE_TO
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} time={2} window={null} />
        <BowlChair t={t} />
        <Person {...kid} tools={writing ? { left: { kind: 'pencil', tip } } : undefined} />
        <g opacity={span(t, SIT - 0.2, SIT)}><Notebook t={t} pagesOut={t >= FLY_FROM && t < FLY_FROM + 0.2} /></g>
        <Question x={head[0] - 3} y={head[1] - headR - 6} show={during(t, THINK + 0.3, IDEA, 0.25)} t={t} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, IDEA, IDEA + 0.7, 0.15)} dir={1} />
        <Dream t={t} />
        <FlyingPage t={t} />
        <Magazine t={t} />
        <Hearts t={t} x={head[0] - 3} y={head[1] - headR - 2} show={during(t, CHEER + 0.3, INK, 0.3)} />
        <JoyStars t={t} />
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
    { at: 0, label: '女の子が まるい いすで ノートを ひらく', sound: 'pop' },
    { at: THINK, label: '何を 書こう…' },
    { at: IDEA, label: 'はっ! 宇宙飛行士の 夢を 思いつく', sound: 'pop' },
    { at: LAUNCH, label: 'ロケットが とびたつ' },
    { at: WRITE_FROM, label: '夢を ノートに 書く' },
    { at: FLY_FROM, label: '書いた ページが 雑誌へ とんでいく', sound: 'pop' },
    { at: SURPRISE, label: '雑誌に のった! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '誌 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
