/*
 * 幸(しあわせ): 犬が「ここほれ ワンワン」。つちから たからが 出て、子が しあわせ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(一 丨 一) … 土(つち)の ぶぶん。ほられた つちの うえに 出てきた たからばこの ふた・かざり
 *   4・5画目           … ほった つちが ぱらぱら とぶ すじ
 *   6・7画目(一)      … たからばこ と ほりあげた つちの 山(上の 面)
 *   8画目(丨)          … 「やったー」と よろこぶ 子の からだ
 *   (ぴったり かさなる ひつようは なく、だいたい 同じ ばしょ・同じ むき)
 *
 * ながれ
 *   子が 犬と さんぽ → 犬が はしって においを かぎ、「ワン ワン」と ほえて ここだよと おしえる
 *   → 子は ふしぎそうに みまもり、犬は まえあしで つちを ほる
 *   → たからばこが ぽこっと 出て、ふたが あき きんいろに ひかる → 子は びっくり、そして 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「幸」が のこる
 */
import { backOut, during, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, Person, personRig, shade, turnAround, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '幸'

/** くぎり の時間(秒) */
const WALK_START = 0.5
/** 子が 立ちどまって 犬を みる */
const WATCH = 2.6
/** 犬が ほえる */
const BARK = 1.7
/** 犬が ほりはじめる */
const DIG = 2.4
/** たからばこが 出はじめる */
const RISE = 4.0
/** ふたが あく */
const OPEN = 5.2
/** 子が まえむきに なって よろこぶ */
const CHEER = 5.6
const INK = 6.8
const DONE = 9.8
const DURATION = 10.4

const GROUND = 96
/** 子の 立つ x */
const KID_X = 76
/** 犬の たち位置(こし の x)。まえあしが あなに とどく */
const DOG_X = 21
/** あな と たからばこ の まんなか */
const HOLE_X = 45
const CHEST_W = 17

const GOLD = '#ffd24a'
const GOLD_DARK = '#e0a526'
const WOOD = '#9a5f34'
const WOOD_LIGHT = '#b8784a'
const SOIL = '#7d5636'
const SOIL_DARK = '#5c3f27'

const DOG_COLOR = '#d9a066'
const DOG_DARK = '#b57a43'
const DOG_BELLY = '#f6e2bd'

/** 犬の うごき: あるく → ほえる → ほる */
function dogState(t: number) {
  const x = mix(t, WALK_START, BARK - 0.1, -14, DOG_X, easeOut)
  const walking = t > WALK_START && t < BARK - 0.1
  const barking = during(t, BARK, DIG, 0.1)
  const digging = during(t, DIG, RISE + 1.0, 0.15)
  // においを かぐ: とまった あと あたまを 下げて ふんふん
  const sniff = during(t, BARK - 0.1, BARK + 0.1, 0.1) * 0.4
  return { x, walking, barking, digging, sniff }
}

/** 犬(よこむき・右むき)。足もと が y */
function Dog({ t }: SceneProps) {
  const s = dogState(t)
  const trot = s.walking ? wave(t, 0.34) : 0
  const dig = s.digging > 0 ? wave(t, 0.26) : 0
  const happy = t > OPEN
  // しっぽ: あるく・よろこぶ とき ふる。ほる とき も 小さく
  const tail = -25 + wave(t, happy ? 0.22 : 0.4) * (happy ? 28 : 14)
  // あたま: ほる とき 下へ、ほえる とき 少し 上へ
  const headDip = s.digging * 4.2 + s.sniff * 3 - s.barking * 1.2
  const headTilt = s.digging * 22 - s.barking * 14
  const mouth = s.barking > 0 ? Math.abs(wave(t, 0.3)) : 0
  // まえあし: ほる とき は まえ(あな)へ のばして かく
  const frontA = s.digging > 0 ? -34 + dig * 26 : trot * 28
  const frontB = s.digging > 0 ? -34 - dig * 26 : -trot * 28
  const bob = s.walking ? Math.abs(trot) * 0.5 : 0
  return (
    <g transform={`translate(${s.x} ${GROUND - bob})`}>
      <ellipse cx="0" cy={bob + 0.2} rx="10" ry="1.6" fill="#000000" opacity="0.1" />
      {/* しっぽ */}
      <g transform={`rotate(${tail} -7.5 -9.5)`}>
        <path d="M-7.5 -9.5 Q-12.5 -11 -12.2 -16" fill="none" stroke={DOG_COLOR} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* むこうがわ の あし */}
      <g transform={`rotate(${-trot * 26} -5 -6)`}>
        <rect x="-6.2" y="-6.4" width="2.4" height="6.4" rx="1.2" fill={DOG_DARK} />
      </g>
      <g transform={`rotate(${frontB} 4.5 -6)`}>
        <rect x="3.3" y="-6.4" width="2.4" height="6.4" rx="1.2" fill={DOG_DARK} />
      </g>
      {/* どう */}
      <ellipse cx="0" cy="-9.2" rx="8.6" ry="4.7" fill={DOG_COLOR} />
      <ellipse cx="0.5" cy="-7.2" rx="6" ry="2.2" fill={DOG_BELLY} />
      {/* てまえがわ の あし */}
      <g transform={`rotate(${trot * 26} -4 -6)`}>
        <rect x="-5.2" y="-6.4" width="2.6" height="6.4" rx="1.3" fill={DOG_COLOR} />
      </g>
      <g transform={`rotate(${frontA} 5 -6)`}>
        <rect x="3.8" y="-6.4" width="2.8" height="6.6" rx="1.4" fill={DOG_COLOR} />
      </g>
      {/* あたま */}
      <g transform={`translate(8.4 ${-13.2 + headDip}) rotate(${headTilt})`}>
        <circle cx="0" cy="0" r="4.4" fill={DOG_COLOR} />
        <ellipse cx="3.9" cy={1.2 + mouth * 0.6} rx="3.2" ry="2.2" fill={DOG_BELLY} />
        <circle cx="6.6" cy="0.3" r="1" fill="#3b2a22" />
        {mouth > 0.3 && <ellipse cx="4.6" cy="3.1" rx="1.6" ry={0.7 + mouth * 1.1} fill="#a8454d" />}
        <circle cx="1.4" cy="-0.9" r="0.85" fill="#3b2a22" />
        {/* たれた みみ */}
        <path d="M-1.6 -3 Q-5.2 -1.2 -3.6 3.2 Q-0.8 3 -0.4 -1.2 Z" fill={DOG_DARK} />
      </g>
    </g>
  )
}

