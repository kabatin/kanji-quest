/*
 * 容(いれる・かたち): やねの 下の くらは、たにの ように ひろくて、おこめが いっぱい。
 *
 * ほね(画と絵の対応)
 *   1画目(丿)   … やねの てっぺんの かざり(くらの むね)
 *   2画目(丿)   … やねの ひだりの のきの ほね(あまどい)
 *   3画目(一)   … やねの のき(よこに のびた ふとい はり)
 *   4・5画目    … やねを ささえる ななめの はしら(はりの つっかえ)。八 の かたち
 *   6・7画目    … おこめの 山(ひだり と みぎ の のぼり くだり。たにを つくる)
 *   8・9・10画目… おこめを いれる はこ(たて・よこ・そこ)。口 の かたち
 *
 * ながれ
 *   くらが たつ → お百姓さんが とびらを あける → 外で おなかを すかせた ねずみが 見つける
 *   → 中は ひろくて おこめが 山もり、はこにも いっぱい。ねずみは 目を まるくして にっこり
 *   → おこめを もらって もぐもぐ → ほね が ひかって、絵が うすくなり、字「容」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, Person, walk } from '../sceneFigures'

const CHAR = '容'

/** くぎり の時間(秒) */
const FARMER = 0.8
/** お百姓さんが とびらを あける */
const OPEN_FROM = 2.4
const OPEN_TO = 3.4
/** ねずみが なかを 見つける */
const SEE = 3.5
/** よろこぶ */
const GLAD = 4.5
const EAT = 5.4
const INK = 6.6
const DONE = 9.8
const DURATION = 10.4

const GROUND = 97
/** くらの よこはば(かべ の ひだり・みぎ) */
const WALL_L = 14
const WALL_R = 92
/** ねずみ の あしもと。てまえ(ひだり したのほう)に いる */
const MOUSE_Y = 106
const MOUSE_X = 30

const RICE = '#f6e7b4'
const RICE_SHADE = '#e8d08a'
const WOOD = '#b98355'
const WOOD_DARK = '#8a5c38'
const TILE = '#c9604a'
const TILE_DARK = '#8f3f31'
const WALL = '#efdcb4'
const DARK_ROOM = '#5b4533'

/** とびらが ひらく ぐあい(0 = とじた、1 = ひらいた) */
function doorOpen(t: number): number {
  return span(t, OPEN_FROM + 0.2, OPEN_TO, easeInOut)
}

/** くら ぜんたい。下から たちあがり、やねが ぽん と のる */
function Barn({ t }: SceneProps) {
  const wall = span(t, 0, 0.6, backOut)
  const roof = span(t, 0.35, 0.95, backOut)
  const open = doorOpen(t)
  const fold = Math.max(0.12, 1 - open)
  return (
    <>
      <ellipse cx="53" cy="98.2" rx={46 * wall} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.7 + 0.3 * wall} scaleY={wall} origin={[53, GROUND]}>
        {/* かべ と なかの くらがり */}
        <rect x={WALL_L} y="30" width={WALL_R - WALL_L} height={GROUND - 30} fill={WALL} />
        <rect x={WALL_L + 2.5} y="31" width={WALL_R - WALL_L - 5} height={GROUND - 31} fill={DARK_ROOM} />
        {open > 0 && <Inside t={t} />}
        {/* とびら(おりたたんで、りょうはし へ よる) */}
        <Layer scaleX={fold} origin={[WALL_L + 2.5, 0]}>
          <Door x={WALL_L + 2.5} />
        </Layer>
        <Layer scaleX={fold} origin={[WALL_R - 2.5, 0]}>
          <Door x={(WALL_L + WALL_R) / 2} />
        </Layer>
        {/* はしら */}
        <rect x={WALL_L} y="30" width="3.2" height={GROUND - 30} fill={WOOD} />
        <rect x={WALL_R - 3.2} y="30" width="3.2" height={GROUND - 30} fill={WOOD} />
        <rect x={WALL_L} y={GROUND - 1.5} width={WALL_R - WALL_L} height="3" rx="1" fill={WOOD_DARK} />
        {/* 4・5画目: やねを ささえる ななめの はしら */}
        <Bone char={CHAR} n={4} color={WOOD_DARK} width={3.4} />
        <Bone char={CHAR} n={5} color={WOOD_DARK} width={3.4} />
      </Layer>
      <Layer y={-34 * (1 - roof)} opacity={Math.min(1, roof * 3)}>
        <path d="M10 33 Q12 29 24 14 Q26 12.5 29 12.5 L79 12.5 Q82 12.5 84 14 Q94 26 97 33 Z" fill={TILE} />
        <path d="M10 33 Q12 29 14.5 26 L93 26 Q95.4 29 97 33 Z" fill={TILE_DARK} opacity="0.35" />
        {/* 3画目: のき の ふとい はり */}
        <Bone char={CHAR} n={3} color={TILE_DARK} width={3.4} />
        {/* 2画目: あまどい */}
        <Bone char={CHAR} n={2} color={WOOD_DARK} width={3} />
        {/* 1画目: むね の かざり */}
        <Bone char={CHAR} n={1} color={WOOD} width={3.6} />
        <circle cx="54" cy="9.6" r="2.6" fill={WOOD} />
      </Layer>
    </>
  )
}

