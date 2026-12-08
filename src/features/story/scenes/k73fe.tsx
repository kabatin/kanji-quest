/*
 * 現(あらわれる): どろだらけの 石を ごしごし みがくと、きれいな 玉(ぎょく)が あらわれる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(王) … 左がわに 立っている 大きな 石。みがくと みどりの 玉に なる
 *                   (よこ線 3本 と はね線 は、玉の かたち と つや の すじ)
 *   5〜9画目(目) … 子どもの あたま の あたり(おどろいて 玉を 見つめる 目)
 *   10・11画目   … 子どもの どう と あし
 *
 * ながれ
 *   どろだらけの 石が ある → 子どもが 布を もって あるいてくる → 「なんだろう?」と 石を 見る
 *   → ごしごし みがく(どろが とれていく)→ みどりの 玉が あらわれて、びっくり → にっこり
 *   → ほね が ひかって、絵が うすくなり、字「現」が のこる
 *
 * 人は Person。あるきは walk。石・どろ・布・小鳥 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, Person, personRig, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '現'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.3
const RUB = 3.0
const RUB_END = 5.6
const SURPRISE = 5.7
const INK = 7.0
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const KID_X = 60
const KID_HEIGHT = 44

const STONE_PATH = 'M13 96 L13.5 62 Q14 47 27.5 47 Q41 47 41.5 62 L42 96 Z'
const MUD = '#9b8268'
const MUD_DARK = '#6f5a44'
const JADE = '#4fc3a1'
const JADE_DARK = '#2f9c80'
const CLOTH = '#fff4c9'

/** 布が 石に あたる 場所(ごしごし、上下に うごく) */
function clothSpot(t: number): readonly [number, number] {
  const rub = span(t, RUB, RUB_END)
  const sweep = Math.sin((t - RUB) * 9)
  return [44.8 - Math.abs(sweep) * 0.4, 70 + 6 * Math.sin(rub * 5.5 * Math.PI) + sweep * 1.5]
}

/** 石 → 玉。どろが とれて、みどりの 玉が あらわれる */
function Stone({ t }: SceneProps) {
  const pop = span(t, 0, 0.6, backOut)
  const clean = span(t, RUB + 0.1, RUB_END, easeInOut)
  const shine = span(t, RUB_END - 0.3, RUB_END + 0.4, easeOut)
  const flash = during(t, RUB_END - 0.1, RUB_END + 0.8, 0.25)
  return (
    <Layer scale={pop} origin={[27.5, GROUND]}>
      <ellipse cx="28" cy="97.4" rx="17" ry="2.6" fill="#000000" opacity="0.12" />
      {/* 玉: どろの したに かくれている */}
      <path d={STONE_PATH} fill={JADE} />
      <path d="M32 96 L34 60 Q34 50 27.5 47 Q41 47 41.5 62 L42 96 Z" fill={JADE_DARK} opacity={0.8} />
      {/* つやの すじ */}
      <g opacity={shine} fill="none" stroke="#ffffff" strokeLinecap="round">
        <path d="M18 62 Q18 54 24 51" strokeWidth="2.2" opacity="0.85" />
        <path d="M18 70 L18 78" strokeWidth="1.6" opacity="0.6" />
      </g>
      {/* どろ */}
      <g opacity={1 - clean}>
        <path d={STONE_PATH} fill={MUD} />
        <ellipse cx="21" cy="58" rx="4.2" ry="2.8" fill={MUD_DARK} opacity="0.7" />
        <ellipse cx="33" cy="68" rx="5" ry="3.2" fill={MUD_DARK} opacity="0.7" />
        <ellipse cx="22" cy="82" rx="4.6" ry="3" fill={MUD_DARK} opacity="0.7" />
        <ellipse cx="34" cy="90" rx="3.4" ry="2.2" fill={MUD_DARK} opacity="0.7" />
      </g>
      <path d={STONE_PATH} fill="#ffffff" opacity={flash * 0.28} />
    </Layer>
  )
}

/** 4つの とがった きらり */
function Twinkle({ x, y, r, show }: { readonly x: number; readonly y: number; readonly r: number; readonly show: number }) {
  if (show <= 0) return null
  const a = r * show
  return <path d={`M${x} ${y - a} L${x + a * 0.25} ${y - a * 0.25} L${x + a} ${y} L${x + a * 0.25} ${y + a * 0.25} L${x} ${y + a} L${x - a * 0.25} ${y + a * 0.25} L${x - a} ${y} L${x - a * 0.25} ${y - a * 0.25} Z`} fill="#fffbe0" opacity={Math.min(1, show * 1.5)} />
}

