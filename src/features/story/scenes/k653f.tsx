/*
 * 政(まつりごと): そんちょうさんが ぼうで ちずを さして、ただしい きまりを みんなで きめる。
 *
 * ほね(画と絵の対応)
 *   正(ただしい)1〜5画目 … ひだりの ちず の いた(上の よこ・たて・まんなか・ささえの あし)。
 *                           ちずの 上で「ここ」と きめた しるしが つく
 *   攵(むち)6〜9画目     … みぎの そんちょうさん。あたま から うで(6画目)・のばした ぼう(7画目)・
 *                           どう と あし(8・9画目)のあたり。ぼうで ちずを さす
 *   (字の 画に ぴったり 重ねるより、人と いたの 正しい 形を 先に 守った)
 *
 * ながれ
 *   ちずの いたが たつ → 子ども 2人が ちずを 見て「どこに する?」と こまる
 *   → そんちょうさんが ぼうを もって あるいてくる → ぼうで ちずの 1か所を さして「ここに きめよう」
 *   → ちずに あかい しるしと はたが ぽん と たつ → 子ども たちが ふりむいて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「政」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, posture, Question, turnAround, walk, type Expression } from '../sceneFigures'

const CHAR = '政'

/** くぎり の時間(秒) */
const KIDS = 0.8
const COME = 1.9
const ARRIVE = 3.5
/** ぼうで ちずを さす */
const POINT = 3.9
/** しるしが つく */
const MARK = 4.9
/** 子ども が ふりむいて よろこぶ */
const TURN = 5.3
const INK = 7.3
const DONE = 10.5
const DURATION = 11.2

const GROUND = 96
/** ちずの いた(ひだり)の わく */
const BOARD = { x: 12, y: 12, w: 36, h: 40 } as const
/** しるしの 場所(ぼうの 先が さす ところ) */
const SPOT: readonly [number, number] = [34, 30]
const MAYOR_X = 76
/** さした ときの そんちょうさんの 手(かた の すこし まえ) */
const POINT_HAND: readonly [number, number] = [60, 48]
/** さした ぼうの むき(画面の 角度。0 = 右、90 = 下) */
const POINT_ANGLE = 215

/** ちずの いた。いたが ぽん と たち、あしが のびる */
function MapBoard({ t }: SceneProps) {
  const up = span(t, 0, 0.7, backOut)
  const { x, y, w, h } = BOARD
  return (
    <Layer scaleY={up} scaleX={0.7 + 0.3 * up} origin={[x + w / 2, 58]} opacity={span(t, 0, 0.2)}>
      {/* うしろの 2本の あし(子どもに かくれる) */}
      <path d={`M${x + 7} ${y + h - 2} V${GROUND - 1} M${x + w - 7} ${y + h - 2} V${GROUND - 1}`} stroke={PALETTE.bark} strokeWidth="3" strokeLinecap="round" />
      <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} rx="2" fill={PALETTE.bark} />
      <rect x={x} y={y} width={w} height={h} rx="1" fill="#f7ecc8" />
      {/* ちず: 緑の 陸、青い 川、みち */}
      <path d={`M${x} ${y + 4} Q${x + 12} ${y - 1} ${x + 22} ${y + 6} T${x + w} ${y + 3} V${y + h} H${x} Z`} fill="#bfe3a0" />
      <path d={`M${x + 4} ${y + h} Q${x + 12} ${y + 24} ${x + 20} ${y + 20} T${x + w - 4} ${y + 6}`} fill="none" stroke={PALETTE.water} strokeWidth="3.6" strokeLinecap="round" />
      <path d={`M${x + 4} ${y + 12} Q${x + 14} ${y + 14} ${x + 18} ${y + 30} T${x + 30} ${y + 36}`} fill="none" stroke="#d8b878" strokeWidth="1.6" strokeDasharray="2.4 2" strokeLinecap="round" />
      {/* いえ の しるし(小さな 三角と しかく) */}
      <g fill="#e8955a">
        <rect x={x + 5} y={y + 5} width="3.6" height="3" rx="0.4" />
        <rect x={x + 27} y={y + 16} width="3.6" height="3" rx="0.4" />
        <rect x={x + 9} y={y + 31} width="3.6" height="3" rx="0.4" />
      </g>
    </Layer>
  )
}

/** さされた ところに つく あかい わっかと はた */
function Mark({ t }: SceneProps) {
  const pop = span(t, MARK, MARK + 0.45, backOut)
  if (pop <= 0) return null
  const [x, y] = SPOT
  const r = Math.max(0, 5.2 * pop)
  const sway = wave(t, 1.1) * 0.8
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="#ff4d4d" opacity="0.2" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#e8453c" strokeWidth="1.4" />
      <Layer scale={pop} origin={[x, y]}>
        <path d={`M${x} ${y} V${y - 11}`} stroke="#8c5b3c" strokeWidth="1.1" strokeLinecap="round" />
        <path d={`M${x} ${y - 11} L${x + 7 + sway} ${y - 8.6} L${x} ${y - 6.2} Z`} fill="#e8453c" strokeLinejoin="round" />
      </Layer>
    </>
  )
}

