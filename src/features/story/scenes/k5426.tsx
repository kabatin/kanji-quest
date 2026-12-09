/*
 * 否(ひ): クイズばんぐみ で、ボタンを おして こたえたら「ブー」。まちがい だった。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … てんじょうに わたした はり(はり から ブザーの ランプが さがる)
 *   2・3・4画目  … ランプが ひかって、左下・ま下・右下へ のびる ひかり(「ブー」)
 *   5・6・7画目  … 子どもが かくれている 口の かたちの 回答だい(まえの いた と わく)
 *
 * ながれ
 *   はり と ランプ、回答だい が できる → 子どもが あるいてきて 回答だい の うしろに たつ
 *   → てを あげて ボタンを ぱん! と おし、元気に こたえる
 *   → しかいの おとなが ×の ふだ を あげ、ランプが ブー と ひかる
 *   → 子どもは びっくり → しょんぼり → くちを とがらせる
 *   → ほね が ひかって、絵が うすくなり、字「否」が のこる
 *
 * 子どもは Person(かいだん の うしろ に たつので 足は かくれる)。回答だいは 子どもの held に わたし、
 * 体の まえ・うで の おく に おく(ボタンを おす うで が だい の 上に のる)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixLimb, Person, personRig, Room, Sweat, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '否'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STAND = 2.2
const HAND_UP = 2.6
const BUTTON = 3.4
const ANSWER_END = 4.3
const BUZZ = 4.4
const SAD = 5.7
const POUT = 6.5
const INK = 7.5
const DONE = 10.5
const DURATION = 11.4

const FLOOR = 96
const KID_X = 55
const KID_HEIGHT = 44
const HOST_X = 98
const HOST_HEIGHT = 56
/** 回答だい の 上の 面 の たかさ と ボタン の 場所 */
const DESK_TOP = 68
const BUTTON_AT: readonly [number, number] = [55, 67.2]
/** ランプ(はり の まんなか から ぶらさがる) */
const LAMP: readonly [number, number] = [53.2, 25]

const BEAM = '#7a6a5a'
const WOOD = '#b98757'
const WOOD_DARK = '#8f6238'
const PANEL = '#e6c28f'
const LAMP_RED = '#ff4a3d'
const LAMP_OFF = '#9a9aa2'
const RAY = '#ff7a4a'
const CARD = '#ffffff'

/** きまった時間に きまった かっこう を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** はり と、そこから さがる ブザーの ランプ。ひかりの 3本は 4画目まで の ほね を つかう */
function Lamp({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.6, backOut)
  const on = span(t, BUZZ, BUZZ + 0.12)
  const flash = on * (0.8 + 0.2 * wave(t, 0.3))
  const beam = span(t, BUZZ + 0.05, BUZZ + 0.5, easeOut)
  return (
    <>
      <Layer scaleY={pop} origin={[53, 16]}>
        <Bone char={CHAR} n={1} color={BEAM} width={3.6} />
        {/* はり から ランプ へ ぶらさげる かな ぐ */}
        <rect x={LAMP[0] - 1} y="17" width="2" height="3.4" rx="0.6" fill={BEAM} />
        <path d={`M${LAMP[0] - 4.2} ${LAMP[1] - 1.6} Q${LAMP[0]} ${LAMP[1] - 8.2} ${LAMP[0] + 4.2} ${LAMP[1] - 1.6} Z`} fill="#5d5d66" />
        <ellipse cx={LAMP[0]} cy={LAMP[1] - 1.4} rx="4.8" ry="1.2" fill="#5d5d66" />
      </Layer>
      <Layer opacity={pop}>
        <path d={`M${LAMP[0] - 3.9} ${LAMP[1] - 1} Q${LAMP[0]} ${LAMP[1] + 6.4} ${LAMP[0] + 3.9} ${LAMP[1] - 1} Z`} fill={LAMP_OFF} />
        <path d={`M${LAMP[0] - 3.9} ${LAMP[1] - 1} Q${LAMP[0]} ${LAMP[1] + 6.4} ${LAMP[0] + 3.9} ${LAMP[1] - 1} Z`} fill={LAMP_RED} opacity={on} />
      </Layer>
      {on > 0 && (
        <>
          <circle cx={LAMP[0]} cy={LAMP[1] + 1.4} r={7 + wave(t, 0.3) * 0.8} fill="#ffb199" opacity={0.5 * flash} />
          {[2, 3, 4].map((n) => (
            <g key={n} opacity={flash}>
              <Bone char={CHAR} n={n} color="#ffd2c0" width={4.2} from={0} to={beam} />
              <Bone char={CHAR} n={n} color={RAY} width={2} from={0} to={beam} />
            </g>
          ))}
        </>
      )}
    </>
  )
}

