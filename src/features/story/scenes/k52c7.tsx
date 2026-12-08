/*
 * 勇(ゆう): とびばこの まえで どきどき。でも わき水の ように 力が わいて、ぴょんと とびこえる。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(甬) … とびばこ。4画目 = とびばこの 上の ふち、3画目 = 左がわ、
 *                    5・6・7画目 = だんの すじ、1・2画目 = 上を とびこえる 子の うで と かみ
 *                    (字の 上の ほうに 子どもが とんでいる)
 *   8画目(力)  … とびばこの 上の ふち と みぎがわ(下の ほう)
 *   9画目(ノ)  … 足もとに たまった わき水 が ななめに ひろがる あと(ふみきりの あし)
 *   (人と 物の 正しさを 先に まもる ので、画と 絵は だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   とびばこが 出てくる → 子どもが あるいて きて、どきどき(汗・しんぞう)
 *   → 足もとに わき水が ぷくぷく わいて、青い つぶが 体に のぼる → 目が きりっと
 *   → はしって ぴょーんと とびこえ、よろこんで ばんざい → ほね が ひかって 字「勇」
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Person, personRig, run, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '勇'

/** くぎり の時間(秒) */
const COME = 0.5
const STOP = 1.7
const SPRING = 3.2
const RUN = 5.3
const JUMP = 6.0
const LAND = 7.0
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_HEIGHT = 44
/** 子どもの 立つ x(こし) */
const KID_X = 13
/** とびばこ(8画目 の 上の ふち と みぎがわ に あわせる) */
const BOX = { left: 27, right: 79, top: 68 } as const

const WOOD = '#d9a45f'
const WOOD_DARK = '#b97f3e'
const CUSHION = '#5e8fd6'
const WATER = '#7cc4f2'
const WATER_LIGHT = '#bfe6fb'

/** とびばこ: 上の クッション と 3だんの わく */
function VaultBox({ grow }: { readonly grow: number }) {
  if (grow <= 0) return null
  const h = GROUND - BOX.top
  const tier = (h - 7) / 3
  return (
    <Layer scaleY={grow} origin={[53, GROUND]} opacity={Math.min(1, grow * 2)}>
      <ellipse cx="53" cy={GROUND + 1.6} rx="30" ry="2.6" fill="#000000" opacity="0.12" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={BOX.left + 1 + i * 0.6} y={BOX.top + 7 + i * tier} width={BOX.right - BOX.left - 2 - i * 1.2} height={tier} rx="0.8" fill={i % 2 === 0 ? WOOD : WOOD_DARK} />
      ))}
      <rect x={BOX.left} y={BOX.top} width={BOX.right - BOX.left} height="8" rx="3" fill={CUSHION} />
      <rect x={BOX.left + 2} y={BOX.top + 1} width={BOX.right - BOX.left - 4} height="2" rx="1" fill="#ffffff" opacity="0.28" />
    </Layer>
  )
}

/** 足もとの わき水: 地面から ぷくぷく わいて、ちいさな いずみに なる */
function Spring({ t }: { readonly t: number }) {
  const grow = span(t, SPRING, SPRING + 0.7, backOut)
  const fade = 1 - span(t, JUMP - 0.3, JUMP + 0.5)
  if (grow <= 0 || fade <= 0) return null
  const rx = 9 * Math.min(1, grow)
  return (
    <g opacity={fade}>
      <ellipse cx={KID_X} cy={GROUND + 0.8} rx={rx} ry={rx * 0.22} fill={WATER} />
      <ellipse cx={KID_X} cy={GROUND + 0.5} rx={rx * 0.6} ry={rx * 0.12} fill={WATER_LIGHT} />
      {[0, 1, 2, 3].map((i) => {
        const p = (((t - SPRING) * 1.3 + i * 0.25) % 1 + 1) % 1
        const x = KID_X + (i - 1.5) * 4.2
        const y = GROUND - 1 - Math.sin(p * Math.PI) * 6.5
        return <circle key={i} cx={x} cy={y} r={Math.max(0, 1.1 + (i % 2) * 0.5) * (0.6 + 0.4 * Math.sin(p * Math.PI))} fill={WATER_LIGHT} stroke={WATER} strokeWidth="0.4" />
      })}
    </g>
  )
}

