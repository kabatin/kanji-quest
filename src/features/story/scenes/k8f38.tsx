/*
 * 輸(はこぶ): 子どもが にもつを トラックに のせ、トラックと ふねが とおくへ はこんで いく。
 *
 * ほね(画と絵の対応)
 *   車(1〜7画目) … 左がわ: トラックの にだい(はこ)。たて線(7画目)は はこの まんなかを通る じく
 *   俞(8〜16画目) … 右がわ: ふね。8・9画目は ふねの 上の やねの ような ところ、
 *                   10画目 以下は ふねの はこ(コンテナ)と かんぱん
 *   (絵と字は だいたい おなじ 場所・おなじ むき。ぴったり は 重ねない)
 *
 * ながれ
 *   トラックが 港に とまる → 子どもが おもたい にもつを かかえて あるいてくる(こまった顔)
 *   → えいっと にだいに のせる(にっこり)→ トラックが はしりだし、子は 手を ふる
 *   → 海から ふねが 入ってくる(びっくり)→ にもつが ふねに ついて、子は 大よろこび
 *   → ふねが とおくへ 出ていく → ほね が ひかって、絵が うすくなり、字「輸」が のこる
 */
import type { ReactNode } from 'react'
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, Crate, Dust, LOOKS, mixLimb, PALETTE, Person, posture, Seashore, Sun, Sweat, walk, holdPose, type Expression, type Limb, type LimbAngles, type Placement } from '../sceneFigures'

const CHAR = '輸'

/** くぎり の時間(秒) */
const TRUCK_IN = 0.2
const TRUCK_STOP = 1.7
/** 子が あるいてくる */
const KID_WALK = 1.2
const KID_STOP = 3.0
/** にもつを のせる */
const LOAD = 3.3
const LOAD_END = 4.1
/** トラックが はしりだす */
const GO = 4.6
const GONE = 6.4
/** ふねが 入ってくる・ついて とまる・出ていく */
const SHIP_IN = 5.4
const SHIP_STOP = 7.2
const SHIP_OUT = 7.9
const SHIP_FAR = 11.6
const INK = 8.6
const DONE = 11.6
const DURATION = 12

const GROUND = 96
/** 岸(コンクリート)の 上の ふち と 海の みずぎわ */
const QUAY = 77
const HORIZON = 54
const SEA_EDGE = 76

/** 子の 立つ 場所(トラックの にだい の すぐ うしろ) */
const KID_X = 9
const KID_HEIGHT = 44
const CRATE_W = 14
const CRATE_H = CRATE_W * 0.7
/** トラックの とまる 場所(うしろの はし の x)と、にだいの ゆか の 高さ */
const TRUCK_REST_X = 18
const BED_FLOOR = 80
/** にだい の 中の はこ の まんなか(トラック の ローカル座標) */
const CRATE_LOCAL: readonly [number, number] = [10.5, BED_FLOOR - CRATE_H / 2]

const TRUCK_BODY = '#e8854f'
const TRUCK_DARK = '#c96a38'
const TIRE = '#3b4250'

/** トラックの 場所(うしろの はし の x) */
function truckX(t: number): number {
  const arrive = mix(t, TRUCK_IN, TRUCK_STOP, -62, TRUCK_REST_X, easeOut)
  return t < GO ? arrive : mix(t, GO, GONE, TRUCK_REST_X, 140, easeIn)
}

