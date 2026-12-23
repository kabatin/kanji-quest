import { useState, type FormEvent } from 'react'
import { isPin, normalizePin, PIN_LENGTH } from '../../lib/parentLock'
import { PinInput } from './PinInput'

type Props = { readonly submitLabel: string; readonly onSet: (pin: string) => void }

/** 新しい暗証番号を 2回 入れて 決める(入り口と 設定の 両方で使う)。 */
export function PinSetup({ submitLabel, onSet }: Props) {
  const [first, setFirst] = useState('')
  const [second, setSecond] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const pin = normalizePin(first)
    if (!isPin(pin)) {
      setError(`${PIN_LENGTH}けたの数字を入れてください。`)
    } else if (pin !== normalizePin(second)) {
      setError('2つの番号が違います。もう一度入れてください。')
      setSecond('')
    } else {
      onSet(pin)
    }
  }

  return (
    <form className="pin-setup" onSubmit={handleSubmit}>
      <div className="pin-setup__fields">
        <PinInput label="新しい暗証番号" value={first} onChange={setFirst} />
        <PinInput label="もう一度" value={second} onChange={setSecond} />
      </div>
      <p className="parent-gate__error" role="status">
        {error}
      </p>
      <button type="submit" className="btn btn--primary">
        {submitLabel}
      </button>
    </form>
  )
}
