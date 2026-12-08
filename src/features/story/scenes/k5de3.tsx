/*
 * 巣(す): 木の てっぺんの まるい す。ひなが 三羽、口を あけて ぴよぴよ。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … ひなの あけた 口(くちばし)。上へ のびた あたまの 先
 *   4〜7画目   … 木の えだ の 上に のった「まるい す」(わく と なか の しきり)
 *   8画目(一)  … 木の よこに のびた えだ
 *   9画目(丨)  … 木の みき
 *   10・11画目 … 地面へ ひろがる 木の ねっこ
 *
 * ながれ
 *   木が そだち、てっぺんに す が できる → ひなが 三羽、おなかが すいて ぴよぴよ(かなしい かお)
 *   → おかあさん鳥が 虫を くわえて とんでくる → まず 1羽に ぽとん と たべさせる(にっこり)
 *   → おかあさんは 「もっと とってくるね」と とんでいく → のこった ひなは 口を いっぱいに あけて まつ
 *   → ほね が ひかって、絵が うすくなり、字「巣」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, Notice, PALETTE } from '../sceneFigures'

const CHAR = '巣'

/** くぎり の時間(秒) */
const NEST = 0.6
const CHICKS = 1.0
/** おかあさん鳥が とんでくる */
const MOM_IN = 2.4
/** ひなの 口 の ま上 で ぴたっと とまる */
const MOM_STOP = 3.5
/** 虫を ぽとん と 口に */
const FEED = 3.9
/** とびたつ */
const MOM_OUT = 4.6
const INK = 5.9
const DONE = 9.0
const DURATION = 9.6

/** ひなの よこ はば の 位置(1・2・3画目の 下) */
const CHICK_X = [33, 51, 72] as const
/** す の ふち の 高さ。ひなの からだ は ここから 下が かくれる */
const RIM_Y = 47
const CHICK_YELLOW = '#ffd95a'
const CHICK_SHADE = '#f0b93a'
const BEAK = '#f2a03a'
const MOUTH = '#d9505a'
const STRAW = '#c8964f'
const STRAW_DARK = '#8a5a2b'
const WORM = '#e0707f'
/** おかあさん鳥の 大きさ(ひな より ひとまわり 大きい) */
const MOM_SIZE = 2.1
/** くちばしの 先(左むき の とき)。ひなの 口の ま上 に くる ように 位置を きめる */
const MOM_TIP: readonly [number, number] = [-7.4 * MOM_SIZE, -1.7 * MOM_SIZE]
/** 虫を あげる ひなの 口 の 位置 */
const FEED_MOUTH: readonly [number, number] = [CHICK_X[2], 22]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={24 * trunk} ry="3" fill="#000000" opacity="0.1" />
      {/* すの うしろに 葉。ひな の あたま は 葉より 上に 出る */}
      <Canopy x={53} y={50} r={26} grow={span(t, 0.5, 1)} sway={sway} />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[54, 96]}>
        <path d="M43 97 Q51 91 50 83 L58.4 83 Q58 91 66 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={9} color={PALETTE.bark} width={9.5} from={0.22} />
        <path d="M52 75 q1.6 5 0 11 M56.4 78 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[54, 68]}>
        {[8, 10, 11].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 8 ? 5.4 : 6.2} />
        ))}
      </Layer>
    </>
  )
}

/** す の うしろの ふち(ひな の うしろ に 見える) */
function NestBack({ pop }: { readonly pop: number }) {
  return (
    <Layer scale={pop} origin={[53, 60]}>
      <ellipse cx="53" cy={RIM_Y} rx="26" ry="3.6" fill={STRAW_DARK} />
      <ellipse cx="53" cy={RIM_Y + 0.4} rx="23.5" ry="2.6" fill="#5e3b1b" />
    </Layer>
  )
}

/** す の まえがわ(ひなの からだ を かくす) */
function NestFront({ pop }: { readonly pop: number }) {
  return (
    <Layer scale={pop} origin={[53, 60]}>
      <path d={`M27 ${RIM_Y} Q28 60.5 53 61.2 Q78 60.5 79 ${RIM_Y} Q53 ${RIM_Y + 5} 27 ${RIM_Y} Z`} fill={STRAW} />
      <path d="M32 51.6 q7 3.4 14 1 M49 54.6 q8 2.4 15 0 M62 51.4 q7 2.4 13 -1.2 M38 57 q6 1.6 11 0.4 M58 58 q6 1 11 -0.6" fill="none" stroke={STRAW_DARK} strokeWidth="1" strokeLinecap="round" />
      <path d={`M27 ${RIM_Y} Q53 ${RIM_Y + 5} 79 ${RIM_Y}`} fill="none" stroke="#e0b872" strokeWidth="1.6" strokeLinecap="round" />
    </Layer>
  )
}

