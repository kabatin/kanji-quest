/*
 * 証(しょう): たんていが、ただしい ことを ことばで あかす。
 *
 * ほね(画と絵の対応)
 *   1画目       … 「そうか!」と ひらめいた ひかりの すじ(ふきだしの 左上)
 *   2・3・4画目 … ふきだしの 中の ことば(3ぎょう)。たんていの せつめい
 *   5・6・7画目 … からっぽに なった クッキーの かんの ふち(左がわ・ふた・そこ)
 *   8画目       … たなの 上の いた
 *   9画目       … たなの 右の はしら
 *   10画目      … たなの 右がわの なか いた
 *   11画目      … たなの まんなかの しきり
 *   12画目      … たなの 下の いた(クッキーの びんが のっている)
 *
 * ながれ
 *   男の子が からっぽの かんを 見て しょんぼり(クッキーが ない。うたがわれて こまっている)
 *   → たんてい が あるいてきて、虫めがねで たなの びんを 見つける(「はっ」)
 *   → 「おばあちゃんが たなに しまったんだ」と ことばで あかす(ふきだしに ことばが ならぶ)
 *   → 男の子は ふりむき、びっくり → 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「証」が のこる
 *
 * 人は Person。たんていの あるきは walk、男の子の ふりむきは turnAround。
 * 虫めがね は たんていの 手の 先(personRig)に 合わせて ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, LOOKS, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sigh, turnAround, walk, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '証'

/** くぎり の時間(秒) */
const COME = 1.3
const ARRIVE = 3.5
const FOUND = 4.6
const SPEAK = 5.6
const TURN = 5.5
const CHEER = 7.0
const INK = 8.4
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const BOY_X = 52
const DETECTIVE_X = 77
/** びんの まんなか(たなの 下の いた の 上) */
const JAR: readonly [number, number] = [63, 81]
const WOOD = '#d9a766'
const WOOD_DARK = PALETTE.wood
const PANEL = '#f1dcb0'
const BUBBLE_LINE = '#5a6b8c'

const DETECTIVE_LOOK = { ...LOOKS.man, hat: 'cap', hatColor: '#8a6a4a', top: '#b08a5c', bottom: '#3d4a63' } as const
const BOY_LOOK = { ...LOOKS.boy, top: CLOTHES.red.top } as const

/** クッキーの かん(5〜7画目 が ふち)。からっぽ で、すこし くずが のこる */
function CookieTin({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.8, backOut)
  return (
    <Layer scale={pop} origin={[25, 91]}>
      <ellipse cx="25.5" cy="91.4" rx="14" ry="2.2" fill="#000000" opacity="0.1" />
      <rect x="15" y="71" width="21" height="19" rx="2.4" fill={WOOD} />
      {/* あいた ふた の 中は くらい(からっぽ) */}
      <rect x="16.6" y="72.4" width="17.6" height="4" rx="1.6" fill="#7a5436" />
      <circle cx="22" cy="86.4" r="0.9" fill="#a7743f" />
      <circle cx="28" cy="87.6" r="0.7" fill="#a7743f" />
      {[5, 6, 7].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={2.1} />
      ))}
    </Layer>
  )
}

/** びん: クッキーが つまっている */
function CookieJar({ t }: SceneProps) {
  const [x, y] = JAR
  const glint = during(t, FOUND, FOUND + 1.4, 0.3) * (0.5 + 0.5 * wave(t, 0.5))
  return (
    <g>
      <rect x={x - 6} y={y - 8} width="12" height="15" rx="2.6" fill="#cfeaf5" stroke="#9cc8dd" strokeWidth="0.7" />
      {[
        [-2.4, 3.6],
        [2.2, 3.8],
        [-0.2, 0.4],
        [3, -0.6],
        [-3, -0.8],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={x + dx} cy={y + dy} r="2.1" fill="#c98b4b" />
      ))}
      <rect x={x - 5} y={y - 11} width="10" height="3.4" rx="1.4" fill="#e5463b" />
      <path d={`M${x - 4} ${y - 5} v10`} stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity={0.5 + glint * 0.4} />
    </g>
  )
}

