/*
 * 臣(けらい・だいじん): おうさまの まえで、めを したに むけて ふかく おじぎ する けらい。
 *
 * ほね(画と絵の対応。ぴったり ではなく、だいたい おなじ 場所・むき)
 *   1画目(たて)  … けらい が かがんだ ときの せなか と おじぎ した あたま の 左がわ
 *   2画目(よこ)  … 広間の たたみ の うえ、おうさま の まえに しいた 赤い じゅうたん
 *   3〜7画目     … おうさま の いす(せもたれ・ざ面・あし)と、けらいの 目線 の さき
 *                  (臣 は「したを むく 目」の かたち。めを おとした 目線 が この中に おさまる)
 *
 * ながれ
 *   広間 が できて、おうさま が いすに すわる
 *   → けらい が、きんちょう して あるいてくる(あせ)。おうさま が 「こちらへ」と 手まねき
 *   → けらい は まえで とまり、めを したに むけて ふかく おじぎ
 *   → おうさま が うなずき、けらい は ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「臣」が のこる
 *
 * 人は Person。あるきは walk、おじぎは posture('bow')。おうさまの かんむり は headwear、いす は Chair。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Chair, Hall, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Sweat, TiledRoof, walk, type PersonProps } from '../sceneFigures'

const CHAR = '臣'

/** くぎり の時間(秒) */
const WALK = 1.2
const STOP = 3.4
const BOW = 4.0
const NOD = 5.6
const RISE = 6.2
const INK = 7.2
const DONE = 10.2
const DURATION = 11

const FLOOR = 92
const RUG_RED = '#d6544f'
const RUG_EDGE = '#f0c25a'
const GOLD = '#ffd24a'
const GOLD_DARK = '#e0a928'

/** けらい が おじぎ を する ばしょ(おうさま の いす の まえ) */
const SERVANT_X = 30
const KING_X = 86
const SERVANT_HEIGHT = 56
const KING_HEIGHT = 58

/** 広間: おくの かべ と、おうさま の うしろの あかい たれまく */
function Palace({ t }: SceneProps) {
  const posts = span(t, 0, 0.45, backOut)
  const roofDrop = mix(t, 0.3, 0.75, -24, 0, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[54.5, 104]}>
        <Hall x={54.5} width={106} top={30} floor={72} front={104} roof={false} />
        <path d="M70 36 H102 V70 H70 Z" fill="#c9443f" opacity="0.85" />
        <path d="M70 36 H102" stroke={GOLD_DARK} strokeWidth="1.6" />
        <path d="M74 36 V70 M82 36 V70 M90 36 V70 M98 36 V70" stroke="#a83732" strokeWidth="0.7" />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.3, 0.45)}>
        <TiledRoof x={54.5} y={30.6} width={108} height={13} />
      </Layer>
    </>
  )
}

/** あかい じゅうたん。おうさま の いす から 入口 まで のびる */
function Rug({ t }: SceneProps) {
  const grow = span(t, 0.5, 1.1, easeOut)
  return (
    <Layer scaleX={grow} origin={[78, FLOOR]}>
      <path d="M2 89.4 H80 L85 95.4 H-1 Z" fill={RUG_RED} />
      <path d="M2 89.4 H80 L81.2 91 H0.4 Z" fill={RUG_EDGE} opacity="0.9" />
    </Layer>
  )
}

/** かんむり(あたま の まんなか が 0,0、はんけい 1) */
const CROWN = (
  <g>
    <path d="M-0.62 -0.78 L-0.74 -1.42 L-0.34 -1.08 L0 -1.5 L0.34 -1.08 L0.74 -1.42 L0.62 -0.78 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="0.08" strokeLinejoin="round" />
    <circle cx="0" cy="-1.5" r="0.12" fill="#e8534a" />
  </g>
)

/** おうさま: いす に すわって、けらい を まつ。うなずく と にっこり */
function kingProps(t: number): PersonProps {
  const sit = posture('sitChair', 'left')
  // けらい が 近づくと、手まねき(てまえ = 右の うで)
  const beckon = during(t, WALK + 0.8, STOP, 0.3)
  const wave1 = wave(t, 0.5) * 12
  const beckonArm = { swing: 70 + wave1, bend: 50 }
  const nod = during(t, NOD - 0.2, NOD + 0.7, 0.25)
  return {
    x: KING_X,
    y: FLOOR,
    build: 'adult',
    height: KING_HEIGHT,
    facing: 'left',
    look: { ...LOOKS.man, top: '#8a3fb0', bottom: '#5b2e80', hair: PALETTE.hairGray, hairStyle: 'short' },
    face: nod > 0 || t >= BOW + 1.2 ? 'smile' : 'normal',
    gazeY: t >= BOW ? 0.5 : 0,
    pose: { ...sit, rightArm: mixLimb(sit.rightArm ?? { swing: 28, bend: 46 }, beckonArm, beckon), head: nod * 10 + 2 },
  }
}

/** けらい: あるいてきて とまり、ふかく おじぎ → ほっと して 顔を あげる */
function servantProps(t: number): PersonProps {
  const walking = walk(t, { from: -20, to: SERVANT_X, start: WALK, end: STOP, build: 'adult', height: SERVANT_HEIGHT, armSwing: 14 })
  const down = span(t, BOW, BOW + 0.8, easeInOut)
  const up = span(t, RISE, RISE + 0.7, easeInOut)
  // おじぎ の ふかさ(0〜1)。顔を あげる とき だんだん もどる
  const depth = down * (1 - up * 0.92)
  const stand = posture('stand', 'right')
  const bowed = { ...posture('bow', 'right'), torso: 66, head: 14 }
  const base = mixPose(stand, bowed, depth)
  const pose = t < STOP ? { ...walking.pose, torso: 5, head: 6 } : { ...base, leftArm: mixLimb({ swing: 4, bend: 10 }, { swing: 22, bend: 6 }, depth) }
  return {
    ...walking,
    y: FLOOR,
    look: { ...LOOKS.man, top: '#4f9be0', bottom: '#3e5c86' },
    face: t < STOP ? 'worried' : t >= RISE ? 'smile' : 'normal',
    // おじぎ の あいだ は めを したに むける(めを とじず、したを みる)
    gazeY: t >= BOW - 0.2 && t < RISE ? 1 : 0.3,
    opacity: span(t, WALK - 0.2, WALK + 0.1),
    pose,
  }
}

/** まどの そとの 小鳥(しずかな ひろま に ちゅんちゅん) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.6, 2.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={110 - arrive * 20} y={14 + arrive * 10 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const king = kingProps(t)
  const servant = servantProps(t)
  const head = personRig(servant).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const kingPop = span(t, 0.6, 1.0, backOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Palace t={t} />
        <Rug t={t} />
        <Songbird t={t} />
        <Layer scale={kingPop} opacity={span(t, 0.6, 0.75)} origin={[KING_X, FLOOR]}>
          <Chair {...king} />
          <Person {...king} headwear={CROWN} />
        </Layer>
        <Person {...servant} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, WALK + 0.3, STOP, 0.25)} />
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
    { at: 0, label: '広間が できる。おうさまが すわる', sound: 'pop' },
    { at: WALK, label: 'けらいが きんちょう して あるいてくる' },
    { at: BOW, label: 'めを したに むけて ふかく おじぎ', sound: 'pop' },
    { at: NOD, label: 'おうさまが うなずく。けらいは ほっと' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '臣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
