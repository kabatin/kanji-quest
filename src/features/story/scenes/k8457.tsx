/*
 * 著(あらわす): 花が だいすきな 人が、花の 本を かく。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(艹)  … 本の 絵に かかれる くさばな(よこの 草と、2本の はな)。
 *                    ここでは 空に ういた 花ふぶき が 字の 上に あつまる ように 見せない。
 *                    字の 上の 草は 「はなばたけ」 の あたま として 絵の 上に うっすら かさなる
 *   4〜11画目(者)  … 本を かいた 人(おとな)。あたま から どう・あし が 字の まんなかに かさなる
 *   (なりたちの 文どおり、花と 人 の 2つ が 出る。ぴったり かさなる 必要は ない)
 *
 * ながれ
 *   はなばたけ に 花が さく → 花が すきな 人が あるいてきて、しゃがんで 花を 見る(いい においに にっこり)
 *   → 立って、手帳 に 花の 絵と 文を かく → 「できた!」と、できた 本を こちらへ 見せる
 *   → ほね が ひかって、絵が うすくなり、字「著」が のこる
 *
 * 人は Person。あるきは walk、しゃがむのは posture('squat')、ふりむきは turnAround。
 * 手帳は 場面で 描く(1回きり の 物)。えんぴつ は tools。
 */
import { during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, Hearts, holdPose, LOOKS, mixPose, PALETTE, Person, personRig, posture, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '著'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.4
const SQUAT = 2.6
const STAND = 3.9
const WRITE_FROM = 4.2
const WRITE_TO = 5.8
const SHOW = 6.1
const INK = 7.4
const DONE = 11.2
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** 人(こし)が 立ち止まる x */
const STAND_X = 36
/** 人が しゃがんで 見る 花の x */
const SNIFF_X = 58

const PAPER = '#fffdf4'
const COVER = '#e07a8f'

/** はなばたけ。[x, y, 色, 出る 時間] */
const FLOWERS: readonly (readonly [number, number, string, number])[] = [
  [12, 94, '#f4b1c5', 0.1],
  [26, 99, '#ffd24a', 0.3],
  [48, 92, '#ffffff', 0.5],
  [SNIFF_X, 98, '#f07f9e', 0.2],
  [70, 93, '#b79df0', 0.4],
  [80, 99, '#ffd24a', 0.6],
  [92, 95, '#f4b1c5', 0.35],
  [100, 99, '#ffffff', 0.7],
]

function Field({ t, front }: { readonly t: number; readonly front: boolean }) {
  return (
    <>
      {FLOWERS.filter(([, y]) => (y >= GROUND) === front).map(([x, y, color, at]) => (
        <Flower key={x} x={x} y={y} color={color} grow={span(t, at, at + 0.6)} sway={wave(t + x, 3) * 4} size={1.15} />
      ))}
    </>
  )
}

/** 手帳(ひらいた 本)。at は まんなか。w は はば。drawn は かいた 文の すすみ、art は 花の 絵 の すすみ */
function Notebook({ at, w, drawn, art }: { readonly at: readonly [number, number]; readonly w: number; readonly drawn: number; readonly art: number }) {
  const h = w * 0.72
  const [cx, cy] = at
  const left = cx - w / 2
  const top = cy - h / 2
  const lines = [0.22, 0.4, 0.58, 0.76]
  return (
    <g>
      <rect x={left - 0.6} y={top - 0.6} width={w + 1.2} height={h + 1.2} rx="0.9" fill={COVER} />
      <rect x={left} y={top} width={w / 2 - 0.1} height={h} rx="0.5" fill={PAPER} />
      <rect x={cx + 0.1} y={top} width={w / 2 - 0.1} height={h} rx="0.5" fill={PAPER} />
      {/* 左の ページ: 文(線で あらわす) */}
      {lines.map((p, i) => {
        const k = Math.max(0, Math.min(1, drawn * 4 - i))
        return k > 0 ? <path key={p} d={`M${left + 0.9} ${top + h * p} h${(w / 2 - 2) * k}`} stroke="#7a6a58" strokeWidth="0.45" strokeLinecap="round" /> : null
      })}
      {/* 右の ページ: 花の 絵 */}
      {art > 0 && (
        <g opacity={Math.min(1, art * 2)}>
          <path d={`M${cx + w / 4} ${top + h * 0.88} V${top + h * 0.5}`} stroke={PALETTE.leafDark} strokeWidth="0.55" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={cx + w / 4 + Math.cos((i / 5) * Math.PI * 2) * 1.5} cy={top + h * 0.38 + Math.sin((i / 5) * Math.PI * 2) * 1.5} r="1.05" fill="#f07f9e" />
          ))}
          <circle cx={cx + w / 4} cy={top + h * 0.38} r="0.9" fill={PALETTE.sun} />
        </g>
      )}
    </g>
  )
}

