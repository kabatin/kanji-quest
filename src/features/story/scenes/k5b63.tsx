/*
 * 季(き): いねが みのる あきの日。こどもが かりとった いねを はこんでくる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの たばの 上に かぶせた わらの かさ(あめよけ)
 *   2画目(一)  … いねを かけて ほす「はさ」の 横ぼう
 *   3・4・5画目 … 横ぼうに かけた いねの たば。まんなか と 左右に ひろがって たれる(ほの 先が いちばん下)
 *   6画目       … 子どもの あたま
 *   7画目       … 子どもの どう と あし
 *   8画目       … 子どもが かたに かついだ ぼう(りょうはしに かりとった いねの たば)
 *   (「禾」= いね の 5画、「子」= こども の 3画)
 *
 * ながれ
 *   はさ が たつ → 青かった いねの たば が お日さまを あびて 金いろに みのる
 *   → こどもが かりとった いねを ぼうに かついで、汗を かきながら てまえへ あるいてくる
 *   → はさの 下で 立ちどまり、みのった いねを 見あげて 「わあ!」と にっこり(小鳥も とまる)
 *   → ほね が ひかって、絵が うすくなり、字「季」が のこる
 *
 * 人は Person。てまえへの あるきは walkDepth。ぼうを かつぐ 手は { to, depth }、ぼう は held(体の まえ、うで の おく)。
 * はさ・いね・小鳥(すずめ)・おちる 葉 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixColor, PALETTE, Person, personRig, Sweat, walkDepth, type PersonProps } from '../sceneFigures'

const CHAR = '季'

/** くぎり の時間(秒) */
const RACK = 0.8
const RIPEN_FROM = 1.0
const RIPEN_TO = 3.4
const WALK_FROM = 0.9
const WALK_TO = 3.4
const LOOK = 3.7
const CHEER = 4.3
const INK = 6.0
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const KID_X = 54
const KID_HEIGHT = 44
/** ぼう は 子どもの むね の たかさ(足もとから 背の 何ぶん) */
const POLE_AT = 0.52
/** ぼう の はんぶんの ながさ(字の 8画目) */
const POLE_HALF = 33
/** 手 は、体の まんなかから この ぶん はなして ぼうを もつ */
const GRIP = 8

const STRAW = '#e6bc4c'
const STRAW_DARK = '#c9962e'
const STRAW_LIGHT = '#f5da83'
const GREEN = '#93c760'
const GREEN_DARK = '#6fa645'
const ROPE = '#8a6a3f'
const THATCH = '#d2b06a'

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/** はさ(いねを ほす だい): 2本の はしら と 横ぼう(2画目)。字の 外がわ に 立てて、画と かさならない */
function Rack({ t }: SceneProps) {
  const up = span(t, 0, RACK, backOut)
  return (
    <Layer scaleY={up} origin={[54.5, 97]} opacity={span(t, 0, 0.2)}>
      {[7, 101].map((x) => (
        <rect key={x} x={x - 1.6} y="29" width="3.2" height="69" rx="1.2" fill={PALETTE.bark} />
      ))}
      {/* 横ぼう は 字の 画の はしより 外へ のばして、はしら に のせる */}
      <path d="M5.4 32.7 L22.3 32.3 M83.7 28.2 L102.6 28.1" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
      <path d="M22 30.9 Q54 28.2 84 27" stroke={PALETTE.barkDark} strokeWidth="0.5" fill="none" opacity="0.5" />
    </Layer>
  )
}