type Mood = 'hungry' | 'hopeful' | 'happy'

/** ひな 1羽。まえむき。stretch で あたまが 上へ のび、open で 口が ひらく */
function Chick({ x, y, mood, open, t }: { readonly x: number; readonly y: number; readonly mood: Mood; readonly open: number; readonly t: number }) {
  const mouthY = y - 3.4 - 1.4 * open
  const mouthRx = 3.2 + 1.6 * open
  const mouthRy = 1.6 + 3.2 * open
  const eyeY = y + 1
  return (
    <>
      {/* くび と からだ: ふち の 下まで のびる */}
      <path d={`M${x - 3.2} ${y + 2} L${x - 6.4} ${RIM_Y + 6} L${x + 6.4} ${RIM_Y + 6} L${x + 3.2} ${y + 2} Z`} fill={CHICK_YELLOW} />
      <ellipse cx={x} cy={RIM_Y + 1.5} rx="7.8" ry="6.6" fill={CHICK_YELLOW} />
      <ellipse cx={x} cy={RIM_Y + 4} rx="5.2" ry="3.2" fill={CHICK_SHADE} opacity="0.55" />
      {/* あたま と ぴょこんと した かみ */}
      <circle cx={x} cy={y} r="5.4" fill={CHICK_YELLOW} />
      <path d={`M${x - 1} ${y - 5} q-0.6 -2.4 1.2 -3 q0.4 1.4 -0.2 3 M${x + 1} ${y - 5.1} q1.4 -1.8 2.6 -0.8`} fill="none" stroke={CHICK_SHADE} strokeWidth="0.8" strokeLinecap="round" />
      {/* 口(くちばし)。あたま の 上がわ で、上へ むけて 大きく あける */}
      <ellipse cx={x} cy={mouthY} rx={mouthRx} ry={mouthRy} fill={BEAK} />
      <ellipse cx={x} cy={mouthY - 0.3} rx={mouthRx * 0.62} ry={mouthRy * 0.66} fill={MOUTH} />
      {/* 目 と ほっぺ */}
      {mood === 'happy' ? (
        <path d={`M${x - 3.2} ${eyeY + 0.5} q0.9 -1.7 1.9 0 M${x + 1.3} ${eyeY + 0.5} q0.9 -1.7 1.9 0`} fill="none" stroke={PALETTE.eye} strokeWidth="0.7" strokeLinecap="round" />
      ) : (
        <>
          <circle cx={x - 2.1} cy={eyeY} r="0.8" fill={PALETTE.eye} />
          <circle cx={x + 2.1} cy={eyeY} r="0.8" fill={PALETTE.eye} />
          {mood === 'hungry' && (
            <path d={`M${x - 3.6} ${eyeY - 1.4} l2.4 -1.2 M${x + 3.6} ${eyeY - 1.4} l-2.4 -1.2`} fill="none" stroke={PALETTE.eye} strokeWidth="0.6" strokeLinecap="round" />
          )}
        </>
      )}
      <circle cx={x - 3.6} cy={y + 3} r="1" fill="#f59a8a" opacity="0.55" />
      <circle cx={x + 3.6} cy={y + 3} r="1" fill="#f59a8a" opacity="0.55" />
      {/* ぴよ の こえ。口の よこ に ひろがる すじ */}
      {open > 0.3 && (
        <g fill="none" stroke="#f0a43c" strokeWidth="0.8" strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(wave(t + x, 0.6))}>
          <path d={`M${x - 7} ${y - 6} q-2 2 0 4.4`} />
          <path d={`M${x + 7} ${y - 6} q2 2 0 4.4`} />
        </g>
      )}
    </>
  )
}

/** ひなの たいど。おなかが すいて ぴよぴよ → おかあさんを みつけて のびあがる → 1羽は ごはん、のこりは まつ */
function chickState(t: number, i: number) {
  // ぴよぴよ の ずれ(3羽 が ばらばらに なく)
  const phase = i * 0.37
  const cheep = 0.3 + 0.3 * Math.max(0, wave(t + phase, 0.7))
  const seeMom = span(t, MOM_IN, MOM_STOP, easeInOut)
  const wait = span(t, MOM_OUT, INK - 0.2, easeInOut)
  const rise = span(t, CHICKS, CHICKS + 0.7, backOut)
  if (i === 2) {
    // ごはんを もらう ひな: 虫を まって のびあがり、ごくん と のんで にっこり
    const gulp = Math.sin(span(t, FEED + 0.2, FEED + 0.6) * Math.PI)
    const full = span(t, FEED + 0.6, FEED + 0.9)
    const stretch = Math.max(0, rise) * (0.25 + 0.55 * seeMom) - 0.18 * gulp
    // ごはんの あと もう1ど「もっと!」と 口を あける
    const open = t < FEED + 0.2 ? cheep + (1 - cheep) * seeMom : 0.1 + 0.9 * wait
    return { stretch: Math.max(0, stretch) + 0.2 * wait * full, open: Math.min(1, open), mood: (full > 0.5 ? 'happy' : seeMom > 0.3 ? 'hopeful' : 'hungry') as Mood }
  }
  const stretch = rise * (0.25 + 0.55 * seeMom) + 0.2 * wait
  const open = cheep + (1 - cheep) * seeMom
  return { stretch, open: Math.min(1, open), mood: (seeMom > 0.3 ? 'hopeful' : 'hungry') as Mood }
}

