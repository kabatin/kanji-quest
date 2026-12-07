/*
 * 浴(あびる): なつの あつい日、たにの 小さな たきで 水を ざぶんと あびる。
 *
 * ほね(画と絵の対応)
 *   1・2画目(氵の 2てん) … 風に のって ただよう 水の しぶき(2つぶ)
 *   3画目(氵の はね)     … 左の 岩の ねもとから ながれだす 小さな 小川
 *   4・5画目(八)        … たにの 左右の 岩の かた(うえが たいらで、りょうがわ へ さがる)
 *   6・7画目(人)        … たきの 水が 岩はだを 左右へ ひろがって おちる すじ
 *   8画目(丨)           … 池の 左がわに 立つ 岩
 *   9画目(┐)           … 池の おくの 岩の ふち と 右がわ
 *   10画目(一)          … 池の てまえの 岩の ふち
 *   (8〜10画で 池の ふち「口」。子どもは 池の まんなかに 立つ)
 *
 * ながれ
 *   岩の たに から 水が ながれおちて くる → あつくて あせだくの 子どもが あるいてくる
 *   → 池に はいって、たきを 見上げて「つめたい!」→ あたまから ざぶん! 手を あげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「浴」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '浴'

/** くぎり の時間(秒) */
const WALK = 0.9
const STOP = 3.0
const SHOWER = 3.7
const CHEER = 4.7
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

/** 子どもの 足もと(池の 水の なか) と こし の x(たきの 真下) */
const KID_Y = 85
const KID_X = 62
const KID_HEIGHT = 44

const WATER = PALETTE.water
const WATER_DEEP = PALETTE.waterDark
const WATER_LIGHT = PALETTE.waterLight

/** たにの 岩(4・5画目の かた の線に そって、うえが たいらな 山) */
function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  return (
    <Layer scaleY={0.55 + 0.45 * rise} origin={[54, 72]} opacity={span(t, 0, 0.3)}>
      <path d="M-2 74 L36.3 35.1 L51.8 17.7 Q62.5 15 73.3 18.3 L88.2 29.8 L111 56 L111 74 Z" fill={PALETTE.rock} />
      {/* ひだまり の 右がわ は かげ */}
      <path d="M73.3 18.3 L88.2 29.8 L111 56 L111 74 L80 74 Q86 50 73.3 18.3 Z" fill={PALETTE.rockDark} opacity="0.55" />
      <Bone char={CHAR} n={4} color={PALETTE.rockLight} width={3} />
      <Bone char={CHAR} n={5} color={PALETTE.rockLight} width={3} />
      {/* 岩の われめ と こけ */}
      <path d="M22 52 l6 -2 M14 62 l5 1 M96 50 l-6 3 M100 62 l-5 -1" fill="none" stroke={PALETTE.rockDark} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M52 18.5 Q62.5 16 72.8 19.3 L73 22 Q62.5 19.5 52.5 21.5 Z" fill={PALETTE.leafDark} />
    </Layer>
  )
}

/** うごく 水の すじ。pathLength を 1 にして、はしる もよう を つくる */
function Streak({ t, d, speed, opacity = 0.8, width = 1.1 }: { readonly t: number; readonly d: string; readonly speed: number; readonly opacity?: number; readonly width?: number }) {
  return <path d={d} pathLength={1} fill="none" stroke={WATER_LIGHT} strokeWidth={width} strokeLinecap="round" strokeDasharray="0.1 0.2" strokeDashoffset={-t * speed} opacity={opacity} />
}

/** たきの 水。てっぺんから おちて、岩はだを 左右へ ひろがる(6・7画目) */
function Fall({ t }: SceneProps) {
  const g = span(t, 0.35, 1.3, easeOut)
  if (g <= 0) return null
  return (
    <>
      <Layer scaleY={g} origin={[62, 18]}>
        <path d="M59.5 18 L64.5 18 L64.5 33 L96 62.5 L34 64 L59.5 34 Z" fill={WATER} opacity="0.55" />
        <path d="M60.5 18 L63.5 18 L63.5 40 L60.5 40 Z" fill={WATER_LIGHT} opacity="0.5" />
        <Bone char={CHAR} n={6} color={WATER_LIGHT} width={1.2} />
        <Bone char={CHAR} n={7} color={WATER_LIGHT} width={1.2} />
        <Streak t={t} d="M62 18 L62 34" speed={1.1} />
        <Streak t={t} d="M62 34 L47 64" speed={0.9} />
        <Streak t={t} d="M62 34 L62 65" speed={1.2} />
        <Streak t={t} d="M62 34 L77 64" speed={1.0} />
      </Layer>
    </>
  )
}