/** 正(8〜12画目)は 木の たな。いたと はしら が ほね */
function Shelf({ t }: SceneProps) {
  const grow = span(t, 0, 0.85, backOut)
  return (
    <Layer scaleY={grow} scaleX={0.8 + 0.2 * grow} origin={[74, 90]}>
      <rect x="54" y="24" width="41" height="64" fill={PANEL} />
      {/* 右の ますに のせた 小さな 草花 と 本 */}
      <path d="M81 54 l1.4 -5 h5.2 l1.4 5 Z" fill="#c9714a" />
      <path d="M84.6 49 q-3.6 -4 -1.2 -8 M84.6 49 q0.4 -5 3.6 -6 M84.6 49 q3.6 -2 4.4 -6" fill="none" stroke={PALETTE.leafDark} strokeWidth="1.3" strokeLinecap="round" />
      <rect x="79" y="82" width="13" height="2.8" rx="0.8" fill="#6a8fd6" />
      <rect x="80" y="79.4" width="11" height="2.6" rx="0.8" fill="#e8a33c" />
      {[8, 9, 10, 11, 12].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={WOOD_DARK} width={n === 10 ? 2.6 : 3.2} />
      ))}
      <CookieJar t={t} />
    </Layer>
  )
}

/** たんてい の 場所・かっこう。右から あるいてきて、びんの ほうへ むけて とまる */
function detectiveAt(t: number): PersonProps {
  const w = walk(t, { from: 140, to: DETECTIVE_X, start: COME, end: ARRIVE, build: 'adult', height: 58, step: 18, armSwing: 14 })
  const carry = { swing: 55, bend: 70 }
  const look = { to: [JAR[0] + 9, JAR[1] - 6] as const }
  const rest = { swing: 25, bend: 45 }
  const talk = { swing: 62 + wave(t, 0.7) * 5, bend: 26 }
  // 虫めがね を もつ うで: もちあるき → びんへ → はっ と おろす → 話しながら ゆびさす
  const arm: PersonPose['rightArm'] = t < FOUND ? mixLimb(carry, look, span(t, ARRIVE, ARRIVE + 0.7, easeInOut)) : t < SPEAK ? mixLimb(look, rest, span(t, FOUND + 0.3, FOUND + 0.9, easeInOut)) : mixLimb(rest, talk, span(t, SPEAK - 0.4, SPEAK, easeInOut))
  const face = t < FOUND ? 'normal' : t < SPEAK ? 'surprised' : t < CHEER + 0.4 ? 'normal' : 'smile'
  const head = t < ARRIVE ? 4 : t < FOUND ? 12 : 0
  return { ...w, y: GROUND, build: 'adult', height: 58, look: DETECTIVE_LOOK, face, pose: { ...w.pose, rightArm: arm, head }, facing: 'left' }
}

/** 男の子: しょんぼり → ふりむく → びっくり → 大よろこび */
function boyAt(t: number): PersonProps {
  // ふりむいて(右)、大よろこびで 正面を むく(りょううで が 顔に かからない ように)
  const turn = t < CHEER - 0.1 ? turnAround(t, TURN, 'left', 'right') : turnAround(t, CHEER - 0.1, 'right', 'front')
  const joy = span(t, CHEER, CHEER + 0.45, easeOut)
  const sad: PersonPose = { head: 12 + wave(t, 2.4) * 1.5, torso: 5 }
  const glad: PersonPose = { head: 0, torso: 0 }
  const pose = mixPose(t < TURN ? sad : glad, posture('banzai', 'front'), joy)
  // 大よろこび で ぴょんぴょん はねる
  const hop = joy >= 1 ? Math.abs(Math.sin((t - CHEER - 0.45) * 7)) * 4 * (1 - span(t, INK - 0.8, INK, easeInOut)) : 0
  const face = t < TURN + 0.2 ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  return { x: BOY_X, y: GROUND, build: 'child', height: 44, look: BOY_LOOK, ...turn, pose: t < TURN ? sad : pose, face, lift: hop }
}

