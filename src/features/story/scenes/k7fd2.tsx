/*
 * 習(ならう): 白い ひなどりが、はねを ぱたぱた。なんども とぶ れんしゅう。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … ひなどりの 左の はね(はね を ひろげた かたち。2・3画目は 羽の すじ)
 *   4・5・6画目 … ひなどりの 右の はね
 *   7画目       … あたまの てっぺんの 小さな 羽(ふさ)
 *   8〜11画目   … 白い まるい 体(はこ の かたち。えんで 白く ふくらんだ おなか)
 *   さいごに ばんざい する ように 両はねを 立てた しゅんかん、はね が 字の 羽の 位置に そろう。
 *
 * ながれ
 *   のはらに、白い ひなどりが ちょこんと いる(はねは たたんだまま)
 *   → 大きな とりが 空を とんでいく。ひなどり「はっ」と 見あげる
 *   → まねして ぱたぱた。ちょっと はねた けど、ぽとん。しゅん…(うまく とべない)
 *   → もういちど。ぐっと 力を 入れて、ぱたぱた ぱたぱた。だんだん 高く ぴょんぴょん
 *   → おおきく ジャンプ! はねが ぴんと 立って、大よろこび → ほね が ひかって、絵が うすくなり、字「習」が のこる
 *
 * ひなどり・大きな とり は 部品に ないので、ここで 小さな 関数に して 描く(ひなどりは 鳥 部品の 小鳥 とは ちがう 形)。
 */
import { backOut, during, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, Notice, Sigh, Sweat } from '../sceneFigures'

const CHAR = '習'

/** くぎり の時間(秒) */
const BIRD_FROM = 1.0
const BIRD_TO = 2.7
const TRY1 = 2.6
const PLOP = 3.7
const TRY2 = 4.4
const CROUCH = 5.75
const JUMP_FROM = 6.0
/** はねが ぴんと 立ちきる */
const WINGS_UP = 6.71
const LAND = 7.4
const INK = 7.7
const DONE = 10.7
const DURATION = 11.4

const GROUND = 98
const CX = 56

const FLUFF = '#fffdf0'
const FLUFF_SHADE = '#ecdcab'
const WING = '#f3e4b0'
const WING_LINE = '#d2bb78'
const BEAK = '#f5a623'
const EYE = '#3a2a22'
const CHEEK = '#f7b7a0'

/** はねの つけね(左・右)。体の かたの あたり */
const ROOT_L = 42
const ROOT_R = 70
const ROOT_Y = 66
/** はねを たたんだ とき、体の よこに たれる むき(度) */
const FOLD = 150
const REST = 0.05

/** はねを どれだけ 立てているか(0 = たたむ、1 = ぴんと 立つ) */
function raise(t: number): number {
  if (t < TRY1) return REST
  if (t < PLOP) {
    // はじめは ひくく ぱたぱた。さいごは しょんぼり たたむ
    const osc = 0.5 - 0.5 * Math.cos(((2 * Math.PI) * (t - TRY1)) / 0.42)
    return REST + 0.4 * osc * span(t, TRY1, TRY1 + 0.2) * (1 - span(t, PLOP - 0.2, PLOP))
  }
  if (t < TRY2) return REST
  if (t < WINGS_UP) {
    // だんだん 大きく ぱたぱた。さいごの ふりは ちょうど 上で 止まる(10.5 かい ぶん)
    const osc = 0.5 - 0.5 * Math.cos(((2 * Math.PI) * (t - TRY2)) / 0.22)
    const amp = 0.4 + 0.6 * span(t, TRY2, WINGS_UP)
    return REST + (amp - REST) * osc
  }
  return 1
}

/** からだ の ういている 高さ(ぴょん と はねる) */
function lift(t: number): number {
  if (t >= TRY1 && t < PLOP) return 1.6 * Math.abs(Math.sin((Math.PI * (t - TRY1)) / 0.55))
  if (t >= TRY2 && t < JUMP_FROM) return (1 + 3 * span(t, TRY2, JUMP_FROM)) * Math.abs(Math.sin((Math.PI * (t - TRY2)) / 0.4))
  if (t >= JUMP_FROM && t < LAND) return 9 * Math.sin(Math.PI * span(t, JUMP_FROM, LAND))
  return 0
}