/** 池。おく の 水 → (子ども) → てまえの 水 の じゅんに 描く */
function PoolBack({ t }: SceneProps) {
  const sway = wave(t, 1.4) * 0.6
  return (
    <>
      <path d="M47 68 L80 66 L80 88 L47 88 Z" fill={WATER_DEEP} />
      <path d={`M47 ${69 + sway} L80 ${67 - sway} L80 74 L47 74 Z`} fill={WATER} opacity="0.8" />
    </>
  )
}

function PoolFront({ t, shower }: { readonly t: number; readonly shower: number }) {
  const s = wave(t, 1.1) * 0.7
  const ripple = 1 + shower * 0.5
  return (
    <>
      <path d={`M46.5 ${75 + s} Q54 ${73.4 - s} 62 ${75 + s} T80.5 ${75 + s} L80.5 88 L46.5 88 Z`} fill={WATER} opacity="0.62" />
      <path d={`M49 ${79 - s} q4 -1 8 0 M66 ${81 + s} q5 -1.2 9 0`} fill="none" stroke={WATER_LIGHT} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      {shower > 0 && (
        <ellipse cx={KID_X} cy="78" rx={9 * ripple} ry={1.8 * ripple} fill="none" stroke={WATER_LIGHT} strokeWidth="1" opacity={0.7 * shower * (1 - ((t * 1.6) % 1) * 0.6)} />
      )}
    </>
  )
}

/** 池の ふち(8〜10画目の 岩)。8・9画目は うしろ、10画目 は てまえ */
function PoolRimBack({ t }: SceneProps) {
  const sheet = span(t, 0.9, 1.5)
  return (
    <>
      <Bone char={CHAR} n={9} color={PALETTE.rockDark} width={4.2} />
      <Bone char={CHAR} n={8} color={PALETTE.rock} width={5.2} />
      <Bone char={CHAR} n={8} color={PALETTE.rockLight} width={1.6} from={0} to={0.9} />
      {/* たきの 水が ふちを こえて 池へ おちる */}
      <g opacity={sheet}>
        <path d="M52 64 L72 63 L72 75 L52 75 Z" fill={WATER} opacity="0.85" />
        <Streak t={t} d="M56 64 L56 75" speed={1.4} />
        <Streak t={t} d="M62 64 L62 75" speed={1.2} />
        <Streak t={t} d="M68 64 L68 75" speed={1.5} />
      </g>
    </>
  )
}

function PoolRimFront() {
  return <Bone char={CHAR} n={10} color={PALETTE.rockLight} width={3.6} />
}

/** 左の 岩の ねもと から ながれだす 小川(3画目) */
function Brook({ t }: SceneProps) {
  const g = span(t, 0.3, 1.2, easeOut)
  if (g <= 0) return null
  const d = 'M10.91 86.92 c1.49 0.54 2.99 0.24 3.89 -1.08 c3.46 -5.14 6.93 -11.42 10.07 -17.97'
  return (
    <>
      <path d={d} pathLength={1} fill="none" stroke={WATER} strokeWidth="4.2" strokeLinecap="round" strokeDasharray={`${g} 2`} strokeDashoffset={g - 1} />
      <path d={d} pathLength={1} fill="none" stroke={WATER_LIGHT} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="0.08 0.2" strokeDashoffset={t * 0.45} opacity={0.8 * g} />
    </>
  )
}

/** 風に のって ただよう 水の しぶき(1・2画目)。ゆらゆら */
function Spray({ t }: SceneProps) {
  const drops: readonly (readonly [number, number, number, number])[] = [
    [23, 20, 0.9, 0],
    [18, 41, 1.1, 1.4],
  ]
  return (
    <>
      {drops.map(([x, y, appear, phase]) => {
        const a = span(t, appear, appear + 0.6, backOut)
        if (a <= 0) return null
        const bob = wave(t + phase, 2.2) * 1.4
        const sx = Math.max(0, a)
        return (
          <g key={x} transform={`translate(${x + wave(t + phase, 3) * 0.8} ${y + bob}) rotate(-38) scale(${sx})`}>
            <path d="M0 -4.6 Q4 0.4 0 3.6 Q-4 0.4 0 -4.6 Z" fill={WATER} />
            <path d="M-1.2 -0.4 Q-1.2 1.6 0.6 2" fill="none" stroke={WATER_LIGHT} strokeWidth="0.8" strokeLinecap="round" />
          </g>
        )
      })}
    </>
  )
}