/** ほられた つちが うしろへ ぱらぱら とぶ */
function Soil({ t }: SceneProps) {
  const show = during(t, DIG + 0.2, RISE + 1.0, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.22, 0.44, 0.66].map((offset, i) => {
        const p = ((t - DIG + offset) % 0.88) / 0.88
        const x = HOLE_X - 2 - p * (10 + i * 3)
        const y = GROUND - 2 - Math.sin(p * Math.PI) * (13 + i * 2)
        return <circle key={offset} cx={x} cy={y} r={1.1 + (i % 2) * 0.5} fill={i % 2 ? SOIL : SOIL_DARK} />
      })}
    </g>
  )
}

/** 地面の あな と ほりあげた つち */
function Hole({ t }: SceneProps) {
  const size = span(t, DIG, RISE + 0.3, easeOut)
  if (size <= 0) return null
  return (
    <>
      <ellipse cx={HOLE_X} cy={GROUND + 1.2} rx={4 + 8 * size} ry={0.8 + 2.4 * size} fill={SOIL_DARK} />
      <ellipse cx={HOLE_X} cy={GROUND + 1.6} rx={3 + 6 * size} ry={0.5 + 1.6 * size} fill="#3a2718" />
    </>
  )
}

/** たからばこ。あなの 中から せりあがり、ふたが ぱかっと あく */
function Chest({ t }: SceneProps) {
  const rise = span(t, RISE, RISE + 0.9, backOut)
  if (rise <= 0) return null
  const open = span(t, OPEN, OPEN + 0.5, backOut)
  const shake = during(t, RISE, RISE + 0.9, 0.1) * wave(t, 0.14) * 0.6
  const w = CHEST_W
  const top = GROUND - 9
  const lift = (1 - Math.min(1, rise)) * 11
  return (
    <>
      <clipPath id="k5e78-ground">
        <rect x="0" y="0" width="109" height={GROUND + 0.6} />
      </clipPath>
      <g clipPath="url(#k5e78-ground)">
        <g transform={`translate(${HOLE_X + shake} ${lift})`}>
          {/* あく とき、中から きんいろの ひかり */}
          <ellipse cx="0" cy={top} rx={w * 0.42} ry={2.2 * open} fill={GOLD} opacity={open} />
          {/* はこ の どう */}
          <rect x={-w / 2} y={top} width={w} height="9.6" rx="1.4" fill={WOOD} />
          <rect x={-w / 2} y={top + 6} width={w} height="3.6" rx="1.2" fill={shade(WOOD, 0.8)} />
          <rect x={-w / 2 + 3.2} y={top} width="2.2" height="9.6" fill={GOLD_DARK} />
          <rect x={w / 2 - 5.4} y={top} width="2.2" height="9.6" fill={GOLD_DARK} />
          {/* きんかい(あく とき だけ のぞく) */}
          {open > 0 && (
            <g opacity={open}>
              {[-4.2, -1, 2.6, 5.4].map((cx, i) => (
                <circle key={cx} cx={cx} cy={top - 1.2 - (i % 2) * 1.2 * open} r="2" fill={GOLD} stroke={GOLD_DARK} strokeWidth="0.5" />
              ))}
            </g>
          )}
          {/* ふた: うしろの ちょうつがい を じく に 上へ ひらく */}
          <g transform={`rotate(${-open * 52} ${-w / 2 + 1} ${top})`}>
            <path d={`M${-w / 2} ${top} L${-w / 2} ${top - 3.6} Q0 ${top - 8.4} ${w / 2} ${top - 3.6} L${w / 2} ${top} Z`} fill={WOOD_LIGHT} />
            <rect x={-w / 2 + 3.2} y={top - 6.4} width="2.2" height="6.4" fill={GOLD_DARK} opacity="0.9" />
            <rect x={w / 2 - 5.4} y={top - 6.4} width="2.2" height="6.4" fill={GOLD_DARK} opacity="0.9" />
          </g>
          {/* かぎ */}
          <rect x="-1.6" y={top - 0.6} width="3.2" height="3.4" rx="0.8" fill={GOLD} />
        </g>
      </g>
      {/* 出てくる とき の つち */}
      <ellipse cx={HOLE_X - 9} cy={GROUND + 0.6} rx="4.2" ry="1.6" fill={SOIL} opacity={Math.min(1, rise)} />
      <ellipse cx={HOLE_X + 9.5} cy={GROUND + 0.6} rx="3.6" ry="1.4" fill={SOIL} opacity={Math.min(1, rise)} />
    </>
  )
}

