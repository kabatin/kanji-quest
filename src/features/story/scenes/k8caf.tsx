/*
 * 貯(ためる): かいがらを はこに 入れて、こつこつ ためる。
 *
 * ほね(画と絵の対応)
 *   1〜5画目   … 貝(かい): 立てかけた 大きな かいがら(ふち・なか の ぎざぎざ の すじ)
 *   6・7画目   … かいがら を のせる 台の 2本の あし
 *   8〜11画目  … 宁(はこ): はこの ふた・ふちの おく・はこの そこ  (8・9画目 は 字だけ が 書く)
 *   12画目(亅) … はこを のせる 台の はしら
 *
 * ながれ
 *   大きな かいがら(むかしの おかね)と、からっぽの はこが 出てくる
 *   → 子が かごに かいがらを いれて あるいてくる。踏み台に のぼって、からっぽの はこを のぞいて こまった顔
 *   → かいがらを 1こずつ はこへ ぽとん ぽとん。 たまって、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「貯」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Hearts, holdPose, LOOKS, mixLimb, PALETTE, Person, personRig, shade, walk, type Expression, type PersonProps } from '../sceneFigures'

const CHAR = '貯'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.6
/** 踏み台に のぼる */
const HOP = 2.65
/** 1こめ を 入れはじめる。1こ に 1秒 */
const DROP = 3.5
const TRIP = 1.0
const INK = 7.2
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** 踏み台(まんなか の x、てっぺん の y) */
const STOOL_X = 53
const STOOL_TOP = 84
/** 歩いて とまる ところ(踏み台の てまえ) */
const STOP_X = 41
/** はこの ふちの うえ(かいがら を おとす 手の ばしょ) */
const OVER_BOX: readonly [number, number] = [64, 35]
/** たまった かいがら の おちる ばしょ(はこの なか) */
const LANDINGS: readonly (readonly [number, number, number])[] = [
  [60.5, 36.6, -12],
  [67, 36.2, 8],
  [73.5, 36.6, -6],
]

const SHELL = '#f6dfb4'
const SHELL_SHADE = shade(SHELL, 0.2)
const WOOD = '#c99359'
const WOOD_DARK = '#a8743f'

/** 小さな かいがら(たからがい)。よこ向き。すじ が 1本 と はを 見せる */
function Cowrie({ x, y, s = 1, rot = 0 }: { readonly x: number; readonly y: number; readonly s?: number; readonly rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="3.7" ry="2.5" fill={SHELL} />
      <ellipse cx="-0.6" cy="-1" rx="2.2" ry="0.9" fill="#fff6dc" />
      <path d="M-3 0.3 Q0 1 3 0.3" fill="none" stroke={SHELL_SHADE} strokeWidth="0.55" strokeLinecap="round" />
      <path d="M-1.6 -0.2 v1 M-0.5 0 v1 M0.6 0 v1 M1.7 -0.2 v1" stroke={SHELL_SHADE} strokeWidth="0.4" strokeLinecap="round" />
    </g>
  )
}

/** 大きな かいがら(むかしの おかね)。台に たてかけて ある */
function BigShell({ t }: SceneProps) {
  const pop = span(t, 0.1, 0.8, backOut)
  const shine = during(t, 1.0, 2.0, 0.4)
  return (
    <Layer scale={pop} origin={[28, 96]}>
      <ellipse cx="27" cy="97" rx="19" ry="2.8" fill="#000000" opacity="0.1" />
      {/* 台の あし 2本(はしら から のびる) */}
      <Bone char={CHAR} n={6} color={WOOD_DARK} width={3} />
      <Bone char={CHAR} n={7} color={WOOD_DARK} width={3} />
      <rect x="20" y="70.5" width="21" height="3.6" rx="1.6" fill={WOOD} />
      {/* かいがら の からだ: たまご がた */}
      <ellipse cx="30" cy="46" rx="11.8" ry="24.5" fill={SHELL} />
      <ellipse cx="25.5" cy="36" rx="3.6" ry="13" fill="#fff6dc" opacity="0.85" />
      <ellipse cx="30" cy="46" rx="11.8" ry="24.5" fill="none" stroke={SHELL_SHADE} strokeWidth="0.8" />
      {/* まんなか の さけめ と はの すじ */}
      <path d="M30 24 Q27.2 46 30 68" fill="none" stroke="#9a6a3c" strokeWidth="3" strokeLinecap="round" />
      <g stroke={SHELL_SHADE} strokeWidth="1" strokeLinecap="round">
        {[34, 41, 48, 55, 62].map((y) => (
          <path key={y} d={`M23.4 ${y} L36.6 ${y - 0.6}`} />
        ))}
      </g>
      <g opacity={shine} fill="#ffffff">
        <path d="M18 24 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1 Z" />
      </g>
    </Layer>
  )
}

