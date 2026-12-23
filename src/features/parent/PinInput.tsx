import { PIN_LENGTH } from '../../lib/parentLock'

type Props = { readonly label: string; readonly value: string; readonly onChange: (value: string) => void; readonly disabled?: boolean }

/** 暗証番号の入力らん。type="password" だと ブラウザが「保存しますか」と 聞いて 子どもに 見えるので、CSS で ふせる。 */
export function PinInput({ label, value, onChange, disabled }: Props) {
  return (
    <label className="pin-input">
      <span>{label}</span>
      <input type="text" inputMode="numeric" autoComplete="off" maxLength={PIN_LENGTH} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}
