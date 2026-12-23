import { useState, type FormEvent } from 'react'
import { checkGate, makeGateQuestion } from '../../lib/parentStats'

/** 暗証番号を決める前の 確認。小さい子が 先に番号を決めて、おうちの かたが 入れなくなるのを ふせぐ。 */
export function GateMath({ onPass }: { readonly onPass: () => void }) {
  const [question, setQuestion] = useState(() => makeGateQuestion())
  const [answer, setAnswer] = useState('')
  const [failed, setFailed] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (checkGate(question, answer)) {
      onPass()
      return
    }
    setFailed(true)
    setAnswer('')
    setQuestion(makeGateQuestion())
  }

  return (
    <form className="parent-gate__card" onSubmit={handleSubmit}>
      <p className="parent-gate__lead">この先は保護者の方向けの画面です。はじめに暗証番号を決めます。その前に、次の計算の答えを入力してください。</p>
      <label className="parent-gate__question">
        <span>
          {question.a} × {question.b} ＝
        </span>
        <input type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label="答え" value={answer} onChange={(event) => setAnswer(event.target.value)} />
      </label>
      <p className="parent-gate__error" role="status">
        {failed ? '答えが違います。別の問題を表示しました。' : ''}
      </p>
      <button type="submit" className="btn btn--primary">
        つぎへ
      </button>
    </form>
  )
}
