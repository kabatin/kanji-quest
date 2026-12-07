/*
 * 察(さつ): おまつりの やたいの やねの 下まで、おまわりさんが よく 見る。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)      … やねの てっぺんに 立てた はた の さお
 *   2・3画目(宀)   … やたいの やね(ひさし)。3画目が よこに ながい やねの へり、2画目が 左がわ の たれ
 *   4〜7画目        … 左から のぞきこむ おまわりさん(かがんだ 体と ななめの うで)
 *   8・9画目        … やたいの ちょうちん と おく(かざり)
 *   10・11画目      … たなの 上の いたと、みせの カウンター
 *   12・13・14画目  … カウンターを ささえる あし(まんなかの はしらと、ハの字 の あし)
 *   (おまわりさんは 絵の そのままの 形で かく。字の 画と だいたい 同じ 場所・向き)
 *
 * ながれ
 *   よる の おまつり。やたいの そばで 女の子が おさいふを なくして 泣いている
 *   → おまわりさんが あるいてきて、「どこかな?」と やたいの 下まで かがんで よく 見る
 *   → カウンターの あしの 近くで おさいふを 見つけて(はっ!)、ひろいあげる
 *   → 高く かかげて 女の子に 見せる。女の子は 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「察」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, posture, Question, walk, type Limb, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '察'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const ARRIVE = 2.1
const LOOK_FROM = 2.5
const FOUND = 3.9
const GRAB = 4.1
const RAISE_FROM = 4.7
const RAISE_TO = 5.3
const INK = 6.2
const DONE = 9.5
const DURATION = 10.3

const GROUND = 96
/** おまわりさん(こし)の x と 背 */
const COP_X = 12
const COP_HEIGHT = 56
/** 女の子 の x と 背 */
const KID_X = 99
const KID_HEIGHT = 40
/** おさいふ が おちている ところ(カウンターの あしの よこ) */
const PURSE_AT: readonly [number, number] = [32.5, 94]
/** かかげた ときの 手先 */
const HAND_UP: readonly [number, number] = [31, 50]

const LANTERN = '#e8534a'
const LANTERN_GLOW = '#ffd98a'
const AWNING_RED = '#e0574b'
const AWNING_WHITE = '#fff6e6'
const NAVY = '#2f4a8a'
const NAVY_DARK = '#27345f'

const COP_LOOK = { ...LOOKS.man, hair: PALETTE.hairDark, top: NAVY, bottom: NAVY_DARK, hat: 'cap', hatColor: NAVY_DARK } as const
const KID_LOOK = { ...LOOKS.little, top: '#e8647a' } as const

