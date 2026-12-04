import type { Kanji } from '../data/schema'
import { cueParts, hasCue, readingList, readingSize } from '../lib/readings'

type Props = {
  readonly kanji: Pick<Kanji, 'yomi' | 'on' | 'kun' | 'cue'>
  /** ことばの 手がかり(「さくしゃ の しゃ」)も 出すか(お題では 出す、結果では 出さない) */
  readonly withCue?: boolean
  readonly className?: string
}

/**
 * お題の 読み。1行目に 音(カタカナ)→ 訓(ひらがな)を「シャ・もの」のように、2行目に ことばの 手がかり。
 * 同じ読みの字が ほかに あっても、どの字か 分かるようにする。読みが 長いときは 文字を 小さくし、
 * 読みの きれめ(・の あと)で おりかえす。手がかりが よみ だけ(読みの データが まだ ない字)なら 1行目だけ。
 */
export function YomiClue({ kanji, withCue = true, className }: Props) {
  const readings = readingList(kanji)
  const { head, tail } = cueParts(kanji)
  return (
    <span className={['yomi-clue', className].filter(Boolean).join(' ')} data-size={readingSize(kanji)}>
      <span className="yomi-clue__readings">
        {readings.map((reading, i) => (
          <span key={`${i}-${reading}`} className="yomi-clue__reading">
            {reading}
            {i < readings.length - 1 ? '・' : ''}
          </span>
        ))}
      </span>
      {withCue && hasCue(kanji) && (
        <span className="yomi-clue__cue">
          {head}
          <strong>{tail}</strong>
        </span>
      )}
    </span>
  )
}
