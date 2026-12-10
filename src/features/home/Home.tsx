import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import iconBouken from '../../assets/art/icon-bouken.webp'
import iconChallenge from '../../assets/art/icon-challenge.webp'
import iconHanko from '../../assets/art/icon-hanko.webp'
import iconKisekae from '../../assets/art/icon-kisekae.webp'
import iconParts from '../../assets/art/icon-parts.webp'
import iconZukan from '../../assets/art/icon-zukan.webp'
import { DecoIcon } from '../../components/DecoIcon'
import { CoinCount, PlayerCard, StreakCount } from '../../components/Hud'
import { KText } from '../../components/KText'
import { AREAS } from '../../data/areas'
import { KANJI } from '../../data/kanji'
import { PARTS } from '../../data/parts'
import { dayKey } from '../../lib/date'
import { SPOT_LABEL } from '../../lib/boss'
import { isChallengeDone, MIN_LEARNED_FOR_CHALLENGE } from '../../lib/dailyChallenge'
import { levelInfo, mascotStage, nextMascotLevel } from '../../lib/level'
import { stampCount } from '../../lib/rewards'
import { COLLECTIBLE_TOTAL, collectedCount, findItem, itemName, ownedDecos } from '../../lib/shop'
import { nextStep, type NextStep } from '../../lib/stages'
import { useFeedback } from '../../lib/useFeedback'
import type { Screen } from '../../nav'
import { useProfiles } from '../../store/profiles'
import { useProgress } from '../../store/progress'
import { ReviewCall } from './ReviewCall'
import { WeakCall } from './WeakCall'
import { claimableParts, countFoundParts } from '../../lib/partQuest'
import { useKanjiText, useLearnedSet } from '../../lib/useKanjiText'
import { GrowPanel } from './GrowPanel'
import { IslandCanvas } from './IslandCanvas'
import { LevelUpModal } from './LevelUpModal'
import { BigScreenHint } from './BigScreenGuide'
import { LoginBonusModal } from './LoginBonusModal'
import { MissionPanel } from './MissionPanel'
import { FIXED_DECOS, isMovableDeco } from './scene/layout'
import { POKE_LINE_MS, POKE_LINES } from './pokeLines'

type Props = { readonly onGo: (screen: Screen) => void }

/** すみまるの ひとこと。次にやることを、やさしく知らせる。 */
function mascotLine(learnedCount: number, level: number, next: NextStep): string {
  if (learnedCount === 0) return 'いっしょに {漢字|かんじ}の {森|もり}を {育|そだ}てよう！'
  if (next.kind === 'boss') return 'ボスが {待|ま}ってるよ。100{点|てん}で たおそう！'
  if (next.kind === 'exam') return 'いよいよ {卒業試験|そつぎょうしけん} だね！'
  const nextForm = nextMascotLevel(level)
  if (nextForm !== null && nextForm - level === 1) return 'もうすぐ ぼく、{姿|すがた}が {変|か}わるよ！'
  return `{漢字|かんじ}を ${learnedCount}{字|じ} {覚|おぼ}えたね！`
}

/** つついた回数と、ひとこと を出しているか。少したつと、もとの ひとこと にもどる。 */
function usePokeLine(): { readonly line: string | undefined; readonly count: number; readonly poke: () => void } {
  const [state, setState] = useState({ count: 0, showing: false })
  useEffect(() => {
    if (!state.showing) return
    const timer = setTimeout(() => setState((prev) => ({ ...prev, showing: false })), POKE_LINE_MS)
    return () => clearTimeout(timer)
  }, [state])
  return {
    line: state.showing ? POKE_LINES[(state.count - 1) % POKE_LINES.length] : undefined,
    count: state.count,
    poke: () => setState((prev) => ({ count: prev.count + 1, showing: true })),
  }
}

function continueTo(next: NextStep): Screen {
  if (next.kind === 'learn') return { name: 'learn', char: next.char, stageId: next.stage.id }
  if (next.kind === 'boss') return { name: 'boss', id: next.boss.id }
  if (next.kind === 'exam') return { name: 'map', area: next.areaIndex }
  return { name: 'map', area: 0 }
}

function areaOf(next: NextStep): number {
  if (next.kind === 'learn') return next.stage.areaIndex
  if (next.kind === 'boss') return next.boss.areaIndex
  return next.kind === 'exam' ? next.areaIndex : 0
}

type DockButtonProps = {
  readonly icon: string
  readonly label: string
  readonly count?: string
  readonly tone: 'play' | 'collect'
  /** 受け取れる ごほうび などが あるとき、右上に数を出す */
  readonly badge?: number
  /** 右上の数が 何の数か(読み上げ用)。省くと「ごほうび」 */
  readonly badgeLabel?: string
  /** todo = まだ やっていない(目に入る印)/ done = できた */
  readonly mark?: 'todo' | 'done'
  readonly onClick: () => void
}

