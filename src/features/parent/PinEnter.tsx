import { useState, type FormEvent } from 'react'
import { lockLeft, minutesLeft, normalizePin, resetLabel, triesLeft } from '../../lib/parentLock'
import { useParentLock } from '../../store/parentLock'
import { PinInput } from './PinInput'

type Props = { readonly now: number; readonly onPass: () => void }

/** 決めてある暗証番号を 入れて ひらく。 */
export function PinEnter({ now, onPass }: Props) {
  const lock = useParentLock()
  const [pin, setPin] = useState('')
  const left = lockLeft(lock, now)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (lock.tryPin(normalizePin(pin))) onPass()
    else setPin('')
  }

  const message = left > 0 ? `入力を止めています。あと${minutesLeft(left)}分お待ちください。` : lock.fails > 0 ? `暗証番号が違います。あと${triesLeft(lock)}回で、しばらく入力できなくなります。` : ''

  return (
    <div className="parent-gate__card">
      <form className="parent-gate__form" onSubmit={handleSubmit}>
        <p className="parent-gate__lead">この先は保護者の方向けの画面です。</p>
        <PinInput label="暗証番号" value={pin} onChange={setPin} disabled={left > 0} />
        <p className="parent-gate__error" role="status">
          {message}
        </p>
        <button type="submit" className="btn btn--primary" disabled={left > 0}>
          ひらく
        </button>
      </form>
      <ForgotPin />
    </div>
  )
}

/** 忘れたとき: 24時間 待つと 決めなおせる。子どもが おしても 気づけるよう、待つ間は ここに 出しておく。 */
function ForgotPin() {
  const { resetAt, requestReset, cancelReset } = useParentLock()
  const [asking, setAsking] = useState(false)

  if (resetAt !== null) {
    return (
      <div className="parent-gate__forgot is-waiting">
        <p>{resetLabel(resetAt)} に、暗証番号を決めなおせます。心当たりがなければ、取り消してください。</p>
        <button type="button" className="parent-gate__link" onClick={cancelReset}>
          取り消す
        </button>
      </div>
    )
  }
  if (!asking) {
    return (
      <button type="button" className="parent-gate__link" onClick={() => setAsking(true)}>
        暗証番号を忘れた
      </button>
    )
  }
  return (
    <div className="parent-gate__forgot">
      <p>24時間待つと、新しい暗証番号を決められます。学習の記録は消えません。</p>
      <button
        type="button"
        className="parent-gate__link"
        onClick={() => {
          requestReset()
          setAsking(false)
        }}
      >
        24時間後に決めなおす
      </button>
      <button type="button" className="parent-gate__link" onClick={() => setAsking(false)}>
        やめる
      </button>
    </div>
  )
}
