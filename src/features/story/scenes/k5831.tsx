/*
 * 報(ほう): かけっこで いちばん! この うれしい しらせを、はしって おかあさんに つたえに いく。
 *
 * ほね(画と絵の対応)  ※ 字には「だいたい」重なる くらい
 *   左がわ 幸(しあわせ) … ゴールの ポール と テープ、かけっこで いちばんに なった しあわせな 男の子
 *   右がわ 𠬝(ふく)     … 男の子の しらせを うけとる おかあさん と おうち(ひとが ひとに つたえる)
 *
 * ながれ
 *   ゴールの ポールと テープが たつ → 男の子と ライバルが どきどき ならんで はしりだす
 *   → 男の子が いちばんで テープを ぷつん! 「やったー!」(紙ふぶき)
 *   → 「おかあさんに おしえなきゃ!」 くるっと むきを変えて、おうちへ いそいで はしる
 *   → おかあさんが はっと 気づいて、りょううでを ひろげて むかえる(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「報」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, GoalPole, GoalTape, HANG_ARM, Hearts, House, LOOKS, mixLimb, Notice, Path, Person, run, runDepth, Sweat, turnAround, type DepthRunPlan } from '../sceneFigures'

const CHAR = '報'

/** くぎり の時間(秒) */
const GO = 1.3
const BREAK = 3.2
const TURN = 4.2
const RUN_START = 4.5
const ARRIVE = 6.4
const INK = 7.4
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const TRACK = '#d9a07c'
const TAPE = '#ff5d73'

/** ゴール: ポール2本 の x、あしもと、てっぺん、テープ の たかさ(男の子の むね) */
const POLE_XS = [8, 50] as const
const POLE_BASE = 98
const POLE_TOP = 60
const TAPE_Y = 74
const GOAL_X = 29

/** おうち と おかあさん の 場所 */
const HOUSE_X = 90
const MOM_X = 81
const KID_STOP_X = 56

const BOY_LOOK = { ...LOOKS.boy, top: '#ff9a3c', bottom: '#3e5c86', sleeves: 'short' } as const
const RIVAL_LOOK = { ...LOOKS.boy, hair: '#3a2a22', top: '#4f9be0', bottom: '#34507a', sleeves: 'short' } as const
const MOM_LOOK = { ...LOOKS.girl, hairStyle: 'bun' } as const

/** 男の子: おくから てまえの ゴールへ。ライバルは すこし おくれて、ゴールの てまえで とまる */
const BOY_RUN: DepthRunPlan = { from: [GOAL_X - 1, 78], to: [GOAL_X, GROUND], start: GO, end: BREAK, height: 30, toHeight: 44, stride: 24 }
const RIVAL_RUN: DepthRunPlan = { from: [GOAL_X - 10, 78], to: [GOAL_X - 11, 90], start: GO, end: BREAK + 0.4, height: 29, toHeight: 41, stride: 21 }

/** かけっこの みち と スタート の 白い線、ゴールの しろくろ もよう */
function Track() {
  return (
    <>
      <Path near={[GOAL_X, 106, 46]} far={[GOAL_X, 70, 20]} color={TRACK} />
      <path d={`M${GOAL_X - 9} 77.5 L${GOAL_X + 9} 77.5`} stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
      {Array.from({ length: 10 }, (_, i) =>
        [0, 1].map((row) => <rect key={`${i}-${row}`} x={GOAL_X - 21 + i * 4.2} y={97 + row * 1.6} width="4.2" height="1.6" fill={(i + row) % 2 === 0 ? '#3a3a3a' : '#ffffff'} />),
      )}
    </>
  )
}

/** ゴールの ポール と テープ。テープは 男の子の むねで のびて、BREAK で ぷつん と きれる */
function Goal({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.7)
  const show = span(t, 0.35, 0.8)
  const pull = span(t, BREAK - 0.5, BREAK, easeOut)
  const a: readonly [number, number] = [POLE_XS[0], TAPE_Y]
  const b: readonly [number, number] = [POLE_XS[1], TAPE_Y]
  return (
    <>
      {POLE_XS.map((x) => (
        <GoalPole key={x} x={x} base={POLE_BASE} top={POLE_TOP} grow={rise} width={2.4} />
      ))}
      {t < BREAK ? <GoalTape a={a} b={b} pull={[0, 3 * pull]} show={show} width={2.2} /> : <GoalTape a={a} b={b} cut={span(t, BREAK, BREAK + 0.5, easeOut)} width={2.2} />}
    </>
  )
}