/** 回答だい。5・6・7画目 の ほね を わく に して、中の いた(前の面)を はる。ボタンは 上の 面 */
function Desk({ t }: SceneProps) {
  const press = during(t, BUTTON - 0.05, BUTTON + 0.3, 0.1)
  return (
    <>
      <path d="M30 69.4 L79.8 67.2 L76 91 L36.3 95 Z" fill={PANEL} />
      <path d="M30 69.4 L79.8 67.2 L79.2 71.6 L30.8 73.6 Z" fill="#000000" opacity="0.08" />
      {[5, 6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD} width={4.4} />
      ))}
      <ellipse cx="53" cy="98" rx="27" ry="1.6" fill="#000000" opacity="0.1" />
      {/* ボタン(おすと へこむ) */}
      <ellipse cx={BUTTON_AT[0]} cy={BUTTON_AT[1] + 0.6} rx="4.2" ry="1.3" fill={WOOD_DARK} />
      <ellipse cx={BUTTON_AT[0]} cy={BUTTON_AT[1] - 0.6 + press * 0.9} rx="3.2" ry="1.4" fill="#e8463b" />
    </>
  )
}

/** 子ども の 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: ARRIVE, end: STAND - 0.05, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, STAND, 'right', 'front')
  const hang: Limb = { swing: 4, bend: 8 }
  const up: Limb = { swing: 152, bend: 14 }
  const pushR: Limb = { to: [BUTTON_AT[0] - 3, BUTTON_AT[1] - 0.6], depth: 8 }
  const pushL: Limb = { to: [BUTTON_AT[0] + 3, BUTTON_AT[1] - 0.6], depth: 8 }
  const rest: Limb = { to: [BUTTON_AT[0] - 9, DESK_TOP - 0.8], depth: 8 }
  const restL: Limb = { to: [BUTTON_AT[0] + 9, DESK_TOP - 0.8], depth: 8 }
  const right = keyed<Limb>(t, [[STAND + 0.1, hang], [HAND_UP, up], [BUTTON - 0.25, up], [BUTTON, pushR], [SAD, pushR], [SAD + 0.4, rest]], mixLimb)
  const left = keyed<Limb>(t, [[BUTTON - 0.3, hang], [BUTTON, pushL], [SAD, pushL], [SAD + 0.4, restL]], mixLimb)
  // 手を あげて いるとき は、ちょっと はずんでいる
  const bounce = during(t, HAND_UP, BUTTON - 0.1, 0.1) * Math.abs(wave(t, 0.45)) * 1.2
  const shout = t >= BUTTON + 0.1 && t < ANSWER_END
  const face = t < BUTTON + 0.1 ? 'smile' : shout ? 'joy' : t < SAD ? 'surprised' : t < POUT ? 'sad' : 'worried'
  const droop = span(t, SAD, SAD + 0.6, easeInOut)
  const stoop = span(t, ANSWER_END, ANSWER_END + 0.12) * 4 * (1 - span(t, ANSWER_END + 0.12, ANSWER_END + 0.5))
  return {
    ...walking,
    ...turn,
    y: FLOOR,
    look: LOOKS.boy,
    face,
    lift: bounce,
    // ホスト(画面の 右)を 見る → ふだを 見て うつむく
    gaze: mix(t, STAND, STAND + 0.3, 0, 0.5) * (1 - droop),
    gazeY: droop * 0.7,
    opacity: span(t, ARRIVE - 0.05, ARRIVE + 0.1),
    pose: t < STAND ? walking.pose : { rightArm: right, leftArm: left, torso: droop * 7 + stoop, head: droop * 8 - (shout ? 3 : 0) },
  }
}

/** しかい の おとな。×の ふだ を あげる(ふだは たて の ぼう に ついている) */
function hostAt(t: number): PersonProps {
  const hang: Limb = { swing: 4, bend: 10 }
  const raise: Limb = { swing: 138, bend: 28 }
  const show = span(t, BUZZ - 0.2, BUZZ + 0.3, easeOut)
  const shake = during(t, BUZZ + 0.4, SAD + 0.6, 0.2) * wave(t, 0.5) * 2
  return {
    x: HOST_X,
    y: FLOOR,
    build: 'adult',
    height: HOST_HEIGHT,
    facing: 'left',
    look: LOOKS.man,
    face: t < BUZZ - 0.2 ? 'smile' : 'normal',
    gaze: 0,
    opacity: span(t, 0.55, 0.75),
    pose: { rightArm: mixLimb(hang, raise, show), leftArm: { swing: 6, bend: 14 }, head: shake },
  }
}

