/*
 * 縮(ちぢむ): やどで あらった けいとの セーターが、ちいさく ちぢんで しまう。
 *
 * ほね(画と絵の対応)  ※ 左は 糸(けいと)、右は 宿(やど)
 *   1〜6画目(糸)  … ひだりの けいとの たば と、毛糸だま(だいたい 同じ 場所)
 *   7画目(丶)     … やどの えんとつ(ゆげ が のぼる)
 *   8・9画目(宀)  … やどの やね(9画目 が やねの うえの せん)
 *   10・11画目(亻) … あらっている 子の からだ(11画目 が どう と あし)
 *   12画目(一)    … セーターを ほす ものほしの ロープ
 *   13画目(ノ)    … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   14〜17画目(日) … セーターを あらう たらい(わく と 木の たが)
 *
 * ながれ
 *   やどが たつ → 子が たらいで セーターを ごしごし あらう(あわ が ぷくぷく)
 *   → ぎゅっと しぼって ロープに かけると、セーターが みるみる ちぢむ
 *   → 子は「えっ」と びっくり、しょんぼり → ほね が ひかって、絵が うすくなり、字「縮」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, PALETTE, Person, Sigh, Sweat, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '縮'

/** くぎり の時間(秒) */
const SCRUB = 1.0
/** セーターを たらいから 引きあげて、ロープに かける */
const LIFT = 3.1
/** ちぢみ はじめる */
const SHRINK = 4.2
/** ちぢみ おわって、しょんぼり */
const SAD = 5.7
const INK = 6.9
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
/** 子の こし の x(どう と あし が 11画目に のる) */
const KID_X = 53
const KID_HEIGHT = 44
/** ロープ の たかさ(12画目) */
const LINE_Y = 44.5
/** セーターを つかんだ 手と、その かた(セーター の 左かた)の 場所 */
const HOLD: readonly [number, number] = [69.5, 48]
const SHOULDER: readonly [number, number] = [70.5, LINE_Y]
/** たらい の まんなか と、水めん の たかさ */
const TUB_X = 79
const WATER_Y = 62

const WOOL = '#e0524f'
const WOOL_DARK = '#b83f3d'
const WOOL_LIGHT = '#f08b86'

