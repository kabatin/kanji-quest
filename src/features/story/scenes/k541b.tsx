/*
 * 君(きみ): 口を ひらいて、ともだちを よぶ。(クンの おと)
 *
 * ほね(画と絵の対応)
 *   5・6・7画目(口) … 男の子の 口から とんでいく「よぶ 声」の ふきだし(まるい しかくの かたち)
 *   1〜4画目(尹)   … 声が とどく 空の ひろがり。手で メガホンを つくって よぶ ほうこう。
 *                     だいたいの いち だけ 合わせる
 *
 * ながれ
 *   ともだちが さきに あるいていって しまう → 男の子は 「あれ?」と こまった かお
 *   → 大きく いきを すって、りょう手を 口に あてて「おーい!」と よぶ(声の ふきだしが とぶ)
 *   → ともだちが「はっ」と して ふりむく → あるいて もどってくる
 *   → ふたり そろって にっこり → ほね が ひかって、絵が うすくなり、字「君」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。りょう手を 口に あてるのは { to } で 手先を 点で わたす。
 * 声の ふきだし・声の すじ は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Question, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '君'

/** くぎり の時間(秒) */
const LEFT_FROM = 0.5
const LEFT_TO = 2.2
const WORRY = 2.0
const CUP = 2.5
const SHOUT = 3.3
const NOTICE = 4.1
const COME_FROM = 4.7
const COME_TO = 6.5
const INK = 7.0
const DONE = 10.2
const DURATION = 11

const GROUND = 96
const FRIEND_GROUND = 94
const KID_X = 22
const KID_HEIGHT = 50
const FRIEND_HEIGHT = 40
const FRIEND_FAR_X = 92
const FRIEND_NEAR_X = 46
/** 声の ふきだし が とどく ところ(5〜7画目の「口」の わく) */
const BUBBLE: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } = { x: 60, y: 77, w: 40, h: 25 }

type Pt = readonly [number, number]

const SOUND = '#ffd35c'
const SOUND_DARK = '#f2a93b'

/** 男の子の 体 の ばしょ(口の いち を 知る ための もと) */
const KID_BASE: PersonProps = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right', look: LOOKS.boy }

/** 口の いち(あたま の まんなか から 少し 前・下) */
function mouthPoint(): Pt {
  const rig = personRig(KID_BASE)
  const [hx, hy] = rig.world.head
  const r = rig.body.headR * rig.scale
  return [hx + r * 0.95, hy + r * 0.45]
}

/** 男の子: ともだちを みおくる → こまる → いきを すって よぶ → にっこり */
function kidAt(t: number): PersonProps {
  const [mx, my] = mouthPoint()
  const hang = { swing: 3, bend: 8 }
  // 手で メガホン: 口の すぐ よこ(口 の 下 と 上 に 少し ずらす)
  const cupR = { to: [mx - 1.2, my + 1.6] as Pt }
  const cupL = { to: [mx - 0.4, my - 1.6] as Pt }
  const cup = span(t, CUP - 0.3, CUP + 0.2, easeInOut) * (1 - span(t, SHOUT + 1.0, SHOUT + 1.5, easeInOut))
  // いきを すう(うしろへ そる)→ さけぶ(まえへ のめる)
  const breathe = mix(t, CUP, SHOUT - 0.1, 0, -7, easeInOut)
  const shout = span(t, SHOUT - 0.1, SHOUT + 0.2, easeOut)
  const torso = breathe + shout * 14 - span(t, SHOUT + 0.8, SHOUT + 1.4) * 7
  const head = mix(t, CUP, SHOUT, 0, -8, easeInOut) * (1 - span(t, SHOUT + 0.9, SHOUT + 1.4))
  const arrived = t >= COME_TO - 0.4
  const face = arrived ? 'joy' : t >= NOTICE + 0.6 ? 'smile' : t >= SHOUT - 0.1 && t < SHOUT + 1.0 ? 'joy' : t >= WORRY ? 'worried' : 'normal'
  return {
    ...KID_BASE,
    face,
    gaze: 0,
    lean: 0,
    pose: { rightArm: mixLimb(hang, cupR, cup), leftArm: mixLimb(hang, cupL, cup), torso, head },
  }
}

/** ともだち: さきに あるいていく → よばれて ふりむく → もどってくる */
function friendAt(t: number): PersonProps {
  const common = { build: 'child', height: FRIEND_HEIGHT, armSwing: 20 } as const
  const away = walk(t, { from: 58, to: FRIEND_FAR_X, start: LEFT_FROM, end: LEFT_TO, ...common })
  const back = walk(t, { from: FRIEND_FAR_X, to: FRIEND_NEAR_X, start: COME_FROM, end: COME_TO, ...common })
  const turn = turnAround(t, NOTICE + 0.15, 'right', 'left')
  const base = t < NOTICE + 0.15 ? away : { ...back, ...turn }
  const face = t >= COME_TO - 0.4 ? 'joy' : t >= NOTICE + 0.15 ? 'surprised' : 'smile'
  // とちゅうで びっくり した あいだ だけ、手を ふる(こたえて)
  const wavingHand = during(t, COME_TO - 0.1, COME_TO + 1.6, 0.15)
  const pose = t >= COME_TO - 0.1 ? { ...back.pose, rightArm: { swing: 140 + wave(t, 0.5) * 18 * wavingHand, bend: 20 } } : base.pose
  return { ...base, y: FRIEND_GROUND, look: LOOKS.girl, face, pose }
}

