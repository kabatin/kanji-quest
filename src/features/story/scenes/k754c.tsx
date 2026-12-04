/*
 * 界(さかい): 田んぼの さかいに 人が 立って、「ここから ここまで」と くぎる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(田)  … 田んぼの あぜみち(まわりの わく と、まんなかの 十字の あぜ)
 *   6・7画目(ハ)  … 田んぼの てまえに 立つ人の、りょうほうへ ひろげた うで
 *   8・9画目      … その人の あし(どう と あし)
 *
 * ながれ
 *   田んぼが でき、あぜ が ひかれる → 左と右で 子どもが「ここは ぼくの!」と けんか
 *   → おじさん が あるいてきて、2人の まんなかに 立つ
 *   → りょうてを ひろげて「ここから ここまで」と くぎる → 2人は なっとく して にっこり
 *   → ほね が ひかって、絵が うすくなり、字「界」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Butterfly, ByDepth, CLOTHES, Clouds, LOOKS, mixLimb, Notice, PALETTE, Person, Question, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '界'

/** くぎり の時間(秒) */
const FIELD = 1.2
const QUARREL = 1.6
const WALK = 2.6
const TURN = 4.4
const SPREAD = 5.0
const HAPPY = 5.8
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 98
/** おじさん の せの高さ と こし の x(どう と あし が 8・9画目の あいだ に のる) */
const MAN_X = 54
const MAN_HEIGHT = 56
/** けんか する 2人 の 足もと */
const KID_FEET = 92
const KID_HEIGHT = 38
const LEFT_KID_X = 13
const RIGHT_KID_X = 96

const DIRT = '#b88a5c'
const PLOT = [
  [30.5, 18.5, 22, 10],
  [55.5, 17.8, 22, 9.4],
  [32, 31, 21, 8],
  [55.5, 29.8, 21, 8.2],
] as const

/** 田んぼ。水が たまり、なえが ならび、あぜ が ひかれる */
function Paddy({ t }: SceneProps) {
  const water = span(t, 0.2, 0.9, easeOut)
  const ridge = span(t, 0.1, FIELD, easeInOut)
  const sway = wave(t, 2.2) * 0.5
  return (
    <>
      <rect x="31" y="16.5" width="46" height="24" rx="3" fill={PALETTE.water} opacity={water} />
      <rect x="31" y="16.5" width="46" height="5" rx="3" fill={PALETTE.waterLight} opacity={water * 0.6} />
      {/* なえ(それぞれの 田に 3かぶ ずつ) */}
      <g opacity={span(t, 0.7, 1.2)} fill="none" stroke={PALETTE.leafDark} strokeWidth="0.9" strokeLinecap="round">
        {PLOT.flatMap(([x, y, w, h]) =>
          [0.2, 0.5, 0.8].map((k) => {
            const cx = x + w * k
            const cy = y + h * 0.65
            return <path key={`${x}-${y}-${k}`} d={`M${cx} ${cy} q${-0.8 + sway} -2.6 ${-1.6 + sway} -3.4 M${cx} ${cy} v-3.6 M${cx} ${cy} q${0.8 + sway} -2.6 ${1.6 + sway} -3.4`} />
          }),
        )}
      </g>
      {[1, 2, 3, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={DIRT} width={2.8} to={ridge} />
      ))}
    </>
  )
}

/** 話の 主役 の おじさん。あるいてきて、まんなかで りょうてを ひろげる */
function Man({ t }: SceneProps) {
  const w = walk(t, { from: -22, to: MAN_X, start: WALK, end: TURN, build: 'adult', height: MAN_HEIGHT, step: MAN_HEIGHT * 0.34 })
  const turn = turnAround(t, TURN, 'right', 'front')
  const spread = span(t, SPREAD, SPREAD + 0.7, easeInOut)
  const arm = mixLimb({ swing: 3, bend: 8 }, { swing: 52, bend: 4 }, spread)
  const face: Expression = t < TURN ? 'worried' : t < SPREAD ? 'surprised' : t < HAPPY + 0.4 ? 'normal' : 'smile'
  const pose: PersonPose = t < TURN ? { ...w.pose, head: 4 } : { leftArm: arm, rightArm: arm }
  const look = { ...LOOKS.man, hat: 'straw' } as const
  return <Person {...w} {...(t < TURN ? {} : turn)} y={GROUND} height={MAN_HEIGHT} look={look} face={face} pose={pose} />
}

