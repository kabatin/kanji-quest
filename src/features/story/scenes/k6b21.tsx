/*
 * 次(つぎ): かき氷の れつに ならぶ ぼく。あくびを して いたら、「つぎの かた!」と よばれて、大よろこび。
 *
 * ほね(画と絵の対応)
 *   1画目(冫の 上)  … 氷の やたいの のぼり旗。旗の 下の ふちが ななめに たれる
 *   2画目(冫の 下)  … やたいの 下に ある、ななめに たてかけた 大きな 氷の かたまり の ふち
 *   3・4画目        … 「やった!」と 上へ のばした ぼくの りょううで(あくびの のびから そのまま)
 *   5・6画目(儿)    … ぼくの あし(まっすぐ 立った ふたつの あし)
 *
 * ながれ
 *   やたいで おじさんが 氷を けずる → ぼくが あるいてきて、れつの うしろに ならぶ
 *   → 前の 女の子が かき氷を もらって、よろこんで かえる
 *   → ぼくは まちくたびれて「ふわあ」と おおあくび(うでも のびる)
 *   → おじさんが「つぎの かた!」と よぶ → 「はっ」として、うでを 上げて 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「次」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。やたい・氷・かき氷の カップ・旗 は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, ByDepth, LOOKS, mixLimb, Notice, Person, personRig, Sigh, Sweat, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '次'

/** くぎり の時間(秒) */
const KID_WALK_FROM = 0.5
const KID_WALK_TO = 2.1
const KID_TURN = 2.2
/** おじさんが 氷を けずる あいだ(0 〜) と、カップを わたす あいだ */
const CRANK_TO = 2.0
const CUP_PICK = 2.2
const CUP_MID = 2.8
const CUP_GIVE = 3.3
const GIRL_TURN = 3.5
const GIRL_WALK_FROM = 3.9
const GIRL_WALK_TO = 5.5
/** あくび と よびかけ */
const YAWN_FROM = 4.1
const YAWN_TO = 5.4
const CALL = 5.7
const CHEER = 6.3
const INK = 7.6
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96

/* ───── やたい(カウンターの 上の 面 が y = 60) ───── */
const COUNTER_TOP = 60
const COUNTER_LEFT = 1
const COUNTER_RIGHT = 38
const MACHINE_X = 10
/** けずり機の ハンドル(まわる) */
const HANDLE: readonly [number, number] = [19.5, 49]
const HANDLE_R = 2.6
/** できた カップ が のる 場所と、おじさんが 手わたす 場所 */
const CUP_BASE: readonly [number, number] = [11.5, 57.8]
const CUP_CENTER: readonly [number, number] = [24.5, 58]
const CUP_OFFER: readonly [number, number] = [32, 62]
/** おじさん の 場所 */
const SHOP_X = 27
const SHOP_FLOOR = 84
const SHOP_HEIGHT = 46

/* ───── 人の ばしょ ───── */
const KID_X = 57
const KID_HEIGHT = 54
const GIRL_X = 38
const GIRL_FLOOR = 91
const GIRL_HEIGHT = 40

/** ばんざい の うで(あたまの 上へ V の じに まっすぐ のばす。3・4画目) */
const CHEER_HAND_R = { swing: 148, bend: 0 } as const
const CHEER_HAND_L = { swing: 148, bend: 0 } as const

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** おじさん が けずる ハンドルの 手の 場所(ぐるぐる まわる) */
function handlePoint(t: number): Pt {
  const a = t * 7
  return [HANDLE[0] + Math.cos(a) * HANDLE_R, HANDLE[1] + Math.sin(a) * HANDLE_R]
}

/** カップの 場所: できあがり → まんなか → おじさんの 手 → 女の子の 手 */
function cupPoint(t: number, girlCarry: Pt): Pt {
  const a = lerpPt(CUP_BASE, CUP_CENTER, span(t, CUP_PICK, CUP_MID, easeInOut))
  const b = lerpPt(a, CUP_OFFER, span(t, CUP_MID + 0.1, CUP_GIVE - 0.2, easeInOut))
  return lerpPt(b, girlCarry, span(t, CUP_GIVE - 0.2, CUP_GIVE + 0.3, easeInOut))
}

/** 女の子が かき氷を もつ 手の 場所(左むき のとき は まえ、右むき に なると 体の よこ) */
function girlCarry(t: number, girlX: number): Pt {
  return [girlX + lerp(-7, 5.5, span(t, GIRL_TURN, GIRL_TURN + 0.4)), GIRL_FLOOR - 17]
}

