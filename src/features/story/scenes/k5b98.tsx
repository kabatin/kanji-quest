/*
 * 官(かん): 大きな やねの したに、おまわりさんの なかまが あつまって、まちを まもる。
 *
 * ほね(画と絵の対応)
 *   1画目(丨)      … やねの てっぺんに たつ 、あかりの ついた ポール
 *   2・3画目(やね)  … 交番の 大きな やね(ひさし)
 *   4画目(丨)      … やねの したに まっすぐ 立つ、おまわりさん(どう と あし)
 *   5〜8画目        … やねの したに ならんで あつまった、おまわりさんたち と 子
 *                      (字の 下の ぶぶん「𠂤」= なかま の かたまり)
 *
 * ながれ
 *   交番が たつ → 家に もどれない 子が 外で なきべそ
 *   → おまわりさんが きづいて かけより、ぴーっと ふえを ふく
 *   → なかまが 2人 はしって あつまる → 子を つれて やねの したへ もどる
 *   → 子は えがお、おまわりさんたちは けいれい → ほね が ひかって、絵が うすくなり、字「官」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, run, turnAround, walk, type Expression, type Look, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '官'

/** くぎり の時間(秒) */
const NOTICE = 1.5
const GO_OUT = 1.9
const CHILD_CALMS = 3.6
/** ふえを ふく */
const WHISTLE = 3.3
const GATHER = 3.9
const GO_BACK = 5.4
const SALUTE = 6.5
const INK = 7.6
const DONE = 10.6
const DURATION = 11.2

const GROUND = 96
/** おまわりさん(おとな)の せ。4画目の たて線 と おなじ ぐらい */
const COP_HEIGHT = 54
const CHILD_HEIGHT = 44
/** あつまった ときの こし の x。4画目(x=38)に どう と あし が のる */
const SPOT_B = 38
const SPOT_C = 55
const SPOT_A = 70
const SPOT_KID = 85
/** 子が 立って いる ところ(やね の そと) */
const KID_FAR = 96
/** おまわりさんが 子の まえで 立ち止まる ところ */
const A_NEAR = 79

/** おまわりさんの 見た目: こん色の 服 と ぼうし */
const POLICE: Look = { ...LOOKS.man, top: '#3d5a99', bottom: '#2f3f6b', hat: 'cap', hatColor: '#2f4a85' }
const POLICE_B: Look = { ...POLICE, hair: PALETTE.hair }
const POLICE_C: Look = { ...LOOKS.woman, top: '#3d5a99', bottom: '#2f3f6b', hat: 'cap', hatColor: '#2f4a85', hairStyle: 'ponytail' }
const KID: Look = { ...LOOKS.girl, top: CLOTHES.red.top }

