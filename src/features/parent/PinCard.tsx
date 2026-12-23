import { useState } from 'react'
import { useParentLock } from '../../store/parentLock'
import { PinSetup } from './PinSetup'

/** 設定: 入り口の 暗証番号を 変える。 */
export function PinCard() {
  const setPin = useParentLock((s) => s.setPin)
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <section className="parent-card" aria-label="暗証番号">
      <header className="ppin__head">
        <h2>暗証番号</h2>
        <button
          type="button"
          className="parent__ghost"
          onClick={() => {
            setSaved(false)
            setOpen(!open)
          }}
        >
          {open ? 'やめる' : '番号を変える'}
        </button>
      </header>
      {open && (
        <PinSetup
          submitLabel="この番号にする"
          onSet={(pin) => {
            setPin(pin)
            setOpen(false)
            setSaved(true)
          }}
        />
      )}
      {saved && (
        <p className="parent-card__note" role="status">
          暗証番号を変えました。
        </p>
      )}
    </section>
  )
}