/** ×の ふだ。手の 少し 上に、ぼう で もつ */
function Paddle({ hand, p }: { readonly hand: readonly [number, number]; readonly p: number }) {
  if (p <= 0) return null
  const [hx, hy] = hand
  const cx = hx - 1
  const cy = hy - 12
  return (
    <Layer scale={p} origin={[hx, hy]}>
      <path d={`M${hx} ${hy + 0.6} L${cx} ${cy + 4}`} stroke={WOOD_DARK} strokeWidth="1.2" strokeLinecap="round" />
      <rect x={cx - 6} y={cy - 5} width="12" height="9.6" rx="1.8" fill={CARD} stroke="#d8d0c6" strokeWidth="0.5" />
      <path d={`M${cx - 3.4} ${cy - 3} L${cx + 3.4} ${cy + 2.6} M${cx + 3.4} ${cy - 3} L${cx - 3.4} ${cy + 2.6}`} stroke={LAMP_RED} strokeWidth="1.9" strokeLinecap="round" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const host = hostAt(t)
  const kidHead = personRig(kid).world.head
  const hostHand = personRig(host).world.arms.right.end
  const deskPop = span(t, 0.2, 0.7, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  // ボタンを おした しゅんかん の「ぱん!」と、元気に こたえる ときの 音の すじ
  const hit = during(t, BUTTON + 0.02, BUTTON + 0.4, 0.1)
  const shoutP = during(t, BUTTON + 0.1, ANSWER_END, 0.1)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={84} window={null} />
        <Lamp t={t} />
        <Layer opacity={span(t, 0.55, 0.75)}>
          <Person {...host} />
          <Paddle hand={hostHand} p={span(t, BUZZ - 0.1, BUZZ + 0.3, backOut)} />
        </Layer>
        <Person {...kid} held={<Layer scale={deskPop} origin={[55, FLOOR]}><Desk t={t} /></Layer>} />
        <g opacity={hit} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
          <path d="M43 62 L40 59 M55 59 L55 55.5 M67 62 L70 59" />
        </g>
        <g opacity={shoutP} stroke="#f2a93b" strokeWidth="0.9" strokeLinecap="round">
          <path d={`M${kidHead[0] - 12} ${kidHead[1] - 3} L${kidHead[0] - 16} ${kidHead[1] - 5} M${kidHead[0] + 12} ${kidHead[1] - 3} L${kidHead[0] + 16} ${kidHead[1] - 5}`} />
        </g>
        <Sweat t={t} x={kidHead[0] - 5} y={kidHead[1] - 8} show={during(t, ANSWER_END + 0.1, SAD + 0.3, 0.2)} />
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
    { at: 0, label: 'クイズの ステージが できる', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてきて、回答だいに たつ' },
    { at: HAND_UP, label: '手を あげて ボタンを ぱん!', sound: 'pop' },
    { at: BUZZ, label: '「ブー、ちがうよ」 ×の ふだ と ランプ', sound: 'pop' },
    { at: SAD, label: 'しょんぼり。くちを とがらせる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '否 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
