/*
 * 厚(あつい): がけの したで、子どもが ぶあつい ずかんを ひらく。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … がけの うえの ひさし(ひさしの ふち)
 *   2画目(ノ)  … がけの ひだりがわの きりたった かべ(がけ)
 *   3〜6画目   … ひらいた ずかん(わく・まんなかの さかい・ページを かさねた あつみ)
 *   7画目      … 子どもの あたま
 *   8画目      … 子どもの どう と あし
 *   9画目      … 子どもの うで(さいごは りょうほうの うで を ひろげた かんじ。ほんとうは ずかんを ささえる うで)
 *
 * ながれ
 *   がけが あらわれる → 子どもが ずかんを だいて あるいてくる(おもくて ふうふう)
 *   → がけの したで 立ちどまり、「よいしょ」と あたまの うえへ もちあげる
 *   → ずかんを ひらくと ページが いっぱい(どうぶつ・さかな)で、あつい あつい!
 *   → 子どもは びっくり → にっこり → ほね が ひかって、絵が うすくなり、字「厚」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, HANG_ARM, holdPose, LOOKS, mixLimb, Notice, PALETTE, Person, posture, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '厚'

/** くぎり の時間(秒) */
const WALK_START = 0.6
const WALK_END = 2.6
const TURN = 2.7
const LIFT = 3.5
const LIFTED = 4.5
const OPEN = 4.6
const OPENED = 5.4
const INK = 6.1
const DONE = 9.5
const DURATION = 10.2

const GROUND = 96
/** 子ども(こし)の x。あたま・どう・あしが 7・8画目に のる */
const KID_X = 60.5
const KID_HEIGHT = 44
/** ずかんを もちあげた ときの、したの ふち(3〜6画目 の いちばん下の あたり) */
const BOOK_BOTTOM = 53
/** ひらいた ずかんの まんなか の x(4画目 の わく の まんなか) */
const BOOK_CX = 61
const BOOK_CLOSED_W = 12
const BOOK_CLOSED_H = 15
const BOOK_OPEN_W = 38
const BOOK_OPEN_H = 22

const COVER = '#3f6fb5'
const COVER_DARK = '#2f558f'
const PAGE = '#fffaf0'
const PAGE_EDGE = '#d9c9a6'
const ROCK = '#a99985'
const ROCK_DARK = '#8a7a68'
const ROCK_LIGHT = '#c4b5a0'

function Cliff({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, easeOut)
  return (
    <Layer opacity={span(t, 0, 0.35)} scaleY={0.94 + 0.06 * rise} origin={[0, 99]}>
      {/* 岩の かたまり(ひさしを ふくむ) */}
      <path d={`M-2 -2 H91 V12 Q91 16.4 85 16.6 L40 19.4 L29.4 18.6 L30.1 28 L29.2 37.7 L27.7 47.4 L25.5 56.8 L21.9 65.9 L16.9 74.2 L10.6 81.6 L4 90 L-2 99 Z`} fill={ROCK} />
      <path d="M-2 -2 H6 Q8 40 -2 70 Z" fill={ROCK_DARK} opacity="0.5" />
      {/* 1・2画目: ひさしの ふち と がけの かべ */}
      <Bone char={CHAR} n={1} color={ROCK_LIGHT} width={4.2} />
      <Bone char={CHAR} n={2} color={ROCK_LIGHT} width={4} />
      {/* 岩の ひび と いし */}
      <path d="M12 20 q4 6 1 12 M5 50 q4 4 2 10 M50 6 q4 3 2 7 M72 4 q-3 4 0 8" fill="none" stroke={ROCK_DARK} strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="4.5" cy="95.5" rx="5" ry="3" fill={ROCK_DARK} />
    </Layer>
  )
}