/** やど: えんとつ・かべ・やね・ゆか。ぽん と たつ */
function Inn({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  const steam = [0, 0.4, 0.8]
  return (
    <>
      {/* えんとつ(7画目) と ゆげ */}
      <Layer scale={grow} origin={[73, 98]}>
        <rect x="66.2" y="12" width="6.6" height="14" rx="1" fill="#b88a66" />
        <rect x="65.4" y="11" width="8.2" height="2.6" rx="1" fill="#9b6f4e" />
        <rect x="47" y="31" width="52" height="68" fill={PALETTE.wall} />
        {/* かべの たて板 */}
        <path d="M60 31 V97 M73 31 V97 M86 31 V97" stroke="#f2deb8" strokeWidth="0.9" />
        {/* やね(8・9画目) */}
        <path d="M41 35 L52 22.4 L90.5 22 L104 35 Z" fill={PALETTE.roof} />
        <path d="M41 35 L104 35 L102.6 37.4 L42.4 37.4 Z" fill="#b84f39" />
        <path d="M52 22.4 L90.5 22 L92 25 L50.4 25.4 Z" fill="#e88a73" />
        {/* ゆかの いた(ベランダ) */}
        <rect x="40" y="96" width="68" height="3.4" rx="1" fill={PALETTE.wood} />
        <rect x="40" y="96" width="68" height="1" fill="#a87650" />
      </Layer>
      {steam.map((offset) => {
        const p = ((t * 0.35 + offset) % 1)
        const show = span(t, 0.7, 1.0)
        return <circle key={offset} cx={69.5 + Math.sin(p * 6 + offset * 5) * 1.6 + p * 3} cy={11 - p * 9} r={1.6 + p * 2.3} fill="#ffffff" opacity={(1 - p) * 0.7 * show} />
      })}
    </>
  )
}

/** ロープ(12画目): やどの かべに つけた 2本の くぎに わたす */
function Rope({ t }: SceneProps) {
  const show = span(t, 0.4, 0.8)
  return (
    <g opacity={show}>
      <path d={`M62 ${LINE_Y} Q79 ${LINE_Y + 1.4} 96.5 ${LINE_Y}`} fill="none" stroke="#7a6a58" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="62" cy={LINE_Y} r="1.3" fill="#6b5a48" />
      <circle cx="96.5" cy={LINE_Y} r="1.3" fill="#6b5a48" />
    </g>
  )
}

/** たらい(14〜17画目): 木の たが で とめた 大きな おけ。あわ と 水 が 入っている */
function Tub({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  const scrub = during(t, SCRUB, LIFT + 0.4, 0.25)
  const bubbles = [0, 0.27, 0.55, 0.8]
  return (
    <Layer scale={grow} origin={[TUB_X, 96]}>
      <ellipse cx={TUB_X} cy="97.4" rx="16" ry="2.2" fill="#000000" opacity="0.1" />
      <path d={`M66.6 ${WATER_Y} L67.6 95 Q79 97 90.4 95 L91.4 ${WATER_Y} Z`} fill={PALETTE.wood} />
      <path d={`M72 ${WATER_Y + 2} V94.6 M79 ${WATER_Y + 2} V95.4 M86 ${WATER_Y + 2} V94.6`} stroke="#a87650" strokeWidth="0.7" />
      {/* 木の たが(16・17画目) */}
      <path d="M66.9 75 Q79 77 91.1 75 L91.3 77.6 Q79 79.6 66.7 77.6 Z" fill={PALETTE.barkDark} />
      <path d="M67.4 90.4 Q79 92.4 90.6 90.4 L90.7 93 Q79 95 67.3 93 Z" fill={PALETTE.barkDark} />
      {/* ふち と 水めん */}
      <ellipse cx={TUB_X} cy={WATER_Y} rx="12.9" ry="2.6" fill={PALETTE.water} />
      <ellipse cx={TUB_X} cy={WATER_Y - 0.3} rx="12.9" ry="2.6" fill="none" stroke="#a87650" strokeWidth="1.1" />
      <ellipse cx={TUB_X} cy={WATER_Y} rx="10" ry="1.5" fill={PALETTE.waterLight} opacity="0.7" />
      {bubbles.map((offset, i) => {
        const p = (t * 0.7 + offset) % 1
        return <circle key={offset} cx={72 + i * 4.4 + Math.sin(p * 8 + i) * 1.2} cy={WATER_Y - 1 - p * 9} r={1 + (i % 2) * 0.7} fill="#ffffff" stroke={PALETTE.waterDark} strokeWidth="0.3" opacity={scrub * (1 - p)} />
      })}
    </Layer>
  )
}

/** セーター。うえの まんなか が 0,0(ロープに かかる ところ)。まえむき */
function Sweater() {
  return (
    <g>
      {/* そで(うしろ) */}
      <path d="M-6.4 1.6 L-16.2 17 Q-17.2 19.6 -14.6 20.8 L-11.6 22 Q-8.8 21.4 -8.6 19 L-6 8.4 Z" fill={WOOL_DARK} />
      <path d="M6.4 1.6 L16.2 17 Q17.2 19.6 14.6 20.8 L11.6 22 Q8.8 21.4 8.6 19 L6 8.4 Z" fill={WOOL_DARK} />
      <path d="M-14.7 18.4 L-11.7 19.6 M14.7 18.4 L11.7 19.6" stroke="#8f2f2f" strokeWidth="2" strokeLinecap="round" />
      {/* どう */}
      <path d="M-8 2 Q-8 0 -5.4 0 L5.4 0 Q8 0 8 2 L8.4 24 L-8.4 24 Z" fill={WOOL} />
      <path d="M-8.4 21.4 H8.4 V24 H-8.4 Z" fill={WOOL_DARK} />
      {/* あみめ */}
      <path d="M-4.6 5 V20 M0 5 V20 M4.6 5 V20" stroke={WOOL_LIGHT} strokeWidth="0.9" strokeDasharray="1.6 1.2" />
      <path d="M-3.9 0.2 Q0 3.8 3.9 0.2 Q0 1.4 -3.9 0.2 Z" fill={WOOL_DARK} />
    </g>
  )
}

/** たらい の 中の セーター(ぬれて ふくらんだ まま)。あわが のっている */
function Mound({ t, opacity }: { readonly t: number; readonly opacity: number }) {
  if (opacity <= 0) return null
  const rock = wave(t, 0.55) * 1.4 * during(t, SCRUB, LIFT, 0.2)
  return (
    <g opacity={opacity} transform={`translate(${rock} 0)`}>
      <ellipse cx={TUB_X} cy={WATER_Y - 1.6} rx="10.4" ry="3.8" fill={WOOL} />
      <path d={`M${TUB_X - 9} ${WATER_Y - 2} q-3 -2.4 -4.4 0.4`} fill="none" stroke={WOOL_DARK} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={TUB_X - 4} cy={WATER_Y - 4.6} r="2.5" fill="#ffffff" />
      <circle cx={TUB_X + 1} cy={WATER_Y - 5.4} r="3.1" fill="#ffffff" />
      <circle cx={TUB_X + 6} cy={WATER_Y - 4.2} r="2.3" fill="#ffffff" />
      <circle cx={TUB_X + 3} cy={WATER_Y - 7.6} r="1.7" fill="#ffffff" />
    </g>
  )
}

/** ひきあげた セーターが、ロープに かかって ちぢむ。ぬれて ぽたぽた しずくが おちる */
function HungSweater({ t }: SceneProps) {
  const lift = span(t, LIFT, LIFT + 0.9, easeInOut)
  const shrink = span(t, SHRINK, SHRINK + 1.3, easeInOut)
  const wobble = Math.sin(span(t, SHRINK, SHRINK + 1.3) * Math.PI * 3) * 0.04 * (1 - shrink)
  const s = 1 - 0.5 * shrink + wobble
  const alpha = span(t, LIFT, LIFT + 0.25)
  if (alpha <= 0) return null
  // ひきあげる とちゅう は、下から のびて くる
  const sy = s * (0.5 + 0.5 * lift)
  const top = mix(t, LIFT, LIFT + 0.9, WATER_Y - 4, LINE_Y, easeInOut)
  const cx = mix(t, LIFT, LIFT + 0.9, TUB_X, SHOULDER[0] + 8 * s, easeInOut)
  const shrinkingCx = SHOULDER[0] + 8 * s
  const x = lift < 1 ? cx : shrinkingCx
  const hem = (lift < 1 ? top : LINE_Y) + 24 * sy
  const drops = [0, 0.33, 0.66].map((offset, i) => {
    const p = ((t - LIFT + offset) % 0.9) / 0.9
    const fall = hem + p * Math.max(0, WATER_Y - 1 - hem)
    return { key: offset, x: x - 5 + i * 5, y: fall, show: hem < WATER_Y - 2 ? during(t, LIFT + 0.5, SHRINK + 1.2, 0.2) * (1 - p) : 0 }
  })
  return (
    <>
      <g opacity={alpha} transform={`translate(${x} ${lift < 1 ? top : LINE_Y}) scale(${s} ${sy})`}>
        <Sweater />
      </g>
      {drops.map((d) => (
        <path key={d.key} d={`M${d.x} ${d.y - 1.4} q1 1.6 0 2.4 q-1 -0.8 0 -2.4 Z`} fill={PALETTE.water} opacity={d.show} />
      ))}
    </>
  )
}

/** 子の うごき: あらう → ひきあげて かける → びっくり → しょんぼり */
function kidPose(t: number): { readonly pose: PersonPose; readonly face: Expression; readonly torso: number } {
  const beat = wave(t, 0.55)
  const scrubbing = span(t, SCRUB - 0.2, SCRUB + 0.3) * (1 - span(t, LIFT - 0.2, LIFT + 0.1))
  // たらい の 中で ごしごし(両手が セーターの うえを ゆきき)
  const down: readonly [number, number] = [70.5 + beat * 3.2, 60.4 - Math.abs(beat) * 1.2]
  const scrubTo: readonly [number, number] = [mix(t, 0, SCRUB, 68, down[0]), mix(t, 0, SCRUB, 58.5, down[1])]
  const lift = span(t, LIFT, LIFT + 0.9, easeInOut)
  const near = mixLimb({ to: scrubTo }, { to: HOLD }, lift)
  const far = mixLimb({ to: [scrubTo[0] + 2.4, scrubTo[1] + 0.4] }, { swing: 6, bend: 10 }, lift)
  const drop = span(t, SAD, SAD + 0.7, easeInOut)
  const torso = 9 * scrubbing + 2 * lift - 2 * drop
  const face: Expression = t < SHRINK ? 'smile' : t < SAD ? 'surprised' : 'sad'
  return {
    pose: { leftArm: mixLimb(near, { swing: 5, bend: 12 }, drop), rightArm: far, torso, head: t < SAD ? 0 : 8 * drop },
    face,
    torso,
  }
}

/** はじめに ぽん と 出る 小鳥(やねの うえ で 見ている) */
function RoofBird({ t }: SceneProps) {
  const show = span(t, 1.2, 1.7)
  if (show <= 0) return null
  return (
    <Layer opacity={show}>
      <Bird x={94} y={17.2} t={t} flying={false} size={0.8} />
    </Layer>
  )
}

/** ひだり の けいとの たば と 毛糸だま。セーターの もと(1〜6画目) */
function Yarn({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const sway = wave(t, 3) * 0.8
  return (
    <Layer scale={grow} origin={[24, 98]}>
      {/* ほした 木の はしら と うで */}
      <rect x="8" y="26" width="4.4" height="72" rx="1.2" fill={PALETTE.bark} />
      <rect x="8" y="26" width="33" height="4" rx="1.4" fill={PALETTE.bark} />
      <rect x="37" y="26" width="4.4" height="72" rx="1.2" fill={PALETTE.bark} />
      <circle cx="29" cy="31" r="1.5" fill={PALETTE.barkDark} />
      {/* けいとの たば: ふたつの わ に ねじった もの */}
      <g transform={`rotate(${sway} 29 31)`}>
        <path d="M29 32 Q22 46 28.6 62 Q36 46 29 32 Z" fill="none" stroke={WOOL} strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M29 32 Q36 46 29.4 62" fill="none" stroke={WOOL_LIGHT} strokeWidth="1" strokeDasharray="2 1.6" />
        <rect x="26.6" y="53.6" width="5.6" height="3" rx="1" fill={WOOL_DARK} />
      </g>
      {/* 毛糸だま と、のびた いと */}
      <circle cx="26" cy="91.6" r="6.2" fill={WOOL} />
      <path d="M21.6 89.2 Q26 92 30.4 88.8 M21.2 93.6 Q26 96.6 30.6 93 M24 86.2 Q22 91 25 97.4" fill="none" stroke={WOOL_DARK} strokeWidth="0.8" strokeLinecap="round" />
      <path d="M32.2 92 Q38 97.6 44 94.6" fill="none" stroke={WOOL} strokeWidth="1.3" strokeLinecap="round" />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 17)
  const kid = kidPose(t)
  const appear = span(t, 0.5, 1.0, backOut)
  const lookKid = { ...LOOKS.boy, top: CLOTHES.green.top }
  const jump = Math.sin(span(t, SHRINK, SHRINK + 0.3) * Math.PI) * 1.4
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Yarn t={t} />
        <Inn t={t} />
        <RoofBird t={t} />
        <Rope t={t} />
        <Tub t={t} />
        <Mound t={t} opacity={span(t, 0.6, 0.9) * (1 - span(t, LIFT, LIFT + 0.5))} />
        <Layer opacity={span(t, 0.5, 0.8)} scale={appear} origin={[KID_X, GROUND]}>
          <Person x={KID_X} y={GROUND} build="child" height={KID_HEIGHT} facing="right" look={lookKid} face={kid.face} lift={jump} pose={kid.pose} />
        </Layer>
        <HungSweater t={t} />
        <Sweat t={t} x={KID_X + 2} y={55} show={during(t, SHRINK + 0.4, SAD + 0.2, 0.2)} />
        <Sigh x={KID_X - 7} y={62} dir={-1} p={span(t, SAD, SAD + 0.9, easeOut)} show={during(t, SAD, SAD + 1.3, 0.2)} />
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
    { at: 0, label: 'りょこうの やどが たつ', sound: 'pop' },
    { at: SCRUB, label: 'けいとの セーターを ごしごし あらう' },
    { at: LIFT, label: 'ひきあげて ロープに かける', sound: 'pop' },
    { at: SHRINK, label: 'セーターが みるみる ちぢむ' },
    { at: SAD, label: 'ちいさく なっちゃった' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '縮 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