/** 人の 場所と かっこう。あるいてきて しゃがむ → 立って 手帳に かく → こちらへ むいて 本を 見せる */
function writerAt(t: number): { readonly person: PersonProps; readonly book: readonly [number, number]; readonly bookW: number; readonly writing: number; readonly bookShown: number } {
  const walking = walk(t, { from: -22, to: STAND_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: HEIGHT, armSwing: 18 })
  const turn = turnAround(t, SHOW - 0.3, 'right', 'front')
  const squat = span(t, SQUAT, SQUAT + 0.4, easeInOut) * (1 - span(t, STAND, STAND + 0.4, easeInOut))
  const stand = posture('stand', 'right')
  const sit = mixPose(stand, posture('squat', 'right'), squat)
  // しゃがむと 花に ちかよる(体が まえへ ずれる)
  const x = STAND_X + squat * (SNIFF_X - 12 - STAND_X)
  const shown = span(t, SHOW - 0.3, SHOW + 0.4, easeOut)
  const facing = t < SHOW - 0.3 ? 'right' : 'front'
  const place = { x, y: GROUND, facing, build: 'adult', height: HEIGHT } as const
  const hold = holdPose(place, 'chest', 12)
  const atBook = span(t, STAND + 0.1, STAND + 0.6, easeInOut)
  const writing = span(t, WRITE_FROM, WRITE_TO)
  const writingNow = t >= WRITE_FROM && t < WRITE_TO
  const base = t < WALK_TO ? walking.pose : t < STAND ? sit : mixPose(sit, { ...sit, ...hold.pose }, atBook)
  const face = t < WALK_FROM + 0.6 ? 'normal' : t < STAND ? 'smile' : t >= SHOW ? 'joy' : 'smile'
  // かく あいだ、えんぴつ の 先は 左の ページ の 行の 上を ゆっくり うごく
  const penDown = t >= WRITE_FROM && t < WRITE_TO
  const penTip: readonly [number, number] = [hold.at[0] - 3.5 + writing * 4.5 + wave(t, 0.3) * 0.6, hold.at[1] - 3 + writing * 5]
  const penPose = penDown ? { ...base, rightArm: { to: [penTip[0] + 0.8, penTip[1] - 3.2] as const } } : base
  const person: PersonProps = {
    ...walking,
    ...(t >= WALK_TO ? { x, facing } : {}),
    ...(t >= SHOW - 0.3 ? turn : {}),
    y: GROUND,
    look: LOOKS.woman,
    face,
    // しゃがむ あいだは 花を 見る。かく あいだは 手帳を 見る
    gazeY: t < STAND ? 0.8 * span(t, SQUAT + 0.2, SQUAT + 0.45) : writingNow ? 1 : 0,
    pose: t < WALK_TO ? walking.pose : t >= SHOW ? { ...base, torso: -2, head: -4 } : penPose,
    tools: penDown ? { right: { kind: 'pencil', tip: penTip } } : undefined,
  }
  const rise = t >= SHOW ? shown : 0
  const book: readonly [number, number] = [hold.at[0] + (t >= SHOW ? (54.5 - hold.at[0]) * rise : 0), hold.at[1] - rise * 6]
  return { person, book, bookW: 12 + rise * 8, writing, bookShown: rise }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const w = writerAt(t)
  const rig = personRig(w.person)
  const head = rig.world.head
  const sniffing = t >= SQUAT + 0.35 && t < STAND
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const showBook = t >= STAND + 0.1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Field t={t} front={false} />
        <Butterfly x={84 + Math.sin(t * 1.3) * 8} y={58 + Math.sin(t * 2.1) * 4} t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...w.person} held={showBook ? <Notebook at={w.book} w={w.bookW} drawn={w.writing} art={span(t, WRITE_FROM + 1.2, WRITE_TO)} /> : undefined} />
          <Hearts t={t} x={head[0] + 8} y={head[1] - 8} show={sniffing ? during(t, SQUAT + 0.5, STAND, 0.25) : 0} />
        </Layer>
        <Field t={t} front />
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
    { at: 0, label: 'はなばたけに 花が さく', sound: 'pop' },
    { at: WALK_FROM, label: '花が すきな 人が あるいてくる' },
    { at: SQUAT, label: 'しゃがんで 花を 見る' },
    { at: WRITE_FROM, label: '手帳に 花の 絵と 文を かく' },
    { at: SHOW, label: '花の 本が できた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '著 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
