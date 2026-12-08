/*
 * 縦(たて): くもが いとに ぶらさがり、まっすぐ 下へ おりる。
 *
 * ほね(画と絵の対応)
 *   9画目(丨)   … くもが おりていく 1本の いと(まっすぐ たて に のびる)
 *   13画目(丨)  … 絵では とくに 作らない(字の画は <Ink> が書く)
 *   糸(1〜6画目)・従(7〜16画目) … 「くも」が「いと」で「したがう」ように おりる ようす
 *   (いと と くも の おりる たて の 道 が、字の 名前「たて」の もと)
 *
 * ながれ
 *   木の えだ に くもが いる → 下に 花が さいて、くもは「はっ」と 気づく
 *   → おりたいけど こわくて もじもじ(あせ) → えいっと えだ から とびおりる
 *   → いと を のばしながら、すーっと まっすぐ 下へ
 *   → 花の 上 に ぴたっと とまって、にっこり(ハート)
 *   → ほね が ひかって、絵が うすくなり、字「縦」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, Hearts, Notice, PALETTE, Sweat } from '../sceneFigures'

const CHAR = '縦'

/** くぎり の時間(秒) */
const BLOOM = 0.7
const NOTICE = 1.7
const HESITATE = 2.5
const JUMP = 3.4
const LAND = 5.6
const INK = 6.7
const DONE = 9.7
const DURATION = 10.3

/** いと の x(9画目の たて線 の 上) */
const THREAD_X = 50.5
/** えだ の 上面 の y と、えだ の太さ */
const BRANCH_Y = 30
/** くも の 高さ(えだ に のっている とき・花の 上 に とまった とき) */
const PERCH_Y = 16
const HANG_Y = 50
const GROUND = 96
const FLOWER_SIZE = 1.7
const SPIDER_SIZE = 1.8

const SPIDER = '#4a3a5c'
const SPIDER_LIGHT = '#6a5880'
const THREAD = '#ffffff'

type SpiderFace = 'normal' | 'worried' | 'scared' | 'joy'

/** くもの 目と口。(0,0) は あたま の まんなか */
function SpiderFaceMark({ face, blink }: { readonly face: SpiderFace; readonly blink: boolean }) {
  const eyeY = -0.4
  return (
    <>
      {face === 'joy' || blink ? (
        <path d={`M-2.1 ${eyeY + 0.5} q0.9 -1.2 1.8 0 M0.3 ${eyeY + 0.5} q0.9 -1.2 1.8 0`} fill="none" stroke="#ffffff" strokeWidth="0.5" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="-1.2" cy={eyeY} r="1" fill="#ffffff" />
          <circle cx="1.2" cy={eyeY} r="1" fill="#ffffff" />
          <circle cx={face === 'scared' ? -1.2 : -1.1} cy={eyeY + (face === 'normal' ? 0 : 0.35)} r="0.5" fill={PALETTE.eye} />
          <circle cx={face === 'scared' ? 1.2 : 1.3} cy={eyeY + (face === 'normal' ? 0 : 0.35)} r="0.5" fill={PALETTE.eye} />
        </>
      )}
      {(face === 'worried' || face === 'scared') && (
        <path d={`M-2.4 ${eyeY - 1.4} l1.8 0.7 M2.4 ${eyeY - 1.4} l-1.8 0.7`} fill="none" stroke="#ffffff" strokeWidth="0.45" strokeLinecap="round" />
      )}
      {face === 'joy' && <path d="M-1.1 0.8 Q0 2.2 1.1 0.8 Z" fill={PALETTE.mouth} />}
      {face === 'normal' && <path d="M-0.8 1.1 Q0 1.6 0.8 1.1" fill="none" stroke="#ffffff" strokeWidth="0.4" strokeLinecap="round" />}
      {face === 'worried' && <path d="M-0.9 1.5 Q0 0.8 0.9 1.5" fill="none" stroke="#ffffff" strokeWidth="0.4" strokeLinecap="round" />}
      {face === 'scared' && <ellipse cx="0" cy="1.3" rx="0.7" ry="0.9" fill={PALETTE.mouth} />}
      <circle cx="-2.3" cy="0.9" r="0.7" fill={PALETTE.cheek} opacity="0.7" />
      <circle cx="2.3" cy="0.9" r="0.7" fill={PALETTE.cheek} opacity="0.7" />
    </>
  )
}

