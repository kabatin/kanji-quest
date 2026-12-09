import type { ReactNode } from 'react'
import type { PartView } from '../data/parts'
import type { GlyphRef } from '../data/schema'
import { refsViewBox } from '../data/strokes'
import { useLearnedSet } from '../lib/useKanjiText'
import { KanjiGlyph } from './KanjiGlyph'
import { PartIcon } from './PartIcon'
import { KText } from './KText'

export type CardState = 'idle' | 'wrong' | 'right'

type Props = {
  /** 部位(特定の 字の 問題では partIn で その字の中での 名前に したもの) */
  readonly part: PartView
  /** 部位の見本の形のかわりに使う形(その漢字の中での形を見せたいとき) */
  readonly glyph?: GlyphRef
  /** 絵と名前を見せるか(チャレンジの難しい段階では隠す) */
  readonly showHint: boolean
  /** カードの枠をなくして、部位の形だけにする */
  readonly plain?: boolean
  readonly state?: CardState
  readonly onSelect?: () => void
  /** 部位の形のかわりに描くもの(固定カードで「空きの場所」を見せるときに使う) */
  readonly children?: ReactNode
}

const KIND_LABEL = { imi: '{意味|いみ}', oto: '{音|おと}' } as const

/** 部位1つを表すカード。絵(いみ)+ 形 + 名前。onSelect があれば押せる。 */
export function PartCard({ part, glyph = part.glyph, showHint, plain = false, state = 'idle', onSelect, children }: Props) {
  const learned = useLearnedSet()
  // 部位が「もう覚えた漢字」そのものなら、ひらがなの名前のかわりに漢字で出す。
  // ただし その字の中で 名前を かえた 部位(育 の 月 =「からだ」)は、漢字(月)だと いみが ちがうので 名前で出す
  const name = learned.has(part.id) && !part.renamed ? part.id : part.label
  const className = ['part-card', `part-card--${part.kind}`, `is-${state}`, plain ? 'part-card--plain' : '']
    .filter(Boolean)
    .join(' ')
  const body = (
    <>
      {showHint && (
        <span className="part-card__hint">
          {part.icon ? <PartIcon id={part.icon} className="part-card__icon" /> : <span className="part-card__oto">♪</span>}
        </span>
      )}
      <span className="part-card__glyph">
        {children ?? (
          <KanjiGlyph
            layers={[{ glyph, tone: part.kind }]}
            viewBox={refsViewBox([glyph])}
            label={part.label}
          />
        )}
      </span>
      {showHint && (
        <span className="part-card__label">
          <small>
            <KText text={KIND_LABEL[part.kind]} />
          </small>
          <span className={name === part.id ? 'ktext__kanji' : undefined}>{name}</span>
        </span>
      )}
    </>
  )
  if (!onSelect) {
    return (
      <div className={className} data-part={part.id}>
        {body}
      </div>
    )
  }
  return (
    <button type="button" className={className} data-part={part.id} disabled={state !== 'idle'} onClick={onSelect}>
      {body}
    </button>
  )
}