/** 横ぼうに かけた いねの たば(3・4・5画目)。みのると 青から 金いろに かわり、ほ が ふくらんで たれさがる */
function Sheaf({ t }: SceneProps) {
  const hang = span(t, 0.5, 1.1, backOut)
  const ripe = span(t, RIPEN_FROM, RIPEN_TO, easeInOut)
  const stalk = mixColor(GREEN, STRAW, ripe)
  const ear = mixColor(GREEN_DARK, STRAW_DARK, ripe)
  const swell = 0.55 + 0.45 * ripe
  // ほ の おもさ で たばが ゆっくり ゆれる(つるした ところ が じく)
  const sway = wave(t, 3.2) * 0.9
  return (
    <Layer scale={hang} origin={[53, 29]} rotate={sway}>
      {[3, 4, 5].map((n) => (
        <g key={n}>
          <Bone char={CHAR} n={n} color={stalk} width={3.2} />
          {/* ほ: 先の 4わり。みのる ほど ふくらむ */}
          <Bone char={CHAR} n={n} color={ear} width={7 * swell} from={0.72} to={1} />
          <Bone char={CHAR} n={n} color={mixColor(STRAW_LIGHT, STRAW, 1 - ripe)} width={2 * swell} from={0.74} to={0.98} opacity={0.55 * ripe} />
        </g>
      ))}
      {/* たばの むすび め(なわ) */}
      <ellipse cx="53.3" cy="34" rx="3.2" ry="1.5" fill="none" stroke={ROPE} strokeWidth="1.2" />
    </Layer>
  )
}

/** わらの かさ(1画目): たばの 上に ななめに かぶせて あめ を よける */
function Thatch({ t }: SceneProps) {
  const p = span(t, 0.35, 0.95, backOut)
  return (
    <Layer scale={p} origin={[50, 16]}>
      <Bone char={CHAR} n={1} color={THATCH} width={5} />
      <Bone char={CHAR} n={1} color="#e8cd8f" width={1.6} from={0.1} to={0.9} opacity={0.8} />
    </Layer>
  )
}

/** 子どもが かついだ ぼう の はしの いねの たば(つるして ゆれる) */
function Bundle({ x, y, t, side }: { readonly x: number; readonly y: number; readonly t: number; readonly side: number }) {
  const swing = wave(t, 0.9, side) * 3
  return (
    <Layer rotate={swing} origin={[x, y]}>
      <path d={`M${x} ${y} v2.2`} stroke={ROPE} strokeWidth="0.9" />
      <path d={`M${x - 1.4} ${y + 2} Q${x - 5.4} ${y + 9} ${x - 4.6} ${y + 15.5} Q${x} ${y + 17.4} ${x + 4.6} ${y + 15.5} Q${x + 5.4} ${y + 9} ${x + 1.4} ${y + 2} Z`} fill={STRAW} />
      <path d={`M${x - 2} ${y + 5} Q${x - 2.8} ${y + 10} ${x - 2.2} ${y + 15.2} M${x + 0.4} ${y + 4} L${x + 0.4} ${y + 16.4} M${x + 2.6} ${y + 5} Q${x + 3.2} ${y + 10} ${x + 2.4} ${y + 15.2}`} fill="none" stroke={STRAW_DARK} strokeWidth="0.7" strokeLinecap="round" />
      <path d={`M${x - 1.8} ${y + 4.2} q1.8 1 3.6 0`} fill="none" stroke={ROPE} strokeWidth="1" strokeLinecap="round" />
    </Layer>
  )
}

/** 子どもの 場所と かっこう。てまえへ あるいてきて、立ちどまり、いねを 見あげて よろこぶ */
function kidAt(t: number): { readonly person: PersonProps; readonly poleY: number; readonly scale: number } {
  const w = walkDepth(t, { from: [KID_X, 80], to: [KID_X, GROUND], start: WALK_FROM, end: WALK_TO, build: 'child', height: 31, toHeight: KID_HEIGHT, armSwing: 6 })
  const scale = w.height / KID_HEIGHT
  const poleY = w.y - POLE_AT * w.height
  const hop = Math.abs(Math.sin(span(t, CHEER, CHEER + 0.9) * Math.PI * 2)) * 1.6 * during(t, CHEER, CHEER + 0.95, 0.05)
  const looking = during(t, LOOK, DONE, 0.25)
  const face = t >= CHEER ? 'joy' : t >= LOOK ? 'surprised' : t < WALK_TO ? 'strain' : 'normal'
  const grip = GRIP * scale
  const person: PersonProps = {
    ...w,
    look: LOOKS.girl,
    face,
    lift: hop,
    // あるく あいだは 前を、立ちどまると いねを 見あげる
    gazeY: -0.9 * looking,
    pose: {
      ...w.pose,
      rightArm: { to: [w.x - grip, poleY], depth: 4 * scale },
      leftArm: { to: [w.x + grip, poleY], depth: 4 * scale },
      head: -8 * looking,
    },
  }
  return { person, poleY, scale }
}

