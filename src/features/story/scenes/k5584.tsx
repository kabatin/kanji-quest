/*
 * 善(ぜん・よい): まきばの りっぱな ひつじを、みんなが くちぐちに ほめる。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … ひつじの 左右の つの(あたま の よこ から 下へ まがる)
 *   3・4・5画目 … ひつじの ふかふかの 毛の だんだん(えりもと・むね・おなか の 毛の たば)
 *   6画目     … ひつじの 顔の まんなか から むねへ つづく 白い すじ
 *   7・8画目   … ひつじの 前あし(だいに ふんばって 立つ)
 *   9画目     … ひょうしょうだいの 上の いた
 *   10・11・12画目 … ひょうしょうだいの 前の はこ(口の 形。みんなの 口が ひらく ところ)
 *
 * ながれ
 *   ひょうしょうだいが できる → ふかふかの ひつじが 立つ(ひかる)
 *   → 女の子が「どこ?」と さがしながら あるいてくる → 見つけて「あっ!」 → にっこり
 *   → おじさんも やってきて、2人が かわるがわる 口を あけて「いいね!」と ほめる
 *   → ひつじは うれしくて 目を とじ、ハートが ういて、ほね が ひかり、字「善」が のこる
 *
 * 人は Person。あるきは walk。2人とも ひつじ の ほう を むく よこ むき。
 * ひつじ・ひょうしょうだい・ほめことば の ふきだし は この場面で 描く(ひつじ は まだ 部品が ない)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '善'

/** くぎり の時間(秒) */
const GIRL_COME = 1.5
const GIRL_STOP = 3.1
const MAN_COME = 2.8
const MAN_STOP = 4.2
/** ほめる あいだ */
const PRAISE = 4.4
const PRAISE_END = 7.4
const INK = 7.7
const DONE = 10.6
const DURATION = 11.4

const GROUND = 97
const CENTER_X = 54
const GIRL_X = 21
const MAN_X = 88

/** ひつじ の 色(毛・かげ・顔・つの) */
const WOOL = '#f8f3e8'
const WOOL_SHADE = '#e2d8c4'
const WOOL_LINE = '#d3c7ae'
const FACE = '#5f4f47'
const MUZZLE = '#8d776a'
const HORN = '#c9a46a'
const LEG = '#4a3d38'
/** ひょうしょうだい の 色 */
const WOOD = '#b98350'
const WOOD_DARK = '#8f5f37'
const WOOD_LIGHT = '#e6c28c'
const HOLE = '#6f4526'

/** ひょうしょうだい: 下から せりあがって、上の いたが のる */
function Podium({ t }: SceneProps) {
  const rise = span(t, 0, 0.8, backOut)
  return (
    <>
      <ellipse cx="54" cy="99" rx={34 * rise} ry="2.4" fill="#000000" opacity="0.12" />
      <Layer scaleY={rise} origin={[54, 99]}>
        {/* 前の はこ(口) */}
        <rect x="33" y="68" width="45" height="31" rx="2.2" fill={WOOD} />
        <path d="M38.5 79 L72.5 76.6 L70.4 93.2 L40 95.2 Z" fill={HOLE} />
        <Bone char={CHAR} n={10} color={WOOD_LIGHT} width={2.4} />
        <Bone char={CHAR} n={11} color={WOOD_LIGHT} width={2.4} />
        <Bone char={CHAR} n={12} color={WOOD_LIGHT} width={2.4} />
      </Layer>
      {/* 上の いた */}
      <Layer opacity={span(t, 0.35, 0.6)} y={mix(t, 0.35, 0.8, -6, 0, backOut)}>
        <Bone char={CHAR} n={9} color={WOOD_DARK} width={5.4} />
        <Bone char={CHAR} n={9} color={WOOD} width={3.4} />
      </Layer>
    </>
  )
}