/** 子どもの あたまに ふってくる 水(あたまの うえ から) と はねる しぶき */
function Shower({ t, headTop }: { readonly t: number; readonly headTop: number }) {
  const on = span(t, SHOWER, SHOWER + 0.35) * (1 - span(t, INK - 0.5, INK - 0.1))
  if (on <= 0) return null
  const dots = [0, 1, 2, 3, 4, 5, 6, 7]
  return (
    <>
      <g opacity={0.7 * on}>
        <path d={`M59.4 20 L64.6 20 L65.6 ${headTop + 1} Q62 ${headTop - 1} 58.4 ${headTop + 1} Z`} fill={WATER_LIGHT} />
        <Streak t={t} d={`M62 20 L62 ${headTop}`} speed={1.6} width={1.2} />
      </g>
      <g opacity={on} fill={WATER_LIGHT}>
        {dots.map((i) => {
          const side = i % 2 === 0 ? -1 : 1
          const p = (((t - SHOWER) * 1.5 + i * 0.29) % 1 + 1) % 1
          const x = KID_X + side * (6 + p * (9 + (i % 3) * 3))
          const y = headTop + 6 + (i % 3) * 3 + p * 26 - Math.sin(p * Math.PI) * 14
          return <circle key={i} cx={x} cy={y} r={Math.max(0, 1.1 - p * 0.5)} opacity={Math.sin(p * Math.PI)} />
        })}
      </g>
    </>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK, end: STOP, build: 'child', height: KID_HEIGHT, step: 14, armSwing: 14 })
  const turn = turnAround(t, STOP, 'right', 'front')
  const down: PersonPose['rightArm'] = { swing: 6, bend: 6 }
  // うでを あげて よろこぶ。たきの 水が 落ちる とちゅう は 手で うける しぐさ
  const reach = span(t, SHOWER - 0.4, SHOWER + 0.2, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.4, backOut)
  const lower = span(t, CHEER + 1.0, CHEER + 1.4)
  const shake = wave(t, 0.3) * 6 * during(t, SHOWER + 0.2, CHEER, 0.2)
  // 左右で ふるえを はんたいに する
  const arm = (sign: number) => {
    const cup = { swing: 70 + sign * shake, bend: 60 }
    const up = { swing: 128 + sign * shake, bend: 22 }
    return mixLimb(mixLimb(down, cup, reach), up, Math.min(1, cheer) * (1 - lower))
  }
  const rest: PersonPose = { leftArm: arm(1), rightArm: arm(-1), head: 0 }
  const pose = t < STOP ? { ...walking.pose, torso: 5, head: 6 } : rest
  const face = t < STOP ? 'worried' : t < SHOWER ? 'surprised' : t < CHEER ? 'strain' : t < CHEER + 1.3 ? 'joy' : 'smile'
  const hop = t >= CHEER && t < CHEER + 1.2 ? Math.abs(wave(t, 0.5)) * 3 * (1 - span(t, CHEER + 0.8, CHEER + 1.2)) : 0
  const gazeY = t >= STOP && t < CHEER ? -mix(t, STOP, STOP + 0.3, 0, 0.9) : 0
  return { ...walking, ...(t < STOP ? {} : turn), y: KID_Y, pose, face, lift: hop, gazeY } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const head = rig.world.head
  const headTop = head[1] - rig.body.headR * rig.scale
  const shower = span(t, SHOWER, SHOWER + 0.5) * (1 - span(t, INK - 0.4, INK))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} />
        <Cliff t={t} />
        <Fall t={t} />
        {/* 岩の ふもと の くさち */}
        <rect x="-1" y="66.5" width="111" height="44" fill={PALETTE.grass} />
        <path d="M-1 66.5 Q20 64.8 40 66.5 T80 66 T110 66.5 L110 70 L-1 70 Z" fill="#aedc92" />
        <Brook t={t} />
        <Layer opacity={span(t, 0.3, 0.9)}>
          <PoolBack t={t} />
          <PoolRimBack t={t} />
        </Layer>
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={{ ...LOOKS.boy, hat: 'straw' }} />
        </Layer>
        <Layer opacity={span(t, 0.3, 0.9)}>
          <PoolFront t={t} shower={shower} />
          <PoolRimFront />
        </Layer>
        <Shower t={t} headTop={headTop} />
        <Spray t={t} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 4} show={during(t, WALK + 0.2, STOP + 0.4, 0.2)} />
        <Hearts t={t} x={head[0] + 11} y={head[1] - 6} show={during(t, CHEER + 0.2, INK - 0.3, 0.25)} />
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
    { at: 0, label: 'たにの 岩から 水が ながれおちる', sound: 'pop' },
    { at: WALK, label: 'あつくて あせだくの 子どもが あるいてくる' },
    { at: STOP, label: '池に はいって、たきを 見上げる', sound: 'pop' },
    { at: SHOWER, label: 'あたまから ざぶん! つめたい!' },
    { at: CHEER, label: 'きもちいい! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '浴 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