/** かついだ ぼう と 両はしの たば。体の まえ(うで の おく)に おく */
function Pole({ t, x, y, scale }: { readonly t: number; readonly x: number; readonly y: number; readonly scale: number }) {
  const half = POLE_HALF * scale
  return (
    <>
      <path d={`M${x - half} ${y} L${x + half} ${y}`} stroke={PALETTE.bark} strokeWidth={2.4 * scale} strokeLinecap="round" />
      <Bundle x={x - half + 5 * scale} y={y + 1} t={t} side={0} />
      <Bundle x={x + half - 5 * scale} y={y + 1} t={t} side={0.4} />
    </>
  )
}

/** 小鳥: 横ぼうの はし に とまって、いねを ついばむ ふり */
function Sparrow({ t }: SceneProps) {
  const from = CHEER + 0.2
  const arrive = span(t, from, from + 0.8, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const perch = { x: 90, y: 24 }
  const x = lerp(122, perch.x, arrive)
  const y = lerp(6, perch.y, arrive) - Math.sin(arrive * Math.PI) * 5
  const peck = landed ? Math.max(0, wave(t, 0.8)) * 1.2 : 0
  return <Bird x={x} y={y + peck} t={t} flying={!landed} facing="left" color="#a8743f" dark="#7d5230" />
}

/** あきの 葉が ひらひら おちる(3まい) */
function FallingLeaves({ t }: SceneProps) {
  return (
    <>
      {[1.4, 3.0, 4.8].map((start, i) => {
        const p = span(t, start, start + 3.4)
        if (p <= 0 || p >= 1) return null
        const x = 108 - i * 5 - p * (30 + i * 8) + Math.sin(p * 8 + i) * 4
        const y = 0 + p * 62
        return <path key={start} d="M0 -2.4 Q2.2 0 0 2.4 Q-2.2 0 0 -2.4 Z" fill={i === 1 ? '#e8923c' : '#d9b13f'} opacity={1 - p * 0.3} transform={`translate(${x} ${y}) rotate(${Math.sin(p * 8 + i) * 50 + 20})`} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const head = personRig(kid.person).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const appear = span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)
  // あきの お日さま: じわっと こい 色(みのり)に
  const autumn = mix(t, 0, RIPEN_TO, 0.15, 0.55)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={autumn} sun={[96, 14]} clouds={[[24, 12, 0.7]]} tufts={[4, 30, 80]} />
        <Rack t={t} />
        <Sheaf t={t} />
        <Thatch t={t} />
        <Layer opacity={appear}>
          <Person {...kid.person} held={<Pole t={t} x={kid.person.x} y={kid.poleY} scale={kid.scale} />} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 3} show={during(t, WALK_FROM + 0.4, WALK_TO, 0.2)} />
          <Hearts t={t} x={head[0] + 9} y={head[1] - 4} show={during(t, CHEER + 0.1, CHEER + 1.6, 0.25)} />
        </Layer>
        <Sparrow t={t} />
        <FallingLeaves t={t} />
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
    { at: 0, label: 'いねを ほす「はさ」が たつ', sound: 'pop' },
    { at: RIPEN_FROM, label: 'いねの たばが みのって 金いろに' },
    { at: WALK_FROM + 0.3, label: 'こどもが かりとった いねを はこんでくる' },
    { at: LOOK, label: 'みのった いねを 見あげて にっこり', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '季 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
