/*
 * 就(つく): えらばれた 子が、高い 台に のぼって、会長に つく。
 *
 * ほね(画と絵の対応)  ※ 京 = 高い 台(ぶたい)、尤 = えらばれた 子が のぼっていく ところ
 *   1画目(丶)    … 台の てっぺんに 立てた はたざお
 *   2画目(一)    … 台の うしろに わたした 大きな まく(バナー)
 *   3・4・5画目  … まくの 下の 名ふだの わく(口)
 *   6・7・8画目  … 台を ささえる 中の はしら と、はすかいの すじかい
 *   9画目(一)    … (絵の 線は とくに 作らない。字の画は <Ink> が書く)
 *   10画目(ノ)   … 台へ のぼる かいだんの ななめの ライン(のぼっていく 子の みち)
 *   11・12画目   … (同じく <Ink> が書く)
 *
 * ながれ
 *   台が たつ → 下で クラスの みんなが 手を あげて 子を えらぶ(はっ とする子)
 *   → みんなの はくしゅ。子は てれながら かいだんを のぼる(ちょっと きんちょう)
 *   → 台の うえで みんなの ほうを むいて、りょうてを あげて 大よろこび(会長に つく)
 *   → ほね が ひかって、絵が うすくなり、字「就」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, turnAround, walk, type Expression, type LimbAngles } from '../sceneFigures'

const CHAR = '就'

/** くぎり の時間(秒) */
const VOTE = 1.1
const NOTICE = 2.0
const CLAP = 2.7
const TURN = 3.0
const WALK = 3.3
const TOP = 6.2
const CHEER = 6.5
const INK = 7.5
const DONE = 10.3
const DURATION = 11.2

const GROUND = 96
/** 台の ゆか の たかさ(子の 足もと) */
const DECK = 56.4
/** かいだんの 1だんの たかさ と はば(だん は 3つ + ゆか) */
const RISE = (GROUND - DECK) / 4
const RUN = 6
/** かいだんの いちばん したの さかい x(ここから 上がりはじめる) */
const STAIR_FOOT = 70
/** 子の あるく はば: むらの みんな の すぐ よこ から 台の 上まで */
const KID_FROM = 77
const KID_TOP = 40
const KID_HEIGHT = 48

const WOOD = '#b9854f'
const WOOD_DARK = '#8c5b3c'
const BANNER = '#e0574a'
const BOARD = '#fff1d6'

/** 子の 足もとの たかさ。かいだんの 1だん ごとに ふわっと 上がる */
function footHeight(x: number): number {
  let up = 0
  for (let k = 0; k < 4; k += 1) {
    const edge = STAIR_FOOT - RUN * k
    up += RISE * easeInOut(Math.min(1, Math.max(0, (edge + 1.8 - x) / 3.6)))
  }
  return up
}

/** 高い 台。ゆか・はしら・かいだん・まく・名ふだ・はたざお */
function Stage({ t }: SceneProps) {
  const post = span(t, 0.1, 0.65, backOut)
  const deck = span(t, 0.35, 0.8, backOut)
  const stairs = span(t, 0.5, 0.95, backOut)
  const banner = span(t, 0.6, 1.1, backOut)
  const steps = [0, 1, 2].map((k) => {
    // 下の だんから 3つ。だん は ゆか まで うまっている(まんなかが からっぽに ならない)
    const left = STAIR_FOOT - RUN * (k + 1)
    const top = GROUND - RISE * (k + 1)
    return (
      <g key={k}>
        <rect x={left} y={top} width={RUN + 0.3} height={GROUND - top} rx="0.8" fill={WOOD} />
        <rect x={left} y={top} width={RUN} height="1.8" rx="0.8" fill="#e2b57a" />
        <rect x={left} y={top + 1.8} width={RUN} height="0.7" fill={WOOD_DARK} opacity="0.5" />
      </g>
    )
  })
  return (
    <>
      <ellipse cx="38" cy="97.4" rx={34 * post} ry="2.6" fill="#000000" opacity="0.1" />
      {/* うしろの まく と 名ふだ */}
      <Layer scaleX={banner} origin={[32, 28]} opacity={banner}>
        <Bone char={CHAR} n={2} color={BANNER} width={7} />
        <Bone char={CHAR} n={2} color="#f2b632" width={1.2} />
        <rect x="19.5" y="40.5" width="26.5" height="16.4" rx="1.4" fill={BOARD} stroke={WOOD_DARK} strokeWidth="2" />
      </Layer>
      {/* はたざお(さきに 金の たま) */}
      <Layer scaleY={banner} origin={[32, 28]}>
        <Bone char={CHAR} n={1} color={WOOD_DARK} width={1.7} />
        <circle cx="31" cy="10.6" r="2.3" fill="#f2b632" />
      </Layer>
      {/* 台の あし: 左右の はしら と、中の はしら、すじかい */}
      <Layer scaleY={post} origin={[30, GROUND]}>
        <rect x="12.6" y="58" width="3.6" height={GROUND - 58} fill={WOOD_DARK} />
        <rect x="47" y="58" width="3.6" height={GROUND - 58} fill={WOOD_DARK} />
        <Bone char={CHAR} n={6} color={WOOD} width={3.2} to={0.78} />
        <Bone char={CHAR} n={7} color={WOOD} width={2.6} />
        <Bone char={CHAR} n={8} color={WOOD} width={2.6} />
      </Layer>
      <Layer scaleX={deck} origin={[31, DECK]} opacity={deck}>
        <rect x="9" y={DECK} width="44" height="5" rx="1.2" fill={WOOD} />
        <rect x="9" y={DECK + 3.4} width="44" height="1.6" rx="0.8" fill={WOOD_DARK} opacity="0.6" />
      </Layer>
      {/* かいだん: だん を 3つ おいて、ゆか へ つなぐ */}
      <Layer scale={stairs} origin={[62, GROUND]}>
        {steps}
      </Layer>
    </>
  )
}

