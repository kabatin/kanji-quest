/*
 * 栄(さかえる): おひさまの ひかりを あびて、木が ぐんぐん そだつ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(ノ・丨・ノ) … おひさまから ふりそそぐ ひかり の すじ
 *   4画目(丿)            … 左がわに さす ひかり の すじ
 *   5画目(一)            … 木の いちばん 上の よこえだ(葉の しげみ の ほね)
 *   6画目(一)            … その したの よこえだ
 *   7画目(丨)            … 木の みき
 *   8・9画目             … 左右に たれた えだ(地面の ちかくまで)
 *
 * ながれ
 *   くもり空。ちいさな 苗(なえ)を 見て 女の子が しょんぼり
 *   → くもが はれて おひさまが 出る。ひかりが ふりそそぐ → 女の子は「はっ」と 見あげる
 *   → 木が ぐんぐん そだって 葉が しげる → 女の子は 大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「栄」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, Notice, PALETTE, Person, Sigh, Sun, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '栄'

/** くぎり の時間(秒) */
const SPROUT = 0.7
/** くもりが はれて おひさまが 出る */
const SUN = 2.3
/** ひかりが ふりそそぐ */
const BEAMS = 2.9
/** 木が そだちはじめる */
const GROW = 3.5
const GROWN = 5.8
/** 女の子が ばんざい */
const CHEER = 5.4
const INK = 7.2
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
/** 女の子の 足もと。木の 左がわ(8画目の 先の さらに 左) */
const GIRL_X = 9
/** 木の ねもと(みき の 7画目) */
const TREE_X = 54
/** ひかりの すじ の 色 */
const BEAM = '#ffc83a'
/** おひさま の 場所(わく の 上はし。ひかり の すじ は ここから ふる) */
const SUN_AT: readonly [number, number] = [52, 1]

/** 苗(なえ)。ほそい くき に ふた葉。木が そだちはじめると、木に かわる */
function Sapling({ t }: SceneProps) {
  const pop = span(t, 0.2, SPROUT, backOut)
  const show = 1 - span(t, GROW, GROW + 0.4)
  if (pop <= 0 || show <= 0) return null
  const sway = wave(t, 2.6) * 4
  return (
    <g opacity={show}>
      <ellipse cx={TREE_X} cy="97.4" rx={Math.max(0, 5 * pop)} ry="1.6" fill="#000000" opacity="0.1" />
      <Layer scale={pop} origin={[TREE_X, GROUND]} rotate={sway}>
        <path d="M54 97 L54 84" stroke={PALETTE.leafDark} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <ellipse cx="49.6" cy="84" rx="4.6" ry="2.6" transform="rotate(-28 49.6 84)" fill={PALETTE.leaf} />
        <ellipse cx="58.4" cy="84" rx="4.6" ry="2.6" transform="rotate(28 58.4 84)" fill={PALETTE.leafLight} />
      </Layer>
    </g>
  )
}

/** 木。ひかりを あびて、ぐんぐん のびて 葉が しげる */
function Tree({ t }: SceneProps) {
  const grown = Math.max(0, span(t, GROW, GROWN, backOut))
  const size = 0.3 + 0.7 * grown
  const sway = wave(t, 3.4) * 1.3
  const leaves = span(t, GROW + 1.0, GROWN + 0.2)
  if (t < GROW) return null
  return (
    <>
      <ellipse cx={TREE_X} cy="97.6" rx={Math.max(0, 18 * size)} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scale={size} origin={[TREE_X, GROUND]}>
        <path d="M45 97 Q51 91 50.4 84 L58.2 84 Q58 91 63.5 97 Z" fill={PALETTE.bark} />
        {/* しげみ は えだ の うしろ。えだ が 手前に 見える */}
        <Canopy x={TREE_X} y={50} r={30} grow={leaves} sway={sway} fruit />
        {[8, 9].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={5.2} />
        ))}
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={5.6} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={8.6} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={5.4} />
        <path d="M52 66 q1.4 5 0 10 M56 78 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** ふりそそぐ ひかり の すじ(1〜4画目)。おひさま の ほうから 1本ずつ のびる */
function Beams({ t }: SceneProps) {
  const shine = wave(t, 1.6) * 0.04
  return (
    <>
      {[1, 2, 3, 4].map((n, i) => {
        const p = span(t, BEAMS + i * 0.22, BEAMS + 0.7 + i * 0.22, easeOut)
        return <Bone key={n} char={CHAR} n={n} color={BEAM} width={3 + shine * 10} to={p} opacity={0.95} />
      })}
    </>
  )
}

/** 女の子の かっこう。しょんぼり → 見あげる → ばんざい */
function girlPose(t: number): PersonPose {
  const look = span(t, SUN + 0.4, SUN + 1.0, easeInOut)
  const cheer = span(t, CHEER, CHEER + 0.5, easeInOut)
  // うでは かんせつの 角度で まぜる(たらす → ちょっと あがる → ばんざいで 木の ほうへ ななめ上)
  const swing = mix(t, SUN + 0.4, SUN + 1.0, 4, 10, easeInOut) + (132 - 10) * cheer
  const bend = 8 - 2 * look + 6 * cheer
  return { torso: 5 - 8 * look, head: 10 - 18 * look, leftArm: { swing, bend }, rightArm: { swing: swing - 4 * cheer, bend } }
}

function Girl({ t }: SceneProps) {
  const face: Expression = t < SUN + 0.5 ? 'worried' : t < CHEER ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - CHEER - 0.4, 0.55)) * 3 * during(t, CHEER + 0.4, INK - 0.4, 0.2)
  return <Person x={GIRL_X} y={GROUND} build="child" height={44} facing="right" look={LOOKS.girl} face={face} gazeY={mix(t, SUN + 0.4, SUN + 1.0, 0.6, -0.8)} lift={hop} pose={girlPose(t)} />
}

/** 空を ゆく 小鳥。木が そだった あとに とんでくる */
function Songbird({ t }: SceneProps) {
  const p = span(t, GROWN, GROWN + 1.2, easeOut)
  if (p <= 0) return null
  const landed = p >= 1
  return <Bird x={112 - p * 26} y={10 + p * 22 - Math.sin(p * Math.PI) * 7} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const overcast = 1 - span(t, SUN - 0.2, SUN + 0.7, easeInOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} overcast={overcast} tufts={[30, 78, 100]} />
        <Sun t={t} x={SUN_AT[0]} y={SUN_AT[1]} r={7} from={SUN} rays={0} />
        <Sapling t={t} />
        <Tree t={t} />
        <Beams t={t} />
        <Layer opacity={span(t, 0.1, 0.4)}>
          <Girl t={t} />
          <Sigh x={GIRL_X + 7} y={55} p={span(t, 1.1, 2.0, easeOut)} show={during(t, 1.1, 2.0, 0.2)} dir={1} />
          <Notice x={GIRL_X + 4} y={50} r={4} show={during(t, SUN + 0.5, SUN + 1.4, 0.15)} dir={1} />
          <Hearts t={t} x={GIRL_X + 4} y={46} show={during(t, CHEER + 0.3, INK - 0.5, 0.3)} />
        </Layer>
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
    { at: 0, label: 'くもり空。ちいさな 苗が ある', sound: 'pop' },
    { at: SUN, label: 'おひさまが 出て、ひかりが ふりそそぐ', sound: 'pop' },
    { at: GROW, label: '木が ぐんぐん そだつ' },
    { at: CHEER, label: '大きく なって ばんざい', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '栄 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
