/*
 * 屋(や): つかれた 子どもが、やねの ある 家に たどりつく。
 *
 * ほね(画と絵の対応)
 *   1・2画目  … 家の やね(上の ひらたい やね と、その 下の ひさし)
 *   3画目     … 家の 左がわの はしら と かべ
 *   4画目     … げんかんの 上の ひさし
 *   5・6画目  … 子どもの あたま(かみ)の あたり
 *   7画目     … 子どもの こし の あたり(げんかん の ふみ石 の 高さ)
 *   8画目     … 子どもの どう と あし(げんかん の まんなか に たどりつく)
 *   9画目     … 地面
 *   (ぴったり 重ならなくても、だいたい 同じ 場所 ・ 同じ むき)
 *
 * ながれ
 *   やねの ある 家が ぽん と できる
 *   → ランドセルの 子が、あつくて あせを かきながら とぼとぼ あるいてくる
 *   → 家の まえに たどりつく。ほっと 見上げる
 *   → げんかん の あかりが ついて、子どもは 大よろこび(ハートも ふわり)
 *   → ほね が ひかって、絵が うすくなり、字「屋」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Flower, Hearts, LOOKS, mixPose, PALETTE, Person, personRig, posture, Sweat, turnAround, walk } from '../sceneFigures'

const CHAR = '屋'

/** くぎり の時間(秒) */
const BUILD = 0.9
const WALK_START = 0.9
const ARRIVE = 3.4
const LOOK_UP = 3.7
const LIGHT = 4.5
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

const GROUND = 92
/** 子どもが たどりつく ばしょ(8画目 の x) */
const DOOR_X = 59.5
const KID_HEIGHT = 44

/** 家の 色 */
const WALL = '#fbf0d9'
const WALL_SHADE = '#ecdcb8'
const ROOF = '#d9604c'
const ROOF_DARK = '#b84a3a'
const WOOD = PALETTE.bark
const LAMP = '#ffe38a'
const LAMP_WARM = '#ffc65a'

/** 家(やね・かべ・はしら・まど・げんかん) */
function House({ t }: SceneProps) {
  const build = span(t, 0, BUILD, backOut)
  const lit = span(t, LIGHT, LIGHT + 0.4)
  const door = span(t, LIGHT, LIGHT + 0.6, easeInOut)
  const roofDrop = (1 - span(t, 0, BUILD - 0.2, easeOut)) * -14
  return (
    <>
      <ellipse cx="55" cy="93" rx={42 * build} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0.01, build)} origin={[55, GROUND]}>
        {/* かべ と 左の はしら */}
        <rect x="30" y="34" width="54" height={GROUND - 34} fill={WALL} />
        <rect x="30" y="34" width="54" height="4" fill={WALL_SHADE} />
        <rect x="27.5" y="30" width="4.4" height={GROUND - 30} rx="1" fill={WOOD} />
        <rect x="82" y="34" width="3.4" height={GROUND - 34} rx="1" fill={WOOD} />
        {/* まど(右がわ) */}
        <rect x="71" y="47" width="9" height="11" rx="1" fill={mixWindow(lit)} />
        <path d="M75.5 47 v11 M71 52.5 h9" stroke={WOOD} strokeWidth="0.9" />
        {/* まど(左がわ) */}
        <rect x="36" y="47" width="9" height="11" rx="1" fill={mixWindow(lit)} />
        <path d="M40.5 47 v11 M36 52.5 h9" stroke={WOOD} strokeWidth="0.9" />
        {/* げんかん: なか は あかり の 色、とびら は ひらく */}
        <rect x="49" y="58" width="21" height={GROUND - 58} rx="1.4" fill={WOOD} />
        <rect x="50.6" y="59.6" width="17.8" height={GROUND - 59.6} fill={lit > 0 ? LAMP_WARM : '#6e4a33'} opacity={0.35 + lit * 0.65} />
        <Layer scaleX={Math.max(0.12, 1 - door * 0.85)} origin={[50.6, 76]}>
          <rect x="50.6" y="59.6" width="17.8" height={GROUND - 59.6} fill="#a8774d" />
          <circle cx="66" cy="77" r="1.1" fill="#ffd24a" />
        </Layer>
        {/* ふみ石 */}
        <rect x="46" y="88.6" width="27" height="3.6" rx="1.4" fill="#cfc8bb" />
      </Layer>
      {/* やね と ひさし(うえから ぽん と おりる) */}
      <Layer y={roofDrop} opacity={span(t, 0, 0.3)}>
        <path d="M20 35 L31 14 L80 14 L91 35 Z" fill={ROOF} />
        <path d="M20 35 L91 35 L90 31 L21 31 Z" fill={ROOF_DARK} />
        <path d="M33 20 h44 M30 26 h50" stroke={ROOF_DARK} strokeWidth="0.8" strokeLinecap="round" opacity="0.55" />
        {/* げんかん の 小さな ひさし */}
        <path d="M44 38 L75 38 L72 46.5 L47 46.5 Z" fill={ROOF} opacity={span(t, 0.5, 0.9)} />
        <path d="M44 38 L75 38 L74.4 40.4 L44.6 40.4 Z" fill={ROOF_DARK} opacity={span(t, 0.5, 0.9)} />
      </Layer>
      {/* げんかん の ひかり が 外へ もれる */}
      <ellipse cx={DOOR_X} cy="90.4" rx={15 * lit} ry="2.2" fill={LAMP} opacity={0.55 * lit} />
    </>
  )
}