/** とびら 1まい(はんぶん)。x は ひだりはし。たて の すじ だけ */
function Door({ x }: { readonly x: number }) {
  const half = (WALL_R - WALL_L - 5) / 2
  return (
    <g>
      <rect x={x} y="31" width={half} height={GROUND - 31} fill="#d9b27c" />
      {[0.25, 0.5, 0.75].map((k) => (
        <rect key={k} x={x + half * k - 0.4} y="31" width="0.8" height={GROUND - 31} fill="#b98a55" />
      ))}
    </g>
  )
}

/** くらの なか: おこめの 山(6・7画目)と、おこめの はこ(8・9・10画目) */
function Inside({ t }: SceneProps) {
  const settle = span(t, OPEN_TO - 0.6, OPEN_TO + 0.5, easeOut)
  const glow = 0.5 + 0.5 * settle
  return (
    <g opacity={glow}>
      <path d="M17.5 75.9 Q34 60 52.3 43 Q72 60 91.6 74.2 L92 95 L15 95 Z" fill={RICE} />
      <path d="M52.3 43 Q72 60 91.6 74.2 L92 95 L56 95 Q58 70 52.3 43 Z" fill={RICE_SHADE} opacity="0.7" />
      <Bone char={CHAR} n={6} color={RICE_SHADE} width={2.2} />
      <Bone char={CHAR} n={7} color={RICE_SHADE} width={2.2} />
      <Crate />
    </g>
  )
}

/** おこめを いれる はこ。口の かたち(8・9・10画目) */
function Crate() {
  return (
    <>
      <rect x="35" y="74" width="34" height="22" rx="1.6" fill={WOOD} />
      <rect x="35" y="84" width="34" height="12" rx="1.6" fill="#a8734a" />
      <path d="M36 74 Q42 69 49 71 Q56 68 64 71 Q67 72 68 74 Z" fill={RICE} />
      <Bone char={CHAR} n={8} color={WOOD_DARK} width={2.4} />
      <Bone char={CHAR} n={9} color={WOOD_DARK} width={2.4} />
      <Bone char={CHAR} n={10} color={WOOD_DARK} width={2.4} />
    </>
  )
}

/** お百姓さん: あるいてきて、とびらに 手を かけ、あけたら 中を 手で しめす */
function Farmer({ t }: SceneProps) {
  const open = doorOpen(t)
  const w = walk(t, { from: -16, to: 5, start: FARMER, end: 2.1, build: 'adult', height: 46, armSwing: 20 })
  const sweep = span(t, OPEN_TO, OPEN_TO + 0.5, easeOut)
  // 近いほうの うで(右むき = 左うで): 戸の とって に 手を かけ → あけたら 中を さす
  const handle: readonly [number, number] = [14.5, 68]
  const pose = t < 2.1 ? w.pose : { ...w.pose, leftArm: sweep > 0 ? { swing: 10 + 60 * sweep, bend: 12 } : { to: handle } }
  return <Person {...w} y={GROUND} look={LOOKS.man} pose={pose} face={open > 0.5 ? 'smile' : 'normal'} />
}