/** こうばん(やね・かべ・あかりの ポール) */
function Station({ t }: SceneProps) {
  const roof = span(t, 0.1, 0.85, backOut)
  const wall = span(t, 0.0, 0.6, easeOut)
  const lampOn = span(t, 0.8, 1.0)
  // ふえ と なかまが あつまる ときは、あかりが ちかちか
  const flash = during(t, WHISTLE, GATHER + 1.5, 0.2)
  const lamp = lampOn * (0.7 + 0.3 * flash * (0.5 + 0.5 * wave(t, 0.4)))
  return (
    <>
      <ellipse cx="54" cy="98.2" rx={46 * wall} ry="2.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={wall} origin={[54, 97]}>
        {/* かべ と ゆか */}
        <rect x="14" y="38" width="80" height="59" fill="#f3e6c9" />
        <rect x="14" y="90" width="80" height="7" fill="#e5d4b0" />
        <rect x="9" y="96" width="90" height="3" rx="1.2" fill="#b9b4aa" />
        {/* バッジの ある 看板(ほし の しるし) */}
        <rect x="18.5" y="48" width="11" height="15" rx="1.8" fill="#3d5a99" />
        <path d="M24 51 L25.1 54 L28.2 54.1 L25.7 56 L26.6 59 L24 57.2 L21.4 59 L22.3 56 L19.8 54.1 L22.9 54 Z" fill="#ffd24a" />
        <rect x="14" y="38" width="3" height="59" fill="#d8c9a5" />
        <rect x="91" y="38" width="3" height="59" fill="#d8c9a5" />
      </Layer>
      {/* 1画目: やねの てっぺんの ポール(本来 たて長 の もの なので ほね を そのまま つかう) */}
      <Layer scale={roof} origin={[54, 24]}>
        <Bone char={CHAR} n={1} color="#8a8f99" width={1.4} />
        <circle cx="53" cy="11.2" r={5.2 * lamp} fill="#ff6a5a" opacity={0.25 * lamp} />
        <circle cx="53" cy="11.2" r="2.6" fill={lamp > 0.4 ? '#ff8a6a' : '#b9b4aa'} />
        <circle cx="52.3" cy="10.4" r="0.9" fill="#ffffff" opacity="0.7" />
      </Layer>
      {/* 2・3画目: 大きな やね。うえから ぽん と おりてくる */}
      <Layer y={-30 * (1 - roof)} opacity={Math.min(1, roof * 3)}>
        <path d="M4 38.5 L54 22 L104 38.5 Z" fill="#4a6fb5" />
        <path d="M54 22 L104 38.5 L54 38.5 Z" fill="#3f62a3" />
        <path d="M16 34 L54 22.6 M31 38 L54 30.6 M92 34 L54 22.6 M77 38 L54 30.6" stroke="#6f93d4" strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.7" />
        <rect x="4" y="36.6" width="100" height="3.4" rx="1.4" fill="#2f4a85" />
      </Layer>
    </>
  )
}

type Cop = Placement & { readonly face: Expression }

/** A: 交番に いる おまわりさん。子に きづいて かけより、ふえを ふいて、子を つれて もどる */
function copA(t: number): { readonly person: Cop; readonly whistle: readonly [number, number] | null } {
  const out = walk(t, { from: SPOT_A - 6, to: A_NEAR, start: GO_OUT, end: GO_OUT + 1.0, build: 'adult', height: COP_HEIGHT, step: COP_HEIGHT * 0.36 })
  const back = walk(t, { from: A_NEAR, to: SPOT_A, start: GO_BACK, end: GO_BACK + 0.9, build: 'adult', height: COP_HEIGHT })
  const going = t < GO_BACK - 0.2
  const place = going ? { ...out, ...turnAround(t, GO_OUT - 0.2, 'front', 'right') } : { ...back, ...turnAround(t, GO_BACK - 0.2, 'right', 'left') }
  // 子に はなしかけるように、すこし かがむ。おわったら まっすぐ
  const bend = going ? span(t, GO_OUT + 1.0, GO_OUT + 1.4) * 14 : 0
  const base = { ...place, y: GROUND, pose: {} as PersonPose, lean: 0 }
  const rig = personRig({ ...base, pose: { torso: bend } })
  const mouth: readonly [number, number] = [rig.world.head[0] + rig.body.headR * rig.scale * 0.9, rig.world.head[1] + rig.body.headR * rig.scale * 0.45]
  const blow = span(t, WHISTLE, WHISTLE + 0.25, easeOut) * (1 - span(t, GATHER + 0.5, GATHER + 0.9))
  const hang: PersonPose['rightArm'] = { swing: 4, bend: 8 }
  // ふえを ふく とき、てまえの て(左うで)を くちへ。それ いがい は あるき の ふり
  const walkPose = going ? out.pose : back.pose
  const nearArm = mixLimb(walkPose.leftArm ?? hang, { to: mouth }, blow)
  const pose: PersonPose = { ...walkPose, leftArm: nearArm, torso: bend }
  const face: Expression = t < NOTICE ? 'normal' : t < GATHER + 0.6 ? 'worried' : 'smile'
  return { person: { ...base, pose, face }, whistle: blow > 0.9 ? mouth : null }
}