/** まど の いろ: ひるま は 空いろ、あかりが つくと あたたかい 黄色 */
function mixWindow(lit: number): string {
  return lit > 0.5 ? LAMP : '#bfe3f7'
}

/** 家に ついた 子どもを おえる 小さな 花 */
function Garden({ t }: SceneProps) {
  const grow = span(t, 0.5, 1.2, backOut)
  return (
    <>
      <Flower x={22} y={94} color="#f28ab2" grow={grow} sway={wave(t, 2.6) * 0.6} />
      <Flower x={90} y={95} color="#ffd24a" grow={grow} sway={wave(t, 2.9, 1) * 0.6} />
    </>
  )
}

/** 子ども: あるく → まえむき に ついて ほっと 見上げ → よろこぶ */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -14, to: DOOR_X, start: WALK_START, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 16 })
  const turn = turnAround(t, ARRIVE + 0.05, 'right', 'front')
  const arrived = t >= ARRIVE
  const cheer = span(t, LIGHT + 0.1, LIGHT + 0.7, easeOut)
  const stand = posture('stand', 'front')
  const banzai = posture('banzai', 'front')
  // あるいている あいだは かたが さがって とぼとぼ。ついたら ふうと いきを はく
  const pose = arrived ? mixPose(stand, banzai, cheer) : { ...w.pose, torso: 8, head: 8 }
  const up = span(t, LOOK_UP, LOOK_UP + 0.4, easeInOut)
  const face = arrived ? (cheer > 0.2 ? 'joy' : up > 0.5 ? 'smile' : 'worried') : 'worried'
  const hop = cheer > 0.6 ? Math.abs(wave(t, 0.5)) * 2.2 : 0
  const props = { ...w, ...(arrived ? turn : {}), y: GROUND, pose, face, lift: hop } as const
  const head = personRig(props).world.head
  return (
    <>
      <Person {...props} look={LOOKS.boy} pack="randoseru" gazeY={arrived ? -up * (1 - cheer) : 1} />
      <Sweat t={t} x={head[0] - 7} y={head[1] - 4} show={during(t, WALK_START + 0.2, ARRIVE + 0.4, 0.25)} />
      <Hearts t={t} x={head[0] + 7} y={head[1] - 6} show={during(t, LIGHT + 0.5, INK - 0.2, 0.25)} />
    </>
  )
}

/** おまけ: 空を ゆっくり とぶ 小鳥(家の 上は さける) */
function Sky({ t }: SceneProps) {
  const p = span(t, 0.8, 5.2)
  return <Bird x={110 - p * 105} y={9 + Math.sin(p * 6) * 2} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const time = mix(t, WALK_START, ARRIVE, 0, 0.7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={time} sun={[96, 14 + time * 20]} />
        <Garden t={t} />
        <House t={t} />
        <Sky t={t} />
        <Layer opacity={span(t, WALK_START - 0.3, WALK_START)}>
          <Kid t={t} />
        </Layer>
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
    { at: 0, label: 'やねの ある 家が できる', sound: 'pop' },
    { at: WALK_START, label: 'つかれた 子が てくてく あるいてくる' },
    { at: ARRIVE, label: '家の まえに たどりつく', sound: 'pop' },
    { at: LIGHT, label: 'あかりが ついて 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '屋 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
