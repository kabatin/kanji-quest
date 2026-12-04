/*
 * 両(りょう): ぼうの 両はしに バケツを さげて はこぶ。
 *
 * ほね(画と絵の対応・「分けない字」なので 1つの絵として)
 *   1画目(一)    … かたに のせた ぼう(よこに 長い 1本)
 *   2画目(丨)    … 左はしの バケツの つりひも
 *   3画目(冂)    … 左右の バケツ と、それを つなぐ ぼう の 下の ひろがり
 *   4画目(丨)    … 子どもの どう と あし(まんなか)
 *   5・6画目     … 右の バケツ の なか(水の おもみ)
 *   (子どもの 体 が まんなか、ぼう が よこ、バケツ が 左右 に ならぶ ところが 「両」の 形に だいたい 重なる)
 *
 * ながれ
 *   池の 水を くんだ 2つの バケツ。子どもは 「おもたくて 1つずつしか もてない」と こまっている
 *   → 「はっ」と ぼうに きづく → しゃがんで、ぼうを かたに のせる
 *   → ぐっと 立つと、バケツが 左右 ぶん ういて、つりあう
 *   → 「かるい!」と にっこり、バケツを ゆらして あるきだす(小鳥も とんでいく)
 *   → ほね が ひかって、絵が うすくなり、字「両」が のこる
 *
 * 人は Person。しゃがむのは posture('squat')、あるきは walkDepth(てまえへ)。
 * ぼう と バケツ と ひもは 1まとまりで、人の held に わたす(ぼう は あごの 下、うでの おく)。
 * ぼう の たかさ は、人の くび の 場所(personRig)から きめる。しゃがむと ぼう も さがり、バケツは 地面で とまる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Bucket, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, Pond, posture, Question, Sweat, walkDepth, type PersonProps } from '../sceneFigures'

const CHAR = '両'

/** くぎり の時間(秒) */
const NOTICE = 1.9
const SQUAT = 2.3
const LIFT = 3.5
const HAPPY = 4.9
const WALK_FROM = 5.2
const WALK_TO = 6.9
const INK = 7.3
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const CHILD_X = 54.5
const CHILD_HEIGHT = 62
/** ぼう の 左右の はし(バケツの つりひも の x) */
const POLE_LEFT = 24
const POLE_RIGHT = 85
const BUCKET_WIDTH = 14
/** バケツ の 高さ(Bucket は はば × 0.9)と、ぼう から バケツの ふち までの ひも */
const BUCKET_HEIGHT = BUCKET_WIDTH * 0.9
const ROPE = 5
/** バケツ が 地面に おいて ある ときの ぼう の たかさ(これより 下には さがらない) */
const POLE_LOWEST = GROUND - BUCKET_HEIGHT - ROPE
/** ぼう を にぎる 手 の よこの はば(くび から) */
const GRIP = 12

const hang = { swing: 4, bend: 6 } as const

/** 人の くび の たかさ から、ぼう の たかさ を きめる(かたの すぐ 上) */
function poleHeight(neckY: number): number {
  return Math.min(neckY + 2, POLE_LOWEST)
}