/** ずかんの なかみ。ひらくと どうぶつ や さかなが ならぶ */
function Pictures({ x0, y0, k }: { readonly x0: number; readonly y0: number; readonly k: number }) {
  return (
    <g transform={`translate(${x0} ${y0})`} opacity={k}>
      {/* ひだりの ページ: きの したの きつね */}
      <rect x="3" y="3.4" width="14.5" height="8" rx="1" fill="#bfe6a8" />
      <circle cx="6.6" cy="7.2" r="2.6" fill={PALETTE.leaf} />
      <rect x="6.1" y="8.6" width="1" height="2.4" fill={PALETTE.bark} />
      <path d="M11 11 Q11.4 7.2 14 7.4 L15.6 5.4 L16 8 Q17.2 10 16.4 11 Z" fill="#f08a3c" />
      <circle cx="14.4" cy="7.8" r="0.4" fill="#4a3426" />
      {/* みぎの ページ: みずの なかの さかな */}
      <rect x="20.5" y="3.4" width="14.5" height="8" rx="1" fill={PALETTE.water} />
      <ellipse cx="27" cy="7.6" rx="3.4" ry="1.9" fill="#f6d04a" />
      <path d="M30 7.6 L33 5.8 L33 9.4 Z" fill="#f6d04a" />
      <circle cx="25.4" cy="7.2" r="0.45" fill="#4a3426" />
      <path d="M22.4 10.2 q1 -1.2 2 0 q1 1.2 2 0" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeLinecap="round" />
    </g>
  )
}

/** ずかん。とじた ときは ぶあつい 1さつ、ひらくと ページの あつみが 見える */
function Book({ cx, bottom, open }: { readonly cx: number; readonly bottom: number; readonly open: number }) {
  const w = mix(open, 0, 1, BOOK_CLOSED_W, BOOK_OPEN_W)
  const h = mix(open, 0, 1, BOOK_CLOSED_H, BOOK_OPEN_H)
  const x = cx - w / 2
  const y = bottom - h
  const stackTop = h * 0.5
  const stripes = [0.2, 0.4, 0.6, 0.8]
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="1.6" fill={COVER_DARK} />
      {/* とじた ずかん: おもて がわ。たいとる の おび と せぼね */}
      <g opacity={1 - Math.min(1, open * 3)}>
        <rect x="0" y="0" width={w} height={h} rx="1.6" fill={COVER} />
        <rect x="0" y="0" width="2.2" height={h} rx="1" fill={COVER_DARK} />
        <rect x={w * 0.28} y={h * 0.2} width={w * 0.58} height={h * 0.26} rx="0.8" fill="#ffd24a" />
        <path d={`M${w * 0.5} ${h * 0.65} l1.6 2 l-1.6 2 l-1.6 -2 Z`} fill="#ffd24a" />
      </g>
      {/* ひらいた ずかん: ページ(うえ)と ページを かさねた あつみ(した) */}
      <g opacity={Math.min(1, open * 1.6)}>
        <rect x="1.4" y="1.4" width={w - 2.8} height={stackTop} rx="1" fill={PAGE} />
        <rect x="1.4" y={1.4 + stackTop} width={w - 2.8} height={h - stackTop - 1.4} rx="0.8" fill={PAGE_EDGE} />
        {stripes.map((s) => (
          <path key={s} d={`M2.4 ${stackTop + 1.4 + (h - stackTop - 2.8) * s} H${w - 2.4}`} stroke="#fffaf0" strokeWidth="0.55" />
        ))}
        <path d={`M${w / 2} 2 V${stackTop + 0.6}`} stroke={PAGE_EDGE} strokeWidth="0.7" />
        <Pictures x0={(w - BOOK_OPEN_W) / 2 + 1.5} y0={0} k={span(open, 0.5, 1)} />
      </g>
    </g>
  )
}