/** ねずみ(ひだり むき)。四つあしで あるき、まえあしで おこめを もつ。あしもと が (x, y) */
function Mouse({ t }: SceneProps) {
  const come = span(t, 0.9, 3.2, easeOut)
  const x = 124 - (124 - MOUSE_X) * come
  const walking = come > 0 && come < 1
  const step = walking ? wave(t, 0.34) : 0
  const look = span(t, SEE, SEE + 0.5, backOut)
  const glad = span(t, GLAD, GLAD + 0.4)
  const nibble = during(t, EAT, INK + 0.4, 0.1) > 0 ? Math.abs(wave(t, 0.3)) : 0
  const up = Math.max(0, look) * (1 - glad * 0.6)
  const hungry = t < SEE
  const bounce = glad > 0 && t < EAT ? Math.abs(wave(t - GLAD, 0.5)) * 2.2 : 0
  const tummy = during(t, 1.6, 3.3, 0.2)
  return (
    <g transform={`translate(${x} ${MOUSE_Y - bounce}) scale(1.35)`}>
      {/* しっぽ */}
      <path d={`M7 -5 Q${13 + step} -4 ${12 + step * 2} -11 Q${11 + step * 2} -14 ${14 + step * 2} -14.5`} fill="none" stroke="#e7a7a0" strokeWidth="1.2" strokeLinecap="round" />
      {/* むこうの あし */}
      <ellipse cx={-2 - step * 1.6} cy="-1.2" rx="2.1" ry="1.5" fill="#9b948d" />
      <ellipse cx={5 + step * 1.6} cy="-1.2" rx="2.4" ry="1.7" fill="#9b948d" />
      {/* からだ */}
      <ellipse cx="2" cy="-5.6" rx="7" ry="4.7" fill="#b9b3ad" />
      <ellipse cx="0" cy="-3.6" rx="4.6" ry="2.4" fill="#e6e0da" />
      {/* てまえの あし */}
      <ellipse cx={-3 + step * 1.6} cy="-1.2" rx="2.1" ry="1.5" fill="#b9b3ad" />
      <ellipse cx={4 - step * 1.6} cy="-1.2" rx="2.4" ry="1.7" fill="#b9b3ad" />
      {/* あたま(上を 見ると かたむく) */}
      <g transform={`translate(-6.4 ${-9.2 - up * 1.2}) rotate(${-up * 24 + nibble * 6})`}>
        <ellipse cx="3.4" cy="-3.2" rx="2.3" ry="2.6" fill="#9b948d" />
        <ellipse cx="0.8" cy="-3.6" rx="2.7" ry="3" fill="#b9b3ad" />
        <ellipse cx="0.8" cy="-3.4" rx="1.6" ry="1.9" fill="#f2b6b0" />
        <ellipse cx="0" cy="0" rx="4.6" ry="3.8" fill="#b9b3ad" />
        <ellipse cx="-4.2" cy="0.9" rx="2.4" ry="1.8" fill="#e6e0da" />
        <circle cx="-6.2" cy="0.5" r="0.9" fill="#e58b94" />
        {hungry ? (
          <>
            <circle cx="-2.2" cy="-0.6" r="0.85" fill="#3a2b2b" />
            <path d="M-3.7 -2.4 L-0.7 -1.6" stroke="#6a5a50" strokeWidth="0.45" strokeLinecap="round" />
          </>
        ) : glad > 0.5 ? (
          <path d="M-3.6 -0.2 Q-2.2 -2 -0.8 -0.2" fill="none" stroke="#3a2b2b" strokeWidth="0.6" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="-2.2" cy="-0.7" r="1.5" fill="#ffffff" />
            <circle cx="-2.5" cy="-0.7" r="0.85" fill="#3a2b2b" />
          </>
        )}
        <path d={glad > 0.5 ? 'M-6.4 2 Q-5 3.6 -3.4 2.2' : hungry ? 'M-6 2.6 Q-4.8 1.8 -3.6 2.6' : 'M-5.6 2.4 Q-4.8 3 -4 2.4'} fill="none" stroke="#3a2b2b" strokeWidth="0.4" strokeLinecap="round" />
        <path d="M-5 1.4 L-9 0 M-5 2.4 L-9 3" stroke="#7a6f68" strokeWidth="0.3" strokeLinecap="round" />
        {/* おこめの つぶ を かじる */}
        {nibble > 0 && <ellipse cx="-7.4" cy="2.4" rx="1.1" ry="0.6" fill={RICE} />}
      </g>
      {/* おなかが ぐう */}
      {tummy > 0 && (
        <g opacity={tummy} fill="none" stroke="#e0a030" strokeWidth="0.6" strokeLinecap="round">
          <path d="M-1 -9.5 q1 -1.4 2 0 t2 0" />
          <path d="M-1 -11.8 q1 -1.4 2 0 t2 0" />
        </g>
      )}
    </g>
  )
}

/** くらの なかから、おこめの つぶが ぴょん と とぶ(「いっぱい」の かんじ) */
function Grains({ t }: SceneProps) {
  const show = during(t, OPEN_TO + 0.3, EAT + 0.6, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={RICE} stroke={RICE_SHADE} strokeWidth="0.3">
      {[0, 1, 2, 3].map((i) => {
        const p = ((t - OPEN_TO + i * 0.45) % 1.8) / 1.8
        const px = 40 + i * 9 + Math.sin(p * 5 + i) * 2
        const py = 70 - Math.sin(p * Math.PI) * 14 + p * 6
        return <ellipse key={i} cx={px} cy={py} rx="1.3" ry="0.7" transform={`rotate(${p * 200 + i * 40} ${px} ${py})`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Barn t={t} />
        <Layer opacity={span(t, FARMER - 0.1, FARMER + 0.15)}>
          <Farmer t={t} />
        </Layer>
        <Grains t={t} />
        <Layer opacity={span(t, 0.9, 1.1)}>
          <Mouse t={t} />
        </Layer>
        <Hearts t={t} x={MOUSE_X - 14} y={MOUSE_Y - 22} show={during(t, GLAD + 0.2, EAT + 0.4, 0.2)} />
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
    { at: 0, label: 'くらが たつ', sound: 'pop' },
    { at: FARMER, label: 'お百姓さんが とびらを あける' },
    { at: SEE, label: 'おなかを すかせた ねずみが のぞく', sound: 'pop' },
    { at: GLAD, label: 'ひろい くらに おこめが いっぱい', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '容 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