/** あく とき の ひかり の すじ と きらきら */
function Shine({ t }: SceneProps) {
  const show = during(t, OPEN, INK - 0.1, 0.25)
  if (show <= 0) return null
  const cy = GROUND - 12
  return (
    <g opacity={show * 0.9} stroke={GOLD} strokeWidth="1.2" strokeLinecap="round">
      {[-60, -30, 0, 30, 60].map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180
        const grow = 5 + wave(t, 0.5, deg) * 1.2
        return <line key={deg} x1={HOLE_X + Math.cos(a) * 6} y1={cy + Math.sin(a) * 6} x2={HOLE_X + Math.cos(a) * (6 + grow)} y2={cy + Math.sin(a) * (6 + grow)} />
      })}
    </g>
  )
}

/** 子の 場所と かっこう。さんぽ → 立ちどまって みまもる → びっくり → まえむきで 大よろこび */
function kidAt(t: number): Placement & { readonly face: 'smile' | 'normal' | 'surprised' | 'joy' } {
  const walking = walk(t, { from: -24, to: KID_X, start: WALK_START + 0.2, end: WATCH, build: 'child', height: 44, armSwing: 16 })
  const turn = turnAround(t, WATCH, 'right', 'left')
  const toFront = turnAround(t, CHEER, 'left', 'front')
  const hang = { swing: 4, bend: 8 }
  // おどろく: 手を 口もとの たかさへ(ちかい うで)
  const startle = during(t, RISE + 0.3, OPEN + 0.4, 0.2)
  // 大よろこび: りょうてを 上へ
  const cheer = span(t, CHEER + 0.1, CHEER + 0.6, backOut)
  const arm = mixLimb(mixLimb(hang, { swing: 62, bend: 70 }, startle), { swing: 150, bend: 12 + wave(t, 0.3) * 10 }, Math.min(1, cheer))
  const other = mixLimb(hang, { swing: 150, bend: 12 + wave(t, 0.3) * 10 }, Math.min(1, cheer))
  const hop = t > CHEER + 0.5 ? Math.abs(wave(t - CHEER, 0.55)) * 3 * during(t, CHEER + 0.5, INK + 0.4, 0.2) : 0
  const walkPose = { ...walking.pose, head: 0 }
  const pose: PersonPose = t < WATCH ? walkPose : { rightArm: arm, leftArm: other, head: -3 * span(t, DIG, RISE) + 0 }
  const face = t < WATCH ? 'smile' : t < RISE + 0.2 ? 'normal' : t < CHEER ? 'surprised' : 'joy'
  const view = t < WATCH ? {} : t < CHEER ? turn : toFront
  return { ...walking, ...view, y: GROUND, lift: hop, pose, face }
}