function DockButton({ icon, label, count, tone, badge = 0, badgeLabel = 'ごほうび', mark, onClick }: DockButtonProps) {
  const kt = useKanjiText()
  return (
    <button type="button" className={`dock-btn dock-btn--${tone} ${mark ? `dock-btn--${mark}` : ''}`} onClick={onClick}>
      <img className="dock-btn__icon" src={icon} alt="" draggable={false} />
      <span className="dock-btn__label">
        <KText text={label} />
      </span>
      {count && <small className="dock-btn__count">{count}</small>}
      {mark === 'todo' && (
        <span className="dock-btn__badge" aria-label="まだ やっていないよ">
          !
        </span>
      )}
      {mark === 'done' && (
        <span className="dock-btn__done" aria-label="できた">
          ✓ できた
        </span>
      )}
      {badge > 0 && (
        <span className="dock-btn__badge" aria-label={kt(`${badgeLabel} ${badge}{個|こ}`)}>
          {badge}
        </span>
      )}
    </button>
  )
}

function DockGroup({ title, tone, children }: { readonly title: string; readonly tone: 'play' | 'collect'; readonly children: ReactNode }) {
  const kt = useKanjiText()
  return (
    <section className={`dock__group dock__group--${tone}`} aria-label={kt(title)}>
      <h2 className="dock__title">
        <KText text={title} />
      </h2>
      <div className="dock__buttons">{children}</div>
    </section>
  )
}

/** buy = まだ うごかせる かざり を持っていない / no3d = この端末では しま を 3D で出せない */
type EditGuideKind = 'buy' | 'no3d'

type EditGuideProps = { readonly kind: EditGuideKind; readonly onClose: () => void; readonly onShop: () => void }

/** もようがえ が まだ できないときの 案内。 */
function EditGuide({ kind, onClose, onShop }: EditGuideProps) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="もようがえ">
      <div className="modal__panel edit-guide">
        <p className="edit-guide__art" aria-hidden="true">
          {kind === 'buy' ? '🌷🪑🍄' : '🏝️'}
        </p>
        <h2>もようがえ</h2>
        {kind === 'buy' ? (
          <>
            <p className="modal__lead">
              <KText text="{島|しま}の かざりを、{指|ゆび}で {引|ひ}っぱって {好|す}きな ところに {置|お}けるよ" />
            </p>
            <p className="edit-guide__how">
              <KText text="まずは「きせかえ」の「かざり」で、かざりを {買|か}おう" />
            </p>
            <button type="button" className="btn btn--primary btn--big" onClick={onShop}>
              きせかえへ
            </button>
          </>
        ) : (
          <p className="modal__lead">
            <KText text="ごめんね。この たんまつでは、かざりを {動|うご}かせないよ" />
          </p>
        )}
        <button type="button" className="btn" onClick={onClose}>
          <KText text="{閉|と}じる" />
        </button>
      </div>
    </div>
  )
}

