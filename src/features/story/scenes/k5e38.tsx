/*
 * 常(いつも): そばやさん。いりぐち に いつも ぬのの のれん。
 *
 * ほね(画と絵の対応)
 *   1画目       … やねから のびる えんとつ
 *   2・3画目    … えんとつから ふわっと ひろがる ゆげ(左と右)
 *   4画目       … やねの 左はしを ささえる、たれさがった 木の かざり
 *   5画目       … お店の やね(のき)
 *   6・7・8画目 … 明るい まど(ふち と 下の いた)
 *   9・10画目   … のれん(ぬの の 左はし と、上から ぶらさがる ふくろの 形)
 *   11画目      … いりぐち の まんなか の はしら(のれんの われめ)
 *
 * ながれ
 *   お店が できて、えんとつから ゆげ、いりぐち には のれん が さがる
 *   → おなかを すかせた 男の子が とぼとぼ あるいてくる
 *   → ゆげ の いい においに 気づいて 顔を あげ、風に ゆれる のれん を 見つけて にっこり
 *   → 「ここは いつも のれん が でている。いつでも あいてるんだ」と うれしく なる
 *   → ほね が ひかって、絵が うすくなり、字「常」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, Sigh, walk, Wind } from '../sceneFigures'

const CHAR = '常'

/** くぎり の時間(秒) */
const WALK = 1.3
const ARRIVE = 3.3
const SMELL = 3.4
const SPOT = 4.6
const HAPPY = 5.2
const INK = 6.7
const DONE = 9.9
const DURATION = 10.8

const GROUND = 97
/** 男の子(こし)の x と 背 */
const KID_X = 13
const KID_HEIGHT = 44

const BRICK = '#b8553f'
const BRICK_DARK = '#9a4332'
const STEAM = '#ffffff'
const STEAM_EDGE = '#dbe9f5'
const DOOR_DARK = '#6b4a36'
const NOREN = '#3f63b0'
const NOREN_LIGHT = '#6f8fd4'
const NOREN_MARK = '#ffffff'

/** のれん の ゆれ(すそ の よこ ずれ)。風が ふくと おおきく */
function norenSway(t: number): number {
  const breeze = 0.5 + 0.5 * during(t, SPOT - 0.6, HAPPY + 1.8, 0.4)
  return wave(t, 1.5) * 1.6 * breeze
}

/** お店: かべ・やね・えんとつ・まど・いりぐち(のれん) */
function Shop({ t }: SceneProps) {
  const wall = span(t, 0, 0.6, backOut)
  const roof = span(t, 0.3, 0.8, backOut)
  const chimney = span(t, 0.55, 1.0, backOut)
  const noren = span(t, 0.85, 1.35, backOut)
  const sway = norenSway(t)
  // のれん の すそ は 左右で すこし ずらして ひらひら させる
  const swayL = sway * 0.9
  const swayR = sway * 1.1 + wave(t, 0.9) * 0.4
  return (
    <>
      <ellipse cx="55" cy="99" rx={36 * wall} ry="2.4" fill="#000000" opacity="0.1" />
      {/* かべ(下から のびる) */}
      <Layer scaleY={wall} origin={[55, 99]}>
        <path d="M26 33 L86 29 L86 99 L26 99 Z" fill={PALETTE.wall} />
        <path d="M26 92 L86 92 L86 99 L26 99 Z" fill="#f0dcb4" />
        {/* いりぐち の おく(くらい へや) */}
        <rect x="31" y="60" width="48" height="39" rx="1.5" fill={DOOR_DARK} />
        {/* 11画目: いりぐち の まんなか の はしら */}
        <Bone char={CHAR} n={11} color={PALETTE.wood} width={3.4} />
        {/* 6・7・8画目: まど(あかり が ついて いる) */}
        <rect x="37.5" y="43" width="29" height="13" rx="1" fill={PALETTE.windowLight} />
        <path d="M52 43 V56 M37.5 49.5 H66.5" stroke="#f2d77a" strokeWidth="0.8" fill="none" />
        {[6, 7, 8].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.wood} width={3.2} />
        ))}
      </Layer>
      {/* えんとつ(1画目) と やね(5画目)、かざり(4画目) */}
      <Layer scaleY={chimney} origin={[54, 29]} opacity={chimney}>
        <Bone char={CHAR} n={1} color={BRICK} width={7.4} />
        <rect x="49.4" y="6.6" width="9.4" height="3.2" rx="1" fill={BRICK_DARK} />
      </Layer>
      <Layer scale={roof} origin={[55, 31]}>
        <Bone char={CHAR} n={5} color={PALETTE.roof} width={9} />
        <Bone char={CHAR} n={4} color={PALETTE.wood} width={2.6} />
        <circle cx="17.6" cy="47" r="2" fill={PALETTE.notice} />
      </Layer>
      {/* のれん(上の ぼう に ぶらさがる 2まい の ぬの) */}
      <Layer opacity={noren} scaleY={0.4 + 0.6 * noren} origin={[55, 66]}>
        <Bone char={CHAR} n={9} color={NOREN} width={0.2} opacity={0} />
        <path d={`M31 68.4 L53 67.6 L${53 + swayL * 0.6} 88 L${31 + swayL} 88.8 Z`} fill={NOREN} />
        <path d={`M55.2 67.6 L78 66 L${78 + swayR * 0.6} 87.2 L${55.2 + swayR} 88 Z`} fill={NOREN} />
        <path d={`M${31 + swayL * 0.8} 82 L${53 + swayL * 0.5} 81.4 L${53 + swayL * 0.55} 84 L${31 + swayL * 0.9} 84.6 Z`} fill={NOREN_LIGHT} />
        <path d={`M${55.2 + swayR * 0.8} 81.4 L${78 + swayR * 0.5} 80.8 L${78 + swayR * 0.55} 83.4 L${55.2 + swayR * 0.8} 84 Z`} fill={NOREN_LIGHT} />
        <circle cx={42 + swayL * 0.35} cy="75.4" r="3" fill={NOREN_MARK} opacity="0.92" />
        <circle cx={66.6 + swayR * 0.35} cy="74.6" r="3" fill={NOREN_MARK} opacity="0.92" />
        {/* ぬの を ささえる ぼう(10画目 の 上の線) */}
        <path d="M30 67.6 L79.6 65.8" stroke={PALETTE.wood} strokeWidth="2" strokeLinecap="round" />
      </Layer>
    </>
  )
}