/** ぐっと しゃがむ・ぽとん と おりる ときの つぶれ */
function squash(t: number): number {
  const bump = (from: number, to: number, size: number) => Math.sin(span(t, from, to) * Math.PI) * size
  return bump(PLOP - 0.1, PLOP + 0.25, 0.1) + bump(CROUCH, JUMP_FROM, 0.09) + bump(LAND, LAND + 0.3, 0.09)
}

type Face = 'normal' | 'sad' | 'strain' | 'joy'

function faceAt(t: number): Face {
  if (t < PLOP) return 'normal'
  if (t < TRY2) return 'sad'
  if (t < WINGS_UP) return 'strain'
  return 'joy'
}

/** 大きな とり が とんでいく とちゅうの 場所 */
function passingBird(t: number): { readonly x: number; readonly y: number } {
  const p = span(t, BIRD_FROM, BIRD_TO)
  return { x: 122 - p * 140, y: 14 + Math.sin(p * Math.PI * 2) * 2.5 - p * 2 }
}

/** ひなどりの はね。0 のとき たれて 小さく、1 のとき 字の 羽の ように 立つ。side は 左 か 右 */
function ChickWing({ k, side }: { readonly k: number; readonly side: 'left' | 'right' }) {
  const left = side === 'left'
  const root = left ? ROOT_L : ROOT_R
  const angle = (1 - k) * FOLD * (left ? -1 : 1)
  const size = 0.55 + 0.45 * k
  // 右の はね は 左の はね を ひっくりかえした 形(x' = 112 - x。体の まんなか 56 で 左右 たいしょう)
  const flip = left ? undefined : 'translate(112 0) scale(-1 1)'
  return (
    <Layer rotate={angle} origin={[root, ROOT_Y]}>
      <Layer scale={size} origin={[root, ROOT_Y]}>
        <g transform={flip}>
          <path d="M41 70 C33 62 23 46 19 21 Q25 25 30 22 Q34 27 39 24 Q43 29 47 27 C48 42 47 60 45 69 Z" fill={WING} />
          <path d="M28 30 Q31 44 39 56 M37 31 Q39 42 42 52" fill="none" stroke={WING_LINE} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </Layer>
    </Layer>
  )
}

/** ひなどりの 顔(あたまの まんなか = 55, 56)。gx・gy は 目線 */
function ChickFace({ face, gx, gy }: { readonly face: Face; readonly gx: number; readonly gy: number }) {
  const dots = face === 'normal' || face === 'sad'
  const eyeY = 56 + gy
  return (
    <>
      <circle cx="47.6" cy="59.6" r="1.8" fill={CHEEK} opacity="0.85" />
      <circle cx="62.4" cy="59.6" r="1.8" fill={CHEEK} opacity="0.85" />
      {dots && (
        <>
          <circle cx={51 + gx} cy={eyeY} r="1.35" fill={EYE} />
          <circle cx={59 + gx} cy={eyeY} r="1.35" fill={EYE} />
        </>
      )}
      {face === 'sad' && <path d="M48.6 53.8 L53 52 M61.4 53.8 L57 52" fill="none" stroke={EYE} strokeWidth="0.9" strokeLinecap="round" />}
      {face === 'strain' && <path d="M49.4 54.2 L52.8 56 L49.4 57.8 M60.6 54.2 L57.2 56 L60.6 57.8" fill="none" stroke={EYE} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />}
      {face === 'joy' && <path d="M49.2 57.2 Q51.2 54.2 53.2 57.2 M56.8 57.2 Q58.8 54.2 60.8 57.2" fill="none" stroke={EYE} strokeWidth="1.1" strokeLinecap="round" />}
      {face === 'joy' ? (
        <>
          <path d="M52.6 59 L57.4 59 L55 63.4 Z" fill={BEAK} />
          <path d="M53.6 59.6 L56.4 59.6 L55 62 Z" fill="#c4452f" />
        </>
      ) : (
        <path d="M53.2 59.2 L56.8 59.2 L55 61.8 Z" fill={BEAK} />
      )}
    </>
  )
}