/** タイヤ。進んだ ぶんだけ まわる */
function Wheel({ cx, angle }: { readonly cx: number; readonly angle: number }) {
  return (
    <g transform={`translate(${cx} 90) rotate(${angle})`}>
      <circle r="6.2" fill={TIRE} />
      <circle r="3" fill="#c9d1dc" />
      <path d="M-2.4 0 H2.4 M0 -2.4 V2.4" stroke="#7d8896" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** トラック(右むき)。うしろの はし が x=0。にだい に はこ(children)を のせる */
function Truck({ t, x, children }: SceneProps & { readonly x: number; readonly children?: ReactNode }) {
  const jolt = t >= GO && t < GONE ? wave(t, 0.18) * 0.25 : 0
  return (
    <Layer x={x} y={jolt}>
      <ellipse cx="33" cy="97.2" rx="34" ry="2.4" fill="#000000" opacity="0.1" />
      {/* しゃたい の した と にだい の ゆか */}
      <rect x="0" y={BED_FLOOR} width="66" height="7" rx="1.4" fill="#5b6677" />
      {/* にだい の おくがわ の かべ(はこ の うしろ) */}
      <rect x="0.4" y="72" width="33" height="8.4" fill={TRUCK_DARK} />
      {/* うんてんせき の ある キャビン */}
      <path d="M35 84 V48 Q35 41 42 41 H49 Q52 41 54 46 L57 58 H64 Q66 58 66 61 V84 Z" fill={TRUCK_BODY} />
      <path d="M38.5 58 V47.4 Q38.5 44.6 41.2 44.6 H48 Q50 44.6 51 46.6 L54 58 Z" fill="#cfe9f7" />
      {children}
    </Layer>
  )
}

/** トラックの てまえ がわ(はこ より てまえ に 描く) */
function TruckFront({ x, t }: { readonly x: number; readonly t: number }) {
  const angle = (x / 6.2) * (180 / Math.PI)
  const jolt = t >= GO && t < GONE ? wave(t, 0.18) * 0.25 : 0
  return (
    <Layer x={x} y={jolt}>
      {/* にだい の てまえ の かべ */}
      <rect x="0" y="77" width="34" height="8" rx="1" fill={TRUCK_BODY} />
      <rect x="-0.4" y="76.2" width="34.8" height="1.8" rx="0.9" fill={TRUCK_DARK} />
      {/* ドア の した の はんぶん(うんてんしゅ の 足を かくす) */}
      <path d="M38.5 59 H53.4 L54.6 61.4 H64 Q66 61.4 66 63.6 V84 H38.5 Z" fill={TRUCK_BODY} />
      <path d="M38.5 59 H53.4 L54.6 61.4 H64 Q66 61.4 66 63.6 V84 H38.5 Z" fill="none" stroke={TRUCK_DARK} strokeWidth="0.7" />
      <rect x="40.5" y="66" width="4.4" height="1.3" rx="0.65" fill={TRUCK_DARK} />
      {/* バンパー と ライト */}
      <rect x="64" y="79" width="4" height="5" rx="1.2" fill="#5b6677" />
      <circle cx="65.2" cy="68.2" r="2" fill="#fff3b0" />
      <Wheel cx={14} angle={angle} />
      <Wheel cx={55} angle={angle} />
    </Layer>
  )
}

/** ふね(右むき)。x は ふね の まんなか。にもつ が とどくと コンテナ が 1つ ふえる */
function Ship({ t, x }: SceneProps & { readonly x: number }) {
  const bob = wave(t, 2.4) * 0.5
  const arrived = span(t, SHIP_STOP - 0.1, SHIP_STOP + 0.45, backOut)
  const puffs = [0, 0.5]
  return (
    <Layer x={x} y={bob}>
      {/* うしろの なみ と ふね の かげ */}
      <path d="M-30 73 q4 -2 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke={PALETTE.waterLight} strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      {/* コンテナ(1だん目 → 2だん目) */}
      <rect x="-6.5" y="56.5" width="8.4" height="5.8" rx="0.6" fill="#e2574c" />
      <rect x="2.6" y="56.5" width="8.4" height="5.8" rx="0.6" fill="#4f9be0" />
      <rect x="-6.5" y="50.9" width="8.4" height="5.6" rx="0.6" fill="#f2b632" />
      {/* とどいた にもつ(ぽん と のる) */}
      {arrived > 0 && (
        <Layer scale={Math.max(0, arrived)} origin={[14.5, 62]}>
          <Crate x={14.5} y={62 - (8.6 * 0.7) / 2} width={8.6} />
        </Layer>
      )}
      {/* せんたい */}
      <path d="M-23 62 H21 Q27.5 62 24.4 66.4 L19.6 72 Q18.4 73.2 16.6 73.2 H-17.4 Q-19.6 73.2 -20.6 71 Z" fill="#3f6fb3" />
      <path d="M-23 62 H21.6 Q26.4 62 25 64.4 H-22.4 Z" fill="#e2574c" />
      {/* うしろの ブリッジ と えんとつ */}
      <rect x="-21" y="50" width="12" height="12" rx="1.2" fill="#f4f7fb" />
      {[-19.2, -15.6, -12].map((wx) => (
        <rect key={wx} x={wx} y="53" width="2.6" height="2.6" rx="0.5" fill={PALETTE.water} />
      ))}
      <rect x="-18.4" y="44" width="6" height="6.4" rx="0.8" fill="#e2574c" />
      <rect x="-18.4" y="44" width="6" height="1.8" fill="#2b2b2b" />
      {/* けむり */}
      {puffs.map((o) => {
        const p = ((t * 0.55 + o) % 1 + 1) % 1
        return <circle key={o} cx={-15.4 - p * 7} cy={42 - p * 9} r={1.6 + p * 2.2} fill="#ffffff" opacity={(1 - p) * 0.85} />
      })}
      {/* ふなべり の なみ */}
      <path d="M-26 73.6 q3 -1.8 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke={PALETTE.waterLight} strokeWidth="1.2" strokeLinecap="round" />
    </Layer>
  )
}

/** うんてんしゅ(おとな)。キャビンの まど に かお が 見える */
function Driver({ t }: SceneProps) {
  const face: Expression = t < LOAD_END ? 'normal' : 'smile'
  return (
    <>
      {/* キャビン の そと へ 出る 足は かくす */}
      <clipPath id="k8f38-cab">
        <rect x="34" y="30" width="34" height="54" />
      </clipPath>
      <g clipPath="url(#k8f38-cab)">
        <Person x={46} y={95} facing="right" build="adult" height={58} look={{ ...LOOKS.man, hat: 'cap' }} face={face} pose={posture('sitChair', 'right')} />
      </g>
    </>
  )
}

/** 子の 場所と かっこう(はこ を もつ → のせる → 手を ふる → よろこぶ) */
function kidAt(t: number) {
  const walking = walk(t, { from: -30, to: KID_X, start: KID_WALK, end: KID_STOP, build: 'child', height: KID_HEIGHT })
  const place: Placement = { ...walking, y: GROUND }
  const hold = holdPose(place, 'chest', CRATE_W)
  const carrying = t < LOAD
  const moveK = span(t, LOAD, LOAD_END, easeInOut)
  // はこ の いち: もっている あいだ は 手の あいだ、のせる とき は にだい の ゆか へ おりる
  const crateWorld: readonly [number, number] = [mix(t, LOAD, LOAD_END, hold.at[0], TRUCK_REST_X + CRATE_LOCAL[0], easeInOut), mix(t, LOAD, LOAD_END, hold.at[1], CRATE_LOCAL[1], easeInOut) - Math.sin(moveK * Math.PI) * 3]
  const hang: LimbAngles = { swing: 4, bend: 8 }
  // のせおわったら うで を おろす → 手を ふる → ふねが ついたら りょうてを 上げて よろこぶ
  const release = span(t, LOAD_END, LOAD_END + 0.5, easeInOut)
  const wave1 = span(t, GO - 0.2, GO + 0.3, easeOut) * (1 - span(t, SHIP_STOP - 0.3, SHIP_STOP, easeInOut))
  const cheer = span(t, SHIP_STOP, SHIP_STOP + 0.45, easeOut)
  const waving: LimbAngles = { swing: 128, bend: 30 + wave(t, 0.5) * 22 }
  const cheering: LimbAngles = { swing: 160 + wave(t, 0.45) * 8, bend: 10 }
  const handNear = { to: [crateWorld[0] - 1.7, crateWorld[1] + 0.8] as const }
  const handFar = { to: [crateWorld[0] - 0.3, crateWorld[1] + 0.2] as const }
  let left: Limb
  let right: Limb
  if (t < LOAD) {
    left = hold.pose.leftArm as LimbAngles
    right = hold.pose.rightArm as LimbAngles
  } else if (t < LOAD_END + 0.5) {
    left = mixLimb(handNear, hang, release)
    right = mixLimb(handFar, hang, release)
  } else {
    left = mixLimb(mixLimb(hang, waving, wave1), cheering, cheer)
    right = mixLimb(hang, cheering, cheer)
  }
  const face: Expression = t < LOAD ? 'worried' : t < SHIP_IN + 0.5 ? 'smile' : t < SHIP_STOP ? 'surprised' : 'joy'
  const hop = Math.abs(wave(t - SHIP_STOP, 0.55)) * 2.4 * during(t, SHIP_STOP, SHIP_OUT + 1.6, 0.2)
  const base = { ...walking, y: GROUND, face, lift: hop }
  const pose = t < KID_STOP ? { ...walking.pose, ...hold.pose, torso: 5 } : { leftArm: left, rightArm: right, torso: t < LOAD ? 5 : 0 }
  return { person: { ...base, pose: t < LOAD && t >= KID_STOP ? { ...hold.pose, torso: 5 } : pose }, carrying, crateWorld, hold }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const tx = truckX(t)
  const kid = kidAt(t)
  const shipX = t < SHIP_OUT ? mix(t, SHIP_IN, SHIP_STOP, 150, 72, easeOut) : mix(t, SHIP_OUT, SHIP_FAR, 72, 150, easeIn)
  // はこ が にだい に のって からは、トラック の いち に あわせて うごく
  const crateLocal: readonly [number, number] = t < LOAD_END ? [kid.crateWorld[0] - tx, kid.crateWorld[1]] : CRATE_LOCAL
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const showKid = t >= KID_WALK - 0.1
  const sweat = during(t, KID_WALK + 0.3, LOAD, 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Seashore t={t} horizon={HORIZON} shore={SEA_EDGE} sky={PALETTE.sky} />
        <Sun t={t} x={98} y={14} r={5.6} />
        <Clouds t={t} at={[[30, 12, 0.8], [64, 24, 0.6]]} speed={1} />
        {t > 0.4 && t < 5.6 && <Bird x={mix(t, 0.4, 5.6, 118, -12)} y={30 + Math.sin(t * 1.6) * 4} t={t} flying size={0.8} color="#ffffff" dark="#c9d6e6" />}
        <Ship t={t} x={shipX} />
        {/* 岸(コンクリート) */}
        <rect x="-2" y={QUAY} width="113" height="36" fill="#d9d4c7" />
        <rect x="-2" y={QUAY} width="113" height="2.2" fill="#bdb6a6" />
        <rect x="95" y={QUAY + 1.4} width="3.4" height="4.6" rx="1.2" fill="#6a7482" />
        <Truck t={t} x={tx}>
          <Driver t={t} />
          {t >= LOAD && <Crate x={crateLocal[0]} y={crateLocal[1]} width={CRATE_W} />}
        </Truck>
        <TruckFront t={t} x={tx} />
        <Dust x={tx + 2} y={GROUND} p={span(t, GO, GO + 0.9)} reach={6} />
        {showKid && (
          <>
            <Person
              {...kid.person}
              x={kid.person.x}
              held={kid.carrying ? <Crate x={kid.hold.at[0]} y={kid.hold.at[1]} width={CRATE_W} /> : undefined}
            />
            <Sweat t={t} x={kid.person.x + 2} y={GROUND - KID_HEIGHT - 3} show={sweat} dir={-1} />
          </>
        )}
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
    { at: 0, label: '港に トラックが とまる', sound: 'pop' },
    { at: KID_WALK, label: '子が おもい にもつを かかえて くる' },
    { at: LOAD, label: 'えいっと トラックに のせる', sound: 'pop' },
    { at: GO, label: 'トラックが はしりだす' },
    { at: SHIP_IN, label: 'ふねが 入ってくる' },
    { at: SHIP_STOP, label: 'にもつが ふねに ついた', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '輸 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