/** みがく ときに とぶ どろの つぶ */
function MudFlecks({ t }: SceneProps) {
  const active = during(t, RUB + 0.1, RUB_END, 0.2)
  if (active <= 0) return null
  const [cx, cy] = clothSpot(t)
  return (
    <g fill={MUD_DARK} opacity={active}>
      {[0, 1, 2, 3].map((i) => {
        const p = ((t * 2.2 + i * 0.27) % 1)
        return <circle key={i} cx={cx + 2 + p * 6 + i} cy={cy + p * 12 - 2 + i * 1.5} r={Math.max(0, 1 - p) * 0.9 + 0.2} opacity={1 - p} />
      })}
    </g>
  )
}

function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 52, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const rubbing = t >= RUB && t < RUB_END
  const [hx, hy] = clothSpot(t)
  // はじめは 布を もって 立つ。みがく あいだは 布の 手を 石へ のばし、体を 石の ほうへ かたむける
  const reach = span(t, STOP + 0.3, RUB, easeInOut) * (1 - span(t, RUB_END, RUB_END + 0.4, easeInOut))
  const hold = { swing: 20, bend: 70 }
  const rightArm = reach > 0 ? { to: [60 + (hx - 60) * reach, 66 + (hy - 66) * reach] as const } : walking.pose.rightArm
  const cheer = span(t, SURPRISE + 0.5, SURPRISE + 0.9)
  const jump = Math.sin(cheer * Math.PI) * 3
  const face = t >= SURPRISE + 0.5 ? 'joy' : t >= RUB_END ? 'surprised' : rubbing ? 'strain' : t >= STOP ? 'worried' : 'normal'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: jump,
    gaze: 0,
    gazeY: rubbing ? 0.4 : 0,
    pose:
      t < STOP
        ? { ...walking.pose, rightArm: hold }
        : { ...walking.pose, rightArm: reach > 0 ? rightArm : hold, torso: rubbing ? 6 + Math.sin((t - RUB) * 9) * 2 : 0, head: rubbing ? 6 : t >= RUB_END ? -4 : 0 },
  }
}

/** 石の てっぺんに 小鳥が とまって、のぞきこむ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.2, 2.2, easeOut)
  const leave = span(t, SURPRISE + 0.5, SURPRISE + 1.2, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const landed = arrive >= 1 && leave <= 0
  const x = arrive < 1 ? 118 - arrive * 90 : 28 - leave * 20
  const y = arrive < 1 ? 6 + arrive * 35 - Math.sin(arrive * Math.PI) * 8 : 41 - leave * 30
  return <Bird x={x} y={y - (landed ? Math.max(0, wave(t, 0.9)) * 0.8 : 0)} t={t} flying={!landed} facing={arrive < 1 || leave > 0 ? 'left' : 'right'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const rubbing = t >= RUB && t < RUB_END
  const clothShow = span(t, ARRIVE - 0.1, ARRIVE + 0.1)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const twinkle = (a: number) => during(t, RUB_END + a, RUB_END + a + 0.9, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stone t={t} />
        <MudFlecks t={t} />
        <Layer opacity={span(t, ARRIVE - 0.05, ARRIVE + 0.1)}>
          <Person {...kid} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, RUB + 0.8, RUB_END - 0.2, 0.3)} dir={1} />
        </Layer>
        {/* 布(手の 先に ある) */}
        {clothShow > 0 && <circle cx={hand[0]} cy={hand[1]} r={rubbing ? 2.6 : 2.2} fill={CLOTH} stroke="#e0c98a" strokeWidth="0.4" />}
        <Songbird t={t} />
        <Twinkle x={20} y={55} r={5} show={twinkle(0)} />
        <Twinkle x={35} y={72} r={3.6} show={twinkle(0.3)} />
        <Twinkle x={24} y={84} r={3} show={twinkle(0.6)} />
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
    { at: 0, label: 'どろだらけの 石が ある', sound: 'pop' },
    { at: ARRIVE, label: '子どもが 布を もって やってくる' },
    { at: RUB, label: 'ごしごし みがく', sound: 'pop' },
    { at: SURPRISE, label: 'きれいな 玉が あらわれた!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '現 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
