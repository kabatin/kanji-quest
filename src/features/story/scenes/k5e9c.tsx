/*
 * 府(やくしょ・くら): やくにんさんが、だいじな はこを、やねの ある くらに しまう。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)  … くらの やねの てっぺんに たつ、かざり の ぼう
 *   2画目(一)  … くらの やねの ひさし(やねの した の よこ線)
 *   3画目(ノ)  … くらの ひだりの かべ(すそが ひろがる)
 *               ──── ここまでが 广(やね)
 *   4画目(ノ)  … やくにんさんが うしろへ ひいた うで
 *   5画目(丨)  … やくにんさんの どう と あし
 *   6画目(一)  … はこを たなへ のせる まえへ のばした うで(たなの いたと おなじ たかさ)
 *   7画目(亅)  … たなを ささえる はしら
 *   8画目(丶)  … たなから さがる ふだ(つけふだ)
 *               ──── 4〜8画目が 付(つける)
 *
 * ながれ
 *   くらが たつ → あめ の なか、やくにんさんが こまった かおで はこを かかえて あるいてくる
 *   → くらの なかで たなの まえに たつ → はこを そっと たなへ のせる(うでが 6画目に のびる)
 *   → あめが やんで、ほっと ひといき → ほね が ひかって、絵が うすくなり、字「府」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Crate, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, Rain, Sigh, TiledRoof, walk, type Expression, type Limb, type Placement } from '../sceneFigures'

const CHAR = '府'

/** くぎり の時間(秒) */
const WALK = 0.9
const ARRIVE = 3.6
/** はこを たなへ のせはじめる */
const PUT = 4.3
const PUT_END = 5.4
/** ほっと ひといき */
const RELIEF = 5.6
const INK = 6.6
const DONE = 9.5
const DURATION = 10.3

const GROUND = 96
/** やくにんさん(こし)の x。どう と あし が 5画目に のる */
const OFFICIAL_X = 38.8
const HEIGHT = 58
/** はこの いちばん おわりの いち(たなの いたの 上) */
const SHELF_BOX: readonly [number, number] = [61, 47.2]
const BOX_WIDTH = 11
/** はこを おいたときの 手先(6画目の 高さ) */
const PUT_HAND: readonly [number, number] = [58, 49.6]

const WALL = '#e6d6b2'
const WALL_SHADE = '#cdb98f'
const FLOOR = '#a98d68'
const WOOD = PALETTE.bark

/** くら。やね・かべ・たな・はしら・ふだ。できあがるまで ぽん と そろう */
function Kura({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  const roofDrop = span(t, 0.35, 0.95, backOut)
  // ふだ は はこが おかれた あと、ゆれて とまる
  const tagSway = Math.sin((t - PUT_END) * 7) * 16 * Math.exp(-(t - PUT_END) * 1.4) * (t > PUT_END ? 1 : 0)
  return (
    <>
      <ellipse cx="52" cy="98" rx={50 * rise} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[54, 98]}>
        {/* おくの かべ: ひだりの 線 は 3画目に そって すそが ひろがる */}
        <path d="M24.2 25 L93 25 L93 98 L5 98 L10 86.5 L14.6 79 L18.1 71 L20.8 62.6 L22.8 54.1 L24.1 45.4 L25.1 36.7 Z" fill={WALL} />
        <path d="M24.2 25 L93 25 L93 40 L25 40 Z" fill={WALL_SHADE} opacity="0.7" />
        <rect x="6" y="92" width="87" height="6" fill={FLOOR} />
        <Bone char={CHAR} n={3} color={PALETTE.pillarDark} width={4} />
        <rect x="94" y="25" width="4" height="73" fill={PALETTE.pillarDark} />
        {/* たな: いた(6画目)・はしら(7画目) */}
        <Bone char={CHAR} n={7} color={WOOD} width={3.4} />
        <Bone char={CHAR} n={6} color={WOOD} width={3} />
        <rect x="45" y="52.2" width="53" height="1.4" fill={PALETTE.barkDark} opacity="0.5" />
        <Crate x={89} y={92.2} width={10} />
        <Crate x={90.4} y={84.6} width={7} />
      </Layer>
      {/* 8画目: たなから さがる つけふだ */}
      <Layer rotate={tagSway} origin={[57.6, 53.5]} opacity={rise}>
        <path d="M57.6 53.5 L58.4 66" stroke="#8a7a60" strokeWidth="0.6" fill="none" />
        <g transform="translate(60.2 71) rotate(-35)">
          <rect x="-2.8" y="-4.2" width="5.6" height="8.4" rx="1" fill="#f4ecd0" stroke="#c9b07a" strokeWidth="0.6" />
          <circle cx="0" cy="-2.6" r="0.7" fill="#c9b07a" />
          <path d="M-1.4 0 H1.4 M-1.4 2 H1.4" stroke="#c9b07a" strokeWidth="0.5" />
        </g>
      </Layer>
      {/* やね(1・2画目): うえから ぽん と のる */}
      <Layer y={-(1 - roofDrop) * 22} opacity={span(t, 0.35, 0.6)}>
        <TiledRoof x={54} y={25.5} width={98} height={14} />
        <Bone char={CHAR} n={1} color={PALETTE.pillarDark} width={3.2} />
        <circle cx="52.3" cy="11.4" r="3" fill={PALETTE.pillar} />
        <Bone char={CHAR} n={2} color={PALETTE.pillarDark} width={1.6} from={0.04} to={0.0} />
      </Layer>
    </>
  )
}

