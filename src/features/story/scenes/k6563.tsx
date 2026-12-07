/*
 * 散(ちる): 月夜に、ぼうを ひとふり。はなびらが ひらひら ちる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … さくらの木の えだ(こずえ の 4本)
 *   5画目(丨)  … さくらの木の みき
 *   6〜8画目   … (絵の点は とくに 作らない。字の 画は <Ink> が書く)
 *   9画目(ノ)  … 子が ふりあげた まほうの ぼう(だいたい 同じ むき の 左下がり)
 *   10〜12画目 … ぼうを ふって、ひろがって ちる はなびら の すじ
 *
 * ながれ
 *   月夜、さくらが さく → 女の子が ぼうを もって あるいてくる、見上げて にっこり
 *   → ぼうを うしろへ ひいて、えいっと ひとふり → はなびらが いっせいに とびだして
 *   ひらひら ちる → 子は 大よろこび → ほね が ひかって、絵が うすくなり、字「散」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, walk, type Expression } from '../sceneFigures'

const CHAR = '散'

/** くぎり の時間(秒) */
const WALK = 1.0
const ARRIVE = 2.4
/** ぼうを うしろへ ひく */
const COCK = 3.0
/** えいっ と ひとふり */
const SWING = 3.7
/** はなびらが ちりおわる */
const LANDED = 7.0
const INK = 7.3
const DONE = 10.2
const DURATION = 10.8

const GROUND = 96
const GIRL_X = 68
const HEIGHT = 44

/** さくらの いろ */
const BLOSSOM = { base: '#f7b6c8', dark: '#ee8fa8', light: '#fde1ea' } as const

/** 花の しげみ の まるい かたまり(中心 x, y と はんけい)。えだ の まわり に ならべる */
const CLUSTERS: readonly (readonly [number, number, number])[] = [
  [16, 22, 8],
  [27, 14, 8.5],
  [41, 13, 8],
  [52, 24, 7.5],
  [34, 28, 10],
  [14, 37, 7],
  [48, 38, 7.5],
  [24, 40, 6],
  [38, 41, 6],
]

/** 木の たかさ ごとの じゅんに、花の かたまり が ひらく */
function BlossomTree({ t, shed }: { readonly t: number; readonly shed: number }) {
  const trunk = span(t, 0, 0.6, backOut)
  const boughs = span(t, 0.3, 0.85, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="23" cy="97.6" rx={18 * trunk} ry="3" fill="#000000" opacity="0.14" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[23, 96]}>
        <path d="M14 97 Q20 91 19.2 83 L27.4 83 Q27 91 33 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={8.6} />
        <path d="M21.4 60 q1.6 5 0 11 M25.6 74 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[23, 50]}>
        {[1, 2, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 4 ? 5.4 : 4.4} />
        ))}
      </Layer>
      {/* 花の かたまり。はなびらが とびだす ほど すこし うすく(のこりは まだ さいている) */}
      <Layer rotate={sway * 0.5} origin={[23, 50]}>
        {CLUSTERS.map(([cx, cy, r], i) => {
          const open = span(t, 0.5 + i * 0.07, 1.0 + i * 0.07, backOut)
          const size = Math.max(0, r * open * (1 - shed * 0.28))
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={size} fill={BLOSSOM.dark} />
              <circle cx={cx - r * 0.12} cy={cy - r * 0.16} r={size * 0.78} fill={BLOSSOM.base} />
              <circle cx={cx - r * 0.3} cy={cy - r * 0.36} r={size * 0.32} fill={BLOSSOM.light} />
            </g>
          )
        })}
      </Layer>
    </>
  )
}