/** マイページ: 空にうかぶ しま と すみまる、つづきから、きょうのミッション、各画面への入り口。 */
export function Home({ onGo }: Props) {
  const learned = useProgress((s) => s.learned)
  // ログインボーナスの まどが 出ている間は、ほかの あんない を 重ねない
  const bonusWaiting = useProgress((s) => s.loginBonus !== null && s.loginBonus !== undefined && !s.loginBonus.claimed)
  const stamps = useProgress((s) => s.stamps)
  const clears = useProgress((s) => s.clears)
  const xp = useProgress((s) => s.xp)
  const owned = useProgress((s) => s.owned)
  const equipped = useProgress((s) => s.equipped)
  const decoSpots = useProgress((s) => s.decoSpots)
  const zukanSeen = useProgress((s) => s.zukanSeen)
  const placeDeco = useProgress((s) => s.placeDeco)
  const decoTurns = useProgress((s) => s.decoTurns)
  const decoStored = useProgress((s) => s.decoStored)
  const turnDeco = useProgress((s) => s.turnDeco)
  const storeDeco = useProgress((s) => s.storeDeco)
  /** もようがえ で えらんでいる かざり(さいごに つかんだもの) */
  const [picked, setPicked] = useState<string | null>(null)
  const checkIn = useProgress((s) => s.checkIn)
  const challengeDay = useProgress((s) => s.challengeDay)
  // もようがえ: しまの かざり を指で うごかす。3D の しま が出ていて、うごかせる かざり を持っているときだけ できる。
  // できないときも ボタンは出しておき、押したら「どうすれば できるか」を知らせる
  const [editing, setEditing] = useState(false)
  const [editGuide, setEditGuide] = useState<EditGuideKind | null>(null)
  const [islandReady, setIslandReady] = useState(false)
  const handleReady = useCallback((ready: boolean) => setIslandReady(ready), [])
  const { play } = useFeedback()
  const pokeLine = usePokeLine()
  const kt = useKanjiText()
  const learnedSet = useLearnedSet()
  const partClaims = useProgress((s) => s.partClaims)
  // パーツは 500こ以上 あるので、覚えた字・受け取った ごほうび が かわったときだけ 数えなおす
  const partRewards = useMemo(() => claimableParts(PARTS, KANJI, learnedSet, partClaims).length, [learnedSet, partClaims])
  const foundParts = useMemo(() => countFoundParts(PARTS, KANJI, learnedSet), [learnedSet])
  const playerName = useProfiles((s) => s.profiles.find((p) => p.id === s.activeId)?.name ?? '')

  useEffect(() => {
    checkIn()
  }, [checkIn])

  const challengeMark = learned.length < MIN_LEARNED_FOR_CHALLENGE ? undefined : isChallengeDone(challengeDay, dayKey()) ? 'done' : 'todo'
  const { level } = levelInfo(xp)
  const stage = mascotStage(level)
  const next = useMemo(() => nextStep(AREAS, learned, clears), [learned, clears])
  const stampTotal = Object.values(stamps).reduce((sum, mask) => sum + stampCount(mask), 0)
  const ownedDecoNames = ownedDecos(owned)
  // しまってある かざり は、しまには出さない
  const decos = ownedDecoNames.filter((name) => !decoStored.includes(name))
  const stored = ownedDecoNames.filter((name) => decoStored.includes(name))
  const hasMovable = ownedDecoNames.some(isMovableDeco)
  // うごかせない かざり(にじ)で、いま 出ているもの。もようがえ で しまえる
  const fixedShown = decos.filter((name) => FIXED_DECOS.includes(name))
  const pickedItem = picked ? findItem(`deco:${picked}`) : undefined
  const startEditing = () => {
    play('tap')
    if (!hasMovable) setEditGuide('buy')
    else if (!islandReady) setEditGuide('no3d')
    else setEditing(true)
  }

  return (
    <div className={`home ${editing ? 'is-editing' : ''}`}>
      <IslandCanvas
        learnedCount={learned.length}
        totalKanji={KANJI.length}
        sky={itemName(equipped.bg)}
        mascotStage={stage}
        hat={itemName(equipped.hat)}
        decos={decos}
        decoSpots={decoSpots}
        decoTurns={decoTurns}
        editing={editing}
        selected={picked}
        onReady={handleReady}
        onGrab={(name) => {
          play('pop')
          setPicked(name)
        }}
        onPlace={(drop) => {
          placeDeco(drop.name, drop.spot)
          play('tap')
        }}
        onPoke={() => {
          play('pop')
          pokeLine.poke()
        }}
      />
      {editing && (
        <div className="edit-bar" role="region" aria-label="もようがえ">
          {fixedShown.length > 0 && (
            <ul className="edit-bar__tray edit-bar__tray--fixed" aria-label={kt('{動|うご}かせない かざり')}>
              {fixedShown.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="btn edit-bar__stored"
                    aria-label={kt(`${findItem(`deco:${name}`)?.label ?? name} を しまう`)}
                    onClick={() => {
                      storeDeco(name, true)
                      play('tap')
                    }}
                  >
                    <DecoIcon name={name} />
                    <small>しまう</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {stored.length > 0 && (
            <ul className="edit-bar__tray" aria-label="しまってある かざり">
              {stored.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="btn edit-bar__stored"
                    aria-label={kt(`${findItem(`deco:${name}`)?.label ?? name} を {出|だ}す`)}
                    onClick={() => {
                      storeDeco(name, false)
                      setPicked(isMovableDeco(name) ? name : null)
                      play('pop')
                    }}
                  >
                    <DecoIcon name={name} />
                    <small>
                      <KText text="{出|だ}す" />
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="edit-bar__main">
            {picked && pickedItem && decos.includes(picked) ? (
              <>
                <p className="edit-bar__picked">
                  <DecoIcon name={picked} /> <KText text={pickedItem.label} />
                </p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    turnDeco(picked)
                    play('tap')
                  }}
                >
                  ↻ <KText text="{回|まわ}す" />
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    storeDeco(picked, true)
                    setPicked(null)
                    play('tap')
                  }}
                >
                  📦 しまう
                </button>
              </>
            ) : (
              <p className="edit-bar__lead">
                <KText text="かざりを {引|ひ}っぱって {動|うご}かそう" />
              </p>
            )}
            <button
              type="button"
              className="btn btn--primary btn--big"
              onClick={() => {
                play('ok')
                setPicked(null)
                setEditing(false)
              }}
            >
              できた！
            </button>
          </div>
        </div>
      )}
      <header className="home__hud">
        <PlayerCard name={playerName} onSwitch={() => onGo({ name: 'profiles' })} />
        <span className="bar__spacer" />
        <StreakCount />
        <span className="hud-chip hud-chip--stamp" aria-label={kt(`はんこ ${stampTotal}{個|こ}`)}>
          <img className="hud-chip__art" src={iconHanko} alt="" draggable={false} />
          {stampTotal}
        </span>
        <CoinCount />
        <button type="button" className="btn btn--round hud-edit" onClick={startEditing} aria-label="もようがえ">
          <span aria-hidden="true">🪴</span>
        </button>
        <button type="button" className="btn btn--round" onClick={() => onGo({ name: 'settings' })} aria-label={kt('{設定|せってい}')}>
          ⚙
        </button>
      </header>

      <div className="home__body">
        <MissionPanel />
        <div className="home__center">
          {/* つついたときは、ひとこと が ぽんと出なおす(key を変えて、出てくる動きを もう一度見せる) */}
          <p key={pokeLine.line ? pokeLine.count : 0} data-intro="sentence" className={`home__bubble ${pokeLine.line ? 'is-poked' : ''}`} aria-live="polite">
            <KText text={pokeLine.line ?? mascotLine(learned.length, level, next)} />
          </p>
          <div className="home__calls">
            <ReviewCall onOpen={() => onGo({ name: 'review' })} />
            <WeakCall onOpen={() => onGo({ name: 'weak' })} />
          </div>
        </div>
        <GrowPanel />
      </div>

      <nav className="dock" aria-label="メニュー">
        <DockGroup title="{遊|あそ}ぶ" tone="play">
          <DockButton icon={iconBouken} label="ぼうけん" tone="play" onClick={() => onGo({ name: 'map', area: areaOf(next) })} />
          <DockButton icon={iconChallenge} label={'{今日|きょう}の\nチャレンジ'} tone="play" mark={challengeMark} onClick={() => onGo({ name: 'challenge' })} />
        </DockGroup>

        <button type="button" className="cta" data-intro="next" onClick={() => onGo(continueTo(next))}>
          {next.kind === 'learn' && (
            <>
              <span className="cta__kanji">{next.char}</span>
              <span className="cta__text">
                <small>ステージ {next.stage.number}</small>
                <KText text="{続|つづ}きから {学|まな}ぶ" />
              </span>
            </>
          )}
          {next.kind === 'boss' && (
            <span className="cta__text">
              <small>
                <KText text={`${AREAS[next.boss.areaIndex].name}の ${SPOT_LABEL[next.boss.spot]}`} />
              </small>
              ボスに ちょうせん
            </span>
          )}
          {next.kind === 'exam' && (
            <span className="cta__text">
              <small>
                <KText text={`${next.grade}{年生|ねんせい}`} />
              </small>
              <KText text="{卒業試験|そつぎょうしけん}へ" />
            </span>
          )}
          {next.kind === 'done' && <span className="cta__text"><KText text="ぼうけんを {見|み}る" /></span>}
          <span className="cta__go" aria-hidden="true">
            ▶
          </span>
        </button>

        <DockGroup title="{集|あつ}める" tone="collect">
          <DockButton
            icon={iconZukan}
            label="ずかん"
            count={`${learned.length} / ${KANJI.length}`}
            badge={Math.max(learned.length - zukanSeen, 0)}
            badgeLabel="{新|あたら}しい {漢字|かんじ}"
            tone="collect"
            onClick={() => onGo({ name: 'zukan' })} />
          <DockButton icon={iconParts} label="パーツ" count={`${foundParts} / ${PARTS.length}`} badge={partRewards} tone="collect" onClick={() => onGo({ name: 'parts' })} />
          <DockButton icon={iconKisekae} label="きせかえ" count={`${collectedCount(owned)} / ${COLLECTIBLE_TOTAL}`} tone="collect" onClick={() => onGo({ name: 'shop' })} />
        </DockGroup>
      </nav>
      {editGuide && (
        <EditGuide
          kind={editGuide}
          onClose={() => setEditGuide(null)}
          onShop={() => {
            setEditGuide(null)
            onGo({ name: 'shop' })
          }}
        />
      )}
      <LoginBonusModal />
      <BigScreenHint hold={bonusWaiting} />
      <LevelUpModal />
    </div>
  )
}