/** 毛の ふくらみ(かげ を 1だん つけて ふかふか に) */
const WOOL_PUFFS: readonly (readonly [number, number, number])[] = [
  [31, 29, 6.6], [40, 27, 6.6], [49, 27, 6.4], [59, 27, 6.4], [68, 27, 6.6], [77, 29, 6.6],
  [28.5, 39, 6.4], [28, 48, 6.2], [31, 54, 4.8], [79.5, 39, 6.4], [80, 48, 6.2], [77, 54, 4.8],
  [38, 56, 4.6], [46, 57, 4.4], [54, 57.4, 4.4], [62, 57, 4.4], [70, 56, 4.6],
]

/** りっぱな ひつじ。正面。あたまが 上、毛の からだ、2本の 前あし */
function Sheep({ t, joy }: { readonly t: number; readonly joy: number }) {
  const grow = span(t, 0.8, 1.8, backOut)
  const breath = wave(t, 2.2) * 0.012
  // うれしい あいだは、ひざ を ちいさく はずませる
  const hop = joy > 0 ? Math.abs(wave(t, 0.7)) * 1.6 * joy : 0
  const blink = joy <= 0 && t % 3.4 < 0.14
  const happy = joy > 0.3
  const shut = blink || happy
  return (
    <Layer scale={grow} origin={[54, 66]} y={-hop}>
      <Layer scaleY={1 + breath} origin={[54, 66]}>
        {/* 前あし */}
        <Bone char={CHAR} n={7} color={LEG} width={4.6} />
        <Bone char={CHAR} n={8} color={LEG} width={4.6} />
        <ellipse cx="41.6" cy="64.2" rx="3.2" ry="1.7" fill="#2f2623" />
        <ellipse cx="67.2" cy="62.2" rx="3.2" ry="1.7" fill="#2f2623" />
        {/* 毛の からだ */}
        <rect x="28" y="30" width="52" height="26" rx="8" fill={WOOL_SHADE} />
        {WOOL_PUFFS.map(([x, y, r]) => <circle key={`s${x}-${y}`} cx={x} cy={y + 1.2} r={r} fill={WOOL_SHADE} />)}
        <rect x="28" y="28" width="52" height="26" rx="8" fill={WOOL} />
        {WOOL_PUFFS.map(([x, y, r]) => <circle key={`w${x}-${y}`} cx={x} cy={y} r={r} fill={WOOL} />)}
        {/* 毛の だんだん(3〜5画目) と 顔の すじ(6画目) */}
        {[3, 4, 5].map((n) => <Bone key={n} char={CHAR} n={n} color={WOOL_LINE} width={1.1} />)}
        <Bone char={CHAR} n={6} color={WOOL_LINE} width={1.1} from={0.2} to={0.8} />
        {/* つの */}
        <Bone char={CHAR} n={1} color={HORN} width={3.4} />
        <Bone char={CHAR} n={2} color={HORN} width={3.4} />
        <circle cx="35.8" cy="12.6" r="1.8" fill={HORN} />
        <circle cx="69.6" cy="10.2" r="1.8" fill={HORN} />
        {/* 耳 */}
        <ellipse cx="43.4" cy="26" rx="3.6" ry="2.1" fill={FACE} transform="rotate(-24 43.4 26)" />
        <ellipse cx="64.6" cy="26" rx="3.6" ry="2.1" fill={FACE} transform="rotate(24 64.6 26)" />
        {/* 顔 */}
        <ellipse cx="54" cy="22.5" rx="8.2" ry="9.8" fill={FACE} />
        <circle cx="50.4" cy="13.6" r="3.4" fill={WOOL} />
        <circle cx="54" cy="12.2" r="3.8" fill={WOOL} />
        <circle cx="57.6" cy="13.6" r="3.4" fill={WOOL} />
        <ellipse cx="54" cy="27.6" rx="4.4" ry="3.1" fill={MUZZLE} />
        <ellipse cx="54" cy="26.2" rx="1.3" ry="0.9" fill="#3a2f2b" />
        <circle cx="47.8" cy="25" r="1.5" fill="#f0a0a0" opacity="0.7" />
        <circle cx="60.2" cy="25" r="1.5" fill="#f0a0a0" opacity="0.7" />
        {shut ? (
          <path d="M48.2 21.6 Q50.2 19.4 52.2 21.6 M55.8 21.6 Q57.8 19.4 59.8 21.6" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="50.2" cy="21" r="1.7" fill="#ffffff" />
            <circle cx="57.8" cy="21" r="1.7" fill="#ffffff" />
            <circle cx="50.4" cy="21.2" r="0.95" fill="#222222" />
            <circle cx="57.6" cy="21.2" r="0.95" fill="#222222" />
          </>
        )}
        <path d={happy ? 'M51.4 29.4 Q54 32.4 56.6 29.4' : 'M52 29.6 Q54 31 56 29.6'} fill="none" stroke="#3a2f2b" strokeWidth="0.8" strokeLinecap="round" />
      </Layer>
    </Layer>
  )
}