/** 子どもの ようす(場所・向き・ポーズ・顔)と、ずかんの 場所を まとめて 計算する */
function kidAt(t: number) {
  const w = walk(t, { from: 128, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, armSwing: 6 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const lift = span(t, LIFT, LIFTED, easeInOut)
  const open = span(t, OPEN, OPENED, easeOut)

  const sideHold = holdPose({ ...w, y: GROUND }, 'chest', BOOK_CLOSED_W)
  const frontStand = { x: KID_X, y: GROUND, facing: 'front', build: 'child', height: KID_HEIGHT, pose: posture('stand', 'front') } as const
  const frontHold = holdPose(frontStand, 'chest', BOOK_CLOSED_W)

  const bookBottom = mix(lift, 0, 1, frontHold.at[1] + BOOK_CLOSED_H / 2, BOOK_BOTTOM)
  const handHalf = 6 + 2 * open
  const handY = bookBottom - 1
  const handRight = { to: [KID_X - handHalf, handY] as const }
  const handLeft = { to: [KID_X + handHalf, handY] as const }

  const sideView = turn.facing === 'left'
  const pose: PersonPose = sideView
    ? { ...w.pose, ...sideHold.pose }
    : {
        ...frontStand.pose,
        rightArm: mixLimb(frontHold.pose.rightArm ?? HANG_ARM, handRight, lift),
        leftArm: mixLimb(frontHold.pose.leftArm ?? HANG_ARM, handLeft, lift),
        head: -4 * lift,
      }
  const bookCx = sideView ? sideHold.at[0] : mix(lift, 0, 1, frontHold.at[0], BOOK_CX)
  const bookBottomNow = sideView ? sideHold.at[1] + BOOK_CLOSED_H / 2 : bookBottom

  const face: Expression = t < WALK_END ? 'strain' : t < LIFT ? 'worried' : t < OPEN ? 'strain' : t < OPENED + 0.5 ? 'surprised' : 'joy'
  const placement = sideView ? { ...w, y: GROUND } : { ...frontStand }
  return { placement: { ...placement, ...turn }, pose, face, bookCx, bookBottom: bookBottomNow, open, gazeY: -lift }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  // ずかんを ひらいて、びっくりした しゅんかん に ぷるっと ゆれる
  const popBump = Math.sin(span(t, OPEN + 0.1, OPENED + 0.2) * Math.PI) * 0.04
  const lifting = during(t, LIFT, LIFTED, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const flyP = span(t, 0.3, 2.4)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[78, 28, 12]]} />
        <Cliff t={t} />
        {flyP > 0 && flyP < 1 ? <Bird x={120 - flyP * 135} y={34 + Math.sin(flyP * 5) * 4} t={t} flying facing="left" /> : null}
        <Layer opacity={span(t, WALK_START - 0.15, WALK_START + 0.1)}>
          <Person
            {...kid.placement}
            y={GROUND}
            look={{ ...LOOKS.boy, hair: PALETTE.hair }}
            pose={kid.pose}
            face={kid.face}
            gazeY={kid.gazeY}
            held={
              <Layer scale={1 + popBump} origin={[kid.bookCx, kid.bookBottom]}>
                <Book cx={kid.bookCx} bottom={kid.bookBottom} open={kid.open} />
              </Layer>
            }
          />
          <Sweat t={t} x={kid.bookCx + 13} y={GROUND - 42} show={Math.max(during(t, WALK_START + 0.3, WALK_END, 0.2), lifting)} />
          <Notice x={KID_X - 17} y={GROUND - 48} r={3.4} show={during(t, OPEN + 0.2, OPENED + 0.6, 0.15)} dir={-1} />
          <Hearts t={t} x={KID_X + 21} y={GROUND - 46} show={during(t, OPENED + 0.6, INK, 0.2)} />
        </Layer>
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
    { at: 0, label: 'がけが あらわれる', sound: 'pop' },
    { at: WALK_START, label: '子どもが おもい ずかんを だいて くる' },
    { at: LIFT, label: 'がけの したで「よいしょ」ともちあげる', sound: 'pop' },
    { at: OPEN, label: 'ずかんを ひらく。ページが ぶあつい!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '厚 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