function Chicks({ t }: SceneProps) {
  const rise = span(t, CHICKS, CHICKS + 0.7, backOut)
  if (rise <= 0) return null
  return (
    <>
      {CHICK_X.map((x, i) => {
        const s = chickState(t, i)
        // ぴよぴよ の ゆれ: こえを だす たびに あたまが ちょこんと うごく
        const bob = Math.max(0, wave(t + i * 0.37, 0.7)) * 1.2 * (1 - s.stretch * 0.4)
        const y = 39 - 8 * s.stretch + bob + (1 - Math.min(1, rise)) * 8
        return <Chick key={x} x={x} y={y} mood={s.mood} open={s.open} t={t} />
      })}
    </>
  )
}

/** おかあさん鳥の いち。とんできて、ひなの 口の ま上で とまり、ごはんを あげて とびたつ */
function momAt(t: number) {
  const bob = wave(t, 0.9) * 0.8
  if (t < MOM_STOP) {
    const p = span(t, MOM_IN, MOM_STOP, easeOut)
    return { x: 130 - 41.5 * p, y: 3 + 26 * p, facing: 'left' as const }
  }
  // ひなの 口の ま上 へ ちょっと よる(くちばしの 先 が 口の 上)
  const stop = mix(t, MOM_STOP, FEED, 0, 1, easeInOut)
  const home = { x: FEED_MOUTH[0] - MOM_TIP[0] + (1 - stop) * 3, y: FEED_MOUTH[1] - MOM_TIP[1] + bob }
  if (t < MOM_OUT) return { ...home, facing: 'left' as const }
  const q = span(t, MOM_OUT, MOM_OUT + 1.2, easeIn)
  return { x: home.x + 50 * q, y: home.y - 24 * q, facing: 'right' as const }
}

/** おかあさん鳥 と、くわえた 虫 */
function Mother({ t }: SceneProps) {
  if (t < MOM_IN || t > MOM_OUT + 1.3) return null
  const m = momAt(t)
  const dir = m.facing === 'left' ? 1 : -1
  const tipX = m.x + MOM_TIP[0] * -dir * -1
  const tipY = m.y + MOM_TIP[1]
  // 虫は ごはんを あげた あと ごくんと のまれて、なくなる
  const eaten = span(t, FEED + 0.15, FEED + 0.6)
  const squirm = wave(t, 0.4) * 0.9
  return (
    <>
      <Bird x={m.x} y={m.y} t={t} flying size={MOM_SIZE} facing={m.facing} />
      {t < FEED + 0.65 && (
        <Layer x={0} y={eaten * 4} scale={1 - eaten} origin={[tipX, tipY]}>
          <path d={`M${tipX} ${tipY} q${1.4 + squirm} 2 0 4 q${-1.4 - squirm} 2 0.2 4`} fill="none" stroke={WORM} strokeWidth="1.5" strokeLinecap="round" />
        </Layer>
      )}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const pop = span(t, NEST, NEST + 0.55, backOut)
  const chick3Y = 39 - 8 * chickState(t, 2).stretch
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <NestBack pop={pop} />
        <Chicks t={t} />
        <NestFront pop={pop} />
        <Notice x={CHICK_X[1]} y={30} r={3.6} show={during(t, MOM_IN + 0.4, MOM_IN + 1.1, 0.15)} dir={-1} />
        <Mother t={t} />
        <Hearts t={t} x={CHICK_X[2] + 2} y={chick3Y - 11} show={during(t, FEED + 0.7, MOM_OUT + 0.6, 0.2)} />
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
    { at: 0, label: '木が そだつ', sound: 'pop' },
    { at: NEST, label: 'てっぺんに まるい す', sound: 'pop' },
    { at: CHICKS, label: 'ひなが おなかを すかせて ぴよぴよ' },
    { at: MOM_IN, label: 'おかあさん鳥が 虫を くわえて とんでくる' },
    { at: FEED, label: '1羽に ぽとん と ごはん', sound: 'pop' },
    { at: MOM_OUT, label: 'もっと とりに いく。ひなは 口を いっぱいに あけて まつ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '巣 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