/** りっぱ の きらり: 小さな 4つの とがりの ほし */
function Twinkle({ x, y, size, show }: { readonly x: number; readonly y: number; readonly size: number; readonly show: number }) {
  if (show <= 0) return null
  const s = size * (0.5 + 0.5 * show)
  const d = `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`
  return <path d={d} fill="#fff3a8" stroke="#f2c94c" strokeWidth="0.4" opacity={show} />
}

/** ほめ ことば の ふきだし。中は ハート(文字は つかわない) */
function Praise({ x, y, show, dir }: { readonly x: number; readonly y: number; readonly show: number; readonly dir: number }) {
  if (show <= 0) return null
  const k = 0.7 + 0.3 * Math.min(1, show)
  return (
    <g opacity={Math.min(1, show)} transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x="-6.4" y="-5" width="12.8" height="9" rx="4" fill="#ffffff" stroke="#e3d6c0" strokeWidth="0.5" />
      <path d={`M${dir * 2} 3.6 L${dir * 3.6} 7.2 L${dir * -0.8} 3.8 Z`} fill="#ffffff" />
      <path d="M0 2 C-4 -0.6 -3.2 -3.6 -1.4 -3.4 C-0.5 -3.3 0 -2.6 0 -2.2 C0 -2.6 0.5 -3.3 1.4 -3.4 C3.2 -3.6 4 -0.6 0 2 Z" fill="#ef6f86" />
    </g>
  )
}

const HANG: Limb = { swing: 3, bend: 8 }

/** はくしゅ: 手を むね の まえ で あわせたり ひらいたり */
function clapArms(t: number, x: number, dir: number, y: number, phase: number): readonly [Limb, Limb] {
  const open = 1.4 + 3.2 * Math.abs(Math.sin((t - phase) * Math.PI * 2.4))
  return [{ to: [x + dir * (6 + open), y] }, { to: [x + dir * (6 - open * 0.4), y] }]
}

/** 口を あける・とじる(くちぐちに ほめる ようす)。offset で 2人 の ずれ */
function chatterFace(t: number, offset: number): 'joy' | 'smile' {
  return wave(t + offset, 0.9) > -0.1 ? 'joy' : 'smile'
}

/** 女の子(しゅやく)。さがしながら あるいてきて、ひつじ を 見つけて、よろこんで ほめる */
function girlAt(t: number, joy: number): PersonProps {
  const walking = walk(t, { from: -20, to: GIRL_X, start: GIRL_COME, end: GIRL_STOP, build: 'child', height: 44, armSwing: 14 })
  const found = span(t, GIRL_STOP + 0.1, GIRL_STOP + 0.5, easeOut)
  const clap = span(t, PRAISE, PRAISE + 0.4, easeInOut) * (1 - span(t, PRAISE_END, PRAISE_END + 0.4))
  const [armA, armB] = clapArms(t, GIRL_X, 1, 71, 0.2)
  const base = walking.pose
  const left = mixLimb(base.leftArm ?? HANG, armA, clap)
  const right = mixLimb(base.rightArm ?? HANG, armB, clap)
  const stopped = t >= GIRL_STOP
  const face = !stopped ? 'worried' : t < PRAISE ? (t < GIRL_STOP + 0.7 ? 'surprised' : 'smile') : t < PRAISE_END ? chatterFace(t, 0) : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: joy > 0 ? Math.abs(wave(t, 0.8)) * 1.3 * clap : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 1.5),
    opacity: span(t, GIRL_COME - 0.05, GIRL_COME + 0.1),
    pose: { ...base, leftArm: left, rightArm: right, head: stopped ? -10 * found : base.head, torso: base.torso },
  }
}