/** ぼう・ひも・バケツ。バケツは 地面で とまり、ういた ときは ゆれる */
function Carrier({ poleY, sway, pop }: { readonly poleY: number; readonly sway: number; readonly pop: number }) {
  const bucketY = Math.min(poleY + ROPE + BUCKET_HEIGHT / 2, GROUND - BUCKET_HEIGHT / 2)
  const ends = [POLE_LEFT, POLE_RIGHT] as const
  return (
    <g>
      {/* おもみで、はしが 少し たれる ぼう */}
      <path d={`M${POLE_LEFT - 4} ${poleY + 1.4} Q${CHILD_X} ${poleY - 1.4} ${POLE_RIGHT + 4} ${poleY + 1.4}`} fill="none" stroke={PALETTE.barkDark} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${POLE_LEFT - 4} ${poleY + 0.7} Q${CHILD_X} ${poleY - 2.1} ${POLE_RIGHT + 4} ${poleY + 0.7}`} fill="none" stroke={PALETTE.bark} strokeWidth="1.8" strokeLinecap="round" />
      {ends.map((x) => {
        const dx = sway * (x === POLE_LEFT ? 1 : 1)
        return (
          <g key={x}>
            <Layer scale={pop} origin={[x, GROUND]}>
              <path d={`M${x} ${poleY + 1}  L${x + dx} ${bucketY - BUCKET_HEIGHT / 2 - 3.2}`} stroke={PALETTE.rockDark} strokeWidth="0.8" strokeLinecap="round" />
              <Bucket x={x + dx} y={bucketY} width={BUCKET_WIDTH} water />
            </Layer>
          </g>
        )
      })}
    </g>
  )
}

/** 子どもの ばしょ と かっこう(ぼう と バケツ を もたせる 前の 土台) */
function childBase(t: number): PersonProps {
  const walk = walkDepth(t, { from: [CHILD_X, GROUND], to: [CHILD_X, 99.5], start: WALK_FROM, end: WALK_TO, build: 'teen', height: CHILD_HEIGHT, toHeight: 66, armSwing: 6, steps: 4 })
  // しゃがんで → ぐっと 立つ(立つとき は ゆっくり)
  const crouch = span(t, SQUAT, SQUAT + 0.9, easeInOut) * (1 - span(t, LIFT, LIFT + 1.1, easeInOut))
  const pose = mixPose(walk.pose, posture('squat', 'front'), crouch)
  const face = t < NOTICE ? 'worried' : t < NOTICE + 0.4 ? 'surprised' : t < LIFT + 1.2 ? 'strain' : t < HAPPY + 0.6 ? 'joy' : 'smile'
  return { ...walk, pose, face, look: LOOKS.girl, gazeY: t < NOTICE ? 1 : 0 }
}

function Child({ t, pop }: { readonly t: number; readonly pop: number }) {
  const base = childBase(t)
  // くび の たかさ → ぼう の たかさ → 手の ばしょ
  const neckY = personRig(base).world.neck[1]
  const grip = span(t, SQUAT + 0.6, SQUAT + 1.1)
  // かつぐ まえ は ぼう が バケツと いっしょに 地面に ある(人の うしろ)。かついだら 人の もちもの に なる
  const carried = t >= SQUAT + 0.6
  const poleY = carried ? poleHeight(neckY) : POLE_LOWEST
  const handY = poleY - 0.5
  const walking = during(t, WALK_FROM, WALK_TO + 0.3, 0.2)
  const sway = wave(t, 0.7) * 1.6 * walking
  const pose = {
    ...base.pose,
    rightArm: mixLimb(hang, { to: [CHILD_X - GRIP, handY] }, grip),
    leftArm: mixLimb(hang, { to: [CHILD_X + GRIP, handY] }, grip),
  }
  const place = { ...base, pose }
  const head = personRig(place).world.head
  return (
    <>
      {!carried && <Carrier poleY={poleY} sway={0} pop={pop} />}
      <Person {...place} held={carried ? <Carrier poleY={poleY} sway={sway} pop={pop} /> : undefined} />
      <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, 0.5, NOTICE - 0.2, 0.2)} />
      <Question x={head[0] + 9} y={head[1] - 8} t={t} show={during(t, 1.0, NOTICE, 0.2)} />
      <Notice x={head[0] + 8} y={head[1] - 7} r={5} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} />
    </>
  )
}

/** てまえへ あるく あいだ、小鳥が よこぎる */
function Songbird({ t }: SceneProps) {
  const p = span(t, WALK_FROM - 0.3, WALK_TO + 0.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={-6 + p * 122} y={14 - Math.sin(p * Math.PI) * 5} t={t} flying facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const pop = Math.max(0, span(t, 0.1, 0.8, backOut))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Pond t={t} x={20} y={80} rx={13} ry={3.6} fill={mix(t, 0, 0.7, 0, 1, easeOut)} />
        <Child t={t} pop={pop} />
        <Songbird t={t} />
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
    { at: 0, label: '池の水を くんだ バケツ。おもくて こまる', sound: 'pop' },
    { at: NOTICE, label: 'ぼうに きづく', sound: 'pop' },
    { at: SQUAT, label: 'しゃがんで、ぼうを かたに のせる' },
    { at: LIFT, label: 'ぐっと 立つと、両はしの バケツが ういた', sound: 'pop' },
    { at: WALK_FROM, label: 'かるい! バケツを さげて あるく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '両 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