/** やくにんさん の 場所と かっこう。はこは「かかえる → たなへ」 */
function officialAt(t: number): { readonly place: Placement; readonly face: Expression; readonly box: readonly [number, number]; readonly gaze: number } {
  const w = { ...walk(t, { from: -24, to: OFFICIAL_X, start: WALK, end: ARRIVE, build: 'adult', height: HEIGHT, armSwing: 8 }), y: GROUND }
  const hold = holdPose(w, 'chest', BOX_WIDTH)
  const put = span(t, PUT, PUT_END, easeInOut)
  const release = span(t, PUT + 0.7, PUT_END + 0.3, easeOut)
  const box: readonly [number, number] = [mix(put, 0, 1, hold.at[0], SHELF_BOX[0]), mix(put, 0, 1, hold.at[1], SHELF_BOX[1])]
  const rest: Limb = { swing: 5, bend: 8 }
  // てまえ(ひだり)の うで: はこを もつ → たなの いたの 高さまで のばす
  const near = mixLimb(hold.pose.leftArm ?? rest, { to: PUT_HAND }, put)
  // むこう(みぎ)の うで: はこを はなしたら うしろへ ひく(4画目の むき)
  const far = mixLimb(hold.pose.rightArm ?? rest, { swing: -42, bend: 4 }, release)
  const walking = t < ARRIVE
  const place: Placement = {
    ...w,
    y: GROUND,
    pose: { ...w.pose, leftArm: near, rightArm: far, torso: walking ? 6 : 6 - put * 3, head: walking ? 7 : 2 - release * 2 },
  }
  const face: Expression = walking ? 'worried' : t < RELIEF ? 'normal' : 'joy'
  // くらの なかへ はいる ころ、たなを 見あげる
  return { place, face, box, gaze: 0 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const official = officialAt(t)
  const rain = span(t, 0.3, 1.2) * (1 - span(t, RELIEF - 0.3, RELIEF + 0.7))
  const head = personRig(official.place).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={rain} sun={[98, 12]} clouds={[[-4, 40, 1], [70, 20, 0.8]]} />
        <Rain t={t} amount={rain} ground={98} />
        <Kura t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person
            {...official.place}
            build="adult"
            height={HEIGHT}
            look={LOOKS.man}
            face={official.face}
            held={<Crate x={official.box[0]} y={official.box[1]} width={BOX_WIDTH} color="#b86f4e" />}
          />
          <Sigh x={head[0] - 4} y={head[1] + 3} p={span(t, RELIEF, RELIEF + 0.9, easeOut)} show={during(t, RELIEF, RELIEF + 0.9, 0.2)} dir={-1} />
          <g opacity={during(t, WALK + 0.2, ARRIVE, 0.3)}>
            <path d={`M${head[0] - 3 + wave(t, 0.5) * 0.4} ${head[1] - 12} q-1 2 0 3.2 q1 -1.2 0 -3.2`} fill="#7cc4f2" />
          </g>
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
    { at: 0, label: 'やねの ある くらが たつ', sound: 'pop' },
    { at: WALK, label: 'あめの なか、やくにんさんが はこを かかえて くる' },
    { at: PUT, label: 'だいじな はこを たなへ のせる', sound: 'pop' },
    { at: RELIEF, label: 'あめが やんで、ほっと ひといき' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '府 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