/** 虫めがね: たんていの 手の 先に もたせる。レンズは 手の ななめ前 */
function MagnifyingGlass({ hand, show }: { readonly hand: readonly [number, number]; readonly show: number }) {
  const [x, y] = hand
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <path d={`M${x} ${y} L${x - 4.2} ${y - 3.4}`} stroke="#6b4a2e" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={x - 7} cy={y - 5.6} r="3.8" fill="#dff3fb" fillOpacity="0.55" stroke="#c9a14a" strokeWidth="1.2" />
      <path d={`M${x - 8.6} ${y - 7} q1 -1.2 2.4 -1.4`} fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** ふきだし: たんていの くちから 左へ。中に ことば(2〜4画目)が ならぶ */
function Speech({ t }: SceneProps) {
  const pop = span(t, SPEAK, SPEAK + 0.4, backOut)
  if (pop <= 0) return null
  const line = (from: number) => span(t, from, from + 0.4, easeOut)
  return (
    <>
      <Layer scale={pop} origin={[46, 47]}>
        <path d="M45 41 L67 46 L45 52 Z" fill="#ffffff" stroke="#9fb4d8" strokeWidth="0.8" strokeLinejoin="round" />
        <rect x="5" y="23" width="40" height="40" rx="7" fill="#ffffff" stroke="#9fb4d8" strokeWidth="0.8" />
        <rect x="44" y="42.4" width="2.4" height="8.6" fill="#ffffff" />
        {[2, 3, 4].map((n, i) => (
          <Bone key={n} char={CHAR} n={n} color={BUBBLE_LINE} width={2.2} to={line(SPEAK + 0.5 + i * 0.35)} />
        ))}
      </Layer>
      {/* ひらめきの ひかり(1画目) */}
      <Bone char={CHAR} n={1} color="#f2b632" width={2.6} to={span(t, SPEAK + 1.9, SPEAK + 2.3, easeOut)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const detective = detectiveAt(t)
  const boy = boyAt(t)
  const dRig = personRig(detective)
  const bRig = personRig(boy)
  const dHead = dRig.world.head
  const bHead = bRig.world.head
  const bR = bRig.body.headR * bRig.scale
  const dR = dRig.body.headR * dRig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} clouds={[[96, 10, 0.7]]} />
        <Shelf t={t} />
        <CookieTin t={t} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Person {...boy} />
          <Sigh x={bHead[0] - bR * 0.6} y={bHead[1] + bR * 0.9} p={span(t, 1.0, 2.0, easeOut)} show={during(t, 1.0, 2.2, 0.3) * (t < TURN ? 1 : 0)} dir={-1} />
          <Hearts t={t} x={bHead[0] + 2} y={bHead[1] - bR - 1} show={during(t, CHEER + 0.3, INK, 0.3)} />
        </Layer>
        <Layer opacity={span(t, COME - 0.2, COME + 0.1)}>
          <Person {...detective} />
          <MagnifyingGlass hand={dRig.world.arms.right.end} show={1 - span(t, FOUND + 0.5, FOUND + 0.8)} />
          <Notice x={dHead[0]} y={dHead[1]} r={dR} show={during(t, FOUND, FOUND + 0.7, 0.15)} dir={1} />
        </Layer>
        <Speech t={t} />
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
    { at: 0, label: 'からっぽの かん。男の子は しょんぼり', sound: 'pop' },
    { at: COME, label: 'たんていが あるいてくる' },
    { at: FOUND, label: 'たなの びんを 見つけた!', sound: 'pop' },
    { at: SPEAK, label: 'ことばで ただしく あかす' },
    { at: CHEER, label: '男の子は 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '証 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