/** 場面の さいしょ から おわり まで ずっと 出ている 子 */
function Kid({ t }: SceneProps) {
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const r = rig.body.headR * rig.scale
  return (
    <>
      <Person {...kid} look={LOOKS.girl} />
      <Notice x={head[0]} y={head[1]} r={r + 1.5} show={during(t, RISE + 0.1, RISE + 0.8, 0.15)} dir={1} />
      <Hearts t={t} x={head[0] + r + 2} y={head[1] - 4} show={during(t, CHEER + 0.4, INK + 0.2, 0.2)} />
    </>
  )
}

/** 犬の 「ワン ワン」。くちの 前に ひろがる 2本の すじ */
function Voice({ t }: SceneProps) {
  const show = during(t, BARK + 0.05, DIG - 0.05, 0.12)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.5].map((offset) => {
        const p = ((t - BARK + offset) % 1) / 1
        return <path key={offset} d={`M${DOG_X + 17 + p * 5} ${GROUND - 19 - p * 1.5} Q${DOG_X + 20 + p * 5} ${GROUND - 16} ${DOG_X + 17 + p * 5} ${GROUND - 12.5 + p * 1.5}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hole t={t} />
        <Chest t={t} />
        <Shine t={t} />
        <Soil t={t} />
        <Dog t={t} />
        <Voice t={t} />
        <Kid t={t} />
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
    { at: 0, label: '子と 犬が さんぽ', sound: 'pop' },
    { at: BARK, label: '犬が「ここほれ ワンワン」', sound: 'pop' },
    { at: DIG, label: '犬が つちを ほる' },
    { at: RISE, label: 'つちから たからが 出た', sound: 'pop' },
    { at: CHEER, label: '子は 大よろこび、しあわせ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '幸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