/** はこ と その 台。ふた が 開いて いて、なかは からっぽ から たまっていく */
function Chest({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.9, backOut)
  // 落ちた かいがら(おちおわった ものだけ)
  const landed = LANDINGS.filter((_, i) => t >= DROP + i * TRIP + 0.68)
  return (
    <Layer scale={pop} origin={[74, 96]}>
      <ellipse cx="75" cy="97" rx="15" ry="2.6" fill="#000000" opacity="0.1" />
      {/* 台: はしら と ひろい あし */}
      <path d="M62 96 Q64 91 72 90.5 L78 90.5 Q86 91 88 96 Z" fill={WOOD_DARK} />
      <Bone char={CHAR} n={12} color={WOOD} width={5.4} />
      <rect x="70.6" y="50" width="8.4" height="42" rx="1.2" fill={WOOD} opacity="0" />
      {/* ふた(おくへ ひらいた うちがわ) */}
      <rect x="56.5" y="25.6" width="35.5" height="9.6" rx="2" fill={shade(WOOD, 0.2)} />
      <rect x="58.5" y="27.4" width="31.5" height="6" rx="1.4" fill="#e6bd88" />
      {/* ふち の うちがわ(くらい) */}
      <rect x="55.5" y="34.2" width="37" height="4.4" rx="1.4" fill="#5c3a22" />
      {landed.map(([x, y, rot], i) => (
        <Cowrie key={i} x={x} y={y} s={0.85} rot={rot} />
      ))}
      {/* まえの かべ */}
      <rect x="54.5" y="37.6" width="39" height="12.6" rx="2.2" fill={WOOD} />
      <rect x="54.5" y="37.6" width="39" height="3" rx="1.5" fill={shade(WOOD, 0.18)} />
      <rect x="54.5" y="47.4" width="39" height="2.8" rx="1.4" fill={WOOD_DARK} />
      <path d="M61 37.6 v12.6 M87 37.6 v12.6" stroke={WOOD_DARK} strokeWidth="1.6" />
      <rect x="71.2" y="39.6" width="5.6" height="5.4" rx="1.2" fill="#f2c94c" />
      <circle cx="74" cy="42.2" r="0.9" fill="#a8801c" />
    </Layer>
  )
}

/** ふみ台 */
function Stool({ t }: SceneProps) {
  const pop = span(t, 1.2, 1.9, backOut)
  if (pop <= 0) return null
  return (
    <Layer scale={pop} origin={[STOOL_X, GROUND]}>
      <rect x={STOOL_X - 5.2} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x={STOOL_X + 2.6} y={STOOL_TOP + 3} width="2.6" height={GROUND - STOOL_TOP - 3} rx="0.8" fill={WOOD_DARK} />
      <rect x={STOOL_X - 6.8} y={STOOL_TOP} width="13.6" height="3.4" rx="1.4" fill={WOOD} />
    </Layer>
  )
}

