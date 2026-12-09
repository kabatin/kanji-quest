import { useState, type FormEvent } from 'react'
import { AppLogo } from '../../components/AppLogo'
import { Mascot } from '../../components/Mascot'
import { mascotStage } from '../../lib/level'
import { MAX_PROFILES, NAME_MAX, readSummary, type Profile } from '../../lib/profiles'
import { itemName } from '../../lib/shop'
import { useFeedback } from '../../lib/useFeedback'
import { useProfiles } from '../../store/profiles'
import { KText } from '../../components/KText'
import { useKanjiText } from '../../lib/useKanjiText'

type Props = {
  /** あそぶ人が決まったとき */
  readonly onDone: () => void
  /** ホームから開いたとき(もどる を出す) */
  readonly canGoBack: boolean
}

/** なおす = 名前を変える・消す ためのボタンを出す(子どもが まちがえて消さないよう、ふだんは かくす) */
type Mode = 'pick' | 'edit'

type NameFormProps = { readonly label: string; readonly initial: string; readonly submitLabel: string; readonly onSubmit: (name: string) => boolean; readonly onCancel: () => void }

function NameForm({ label, initial, submitLabel, onSubmit, onCancel }: NameFormProps) {
  const [name, setName] = useState(initial)
  const [failed, setFailed] = useState(false)
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setFailed(!onSubmit(name))
  }
  return (
    <form className="name-form" onSubmit={handleSubmit}>
      <label>
        <span>
          <KText text={label} />
        </span>
        <input type="text" value={name} maxLength={NAME_MAX} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>
      <p className="name-form__note" role="status">
        <KText text={failed ? `{名前|なまえ}を 1〜${NAME_MAX}{文字|もじ}で {入|い}れてね` : `${NAME_MAX}{文字|もじ}まで`} />
      </p>
      <div className="name-form__actions">
        <button type="submit" className="btn btn--primary">
          <KText text={submitLabel} />
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          やめる
        </button>
      </div>
    </form>
  )
}

/** 「だれが あそぶ？」: あそぶ人をえらぶ・ふやす・名前を変える・消す。 */
export function ProfilesScreen({ onDone, canGoBack }: Props) {
  const profiles = useProfiles((s) => s.profiles)
  const activeId = useProfiles((s) => s.activeId)
  const select = useProfiles((s) => s.select)
  const add = useProfiles((s) => s.add)
  const rename = useProfiles((s) => s.rename)
  const remove = useProfiles((s) => s.remove)
  const { play } = useFeedback()
  const kt = useKanjiText()
  const [mode, setMode] = useState<Mode>('pick')
  const [adding, setAdding] = useState(false)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Profile | null>(null)

  const choose = (id: string) => {
    if (!select(id)) return
    play('ok')
    onDone()
  }

  const create = (name: string): boolean => {
    const id = add(name)
    if (!id) return false
    setAdding(false)
    choose(id)
    return true
  }

  return (
    <div className="screen profiles">
      <header className="bar">
        {canGoBack && (
          <button type="button" className="btn btn--back" onClick={onDone}>
            ← ホーム
          </button>
        )}
        <h1 className="bar__title">
          <KText text="だれが {遊|あそ}ぶ？" />
        </h1>
        <span className="bar__spacer" />
        <button type="button" className={`btn ${mode === 'edit' ? 'chip is-selected' : ''}`} aria-pressed={mode === 'edit'} onClick={() => setMode(mode === 'edit' ? 'pick' : 'edit')}>
          <KText text={mode === 'edit' ? '{終|お}わる' : '{直|なお}す'} />
        </button>
      </header>
      <AppLogo className="profiles__logo" />
      <ul className="profiles__list">
        {profiles.map((profile) => {
          const summary = readSummary(profile.id)
          return (
            <li key={profile.id} className={`profile-card ${profile.id === activeId ? 'is-active' : ''}`}>
              {renaming === profile.id ? (
                <NameForm
                  label="{新|あたら}しい {名前|なまえ}"
                  initial={profile.name}
                  submitLabel="{決|き}める"
                  onSubmit={(name) => {
                    const ok = rename(profile.id, name)
                    if (ok) setRenaming(null)
                    return ok
                  }}
                  onCancel={() => setRenaming(null)}
                />
              ) : (
                <>
                  <button type="button" className="profile-card__pick" onClick={() => choose(profile.id)} aria-label={`${profile.name} ${kt('で {遊|あそ}ぶ')}`}>
                    <Mascot stage={mascotStage(summary.level)} hat={itemName(summary.hat)} className="profile-card__mascot" />
                    <span className="profile-card__name">{profile.name}</span>
                    <span className="profile-card__facts">
                      レベル {summary.level}　<KText text="{漢字|かんじ}" /> {summary.learned}
                    </span>
                  </button>
                  {mode === 'edit' && (
                    <div className="profile-card__edit">
                      <button type="button" className="btn" onClick={() => setRenaming(profile.id)} aria-label={`${profile.name} ${kt('の {名前|なまえ}を {変|か}える')}`}>
                        <KText text="{名前|なまえ}" />
                      </button>
                      <button type="button" className="btn btn--danger" disabled={profiles.length <= 1} onClick={() => setDeleting(profile)} aria-label={`${profile.name} ${kt('を {消|け}す')}`}>
                        <KText text="{消|け}す" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          )
        })}
        {profiles.length < MAX_PROFILES && (
          <li className="profile-card profile-card--new">
            {adding ? (
              <NameForm label="{名前|なまえ}" initial="" submitLabel="{作|つく}る" onSubmit={create} onCancel={() => setAdding(false)} />
            ) : (
              <button type="button" className="profile-card__pick" onClick={() => setAdding(true)}>
                <span className="profile-card__plus" aria-hidden="true">
                  ＋
                </span>
                <span className="profile-card__name">
                  <KText text="{新|あたら}しく {作|つく}る" />
                </span>
              </button>
            )}
          </li>
        )}
      </ul>
      {deleting && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={kt('{消|け}す {確認|かくにん}')}>
          <div className="modal__panel">
            <h2>
              「{deleting.name}」
              <KText text="を {消|け}しますか？" />
            </h2>
            <p className="modal__lead">
              <KText text="{覚|おぼ}えた {漢字|かんじ}も コインも、{全部|ぜんぶ} {消|き}えます。{元|もと}には もどせません" />
            </p>
            <div className="name-form__actions">
              <button type="button" className="btn btn--big" onClick={() => setDeleting(null)}>
                やめる
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  remove(deleting.id)
                  setDeleting(null)
                }}
              >
                <KText text="{消|け}す" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