/** おじさん。あとから やってきて、いっしょに ほめる */
function manAt(t: number): PersonProps {
  const walking = walk(t, { from: 130, to: MAN_X, start: MAN_COME, end: MAN_STOP, build: 'adult', height: 58, armSwing: 14 })
  const clap = span(t, PRAISE + 0.4, PRAISE + 0.8, easeInOut) * (1 - span(t, PRAISE_END, PRAISE_END + 0.4))
  const [armA, armB] = clapArms(t, MAN_X, -1, 72, 0.5)
  const base = walking.pose
  const left = mixLimb(base.leftArm ?? HANG, armA, clap)
  const right = mixLimb(base.rightArm ?? HANG, armB, clap)
  const stopped = t >= MAN_STOP
  const face = !stopped ? 'normal' : t < MAN_STOP + 0.6 ? 'surprised' : t >= PRAISE + 0.4 && t < PRAISE_END ? chatterFace(t, 0.45) : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.man,
    face,
    opacity: span(t, MAN_COME - 0.05, MAN_COME + 0.1),
    pose: { ...base, leftArm: left, rightArm: right, head: stopped ? -9 * span(t, MAN_STOP, MAN_STOP + 0.4) : base.head },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const joy = span(t, GIRL_STOP + 0.8, PRAISE + 0.2)
  const girl = girlAt(t, joy)
  const man = manAt(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Podium t={t} />
        <Sheep t={t} joy={joy} />
        {/* りっぱ の きらり */}
        <Twinkle x={34} y={30} size={3.4} show={during(t, 1.9, 2.5, 0.2)} />
        <Twinkle x={75} y={44} size={3} show={during(t, 2.2, 2.8, 0.2)} />
        <Twinkle x={44} y={52} size={2.6} show={during(t, 2.5, 3.1, 0.2)} />
        <Person {...girl} />
        <Person {...man} />
        {/* 女の子: さがす「?」 → 見つけた「!」 */}
        <Question x={GIRL_X - 1} y={43} show={during(t, GIRL_COME + 0.3, GIRL_STOP, 0.2)} t={t} size={7} />
        <Notice x={GIRL_X + 3} y={47} r={4} show={during(t, GIRL_STOP + 0.05, GIRL_STOP + 0.7, 0.15)} dir={1} />
        <Question x={MAN_X} y={30} show={during(t, MAN_COME + 0.4, MAN_STOP, 0.2)} t={t} size={7} />
        <Notice x={MAN_X - 4} y={34} r={4} show={during(t, MAN_STOP + 0.05, MAN_STOP + 0.7, 0.15)} dir={-1} />
        {/* くちぐちの ほめ ことば(かわるがわる) */}
        <Praise x={GIRL_X + 4} y={42} dir={-1} show={Math.max(during(t, PRAISE, PRAISE + 0.9, 0.15), during(t, PRAISE + 1.8, PRAISE + 2.7, 0.15))} />
        <Praise x={MAN_X - 4} y={27} dir={1} show={Math.max(during(t, PRAISE + 0.6, PRAISE + 1.5, 0.15), during(t, PRAISE + 2.3, PRAISE + 3, 0.15))} />
        <Hearts t={t} x={CENTER_X} y={7} show={during(t, PRAISE + 0.9, PRAISE_END + 0.2, 0.3)} />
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
    { at: 0, label: 'ひょうしょうだい が できる', sound: 'pop' },
    { at: 0.9, label: 'りっぱな ひつじ が 立つ' },
    { at: GIRL_COME, label: '女の子が さがしながら あるいてくる' },
    { at: MAN_COME, label: 'おじさんも やってくる' },
    { at: GIRL_STOP, label: 'ひつじ を 見つけて「あっ!」', sound: 'pop' },
    { at: PRAISE, label: 'みんなが くちぐちに「いいね!」と ほめる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '善 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
