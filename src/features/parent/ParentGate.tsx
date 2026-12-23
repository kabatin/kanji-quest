import { useEffect, useState } from 'react'
import { TopBar } from '../../components/Hud'
import { gateMode } from '../../lib/parentLock'
import { useParentLock } from '../../store/parentLock'
import { GateMath } from './GateMath'
import { PinEnter } from './PinEnter'
import { PinSetup } from './PinSetup'

type Props = { readonly onBack: () => void; readonly onPass: () => void }

const TICK_MS = 1000

/** いまの時刻。running の間だけ 1秒ごとに 進む(待ち時間の表示用)。 */
function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return undefined
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, TICK_MS)
    return () => clearInterval(timer)
  }, [running])
  return now
}

/** おうちの かた向けの画面の入り口。4けたの 暗証番号で ひらく(はじめてなら、ここで 決める)。 */
export function ParentGate({ onBack, onPass }: Props) {
  const lock = useParentLock()
  const now = useNow(lock.lockedUntil !== null || lock.resetAt !== null)
  const [confirmed, setConfirmed] = useState(false)
  const setup = gateMode(lock, now) === 'setup'

  return (
    <div className="screen parent-gate">
      <TopBar onBack={onBack} title="保護者の方へ" />
      {!setup && <PinEnter now={now} onPass={onPass} />}
      {setup && !confirmed && <GateMath onPass={() => setConfirmed(true)} />}
      {setup && confirmed && (
        <div className="parent-gate__card">
          <p className="parent-gate__lead">次からは、この番号で開きます。お子さんの誕生日など、当てられやすい番号は避けてください。</p>
          <PinSetup
            submitLabel="決めて ひらく"
            onSet={(pin) => {
              lock.setPin(pin)
              onPass()
            }}
          />
        </div>
      )}
    </div>
  )
}