/**
 * くも。足は あたま(頭胸部)の よこ から 左右 4本ずつ、ひざ で まがって 先は 下へ。
 * おしり(はらの うしろ)は 上、あたま は 下。いと は おしり から 出る(ほんものの くも と おなじ)。
 * (0,0) は あたま と はら の つなぎ目。
 */
function Spider({ x, y, t, face, legSwing = 1, reach = 1, size = SPIDER_SIZE }: { readonly x: number; readonly y: number; readonly t: number; readonly face: SpiderFace; readonly legSwing?: number; readonly reach?: number; readonly size?: number }) {
  const blink = (t % 2.6) > 2.5
  return (
    <Layer x={x} y={y} scale={size}>
      {[-1, 1].map((side) => (
        <g key={side} fill="none" stroke={SPIDER} strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
          {[0, 1, 2, 3].map((i) => {
            const flutter = wave(t, 0.55, i * 0.9 + (side > 0 ? 0.4 : 0)) * 1.3 * legSwing
            const root = [side * 1.6, 0.4 + i * 0.7] as const
            const knee = [side * (5.8 + i * 0.4), -3.4 + i * 1.9 - flutter * 0.6] as const
            const foot = [side * (8.4 - i * 0.3), (1.6 + i * 3.0) * reach + flutter] as const
            return <path key={i} d={`M${root[0]} ${root[1]} L${knee[0]} ${knee[1]} L${foot[0]} ${foot[1]}`} />
          })}
        </g>
      ))}
      <ellipse cx="0" cy="-3.6" rx="3.6" ry="3.9" fill={SPIDER} />
      <ellipse cx="-1" cy="-5" rx="1.2" ry="1.5" fill={SPIDER_LIGHT} />
      <circle cx="0" cy="1.2" r="3" fill={SPIDER} />
      <SpiderFaceMark face={face} blink={blink} />
    </Layer>
  )
}

/** 木の えだ。右から のびて、くもの いる ところ まで。葉の しげみ つき */
function Branch({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, backOut)
  const sway = wave(t, 3.4) * 1.0
  return (
    <Layer scale={grow} origin={[109, 30]}>
      <path d={`M112 ${BRANCH_Y + 5} L112 ${BRANCH_Y - 3} Q86 ${BRANCH_Y - 4.5} 58 ${BRANCH_Y - 1} Q46 ${BRANCH_Y} 40 ${BRANCH_Y + 2} Q48 ${BRANCH_Y + 4} 60 ${BRANCH_Y + 4.5} Q86 ${BRANCH_Y + 5} 112 ${BRANCH_Y + 5} Z`} fill={PALETTE.bark} />
      <path d={`M62 ${BRANCH_Y + 1.8} Q80 ${BRANCH_Y + 1} 100 ${BRANCH_Y + 1.6}`} fill="none" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
      <Layer rotate={sway} origin={[95, 25]} y={13}>
        <circle cx="97" cy="8" r="11" fill={PALETTE.leafDark} />
        <circle cx="86" cy="6" r="7.5" fill={PALETTE.leafDark} />
        <circle cx="98" cy="5" r="8" fill={PALETTE.leaf} />
        <circle cx="86" cy="3" r="5.5" fill={PALETTE.leaf} />
        <circle cx="76" cy="12" r="3.6" fill={PALETTE.leafLight} />
      </Layer>
    </Layer>
  )
}

