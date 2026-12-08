/*
 * 志(こころざし): 夜空を 見あげて、「うちゅうひこうしに なる!」と 心に きめる 子ども。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ロケットの よこに ひろがる つばさ(まん中あたりの 高さ)
 *   2画目(丨)  … ロケットの ほんたい(さき から おしり まで)
 *   3画目(一)  … ロケットが たっている 月の じめん(ゆめの なかの 足場)
 *   4・6・7画目 … 子どもの 胸の 前で ひかる ちいさな 光の つぶ(心)
 *   5画目(ぼうる) … 子どもの 足もとの 大きな 丘の ふくらみ(心の うつわ)
 *
 * ながれ
 *   夜。子どもが 空を 見あげる(まだ 自信が ない)
 *   → 「ゆめ」の ふきだしが ぽん と 出て、月の 上に ロケットが 立つ
 *   → 子どもは 手を 胸に あてて、ぐっと 心に きめる(胸に ハートが ともる)
 *   → こぶしを つきあげて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「志」が のこる
 *
 * 人は Person(正面)。目線は gazeY で 空へ。ロケット・ふきだし・ハートは ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, type PersonProps } from '../sceneFigures'

const CHAR = '志'

const BUBBLE = 1.3
const DECIDE = 3.0
const CHEER = 4.6
const INK = 5.8
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const KID_X = 30
const KID_H = 40

const HULL = '#f4f6fa'
const HULL_SHADE = '#c9d2e0'
const RED = '#e5463b'
const MOON = '#d9dce6'
const MOON_DARK = '#b8bccb'
const HEART = '#ff6b8e'

/** 子どもの ポーズ: みあげる → 手を 胸に → こぶし を つきあげる */
function kidProps(t: number): PersonProps {
  const press = span(t, DECIDE, DECIDE + 0.5, easeInOut)
  const fist = span(t, CHEER, CHEER + 0.5, backOut)
  const chest: readonly [number, number] = [KID_X - 2.5, GROUND - KID_H * 0.58]
  const up: readonly [number, number] = [KID_X - 11, GROUND - KID_H - 12]
  const hang = { swing: 6, bend: 8 }
  const rightArm = mixLimb(mixLimb(hang, { to: chest }, press), { to: up }, fist)
  const joy = t >= CHEER
  const face = t >= CHEER ? 'joy' : t >= DECIDE ? 'strain' : t >= BUBBLE ? 'normal' : 'worried'
  const gazeY = t < DECIDE ? -1 : joy ? -0.6 : 0
  return {
    x: KID_X,
    y: GROUND,
    build: 'child',
    height: KID_H,
    facing: 'front',
    look: LOOKS.boy,
    face,
    gazeY,
    lift: joy ? Math.abs(wave(t - CHEER, 0.7)) * 1.6 * (1 - span(t, CHEER + 1.4, CHEER + 1.8)) : 0,
    pose: { rightArm, leftArm: hang, head: t < DECIDE ? -14 : -2 },
  }
}

/** 月の じめん(3画目)。ふきだし の 中の ゆめの 足場 */
function MoonGround() {
  return (
    <>
      <path d="M26 53 Q27 49 33 49.5 L75 48.5 Q82 49 83 53 Z" fill={MOON} />
      <path d="M30 53 Q31 51.4 35 51.6 L72 51 Q78 51.4 79 53 Z" fill={MOON_DARK} />
      <ellipse cx="38" cy="50.4" rx="2.6" ry="0.9" fill={MOON_DARK} />
      <ellipse cx="72" cy="50" rx="2" ry="0.7" fill={MOON_DARK} />
    </>
  )
}