/** かき氷の カップ(x, y は カップの まんなか)。氷の やま は pile で 大きく なる */
function ShavedIce({ x, y, pile }: { readonly x: number; readonly y: number; readonly pile: number }) {
  if (pile <= 0) return null
  return (
    <g>
      <path d={`M${x - 3} ${y - 0.5} h6 l-1 5 q-2 1 -4 0 Z`} fill="#f5f1e8" stroke="#d9d2c0" strokeWidth="0.4" />
      <Layer scale={pile} origin={[x, y - 0.5]}>
        <path d={`M${x - 3.8} ${y - 0.5} q0 -5.4 3.8 -5.8 q3.8 0.4 3.8 5.8 Z`} fill="#ff9fb8" />
        <path d={`M${x - 2.2} ${y - 1.2} q0 -3 2 -3.6`} fill="none" stroke="#ffd0dc" strokeWidth="0.9" strokeLinecap="round" />
      </Layer>
    </g>
  )
}

/** のぼり旗: ポール と 旗。旗の 下の ふち が 1画目(ななめに たれる) */
function Banner({ t }: SceneProps) {
  const flap = wave(t, 1.6) * 0.9
  return (
    <g>
      <rect x="16.4" y="10" width="1.3" height="50" rx="0.6" fill="#b9a58d" />
      <circle cx="17" cy="9.6" r="1.3" fill="#d9a441" />
      <path d={`M17.6 12 L${31 + flap} ${12.6} L${29 + flap} 35 L17.6 26 Z`} fill="#8fd3f4" />
      <path d={`M17.6 12 L${31 + flap} 12.6 L${30.6 + flap} 16 L17.6 15.4 Z`} fill="#6fb9e0" />
      {/* 旗の 氷の しるし(ひし形) */}
      <path d={`M${23.4 + flap * 0.5} 17.6 l3 3.4 l-3 3.4 l-3 -3.4 Z`} fill="#ffffff" opacity="0.9" />
    </g>
  )
}