/** くもの 高さ(おりる とちゅう も 入る) */
function spiderY(t: number): number {
  // おりる まえ に ちょっと しゃがんで はずみ を つける
  const crouch = Math.sin(span(t, JUMP - 0.45, JUMP) * Math.PI) * 0.9
  const drop = span(t, JUMP, LAND, easeInOut)
  return mix(drop, 0, 1, PERCH_Y, HANG_Y) + crouch
}

function faceAt(t: number): SpiderFace {
  if (t < NOTICE) return 'normal'
  if (t < HESITATE) return 'worried'
  if (t < LAND) return 'scared'
  return 'joy'
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const y = spiderY(t)
  const landed = t >= LAND
  // おりる ときの ゆれ(いとの さき で ぶらぶら)。止まった あとは ゆっくり ゆれて おちつく
  const settle = 1 - span(t, LAND, LAND + 1.2)
  const swing = span(t, JUMP, JUMP + 0.4) > 0 ? wave(t, 1.1) * 0.7 * (landed ? settle : 1) : 0
  const x = THREAD_X + swing
  const hanging = t >= JUMP
  const threadTop = BRANCH_Y + 1
  // はらの 上 から いと が 出る
  const abdomenTop = y - 3.6 * SPIDER_SIZE - 3.9 * SPIDER_SIZE
  const flowerSway = wave(t, 2.2) * 2.2 + (landed ? Math.sin(span(t, LAND, LAND + 0.5) * Math.PI) * 4 : 0)
  const bounce = landed ? Math.sin(span(t, LAND, LAND + 0.6) * Math.PI) * 1.6 : 0
  const worry = during(t, HESITATE + 0.1, JUMP - 0.1, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Branch t={t} />
        {/* 地面から 花が さく。くもが おりたい わけ */}
        <Flower x={THREAD_X} y={GROUND} color="#f07f9e" grow={span(t, BLOOM, BLOOM + 0.8)} sway={flowerSway} size={FLOWER_SIZE} />
        {/* ちょうちょ が 花に とんでくる(にぎやかし) */}
        {t > LAND - 0.4 && <Butterfly x={78 - span(t, LAND - 0.4, LAND + 0.8, easeOut) * 17 + wave(t, 1.3) * 1.5} y={70 + wave(t, 1.7) * 3 - span(t, LAND - 0.4, LAND + 0.8) * 6} t={t} />}
        {/* いと: えだ から くもの おしり まで まっすぐ */}
        {hanging && <line x1={THREAD_X} y1={threadTop} x2={x} y2={Math.max(abdomenTop, threadTop)} stroke={THREAD} strokeWidth="0.7" strokeLinecap="round" />}
        <Layer opacity={span(t, 0.35, 0.7)}>
          <Spider x={x} y={y - bounce} t={t} face={faceAt(t)} legSwing={hanging && !landed ? 1.4 : 0.8} reach={mix(span(t, JUMP - 0.1, JUMP + 0.5), 0, 1, 0.5, 1)} />
        </Layer>
        <Notice x={THREAD_X - 7} y={PERCH_Y + 3} r={8} show={during(t, NOTICE - 0.3, NOTICE + 0.5, 0.15)} />
        <Sweat t={t} x={THREAD_X + 9} y={PERCH_Y - 1} show={worry} dir={1} />
        <Hearts t={t} x={x + 8} y={y - 6} show={during(t, LAND + 0.2, INK - 0.1, 0.25)} />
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
    { at: 0, label: '木の えだ に くもが いる', sound: 'pop' },
    { at: NOTICE, label: '下に 花が さいて、はっと 気づく' },
    { at: HESITATE, label: 'おりたいけど こわくて もじもじ' },
    { at: JUMP, label: 'えいっと とびおりて、いと で すーっと まっすぐ 下へ', sound: 'pop' },
    { at: LAND, label: '花の 上 に ぴたっ。にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '縦 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