/** ロケット(2画目が ほんたい、1画目が つばさ) */
function Rocket({ t }: SceneProps) {
  const pop = span(t, BUBBLE + 0.5, BUBBLE + 1.1, backOut)
  const flame = span(t, DECIDE + 0.2, DECIDE + 0.6)
  const flick = 1 + wave(t, 0.18) * 0.18
  return (
    <Layer scaleY={Math.max(0, pop)} scaleX={Math.max(0, 0.5 + 0.5 * pop)} origin={[54.5, 49]}>
      {/* つばさ(まん中の 高さで よこへ) */}
      <path d="M54.5 24 L33 34 Q30 36 34 36.6 L54.5 33 L75 36.6 Q79 36 76 34 Z" fill={RED} />
      {/* ほんたい */}
      <path d="M54.5 11 Q61 20 60.2 31 L60.2 44 Q60.2 46 58 46 L51 46 Q48.8 46 48.8 44 L48.8 31 Q48 20 54.5 11 Z" fill={HULL} />
      <path d="M54.5 11 Q60 19 60 28 L56.5 28 Q57 19 54.5 11 Z" fill={HULL_SHADE} />
      <path d="M54.5 11 Q58 15 59 20 L50 20 Q51 15 54.5 11 Z" fill={RED} />
      <circle cx="54.5" cy="26" r="3.1" fill="#7cc4f2" />
      <circle cx="54.5" cy="26" r="3.1" fill="none" stroke={HULL_SHADE} strokeWidth="1" />
      <path d="M48.8 40 L44.5 47 L48.8 46 Z M60.2 40 L64.5 47 L60.2 46 Z" fill={RED} />
      {/* ほのお(つかの間 ぽっと ともる) */}
      <ellipse cx="54.5" cy="48.5" rx={3 * flame} ry={3.2 * flame * flick} fill="#ffb347" opacity={0.9 * flame} />
      <ellipse cx="54.5" cy="48" rx={1.6 * flame} ry={2 * flame * flick} fill="#fff1b8" opacity={flame} />
    </Layer>
  )
}

/** ゆめの ふきだし(ふくらむ) */
function DreamBubble({ t }: SceneProps) {
  const grow = Math.max(0, span(t, BUBBLE, BUBBLE + 0.6, backOut))
  const c1 = span(t, BUBBLE - 0.3, BUBBLE - 0.05, easeOut)
  const c2 = span(t, BUBBLE - 0.15, BUBBLE + 0.15, easeOut)
  return (
    <>
      <circle cx="33.5" cy="52.5" r={1.6 * c1} fill="#ffffff" opacity="0.8" />
      <circle cx="37.5" cy="49.6" r={2.4 * c2} fill="#ffffff" opacity="0.8" />
      <Layer scale={grow} origin={[54.5, 54]}>
        <ellipse cx="54.5" cy="31" rx="46" ry="24.5" fill="#26335f" opacity="0.88" />
        <ellipse cx="54.5" cy="31" rx="46" ry="24.5" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
        {[[18, 20], [92, 18], [88, 40], [22, 40], [74, 10]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.8 + 0.3 * Math.abs(wave(t + i, 1.4))} fill="#fff1b8" />
        ))}
        <MoonGround />
        <Rocket t={t} />
      </Layer>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidProps(t)
  const chestY = GROUND - KID_H * 0.58
  const light = span(t, DECIDE + 0.3, DECIDE + 0.9, backOut)
  const pulse = 1 + wave(t, 0.8) * 0.12
  const heartS = Math.max(0, light) * pulse
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={2} moon={[92, 12]} moonPhase="crescent" />
        <DreamBubble t={t} />
        <Person {...kid} />
        {/* 胸の ハート: 心に きめた しるし */}
        <Layer x={KID_X + 2.6} y={chestY} scale={heartS} origin={[0, 0]}>
          <path d="M0 2.4 C-4 -0.6 -2.8 -3.4 0 -1.8 C2.8 -3.4 4 -0.6 0 2.4 Z" fill={HEART} />
        </Layer>
        <Hearts t={t} x={KID_X + 6} y={chestY - 6} show={during(t, DECIDE + 0.6, CHEER + 0.2, 0.3)} />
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
    { at: 0, label: '夜空を 見あげる', sound: 'pop' },
    { at: BUBBLE, label: 'ゆめの 中に ロケット', sound: 'pop' },
    { at: DECIDE, label: '心に きめる' },
    { at: CHEER, label: 'こぶしを つきあげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '志 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