/** やたい: やね・ちょうちん・カウンター・あし */
function Stall({ t }: SceneProps) {
  const glow = 0.85 + wave(t, 1.7) * 0.1
  const sway = wave(t, 2.6) * 1.2
  return (
    <>
      {/* おく の かべ(あかり で あたたかい) */}
      <rect x="25" y="28" width="58" height="43" fill="#7a5238" />
      <rect x="25" y="28" width="58" height="43" fill={LANTERN_GLOW} opacity={0.18 * glow} />
      {/* たな: 10画目 の あたり */}
      <rect x="32" y="56" width="40" height="2.6" rx="1" fill={PALETTE.wood} />
      <rect x="35" y="48" width="5" height="8" rx="2" fill="#d9654b" />
      <rect x="45" y="51" width="7" height="5" rx="1.6" fill="#f2b632" />
      <rect x="62" y="46" width="5.4" height="10" rx="2.2" fill="#55b86e" />
      {/* カウンターの 上: おわん と 紙ぶくろ(ふぞろいに) */}
      <path d="M30 66 h9 l-1.4 4 h-6.2 Z" fill="#fff6e6" />
      <rect x="58" y="62" width="7" height="8" rx="1.2" fill="#e8c28a" />
      <path d="M70 70 q0 -5 5 -5 q5 0 5 5 Z" fill="#f0a24a" />
      {/* 左右 の はしら */}
      <rect x="24" y="28" width="2.6" height="43" fill={PALETTE.wood} />
      <rect x="81.4" y="28" width="2.6" height="43" fill={PALETTE.wood} />
      {/* カウンター(11画目 の あたり) */}
      <rect x="22" y="70" width="64" height="4.4" rx="1.6" fill="#b6805a" />
      <rect x="22" y="70" width="64" height="1.6" rx="0.8" fill="#d6a47c" />
      {/* あし: 12・13・14画目 */}
      <Bone char={CHAR} n={12} color={PALETTE.barkDark} width={3} />
      <Bone char={CHAR} n={13} color={PALETTE.barkDark} width={3} />
      <Bone char={CHAR} n={14} color={PALETTE.barkDark} width={3} />
      {/* やね の はた の さお(1画目)と はた */}
      <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={1.8} />
      <path d={`M54.2 9 L${64 + sway} 11.4 L54.2 14.8 Z`} fill={LANTERN} />
      {/* やね(ひさし): 2・3画目 */}
      <path d="M20 29.6 L22 21.4 Q55 18.6 88 19.6 L91 29.6 Z" fill={AWNING_WHITE} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${22 + i * 11.6} 21.2 L${33.6 + i * 11.6} 21 L${35 + i * 11.6} 29.6 L${23.6 + i * 11.6} 29.6 Z`} fill={i % 2 === 0 ? AWNING_RED : AWNING_WHITE} />
      ))}
      <path d="M19.4 29.6 Q55 32.4 91.6 29.6 L91.6 31 Q55 34 19.4 31 Z" fill={AWNING_RED} />
      <Bone char={CHAR} n={2} color={PALETTE.barkDark} width={1.4} />
      {/* ちょうちん: 8・9画目 の あたり */}
      {[
        { x: 31, y: 41 },
        { x: 55, y: 36 },
        { x: 77, y: 42 },
      ].map((l, i) => (
        <g key={l.x} transform={`translate(${l.x + sway * 0.4 * (i ? -1 : 1)} 0)`}>
          <path d={`M0 31 L0 ${l.y - 5}`} stroke="#5a3b2a" strokeWidth="0.6" />
          <circle cx="0" cy={l.y + 1} r="9" fill={LANTERN_GLOW} opacity={0.25 * glow} />
          <ellipse cx="0" cy={l.y + 1} rx="4.6" ry="5.6" fill={LANTERN} />
          <ellipse cx="-1.2" cy={l.y - 0.4} rx="1.4" ry="2.4" fill="#ff8b7a" opacity="0.7" />
          <rect x="-2.2" y={l.y - 5.8} width="4.4" height="1.6" rx="0.6" fill="#5a3b2a" />
        </g>
      ))}
    </>
  )
}

/** おさいふ(中心 が x, y) */
function Purse({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show}>
      <rect x={x - 3.2} y={y - 2.4} width="6.4" height="4.8" rx="1.4" fill="#f2b632" />
      <rect x={x - 3.2} y={y - 2.4} width="6.4" height="1.8" rx="0.9" fill="#ffd96a" />
      <circle cx={x} cy={y + 0.2} r="0.9" fill="#b9483f" />
    </g>
  )
}

/** おまわりさん の 場所と かっこう(どの 時間でも 1か所で 描く) */
function copAt(t: number): Placement & { readonly pose: PersonPose; readonly face: 'normal' | 'worried' | 'surprised' | 'smile' } {
  const walking = walk(t, { from: COP_X - 40, to: COP_X, start: WALK_FROM, end: ARRIVE, build: 'adult', height: COP_HEIGHT, armSwing: 20 })
  // かがんで のぞく: 体を まえへ たおし、あたまを さげて 目線を 下へ
  const bend = span(t, LOOK_FROM, LOOK_FROM + 0.7, easeInOut) * (1 - span(t, GRAB + 0.7, RAISE_FROM, easeInOut))
  const hang: Limb = { swing: 4, bend: 10 }
  // 近い がわ の 手(左手)で ひろう → 高く かかげる
  const reachDown: Limb = { to: PURSE_AT }
  const toPurse = mixLimb(hang, reachDown, span(t, FOUND, GRAB, easeInOut))
  const arm: Limb = t < RAISE_FROM ? toPurse : mixLimb(reachDown, { to: HAND_UP }, span(t, RAISE_FROM, RAISE_TO, easeInOut))
  const done = t >= RAISE_FROM
  const standing: PersonPose = { leftArm: t < FOUND ? hang : arm, rightArm: hang, torso: bend * 38, head: bend * 10 - (done ? 4 : 0) }
  const pose: PersonPose = t < ARRIVE ? { ...walking.pose, torso: 3 } : standing
  const face = t < LOOK_FROM + 0.3 ? 'normal' : t < FOUND ? 'worried' : t < GRAB ? 'surprised' : 'smile'
  return { ...walking, y: GROUND, pose, face, gazeY: t >= LOOK_FROM && t < GRAB + 0.5 ? 1 : 0 } as Placement & { readonly pose: PersonPose; readonly face: 'normal' | 'worried' | 'surprised' | 'smile' }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const cop = copAt(t)
  const copProps = { ...cop, build: 'adult', height: COP_HEIGHT, look: COP_LOOK } as const
  const copRig = personRig(copProps)
  const copHand = copRig.world.arms.left.end
  // おさいふ: ひろう まえ は 地面、ひろった あとは 手に ついていく
  const held = t >= GRAB
  const purseX = held ? copHand[0] : PURSE_AT[0]
  const purseY = held ? copHand[1] + 1.4 : PURSE_AT[1]
  const copHead = copRig.world.head

  // 女の子: 泣いて いる → おさいふを 見て 大よろこび
  const joy = span(t, RAISE_TO - 0.2, RAISE_TO + 0.3, backOut)
  const joyOn = t >= RAISE_TO - 0.2
  const sob = joyOn ? 0 : wave(t, 0.5) * 1.4
  const hop = joyOn ? Math.abs(wave(t, 0.7)) * 3 * span(t, RAISE_TO, RAISE_TO + 0.3) : 0
  const kidBase = { x: KID_X, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'left', look: KID_LOOK, lift: hop } as const
  const kidHead = personRig({ ...kidBase, pose: posture('stand', 'left') }).world.head
  const wipe: Limb = { to: [kidHead[0] - 2, kidHead[1] + 2.6 + sob * 0.4] }
  const kidArm: Limb = joyOn ? mixLimb(wipe, { swing: 150, bend: 12 }, Math.min(1, joy)) : wipe
  const kidPose: PersonPose = { rightArm: kidArm, leftArm: kidArm, torso: joyOn ? -4 : 6 + sob, head: joyOn ? -8 : 10 }
  const kidHeadNow = personRig({ ...kidBase, pose: kidPose }).world.head

  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={1} />
        <Stall t={t} />
        <Layer opacity={span(t, 0.1, 0.5)}>
          <Person {...kidBase} pose={kidPose} face={joyOn ? 'joy' : 'cry'} />
          <Hearts t={t} x={kidHeadNow[0] - 2} y={kidHeadNow[1] - 7} show={during(t, RAISE_TO + 0.1, INK - 0.2, 0.2)} />
        </Layer>
        <Purse x={purseX} y={purseY} show={span(t, 0.3, 0.7)} />
        <Person {...copProps} />
        <Question x={copHead[0] + 7} y={copHead[1] - 9} show={during(t, ARRIVE, FOUND - 0.3, 0.2)} t={t} />
        <Notice x={copHead[0] + 7} y={copHead[1] - 9} r={4} show={during(t, FOUND, GRAB + 0.2, 0.1)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'おまつりの よる。女の子が おさいふを なくして 泣く', sound: 'pop' },
    { at: WALK_FROM, label: 'おまわりさんが あるいてくる' },
    { at: LOOK_FROM, label: 'やたいの 下まで よく 見る' },
    { at: FOUND, label: 'はっ! おさいふ が あった', sound: 'pop' },
    { at: RAISE_FROM, label: '高く かかげて 女の子に 見せる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '察 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