/** 主役の 子 の ばしょ・向き・うごき。1人 を 1か所で 描く */
function girlAt(t: number): PersonProps & { readonly shellAt: readonly [number, number] | null; readonly shellAlpha: number } {
  const w = walk(t, { from: -14, to: STOP_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: 44, armSwing: 6 })
  const hop = span(t, HOP, HOP + 0.65, easeInOut)
  const x = STOP_X + (STOOL_X - STOP_X) * hop
  const y = GROUND - (GROUND - STOOL_TOP) * hop
  const lift = Math.sin(hop * Math.PI) * 6
  const place = { ...w, x, y, lift: 0 }
  const hold = holdPose(place, 'chest', 11)
  const base = { ...place, lift, build: 'child', height: 44 } as const

  // かいがら を 1こずつ とって、はこへ
  let amount = 0
  let carrying = 0
  let fall = 0
  let fallIndex = -1
  LANDINGS.forEach((_, i) => {
    const s = t - (DROP + i * TRIP)
    if (s < 0 || s > 1) return
    const up = span(s, 0.05, 0.45, easeInOut)
    const down = span(s, 0.55, 0.95, easeInOut)
    amount = Math.max(amount, up * (1 - down))
    if (s >= 0.1 && s < 0.5) carrying = 1
    if (s >= 0.5 && s < 0.68) {
      fall = span(s, 0.5, 0.68)
      fallIndex = i
    }
  })
  const leftArm = hold.pose.leftArm ? mixLimb(hold.pose.leftArm, { to: OVER_BOX }, amount) : undefined
  const dropped = LANDINGS.filter((_, i) => t >= DROP + i * TRIP + 0.5).length
  const worry = t < DROP + 0.5
  const face: Expression = worry ? (t >= WALK_TO + 0.5 ? 'worried' : 'normal') : dropped >= 3 && t > DROP + 2 * TRIP + 1.0 ? 'joy' : 'smile'
  const pose = { ...w.pose, ...hold.pose, leftArm, head: worry ? 6 : -3 }
  const props: PersonProps = { ...base, pose, face, look: LOOKS.girl }
  const rig = personRig(props)
  const hand = rig.world.arms.left.end
  // 手に もった かいがら、または おちていく かいがら
  const shellAt: readonly [number, number] | null =
    carrying > 0
      ? [hand[0] + 0.3, hand[1] - 0.8]
      : fallIndex >= 0
        ? [hand[0] + (LANDINGS[fallIndex][0] - hand[0]) * fall, hand[1] - 0.8 + (LANDINGS[fallIndex][1] - hand[1] + 0.8) * fall * fall]
        : null
  return { ...props, held: <GirlBasket hold={hold.at} left={Math.max(0, 4 - dropped - (carrying > 0 ? 1 : 0))} />, shellAt, shellAlpha: 1 } as PersonProps & { readonly shellAt: readonly [number, number] | null; readonly shellAlpha: number }
}

/** もっている かご(かいがら が へっていく) */
function GirlBasket({ hold, left }: { readonly hold: readonly [number, number]; readonly left: number }) {
  const items = [SHELL, '#f1d3a0', SHELL, '#f8e6c2'].slice(0, left)
  return <Basket x={hold[0]} y={hold[1]} width={11} items={items} handle={false} />
}

/** かいがらが おちた しゅんかん の 「コト」の すじ */
function Clink({ t }: SceneProps) {
  return (
    <>
      {LANDINGS.map(([x, y], i) => {
        const show = during(t, DROP + i * TRIP + 0.66, DROP + i * TRIP + 0.95, 0.08)
        if (show <= 0) return null
        return (
          <g key={i} opacity={show} stroke="#f0a43c" strokeWidth="0.9" strokeLinecap="round">
            <path d={`M${x - 4} ${y - 4} l-1.6 -1.6 M${x} ${y - 5} v-2.4 M${x + 4} ${y - 4} l1.6 -1.6`} />
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const { shellAt, ...person } = girl
  const head = personRig(person).world.head
  const happy = during(t, DROP + 2 * TRIP + 1.0, INK - 0.1, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sway = wave(t, 3.4)
  void sway
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <BigShell t={t} />
        <Chest t={t} />
        <Stool t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.2, WALK_FROM + 0.1)}>
          <Person {...person} />
          {shellAt && <Cowrie x={shellAt[0]} y={shellAt[1]} s={0.85} rot={-10} />}
          <Hearts t={t} x={head[0] + 3} y={head[1] - 9} show={happy} />
        </Layer>
        <Clink t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

void mix
void easeOut
void PALETTE

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '大きな かいと、からっぽの はこ', sound: 'pop' },
    { at: WALK_FROM, label: 'かいがらを もって あるいてくる' },
    { at: DROP, label: 'かごから かいがらを 1こ とって' },
    { at: DROP + 0.28, label: 'はこの 上へ はこぶ' },
    { at: DROP + 0.5, label: 'ぽとん', sound: 'pop' },
    { at: DROP + TRIP + 0.4, label: 'つぎの 1こ' },
    { at: DROP + 2 * TRIP + 0.55, label: 'また ぽとん', sound: 'pop' },
    { at: DROP + 2 * TRIP + 1.0, label: 'こつこつ たまって にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '貯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