/** けずり機(カウンターの 上)。ハンドルが まわると 氷が けずれて カップに たまる */
function Machine({ t }: SceneProps) {
  const [hx, hy] = handlePoint(t)
  return (
    <g>
      <rect x={MACHINE_X - 7} y="44" width="14" height="16" rx="2" fill="#e9eef2" />
      <rect x={MACHINE_X - 7} y="44" width="14" height="4" rx="2" fill="#c9d4dc" />
      <rect x={MACHINE_X - 4.5} y="35.5" width="9" height="9" rx="1.2" fill="#bfe8fb" stroke="#8cc9ea" strokeWidth="0.5" />
      <path d={`M${MACHINE_X - 3} 37 l3 3`} stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />
      {/* ハンドル: 軸 から 手の ところ まで */}
      <circle cx={HANDLE[0] - 4} cy={HANDLE[1]} r="1.1" fill="#8a97a1" />
      <path d={`M${HANDLE[0] - 4} ${HANDLE[1]} L${hx} ${hy}`} stroke="#8a97a1" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/** やたい の まえの カウンター と、下に たてかけた 氷の かたまり(2画目) */
function Counter() {
  return (
    <g>
      {/* 2画目: 氷の かたまり。右 ななめ上へ のびる ふちが ほね */}
      <path d="M5 95.5 Q4.6 90.5 12.1 85.9 L27.6 64 L33 72 L33.5 95.5 Z" fill="#bfe8fb" />
      <path d="M12.1 85.9 L27.6 64 L33 72 L33 95.5 L18 95.5 Z" fill="#d9f3ff" />
      <path d="M17 90 l7 -9" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
      {/* カウンター */}
      <rect x={COUNTER_LEFT} y={COUNTER_TOP} width={COUNTER_RIGHT - COUNTER_LEFT} height="3" rx="1" fill="#d9a46a" />
      <rect x={COUNTER_LEFT + 1} y={COUNTER_TOP + 3} width={COUNTER_RIGHT - COUNTER_LEFT - 2} height="5" fill="#f4ede0" />
      <rect x={COUNTER_LEFT + 1} y={COUNTER_TOP + 3} width={COUNTER_RIGHT - COUNTER_LEFT - 2} height="1.2" fill="#e5dcc9" />
      <rect x={COUNTER_LEFT + 1} y={COUNTER_TOP + 8} width="1.8" height={SHOP_FLOOR + 12 - COUNTER_TOP - 8} fill="#b78a58" />
      <rect x={COUNTER_RIGHT - 2.8} y={COUNTER_TOP + 8} width="1.8" height={SHOP_FLOOR + 12 - COUNTER_TOP - 8} fill="#b78a58" />
    </g>
  )
}

/** おじさん(やたい の 人)。氷を けずり、カップを わたし、さいごに「つぎの かた!」と よぶ */
function shopkeeperProps(t: number) {
  const crank = during(t, 0, CRANK_TO, 0.2) > 0 ? 1 : 0
  const grab = span(t, CRANK_TO, CUP_PICK)
  const call = span(t, CALL, CALL + 0.35, easeOut)
  const cupHand = cupPoint(t, girlCarry(t, GIRL_X))
  const idleRight: PersonPose['rightArm'] = { swing: 6, bend: 10 }
  // 右手(画面の 左): けずる → カップを まんなか へ。左手(画面の 右): わたす → よぶ ときに 上へ
  const rightArm = t < CUP_PICK ? mixLimb(crank ? { to: handlePoint(t) } : idleRight, { to: CUP_BASE }, crank ? grab : 0) : t < CUP_MID ? { to: cupHand } : mixLimb({ to: CUP_CENTER }, idleRight, span(t, CUP_MID, CUP_MID + 0.4))
  const leftArm = t < CUP_MID ? { swing: 6, bend: 10 } : t < CUP_GIVE ? { to: cupHand } : mixLimb(mixLimb({ to: CUP_OFFER }, { swing: 8, bend: 10 }, span(t, CUP_GIVE, CUP_GIVE + 0.4)), { swing: 120, bend: 24 }, call)
  const face = t < CALL ? 'smile' : 'joy'
  return { x: SHOP_X, y: SHOP_FLOOR, build: 'adult' as const, height: SHOP_HEIGHT, facing: 'front' as const, look: { ...LOOKS.man, hat: 'cap' as const, hatColor: '#ffffff' }, face: face as 'smile' | 'joy', pose: { rightArm, leftArm } }
}

/** 前の 女の子: かき氷を もらって、右へ かえっていく */
function girlProps(t: number) {
  const w = walk(t, { from: GIRL_X, to: 128, start: GIRL_WALK_FROM, end: GIRL_WALK_TO, build: 'child', height: GIRL_HEIGHT })
  const turn = turnAround(t, GIRL_TURN, 'left', 'right')
  const carry = girlCarry(t, w.x)
  const receiving = t >= CUP_MID && t < GIRL_TURN + 0.4
  const waiting = t < GIRL_TURN
  const cupArm = t >= CUP_MID ? { to: carry } : { swing: 6, bend: 10 }
  // 左むき の ときは 右手が てまえ、右むき の ときは 左手が てまえ
  const nearArm = turn.facing === 'left' ? 'rightArm' : 'leftArm'
  const base = t < GIRL_WALK_FROM ? {} : w.pose
  const pose: PersonPose = { ...base, [nearArm]: cupArm }
  return { ...w, ...turn, y: GIRL_FLOOR, pose, face: (receiving || t >= GIRL_TURN + 0.2 ? 'joy' : waiting && t > CUP_MID ? 'smile' : 'normal') as 'joy' | 'smile' | 'normal', carry }
}

/** ぼく(主役)。れつに ならび、あくび、よばれて 大よろこび */
function kidProps(t: number) {
  const w = walk(t, { from: 135, to: KID_X, start: KID_WALK_FROM, end: KID_WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, KID_TURN, 'left', 'front')
  const hang: PersonPose = {}
  // あくびの のび(山なり)→ よばれて 大よろこびで ばんざい
  const stretch = Math.sin(span(t, YAWN_FROM, YAWN_TO) * Math.PI) * 0.7
  const cheer = span(t, CHEER, CHEER + 0.55, backOut)
  const k = Math.min(1, stretch * (1 - span(t, CALL, CALL + 0.2)) + cheer)
  const armR = mixLimb({ swing: 3, bend: 8 }, CHEER_HAND_R, k)
  const armL = mixLimb({ swing: 3, bend: 8 }, CHEER_HAND_L, k)
  // うれしくて ぴょんと はねる
  const hop = Math.max(0, Math.sin(span(t, CHEER, CHEER + 0.5) * Math.PI)) * 5
  const waiting = t >= KID_TURN
  const pose: PersonPose = t < KID_TURN ? { ...w.pose, head: 6, torso: 5 } : { ...hang, rightArm: armR, leftArm: armL, head: t < YAWN_FROM ? 6 : t < YAWN_TO ? -8 : 0 }
  const yawning = t >= YAWN_FROM + 0.2 && t < YAWN_TO - 0.1
  const face = t < KID_TURN ? 'sleepy' : yawning ? 'surprised' : t < CALL ? 'sleepy' : t < CHEER ? 'surprised' : 'joy'
  return { ...w, ...(waiting ? turn : {}), y: GROUND, lift: hop, pose, face: face as 'sleepy' | 'surprised' | 'joy', gaze: t >= CALL && t < CHEER ? -0.8 : 0, facing: t < KID_TURN ? w.facing : turn.facing }
}

/** あくびの 「ふわあ」: 口から ひろがる ふんわりした 息 */
function YawnPuff({ x, y, show, p }: { readonly x: number; readonly y: number; readonly show: number; readonly p: number }) {
  if (show <= 0) return null
  const r = 2.4 + p * 3.4
  return (
    <g opacity={show * 0.85} fill="#ffffff" stroke="#cfd8e3" strokeWidth="0.4">
      <circle cx={x + 6 + p * 4} cy={y - 3 - p * 4} r={r} />
      <circle cx={x + 10 + p * 5} cy={y - 7 - p * 5} r={r * 0.75} />
      <circle cx={x + 2.5 + p * 3} cy={y - 8 - p * 5} r={r * 0.6} />
    </g>
  )
}

/** 「つぎの かた!」: おじさんの 口から ひろがる 音の すじ */
function CallWaves({ x, y, show, p }: { readonly x: number; readonly y: number; readonly show: number; readonly p: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f08a3c" strokeWidth="1" strokeLinecap="round">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x + 4 + i * 3.4 + p * 2} ${y - 3.2 - i * 0.6} q2.4 3.2 0 6.4`} opacity={1 - i * 0.22} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidProps(t)
  const girl = girlProps(t)
  const shop = shopkeeperProps(t)
  const { carry, ...girlPerson } = girl
  const kidHead = personRig(kid).world.head
  const shopHead = personRig(shop).world.head
  const cup = cupPoint(t, carry)
  const pile = t < CUP_PICK ? span(t, 0.5, CRANK_TO, easeOut) : 1
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const yawnShow = during(t, YAWN_FROM + 0.3, YAWN_TO, 0.2)
  const callShow = during(t, CALL, CHEER, 0.12)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Banner t={t} />
        <ByDepth
          items={[
            {
              key: 'shop',
              z: SHOP_FLOOR,
              node: (
                <>
                  <Person {...shop} />
                  <CallWaves x={shopHead[0]} y={shopHead[1] + 1} show={callShow} p={span(t, CALL, CHEER)} />
                </>
              ),
            },
            {
              key: 'counter',
              z: SHOP_FLOOR + 1,
              node: (
                <>
                  <Machine t={t} />
                  <Counter />
                  <ShavedIce x={cup[0]} y={cup[1]} pile={pile} />
                </>
              ),
            },
            { key: 'girl', z: GIRL_FLOOR, node: <Person {...girlPerson} /> },
            {
              key: 'kid',
              z: GROUND,
              node: (
                <>
                  <Person {...kid} />
                  <Sweat t={t} x={kidHead[0] - 8} y={kidHead[1] - 6} show={during(t, KID_WALK_FROM + 0.3, KID_TURN + 0.5, 0.2)} />
                  <Sigh x={kidHead[0] - 7} y={kidHead[1] + 4} p={span(t, 3.0, 3.9, easeOut)} show={during(t, 3.0, 3.9, 0.2)} />
                  <YawnPuff x={kidHead[0]} y={kidHead[1] + 3} show={yawnShow} p={span(t, YAWN_FROM + 0.3, YAWN_TO)} />
                  <Notice x={kidHead[0] + 9} y={kidHead[1] - 9} r={4} show={during(t, CALL + 0.1, CALL + 0.6, 0.1)} dir={1} />
                </>
              ),
            },
          ]}
        />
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
    { at: 0, label: '氷の やたいで、おじさんが 氷を けずる', sound: 'pop' },
    { at: KID_WALK_FROM, label: 'ぼくが れつに ならぶ' },
    { at: CUP_PICK, label: '前の 子が かき氷を もらう', sound: 'pop' },
    { at: YAWN_FROM, label: 'まちくたびれて ふわあと あくび' },
    { at: CALL, label: '「つぎの かた!」と よばれる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '次 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