/** 声の ふきだし: 口から とんでいく まるい しかく(5〜7画目の「口」に のる)と、声の すじ */
function Voice({ t, mouth }: { readonly t: number; readonly mouth: Pt }) {
  const fly = span(t, SHOUT, SHOUT + 0.75, easeOut)
  const fade = 1 - span(t, NOTICE + 0.6, NOTICE + 1.1)
  if (fly <= 0 || fade <= 0) return null
  const w = Math.max(0, mix(t, SHOUT, SHOUT + 0.75, 4, BUBBLE.w, easeOut))
  const h = Math.max(0, mix(t, SHOUT, SHOUT + 0.75, 3, BUBBLE.h, easeOut))
  const cx = mouth[0] + (BUBBLE.x - mouth[0]) * fly
  const cy = mouth[1] + (BUBBLE.y - mouth[1]) * fly
  const bump = 1 + Math.sin(span(t, SHOUT + 0.75, SHOUT + 1.6) * Math.PI * 3) * 0.04 * (1 - span(t, SHOUT + 0.75, SHOUT + 1.6))
  return (
    <g opacity={fade}>
      {/* 口から ひろがる 声の すじ */}
      {[-24, 0, 24].map((deg) => {
        const a = (deg * Math.PI) / 180
        const r0 = 4 + fly * 6
        const r1 = 7 + fly * 9
        return <path key={deg} d={`M${mouth[0] + Math.cos(a) * r0} ${mouth[1] + Math.sin(a) * r0} L${mouth[0] + Math.cos(a) * r1} ${mouth[1] + Math.sin(a) * r1}`} stroke={SOUND_DARK} strokeWidth="1.1" strokeLinecap="round" opacity={1 - fly * 0.5} />
      })}
      <Layer scale={bump} origin={[cx, cy]}>
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={Math.min(w, h) * 0.3} fill={SOUND} opacity="0.55" />
        <rect x={cx - w / 2 + 2.4} y={cy - h / 2 + 2.4} width={Math.max(0, w - 4.8)} height={Math.max(0, h - 4.8)} rx={Math.min(w, h) * 0.22} fill="none" stroke={SOUND_DARK} strokeWidth="1.6" opacity={fly} />
      </Layer>
    </g>
  )
}

/** そらを とぶ 小鳥(にぎやかし)。声に おどろいて とびたつ */
function SkyBird({ t }: SceneProps) {
  const leave = span(t, SHOUT + 0.3, SHOUT + 1.6, easeInOut)
  if (leave >= 1) return null
  const perched = leave <= 0
  return <Bird x={34 + leave * 90} y={30 - leave * 22 - (perched ? 0 : Math.sin(leave * Math.PI) * 4)} t={t} flying={!perched} facing="right" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidAt(t)
  const friend = friendAt(t)
  const mouth = mouthPoint()
  const friendRig = personRig(friend)
  const [fx, fy] = friendRig.world.head
  const fr = friendRig.body.headR * friendRig.scale
  const kidRig = personRig(kid)
  const [kx, ky] = kidRig.world.head
  const kr = kidRig.body.headR * kidRig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const appear = span(t, 0.1, 0.5, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flower x={8} y={98} grow={span(t, 0, 0.5, backOut)} sway={wave(t, 2.6)} />
        <Flower x={72} y={99} color="#f08aa8" grow={span(t, 0.1, 0.6, backOut)} sway={wave(t, 2.9, 1)} />
        <SkyBird t={t} />
        <Layer opacity={span(t, 0.1, 0.35)} scale={appear} origin={[KID_X, GROUND]}>
          <Person {...kid} />
        </Layer>
        <Layer opacity={span(t, 0.1, 0.35)} scale={appear} origin={[58, FRIEND_GROUND]}>
          <Person {...friend} />
        </Layer>
        <Question x={kx + kr * 1.3} y={ky - kr * 1.7} show={during(t, WORRY + 0.05, CUP + 0.1, 0.2)} t={t} size={7} />
        <Voice t={t} mouth={mouth} />
        <Notice x={fx} y={fy} r={fr} show={during(t, NOTICE + 0.05, NOTICE + 0.7, 0.15)} dir={1} />
        <Hearts t={t} x={(kx + fx) / 2} y={Math.min(ky, fy) - 6} show={during(t, COME_TO, INK + 0.5, 0.3)} />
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
    { at: 0, label: 'ともだちが さきに あるいていく', sound: 'pop' },
    { at: WORRY, label: '「あれ?」と こまる' },
    { at: CUP, label: 'いきを すって 手を 口に あてる' },
    { at: SHOUT, label: '「おーい!」と 口を あけて よぶ', sound: 'pop' },
    { at: NOTICE, label: 'ともだちが ふりむく' },
    { at: COME_FROM, label: 'もどって きてくれる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '君 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