/** ゴールの しゅんかんの 紙ふぶき */
function Confetti({ t }: SceneProps) {
  const p = t - BREAK
  if (p <= 0 || p > 1.6) return null
  const pieces = [
    { vx: -16, vy: -22, spin: 300, color: TAPE },
    { vx: -8, vy: -28, spin: -240, color: '#ffd24a' },
    { vx: 0, vy: -30, spin: 200, color: '#7cc4f2' },
    { vx: 8, vy: -26, spin: -320, color: TAPE },
    { vx: 16, vy: -22, spin: 260, color: '#8bd69a' },
  ]
  return (
    <g opacity={1 - span(p, 1.0, 1.6)}>
      {pieces.map((piece, i) => (
        <rect key={i} x="-1.4" y="-0.8" width="2.8" height="1.6" rx="0.4" fill={piece.color} transform={`translate(${GOAL_X + piece.vx * p} ${52 + piece.vy * p + 22 * p * p}) rotate(${piece.spin * p})`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const appear = span(t, 0.5, 0.8)

  /* 男の子: はしって ゴール → よろこぶ → むきを かえて おうちへ はしる → おかあさんの まえで ばんざい */
  const depthRun = runDepth(t, BOY_RUN)
  const sideRun = run(t, { from: GOAL_X, to: KID_STOP_X, start: RUN_START, end: ARRIVE, build: 'child', height: 44 })
  const turn = turnAround(t, TURN, 'front', 'right')
  const joy = span(t, BREAK + 0.1, BREAK + 0.6, backOut)
  const hop = Math.sin(span(t, BREAK + 0.1, BREAK + 0.7) * Math.PI) * 3
  const spread = { swing: 95, bend: 4 }
  const cheer = { leftArm: mixLimb(HANG_ARM, spread, joy), rightArm: mixLimb(HANG_ARM, spread, joy) }
  const arrived = t >= ARRIVE
  const banzai = span(t, ARRIVE, ARRIVE + 0.35, backOut)
  const bounce = arrived ? Math.abs(wave(t - ARRIVE, 0.6)) * 2.2 * span(t, ARRIVE + 0.3, ARRIVE + 0.5) : 0
  const boyBase = t < TURN ? depthRun : t < RUN_START ? { ...depthRun, ...turn } : sideRun
  const boyPose = t < BREAK ? depthRun.pose : t < RUN_START ? (t < TURN ? cheer : {}) : arrived ? { head: -8, leftArm: mixLimb(HANG_ARM, { swing: 150, bend: 10 }, banzai), rightArm: mixLimb(HANG_ARM, { swing: 150, bend: 10 }, banzai) } : sideRun.pose
  const boyFace = t < GO ? 'worried' : t < BREAK ? 'strain' : t < RUN_START ? 'joy' : arrived ? 'joy' : 'smile'
  const boyLift = t < BREAK ? depthRun.lift : t < TURN ? hop : t < RUN_START ? 0 : arrived ? bounce : sideRun.lift
  const boyY = t < BREAK ? depthRun.y : GROUND

  const rival = runDepth(t, RIVAL_RUN)
  const rivalSad = t >= BREAK + 0.3

  /* おかあさん: れんしゅう を ながめて いる → 男の子に 気づく → ひろげた うでで むかえる */
  const noticed = span(t, RUN_START + 0.2, RUN_START + 0.6, backOut)
  const welcome = span(t, ARRIVE - 0.3, ARRIVE + 0.2, backOut)
  const momFace = t < RUN_START + 0.2 ? (t < BREAK ? 'worried' : 'smile') : t < ARRIVE - 0.3 ? 'surprised' : 'joy'
  const momArm = mixLimb(HANG_ARM, { swing: 55, bend: 25 }, welcome)

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Track />
        <Layer opacity={span(t, 0.2, 0.7)}>
          <House x={HOUSE_X} y={98} width={26} grow={span(t, 0.2, 0.8, backOut)} wall="#f3d9a8" roof="#d9634a" />
        </Layer>
        <Layer opacity={appear}>
          <Person {...rival} look={RIVAL_LOOK} face={rivalSad ? 'sad' : t < GO ? 'worried' : 'strain'} />
        </Layer>
        <Goal t={t} />
        <Layer opacity={appear}>
          <ByDepth
            items={[
              {
                key: 'mom',
                z: GROUND,
                node: <Person x={MOM_X} y={GROUND} build="adult" height={56} facing="left" look={MOM_LOOK} face={momFace} pose={{ rightArm: momArm, leftArm: momArm }} />,
              },
              {
                key: 'boy',
                z: boyY + 0.1,
                node: <Person {...boyBase} y={boyY} lift={boyLift} look={BOY_LOOK} face={boyFace} pose={boyPose} hairSway={t > RUN_START ? wave(t, 0.36) * 8 : 0} />,
              },
            ]}
          />
        </Layer>
        <Sweat t={t} x={GOAL_X + 10} y={62} show={during(t, BREAK - 1.0, BREAK, 0.2)} />
        <Confetti t={t} />
        <Notice x={MOM_X} y={44} r={5} show={during(t, RUN_START + 0.2, RUN_START + 0.9, 0.2) * noticed} dir={-1} />
        <Hearts t={t} x={MOM_X - 3} y={34} show={during(t, ARRIVE, INK, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ゴールが たつ', sound: 'pop' },
    { at: GO, label: 'どんっ! かけっこ' },
    { at: BREAK, label: 'いちばんで ゴール!', sound: 'pop' },
    { at: RUN_START, label: 'しらせに おうちへ はしる' },
    { at: ARRIVE, label: 'おかあさんに つたえた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '報 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