/** えんとつ の ゆげ: 2・3画目 の かたちの うずを 作りながら、まるい ゆげ が のぼる */
function Steam({ t }: SceneProps) {
  const start = 1.1
  const grow = span(t, start, start + 0.7, easeOut)
  if (grow <= 0) return null
  return (
    <>
      <g opacity={0.95 * grow}>
        <Bone char={CHAR} n={2} color={STEAM_EDGE} width={6} to={grow} />
        <Bone char={CHAR} n={3} color={STEAM_EDGE} width={6} to={grow} />
        <Bone char={CHAR} n={2} color={STEAM} width={4.4} to={grow} />
        <Bone char={CHAR} n={3} color={STEAM} width={4.4} to={grow} />
      </g>
      {[0, 0.5, 1.0].map((offset) => {
        const p = (((t - start + offset * 1.2) % 1.8) + 1.8) % 1.8 / 1.8
        const x = 54 + Math.sin(p * 5 + offset * 3) * 3.2 + p * 6
        const y = 7 - p * 6
        return <circle key={offset} cx={x} cy={y} r={1.6 + p * 2.4} fill={STEAM} stroke={STEAM_EDGE} strokeWidth="0.4" opacity={Math.sin(p * Math.PI) * 0.9 * grow} />
      })}
    </>
  )
}

/** ゆげ の いい においが、まどから ふわっと 男の子へ ながれる */
function Scent({ t }: SceneProps) {
  const show = during(t, SMELL - 0.1, SPOT + 0.5, 0.3)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.8} fill="none" stroke="#f6b25a" strokeWidth="1" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const p = (((t * 0.8 + i / 3) % 1) + 1) % 1
        const x = 34 - p * 14
        const y = 50 + i * 4 - Math.sin(p * 6) * 1.6 - p * 3
        return <path key={i} d={`M${x} ${y} q-2 -1.8 -4 0 t-4 0`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** やねの 小鳥(のんびり ならんで いる) */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.6, 2.4, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={112 - arrive * 20 - 4} y={6 + arrive * 18 - Math.sin(arrive * Math.PI) * 7 - (landed ? Math.abs(wave(t, 0.9)) * 0.6 : 0)} t={t} flying={!landed} facing="left" size={0.8} />
}

/** 男の子 の 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: KID_X - 34, to: KID_X, start: WALK, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 10 })
  const sniff = span(t, SMELL, SMELL + 0.4, easeOut) * (1 - span(t, SPOT, SPOT + 0.4))
  const point = span(t, SPOT, SPOT + 0.5, easeInOut)
  const cheer = span(t, HAPPY, HAPPY + 0.4, backOut)
  const bounce = Math.max(0, Math.sin(span(t, HAPPY + 0.2, HAPPY + 1.4) * Math.PI * 3)) * 2.2 * (1 - span(t, HAPPY + 1.2, HAPPY + 1.5))
  const hang = { swing: 2, bend: 8 }
  const arriving = t < ARRIVE
  const pose = arriving
    ? { ...w.pose, torso: 7, head: 10 }
    : { leftArm: mixLimb(mixLimb(hang, { to: [29, 77] as const }, point), { swing: 150, bend: 10 }, cheer), rightArm: mixLimb(hang, { swing: 150, bend: 10 }, cheer), torso: 6 * (1 - sniff) * (1 - point), head: 10 - sniff * 20 - point * 6 }
  const face = t < SMELL ? 'worried' : t < SPOT ? 'surprised' : t < HAPPY ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face, lift: bounce } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const headY = GROUND - KID_HEIGHT - 4
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} />
        <Sparrow t={t} />
        <Shop t={t} />
        <Steam t={t} />
        <Scent t={t} />
        <Wind t={t} x={108} y={72} show={during(t, SPOT - 0.6, HAPPY + 1.8, 0.4)} dir={-1} reach={20} />
        <Layer opacity={span(t, WALK - 0.2, WALK + 0.1)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.boy} />
          <Sigh x={kid.x + 3} y={headY + 4} p={span(t, ARRIVE - 0.9, ARRIVE - 0.2, easeOut)} show={during(t, ARRIVE - 0.9, ARRIVE - 0.1, 0.2)} dir={-1} />
          <Notice x={kid.x + 1} y={headY - 2} r={7} show={during(t, SMELL, SMELL + 0.8, 0.2)} dir={1} />
          <Hearts t={t} x={kid.x + 4} y={headY - 2} show={during(t, HAPPY + 0.2, DONE - 1.3, 0.3)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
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
    { at: 0, label: 'そばやさんが できる。いりぐち には のれん', sound: 'pop' },
    { at: WALK, label: 'おなかを すかせた 男の子が あるいてくる' },
    { at: SMELL, label: 'ゆげ の いい においに 気づく', sound: 'pop' },
    { at: SPOT, label: 'いつも の のれん を 見つけて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '常 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene

// 使わない 定数 の 警告よけ(INK 前の しゅうりょう まで ミックスを 使う)
void mix