/** 白い ひなどり。体は まるく、あたまの てっぺんに ふさ、あしは だいだい いろ */
function Chick({ t }: SceneProps) {
  const k = raise(t)
  const bird = passingBird(t)
  const looking = during(t, BIRD_FROM, BIRD_TO + 0.2, 0.2)
  const face = faceAt(t)
  // 大きな とりを 目で おう。しょんぼり の とき は 下を 見る
  const gx = looking > 0 ? Math.max(-1, Math.min(1, (bird.x - CX) / 60)) * 1.3 : 0
  const gy = looking > 0 ? -1.3 * looking : face === 'sad' ? 0.9 : 0
  const sq = squash(t)
  const pop = span(t, 0, 0.55, backOut)
  const grow = Math.max(0, pop)
  return (
    <Layer y={-lift(t)} scaleX={(1 + sq * 0.6) * (0.5 + 0.5 * grow)} scaleY={(1 - sq) * grow} origin={[CX, GROUND]}>
      {/* あし */}
      <path d="M47 92 V97 M65 92 V97" stroke={BEAK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M44 98.2 L47 96.8 L50 98.2 M62 98.2 L65 96.8 L68 98.2" fill="none" stroke={BEAK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* はね(体の うしろ がわ から) */}
      <ChickWing k={k} side="left" />
      <ChickWing k={k} side="right" />
      {/* 体 → おなか → あたま */}
      <ellipse cx={CX} cy="79" rx="23" ry="17" fill={FLUFF} />
      <path d="M34 82 Q56 98 78 82 Q76 96 56 96 Q36 96 34 82 Z" fill={FLUFF_SHADE} opacity="0.7" />
      <ellipse cx={CX} cy="85" rx="14" ry="9" fill={FLUFF_SHADE} opacity="0.55" />
      <circle cx="55" cy="56" r="10" fill={FLUFF} />
      <path d="M54 47 Q49 42 46.5 46.5 M55.4 46.6 Q54 40.6 51.6 39.4" fill="none" stroke={FLUFF} strokeWidth="2" strokeLinecap="round" />
      <ChickFace face={face} gx={gx} gy={gy} />
    </Layer>
  )
}

/** 空を とんでいく 大きな とり(ひなどりが あこがれる) */
function Flyer({ t }: SceneProps) {
  const show = during(t, BIRD_FROM - 0.05, BIRD_TO + 0.05, 0.05)
  if (show <= 0) return null
  const b = passingBird(t)
  return <Bird x={b.x} y={b.y} t={t} flying facing="left" size={1.8} color="#7b8fb8" dark="#5a6a90" />
}

/** ばたばた で おちる 羽毛(小さな ふわふわ) */
function Feathers({ t }: SceneProps) {
  return (
    <>
      {[5.0, 5.6, 6.2].map((start, i) => {
        const p = span(t, start, start + 1.2)
        if (p <= 0 || p >= 1) return null
        const side = i % 2 === 0 ? -1 : 1
        const x = CX + side * (22 + i * 3) + Math.sin(p * 7 + i) * 4 * side
        const y = 62 + p * 32
        return <ellipse key={start} cx="0" cy="0" rx="2.2" ry="0.9" fill={FLUFF} opacity={1 - p * 0.5} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(Math.sin(p * 8 + i) * 50 + 25).toFixed(1)})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const high = lift(t)
  const bird = passingBird(t)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Flyer t={t} />
        {/* かげ: うくほど ちいさく うすく */}
        <ellipse cx={CX} cy={GROUND + 0.6} rx={Math.max(0, 22 - high * 0.9) * span(t, 0, 0.5)} ry="2.4" fill="#000000" opacity={0.12 - high * 0.006} />
        <Chick t={t} />
        <Feathers t={t} />
        <Notice x={CX} y={46} r={5} show={during(t, BIRD_FROM + 0.3, BIRD_FROM + 0.9, 0.12)} dir={bird.x > CX ? 1 : -1} />
        <Sigh x={55} y={62} p={span(t, PLOP + 0.2, TRY2, easeOut)} show={during(t, PLOP + 0.2, TRY2, 0.15)} />
        <Sweat t={t} x={66} y={50} show={during(t, TRY2 + 0.3, WINGS_UP, 0.2)} dir={1} />
        <Dust x={CX} y={GROUND} p={span(t, PLOP, PLOP + 0.5)} reach={18} />
        <Dust x={CX} y={GROUND} p={span(t, LAND, LAND + 0.5)} reach={18} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '白い ひなどりが ちょこんと いる', sound: 'pop' },
    { at: BIRD_FROM, label: '大きな とりが とんでいく。「はっ」' },
    { at: TRY1, label: 'まねして ぱたぱた', sound: 'pop' },
    { at: PLOP, label: 'ぽとん。うまく とべない…' },
    { at: TRY2, label: 'もういちど! ぱたぱた ぱたぱた' },
    { at: JUMP_FROM, label: '大ジャンプ! はねが ぴんと 立つ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '習 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