/** なかま(B・C): ふえを きいて 左から はしって きて、A の となりに 立つ。つくと けいれい */
function copRun(t: number, spec: { readonly from: number; readonly to: number; readonly start: number; readonly end: number; readonly height: number }): Cop {
  const r = run(t, { ...spec, build: 'adult', height: spec.height })
  const base = { ...r, y: GROUND }
  const saluting = span(t, SALUTE, SALUTE + 0.4, easeOut)
  const rig = personRig({ ...base, pose: {} })
  const hr = rig.body.headR * rig.scale
  const brow: readonly [number, number] = [rig.world.head[0] + hr * 0.75, rig.world.head[1] - hr * 0.2]
  const arm = mixLimb({ swing: 4, bend: 8 }, { to: brow }, saluting)
  const pose: PersonPose = t > spec.end + 0.05 ? { leftArm: arm } : r.pose
  return { ...base, pose, face: t < spec.end ? 'strain' : 'smile' }
}

/** 子: やねの そとで なきべそ → ふえで びっくり → おまわりさんと いっしょに もどって えがお */
function kid(t: number): Cop {
  const w = walk(t, { from: KID_FAR, to: SPOT_KID, start: GO_BACK, end: GO_BACK + 0.9, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.26, armSwing: 14 })
  const cry = 1 - span(t, CHILD_CALMS, CHILD_CALMS + 0.4)
  const base = { ...w, y: GROUND, lean: wave(t, 0.5) * 2.2 * cry }
  const rig = personRig({ ...base, pose: {} })
  const hr = rig.body.headR * rig.scale
  // てで なみだを ぬぐう(むかって ひだりを むくので、てまえは 右うで)
  const eye: readonly [number, number] = [rig.world.head[0] - hr * 0.4, rig.world.head[1] + hr * 0.25 + wave(t, 0.5) * 0.5]
  const rub = mixLimb({ swing: 4, bend: 8 }, { to: eye }, cry)
  const pose: PersonPose = t < GO_BACK ? { rightArm: rub, head: 4 * cry } : w.pose
  const face: Expression = t < CHILD_CALMS ? 'cry' : t < GO_BACK + 0.3 ? 'surprised' : 'joy'
  return { ...base, pose, face }
}

/** ふえの おと。くちから ひろがる 3本の すじ */
function Pii({ t, at }: { readonly t: number; readonly at: readonly [number, number] | null }) {
  const show = during(t, WHISTLE + 0.15, GATHER + 0.9, 0.15)
  if (at === null || show <= 0) return null
  const [x, y] = at
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1" strokeLinecap="round">
      <ellipse cx={x} cy={y} rx="1.3" ry="0.8" fill="#8a8f99" stroke="none" />
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - WHISTLE + offset) % 1) / 1
        return <path key={offset} d={`M${x + 2.5 + p * 7} ${y - 3 - p * 3} Q${x + 4.5 + p * 7} ${y} ${x + 2.5 + p * 7} ${y + 3 + p * 3}`} opacity={1 - p} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const a = copA(t)
  const b = copRun(t, { from: -34, to: SPOT_B, start: GATHER + 0.3, end: GATHER + 1.7, height: COP_HEIGHT })
  const c = copRun(t, { from: -14, to: SPOT_C, start: GATHER, end: GATHER + 1.4, height: COP_HEIGHT })
  const k = kid(t)
  const kidHead = personRig({ ...k }).world.head
  const aHead = personRig({ ...a.person }).world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Station t={t} />
        <Layer opacity={span(t, 0.5, 0.8)}>
          <Person {...k} look={KID} gaze={0} />
        </Layer>
        <Person {...a.person} look={POLICE} />
        <Person {...c} look={POLICE_C} />
        <Person {...b} look={POLICE_B} />
        <Notice x={aHead[0]} y={aHead[1]} r={6} show={during(t, NOTICE, NOTICE + 0.6, 0.15)} dir={1} />
        <Pii t={t} at={a.whistle} />
        <Hearts t={t} x={kidHead[0]} y={kidHead[1] - 6} show={during(t, SALUTE - 0.2, INK - 0.1, 0.3)} />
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
    { at: 0, label: '大きな やねの 交番が たつ', sound: 'pop' },
    { at: NOTICE, label: '外で 子が なきべそ。おまわりさんが きづく', sound: 'pop' },
    { at: WHISTLE, label: 'ぴーっと ふえを ふく' },
    { at: GATHER, label: 'なかまが はしって あつまる' },
    { at: GO_BACK, label: '子を つれて やねの したへ' },
    { at: SALUTE, label: 'みんなで けいれい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '官 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