/** 子の ようす(場所・向き・ポーズ・顔)を 時刻から きめる */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_FROM, to: KID_TOP, start: WALK, end: TOP, build: 'teen', height: KID_HEIGHT, armSwing: 16 })
  const baseHang: LimbAngles = { swing: 4, bend: 8 }
  if (t < WALK) {
    // 下で まっている: 正面で きんちょう → えらばれて はっ → てれて もじもじ → 台の ほうへ むく
    const nervous = t < NOTICE ? 'worried' : t < CLAP ? 'surprised' : 'smile'
    const turn = turnAround(t, TURN, 'front', 'left')
    const shy = span(t, CLAP, TURN, easeOut)
    const face: Expression = nervous
    const pose = { leftArm: mixLimb(baseHang, { swing: 28, bend: 60 }, shy * (1 - span(t, TURN, WALK))), rightArm: mixLimb(baseHang, { swing: 28, bend: 60 }, shy * (1 - span(t, TURN, WALK))) }
    return { ...walking, ...turn, y: GROUND, pose, face, lift: 0 }
  }
  if (t < TOP) {
    // のぼる とちゅう: ちょっと きんちょう して、てっぺんが ちかづくと にっこり
    const face: Expression = t < TOP - 1 ? 'worried' : 'smile'
    return { ...walking, y: GROUND - footHeight(walking.x), face, lift: 0 }
  }
  // 台の うえ: みんなの ほうを むいて、りょうてを あげて 大よろこび
  const turn = turnAround(t, TOP + 0.05, 'left', 'front')
  const up = span(t, CHEER, CHEER + 0.5, backOut)
  const cheer = wave(t - CHEER, 0.5)
  const hop = Math.abs(wave(t - CHEER, 0.7)) * 1.8 * during(t, CHEER + 0.3, INK + 0.4, 0.2)
  const right = mixLimb(baseHang, { swing: 152 + cheer * 8, bend: 12 }, up)
  const left = mixLimb(baseHang, { swing: 152 - cheer * 8, bend: 12 }, up)
  return { ...walking, ...turn, y: DECK, pose: { rightArm: right, leftArm: left, head: -4 * up }, face: (t < CHEER ? 'smile' : 'joy') as Expression, lift: hop }
}

/** クラスの みんな。台の ほうを むいて、手を あげて(えらぶ)→ はくしゅ */
const MATES = [
  { x: 90, height: 41, look: { ...LOOKS.girl, top: '#6cc7a0' }, delay: 0 },
  { x: 101.5, height: 38, look: { ...LOOKS.boy, top: '#f2b632' }, delay: 0.2 },
] as const

function Mates({ t }: SceneProps) {
  return (
    <>
      {MATES.map((m) => {
        const appear = span(t, 0.5 + m.delay, 0.9 + m.delay, backOut)
        if (appear <= 0) return null
        const raise = span(t, VOTE + m.delay, VOTE + m.delay + 0.35, easeOut) * (1 - span(t, CLAP - 0.15, CLAP + 0.15))
        const clapping = span(t, CLAP, CLAP + 0.2)
        // はくしゅ: りょうてを むねの まえで 合わせて ひらく
        const beat = (wave(t - CLAP, 0.34) + 1) / 2
        const hands: LimbAngles = { swing: 48, bend: 78 + beat * 10 }
        const hang: LimbAngles = { swing: 4, bend: 8 }
        const raised: LimbAngles = { swing: 165, bend: 8 }
        const rightArm = mixLimb(mixLimb(hang, raised, raise), hands, clapping)
        const leftArm = mixLimb(hang, { swing: 44 + beat * 6, bend: 82 }, clapping)
        const face: Expression = t < VOTE ? 'normal' : 'smile'
        const hop = Math.abs(wave(t - TOP, 0.6)) * 1.4 * during(t, CHEER, INK + 0.2, 0.2)
        return (
          <Layer key={m.x} scale={appear} origin={[m.x, GROUND]}>
            <Person x={m.x} y={GROUND} facing="left" build="child" height={m.height} look={m.look} face={face} lift={hop} pose={{ rightArm, leftArm }} />
          </Layer>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: 'teen', height: KID_HEIGHT })
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const kidAppear = span(t, 0.4, 0.8, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[6, 30, 66, 90]} />
        <Stage t={t} />
        <Mates t={t} />
        <Layer scale={kidAppear} origin={[KID_FROM, GROUND]}>
          <Person {...kid} build="teen" height={KID_HEIGHT} look={LOOKS.studentGirl} />
        </Layer>
        <Notice x={head[0] + 7} y={head[1] - 11} r={4} show={during(t, NOTICE, CLAP, 0.15)} dir={1} />
        <Hearts t={t} x={head[0] + 11} y={head[1] - 9} show={during(t, CHEER + 0.3, INK + 0.3, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '高い 台が たつ', sound: 'pop' },
    { at: VOTE, label: 'みんなが 手を あげて、子を えらぶ' },
    { at: NOTICE, label: '「えっ、わたし?」', sound: 'pop' },
    { at: CLAP, label: 'はくしゅ' },
    { at: WALK, label: 'てれながら 台へ のぼる' },
    { at: CHEER, label: '台の 上で 大よろこび。会長に つく', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '就 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