/** 青い つぶが 足もとから 体の なかへ のぼる(力が わいてくる) */
function PowerDrops({ t, cx, top }: { readonly t: number; readonly cx: number; readonly top: number }) {
  const show = during(t, SPRING + 0.5, RUN - 0.1, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = (((t - SPRING) * 0.9 + i / 6) % 1 + 1) % 1
        const side = i % 2 === 0 ? -1 : 1
        const x = cx + side * (6 - p * 3.5) + Math.sin(p * 6 + i) * 0.8
        const y = GROUND - 2 - p * (GROUND - top - 12)
        return (
          <path key={i} d="M0 -2.2 Q1.5 0 0 1.2 Q-1.5 0 0 -2.2 Z" fill={WATER} opacity={Math.sin(p * Math.PI)} transform={`translate(${x} ${y}) scale(${1.1 + (i % 3) * 0.2})`} />
        )
      })}
    </g>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const arrive = walk(t, { from: -14, to: KID_X, start: COME, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const dash = run(t, { from: KID_X, to: 15, start: RUN, end: JUMP, build: 'child', height: KID_HEIGHT })
  const base = t < RUN ? arrive : dash
  const jump = span(t, JUMP, LAND - 0.1)
  const flying = t >= JUMP && t < LAND
  const settle = span(t, LAND - 0.1, LAND + 0.4, easeOut)

  // さいしょ: 手を ぎゅっと にぎって どきどき。わき水で 腕を ぐっと ひく
  const worry = wave(t, 0.5) * 2
  const power = span(t, SPRING + 0.4, SPRING + 1.4, easeInOut)
  const stand: PersonPose = {
    leftArm: { swing: 6 - power * 20, bend: 20 + power * 50 },
    rightArm: { swing: 6 - power * 20, bend: 20 + power * 50 },
    torso: 4 - power * 4 + worry * 0.4,
    head: 6 - power * 10,
  }
  // ぴょーん: うで を うしろ から まえ へ ふり上げ、足 を ひらく
  const arcX = mix(t, JUMP, LAND - 0.1, 15, 86, easeInOut)
  const lift = Math.pow(Math.sin(jump * Math.PI), 0.4) * 50
  const air: PersonPose = {
    leftArm: mixLimb({ swing: -50, bend: 10 }, { swing: 125, bend: 10 }, easeOut(span(t, JUMP, JUMP + 0.35))),
    rightArm: mixLimb({ swing: -50, bend: 10 }, { swing: 125, bend: 10 }, easeOut(span(t, JUMP, JUMP + 0.35))),
    leftLeg: { swing: 55, bend: 25 },
    rightLeg: { swing: -25, bend: 55 },
    torso: 8,
    head: -4,
  }
  const landed: PersonPose = {
    leftArm: mixLimb({ swing: 125, bend: 10 }, { swing: 135, bend: 5 }, settle),
    rightArm: mixLimb({ swing: 125, bend: 10 }, { swing: 135, bend: 5 }, settle),
    leftLeg: { swing: 6, bend: 10 },
    rightLeg: { swing: -6, bend: 12 },
    torso: -2,
    head: -6,
  }

  if (flying) return { ...base, x: arcX, lift, pose: air, face: 'joy' as const, gazeY: -0.3 }
  if (t >= LAND - 0.1) return { ...base, x: 86, lift: 0, pose: landed, face: 'joy' as const, gazeY: -0.2 }
  if (t >= RUN) return { ...base, face: 'strain' as const, gazeY: 0 }
  // 立ち止まって いる 間
  const stopped = t >= STOP
  const face = t < SPRING ? 'worried' : t < SPRING + 1.1 ? 'surprised' : 'strain'
  return { ...base, pose: stopped ? stand : base.pose, face: face as 'worried' | 'surprised' | 'strain', gazeY: 0 }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, y: GROUND })
  const head = rig.world.head
  const boxGrow = span(t, 0, 0.6, backOut)
  const squat = t >= STOP && t < SPRING + 1
  const jumping = t >= JUMP && t < LAND
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={mix(t, 0, 6, 114, 84)} y={12 + wave(t, 1.4) * 2} t={t} flying size={0.8} />
        <VaultBox grow={boxGrow} />
        <Spring t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.2)}>
          <Person {...kid} y={GROUND} look={LOOKS.boy} />
          <PowerDrops t={t} cx={kid.x} top={GROUND - KID_HEIGHT} />
          <Sweat t={t} x={head[0] - 7} y={head[1] - 5} show={during(t, STOP, SPRING, 0.2)} />
          {squat && t < SPRING ? (
            <g opacity={during(t, STOP + 0.2, SPRING, 0.2)} fill="none" stroke="#e05a5a" strokeWidth="0.9" strokeLinecap="round">
              <path d={`M${head[0] + 9} ${head[1] + 4} q1.4 -1.8 0 -3.4 M${head[0] + 12} ${head[1] + 5} q2 -2.6 0 -5`} />
            </g>
          ) : null}
        </Layer>
        {jumping ? <Dust x={16} y={GROUND} p={span(t, JUMP, JUMP + 0.5)} /> : null}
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
    { at: 0, label: 'とびばこが 出てくる', sound: 'pop' },
    { at: COME, label: 'どきどき。とべるかな' },
    { at: SPRING, label: 'わき水の ように 力が わいてくる', sound: 'pop' },
    { at: RUN, label: 'はしって、ぴょーん', sound: 'pop' },
    { at: LAND, label: 'とべた！ ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '勇 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