/** 子ども 2人。さいしょは ちずを 見て(うしろすがた)こまり、ふりむいて よろこぶ */
const KID_DEFS = [
  { x: 24, height: 40, look: { ...LOOKS.girl }, phase: 0 },
  { x: 40, height: 37, look: { ...LOOKS.boy, top: CLOTHES.green.top }, phase: 0.4 },
] as const

function Kids({ t }: SceneProps) {
  const pop = span(t, KIDS, KIDS + 0.4, easeOut)
  if (pop <= 0) return null
  return (
    <Layer opacity={pop}>
      {KID_DEFS.map((kid) => {
        const turn = turnAround(t, TURN + kid.phase * 0.25, 'back', 'front', 0.28, 'right')
        const cheering = t >= TURN + 0.7
        const hop = cheering ? Math.abs(wave(t - TURN - 0.7 + kid.phase, 0.6)) * 2.6 * during(t, TURN + 0.7, INK, 0.15) : 0
        const face: Expression = cheering ? 'joy' : 'surprised'
        // こまっている あいだ は あたまを かしげる
        const tilt = t < TURN ? wave(t + kid.phase * 3, 2.4) * 5 : 0
        const base = cheering ? posture('banzai', 'front') : { head: tilt, rightArm: { swing: 6, bend: 8 }, leftArm: { swing: 6, bend: 8 } }
        return <Person key={kid.x} x={kid.x} y={GROUND + 1} height={kid.height} build="child" look={kid.look} {...turn} face={face} lift={hop} pose={base} />
      })}
    </Layer>
  )
}

/** そんちょうさん。ぼうを もって あるいてきて、ちずを さす */
function Mayor({ t }: SceneProps) {
  const walking = walk(t, { from: 128, to: MAYOR_X, start: COME, end: ARRIVE, build: 'adult', height: 56, armSwing: 14 })
  const point = span(t, POINT, POINT + 0.5, easeInOut)
  const hold = walking.pose.rightArm ?? { swing: 6, bend: 12 }
  const rightArm = mixLimb(hold, { to: POINT_HAND }, point)
  const angle = mix(t, POINT + 0.3, POINT + 0.9, 100, POINT_ANGLE, easeInOut)
  // ぼうを さしている あいだ、ちいさく うなずく
  const nod = during(t, POINT + 0.6, TURN + 1, 0.2) * wave(t, 0.9) * 3
  const pose = { ...walking.pose, rightArm, head: nod }
  const face: Expression = t < POINT ? 'normal' : 'smile'
  return <Person {...walking} y={GROUND} look={{ ...LOOKS.man, top: '#5b6f94', glasses: true }} face={face} pose={pose} tools={{ right: { kind: 'stick', angle, length: 29 } }} />
}

/** 「ここに しよう」の こえ。そんちょうさんの くちの ひだりへ ひろがる 3本の すじ */
function Voice({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const show = during(t, POINT + 0.4, MARK + 0.8, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - POINT + offset) % 1
        const x = head[0] - 9 - p * 6
        const y = head[1] - 4
        return <path key={offset} d={`M${x} ${y - 2.4 - p} Q${x - 1.8} ${y} ${x} ${y + 2.4 + p}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const mayorHead = personRig({ ...walk(t, { from: 128, to: MAYOR_X, start: COME, end: ARRIVE, build: 'adult', height: 56, armSwing: 14 }), y: GROUND }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 12]} />
        <MapBoard t={t} />
        <Mark t={t} />
        <Kids t={t} />
        <Mayor t={t} />
        <Question x={KID_DEFS[0].x + 9} y={52} show={during(t, KIDS + 0.5, POINT, 0.3)} t={t} size={7} />
        <Question x={KID_DEFS[1].x + 8} y={55} show={during(t, KIDS + 0.8, POINT, 0.3)} t={t} size={6} />
        <Voice t={t} head={mayorHead} />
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
    { at: 0, label: 'ちずの いたが たつ', sound: 'pop' },
    { at: KIDS, label: '子どもが ちずを 見て こまる' },
    { at: COME, label: 'そんちょうさんが ぼうを もって くる' },
    { at: POINT, label: 'ぼうで ちずを さす' },
    { at: MARK, label: 'ここに きめた! しるしが つく', sound: 'pop' },
    { at: TURN, label: 'みんな 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '政 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
