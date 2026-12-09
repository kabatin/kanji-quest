import type { Grade } from '../data/schema'
import { useKanjiText } from '../lib/useKanjiText'
import { KText } from './KText'

type Props = {
  readonly grades: readonly Grade[]
  readonly selected: Grade
  readonly onSelect: (grade: Grade) => void
}

/**
 * 学年を えらぶ タブ。学年が 6つ あっても 上の帯に 収まるよう、ボタンは 数字だけにして、
 * 「ねんせい」は ならびの うしろに 1回だけ 書く(読み上げでは「1ねんせい」と 読む)。
 */
export function GradeTabs({ grades, selected, onSelect }: Props) {
  const kt = useKanjiText()
  return (
    <div className="grade-tabs">
      <div className="grade-tabs__list" role="tablist" aria-label={kt('{学年|がくねん}')}>
        {grades.map((grade) => (
          <button
            key={grade}
            type="button"
            role="tab"
            aria-selected={grade === selected}
            aria-label={kt(`${grade}{年生|ねんせい}`)}
            className={`grade-tabs__tab ${grade === selected ? 'is-selected' : ''}`}
            onClick={() => onSelect(grade)}
          >
            {grade}
          </button>
        ))}
      </div>
      <span className="grade-tabs__unit" aria-hidden="true">
        <KText text="{年生|ねんせい}" />
      </span>
    </div>
  )
}