/** 0〜1 の きまった 疑似乱数(同じ i なら いつも同じ。Math.random は使わない) */
function noise(i: number, salt: number): number {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const PETAL_COUNT = 30

/** ひとひらの はなびら。木の 花から とびだして、ゆれながら 地面へ ちる */
function Petals({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  if (t < SWING) return null
  return (
    <>
      {Array.from({ length: PETAL_COUNT }, (_, i) => {
        const [cx, cy, r] = CLUSTERS[i % CLUSTERS.length]
        const sx = cx + (noise(i, 1) - 0.5) * r
        const sy = cy + (noise(i, 2) - 0.5) * r
        // 木に ちかい 花から、ぼうの ふりに ついて じゅんに とびだす
        const start = SWING + 0.05 + (i / PETAL_COUNT) * 1.5
        const p = span(t, start, start + 2.6 + noise(i, 3) * 1.1)
        if (p <= 0) return null
        const landX = Math.min(104, Math.max(8, sx + 22 + noise(i, 4) * 60))
        const landY = 92 + noise(i, 5) * 6
        const flutter = Math.sin(p * (9 + noise(i, 6) * 5) + i) * 4 * (1 - p)
        const x = mix(p, 0, 1, sx, landX, easeOut) + flutter
        const y = mix(p, 0, 1, sy, landY) - Math.sin(Math.min(1, p * 2.2) * Math.PI) * 6
        const spin = p * 380 * (noise(i, 7) > 0.5 ? 1 : -1) + i * 40
        const grow = Math.min(1, p * 8)
        const squash = p >= 1 ? 0.5 : 0.6 + 0.4 * Math.abs(Math.cos(p * 11 + i))
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${spin})`}>
            <ellipse rx={2.1 * grow} ry={1.2 * grow * squash} fill={i % 3 === 0 ? BLOSSOM.light : BLOSSOM.base} />
            <ellipse cx={0.5 * grow} rx={1 * grow} ry={0.6 * grow * squash} fill={BLOSSOM.dark} opacity="0.55" />
          </g>
        )
      })}
      <MagicTrail t={t} tip={tip} />
    </>
  )
}

/** ぼうの さきから こぼれる 金の ひかり。ふった しゅんかん だけ */
function MagicTrail({ t, tip }: { readonly t: number; readonly tip: readonly [number, number] }) {
  const show = during(t, SWING - 0.05, SWING + 0.9, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#ffd24a">
      {[0, 1, 2, 3, 4].map((k) => {
        const p = span(t, SWING + k * 0.07, SWING + 0.6 + k * 0.07)
        const a = noise(k, 9) * Math.PI * 2
        return <circle key={k} cx={tip[0] + Math.cos(a) * p * 7} cy={tip[1] + Math.sin(a) * p * 7 + p * 3} r={Math.max(0, 1.3 * (1 - p))} />
      })}
    </g>
  )
}

/** 主役の 女の子。むこうは さくらの木(左)。ぼうを うしろへ ひいて、えいっ と ふる */
function girlAt(t: number) {
  const walking = walk(t, { from: 128, to: GIRL_X, start: WALK, end: ARRIVE, build: 'child', height: HEIGHT, armSwing: 20 })
  const raise = span(t, ARRIVE + 0.2, COCK, easeInOut)
  const swing = span(t, COCK, SWING, easeOut)
  const settle = span(t, SWING + 0.3, SWING + 1.2, easeInOut)
  const cheer = span(t, SWING + 0.9, SWING + 1.6, easeOut)
  // ぼうを もつ 右手(この子が 左を むく とき、てまえ の 手)。
  // ならべかた: おろす → ひいて かまえる → ふりぬく → 見上げて ゆっくり おろす
  const handDown = { swing: 15, bend: 10 }
  const handCocked = { to: [GIRL_X + 6, 50] as const }
  const handSwung = { to: [GIRL_X - 13, 57] as const }
  const cocked = mixLimb(handDown, handCocked, raise)
  const arm = t < COCK ? cocked : mixLimb(handCocked, handSwung, swing)
  const settled = t < SWING + 0.3 ? arm : mixLimb(handSwung, { to: [GIRL_X - 10, 63] as const }, settle)
  // ぼうの むき(画面の かくど。180 = 左、270 = 上、0/360 = 右)
  const angle = t < COCK ? mix(t, ARRIVE + 0.2, COCK, 105, 290, easeInOut) : mix(t, COCK, SWING, 290, 228, easeOut) + (t > SWING ? mix(t, SWING + 0.3, SWING + 1.2, 0, 30) : 0)
  const hop = Math.abs(wave(t - SWING - 1.2, 0.5)) * 2.2 * during(t, SWING + 1.2, LANDED + 0.5, 0.2)
  const face: Expression = t < ARRIVE ? 'normal' : t < SWING ? 'smile' : 'joy'
  const base = t < ARRIVE ? walking : { ...walking, pose: {} }
  const rightArm = t < ARRIVE ? walking.pose.rightArm : settled
  const leftArm = t < ARRIVE ? walking.pose.leftArm : mixLimb({ swing: 6, bend: 8 }, { swing: 60, bend: 30 }, cheer)
  const head = t < ARRIVE ? 4 : -10 + 6 * settle
  return {
    place: { ...base, y: GROUND, lift: hop },
    pose: { ...base.pose, rightArm, leftArm, head },
    face,
    angle,
    cheer,
  }
}

/** 空に ういた ぼうの さき の 小さな 星 */
function WandStar({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={show}>
      <path d="M0 -3 L0.8 -0.8 L3 0 L0.8 0.8 L0 3 L-0.8 0.8 L-3 0 L-0.8 -0.8 Z" fill="#fff4b0" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const girl = girlAt(t)
  const arrived = t >= ARRIVE
  const handTip: readonly [number, number] = (() => {
    const rig = personRig({ ...girl.place, pose: girl.pose, height: HEIGHT, build: 'child' })
    const [hx, hy] = rig.world.arms.right.end
    const a = (girl.angle * Math.PI) / 180
    return [hx + Math.cos(a) * 16, hy + Math.sin(a) * 16]
  })()
  const shed = span(t, SWING, SWING + 2.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={null} time={2} moon={[94, 14]} tufts={[6, 52, 66, 100]} clouds={[]} />
        <BlossomTree t={t} shed={shed} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.15)}>
          <Person
            {...girl.place}
            look={LOOKS.girl}
            build="child"
            height={HEIGHT}
            face={girl.face}
            gazeY={arrived && t < SWING ? -0.8 : 0}
            pose={girl.pose}
            tools={{ right: { kind: 'stick', angle: girl.angle, ink: undefined } }}
          />
        </Layer>
        <WandStar x={handTip[0]} y={handTip[1]} show={arrived ? during(t, COCK - 0.2, SWING + 0.7, 0.2) : 0} />
        <Petals t={t} tip={handTip} />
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
    { at: 0, label: '月夜に さくらが さく', sound: 'pop' },
    { at: WALK, label: 'ぼうを もった 子が あるいてくる' },
    { at: ARRIVE, label: 'さくらを 見上げて にっこり' },
    { at: COCK, label: 'ぼうを うしろへ ひいて…', sound: 'pop' },
    { at: SWING, label: 'えいっ! はなびらが ひらひら ちる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '散 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