/** けんか の 2人。同じ 田んぼ を さして「ぼくの!」。さいごは なっとく して にっこり */
function Kid({ t, side }: { readonly t: number; readonly side: 'left' | 'right' }) {
  const left = side === 'left'
  const x = left ? LEFT_KID_X : RIGHT_KID_X
  const pop = span(t, QUARREL - 0.4, QUARREL + 0.3, backOut)
  if (pop <= 0) return null
  const calm = span(t, HAPPY, HAPPY + 0.6, easeInOut)
  const stomp = Math.abs(wave(t, 0.5)) * 1.2 * during(t, QUARREL + 0.3, WALK + 1.2, 0.2)
  // 田んぼ の 中ほどを さす(のばした うで が その むきを さす)
  const point = { to: left ? ([44, 40] as const) : ([66, 40] as const) }
  const pointing = mixLimb({ swing: 8, bend: 6 }, point, span(t, QUARREL + 0.1, QUARREL + 0.5, easeOut))
  const arm = mixLimb(pointing, { swing: 8, bend: 6 }, calm)
  const face: Expression = t < HAPPY ? (t < WALK + 1.4 ? 'angry' : 'worried') : 'smile'
  const look = left ? { ...LOOKS.boy, top: CLOTHES.red.top } : { ...LOOKS.girl, top: '#4f9be0' }
  const pose: PersonPose = left ? { leftArm: arm, rightArm: { swing: 8, bend: 6 } } : { rightArm: arm, leftArm: { swing: 8, bend: 6 } }
  return (
    <Layer scale={pop} origin={[x, KID_FEET]}>
      <Person x={x} y={KID_FEET} facing="front" build="child" height={KID_HEIGHT} look={look} face={face} gaze={left ? 0.8 : -0.8} lift={stomp} pose={pose} />
    </Layer>
  )
}

/** けんか の しるし(いかり)・あせ・「?」 */
function Marks({ t }: SceneProps) {
  const angry = during(t, QUARREL + 0.3, WALK + 0.3, 0.2)
  const wonder = during(t, TURN - 0.2, SPREAD + 0.1, 0.2)
  const rest = KID_FEET - KID_HEIGHT
  return (
    <>
      <Notice x={LEFT_KID_X + 4} y={rest + 4} r={2.4} show={angry} dir={-1} />
      <Notice x={RIGHT_KID_X - 4} y={rest + 4} r={2.4} show={angry} dir={1} />
      <Sweat t={t} x={MAN_X + 6} y={GROUND - MAN_HEIGHT + 4} show={during(t, WALK + 0.3, TURN, 0.2)} dir={1} />
      <Question x={MAN_X + 12} y={GROUND - MAN_HEIGHT - 3} show={wonder} t={t} size={7} />
    </>
  )
}

/** さいごに、ひらひら ちょうちょ(なかなおり の しるし) */
function Peace({ t }: SceneProps) {
  const show = span(t, HAPPY + 0.2, HAPPY + 0.7)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <Butterfly x={86 - Math.sin(t * 2.2) * 3} y={52 + Math.sin(t * 3) * 2.2} t={t} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const kidsAndMan = [
    { key: 'lk', z: KID_FEET, node: <Kid t={t} side="left" /> },
    { key: 'rk', z: KID_FEET, node: <Kid t={t} side="right" /> },
    { key: 'man', z: GROUND, node: <Man t={t} /> },
  ]
  return (
    <>
      <Layer opacity={ink.picture}>
        {/* ひろい のはら。おくへ いくほど うすい みどり */}
        <rect x="0" y="0" width="109" height="109" fill={PALETTE.grass} />
        <rect x="0" y="0" width="109" height="12" fill={PALETTE.sky} />
        <rect x="0" y="9" width="109" height="6" fill={PALETTE.hill} />
        <Clouds t={t} at={[[84, 5, 0.6]]} speed={1} />
        <Paddy t={t} />
        <ByDepth items={kidsAndMan} />
        <Marks t={t} />
        <Peace t={t} />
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
    { at: 0, label: '田んぼが できる', sound: 'pop' },
    { at: QUARREL, label: '2人が「ぼくの!」と けんか' },
    { at: WALK, label: 'おじさんが あるいてくる' },
    { at: SPREAD, label: 'まんなかで りょうてを ひろげて くぎる', sound: 'pop' },
    { at: HAPPY, label: '2人は なっとく して にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '界 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
