/**
 * 保護者画面の 入り口の 暗証番号。
 * どの関数も 時刻は 引数で うけとり、保存先には さわらない(保存は store/parentLock.ts)。
 * サーバーが ないので、番号は この端末の中だけ。端末の時計を 進める ことまでは 防げない。
 */
export type ParentLock = {
  /** 4けたの数字。まだ決めていなければ null */
  readonly pin: string | null
  /** つづけて まちがえた回数 */
  readonly fails: number
  /** この時刻(ms)までは 入力できない */
  readonly lockedUntil: number | null
  /** 「忘れた」の申しこみ。この時刻(ms)から 決めなおせる */
  readonly resetAt: number | null
}

export type GateMode = 'setup' | 'enter' | 'locked'

export const PIN_LENGTH = 4
export const MAX_FAILS = 5
const MINUTE_MS = 60_000
export const LOCK_MS = 5 * MINUTE_MS
export const RESET_WAIT_MS = 24 * 60 * MINUTE_MS

export const OPEN_LOCK: ParentLock = { pin: null, fails: 0, lockedUntil: null, resetAt: null }

const PIN_PATTERN = new RegExp(`^\\d{${PIN_LENGTH}}$`)

export const isPin = (text: string): boolean => PIN_PATTERN.test(text)

/** 全角の数字を 半角に直し、空白を とる。 */
export const normalizePin = (text: string): string => text.normalize('NFKC').replace(/\s/g, '')

/** 番号を決めた(決めなおした)ばかりの状態。 */
export function withPin(pin: string): ParentLock {
  if (!isPin(pin)) throw new Error(`暗証番号は ${PIN_LENGTH}けたの数字にする`)
  return { ...OPEN_LOCK, pin }
}

/** 入力できるまでの 残り(ms)。止まる時間より長いときは、時計が もどされたとみて 0 にする。 */
export function lockLeft(lock: ParentLock, now: number): number {
  const left = (lock.lockedUntil ?? 0) - now
  return left > 0 && left <= LOCK_MS ? left : 0
}

export function gateMode(lock: ParentLock, now: number): GateMode {
  if (lock.pin === null || (lock.resetAt !== null && now >= lock.resetAt)) return 'setup'
  return lockLeft(lock, now) > 0 ? 'locked' : 'enter'
}

/** 止まるまでに あと何回 まちがえられるか。 */
export const triesLeft = (lock: ParentLock): number => MAX_FAILS - lock.fails

export type PinResult = { readonly ok: boolean; readonly lock: ParentLock }

export function tryPin(lock: ParentLock, input: string, now: number): PinResult {
  if (gateMode(lock, now) !== 'enter') return { ok: false, lock }
  if (input === lock.pin) return { ok: true, lock: withPin(input) }
  const fails = lock.fails + 1
  const next = fails >= MAX_FAILS ? { fails: 0, lockedUntil: now + LOCK_MS } : { fails, lockedUntil: null }
  return { ok: false, lock: { ...lock, ...next } }
}

/** 番号忘れの申しこみ。もう申しこんであれば、待つ時間は のびない。 */
export const requestReset = (lock: ParentLock, now: number): ParentLock => ({ ...lock, resetAt: lock.resetAt ?? now + RESET_WAIT_MS })

export const cancelReset = (lock: ParentLock): ParentLock => ({ ...lock, resetAt: null })

/** 例: 12月24日 18:05 */
export function resetLabel(at: number): string {
  const date = new Date(at)
  const two = (value: number) => String(value).padStart(2, '0')
  return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${two(date.getMinutes())}`
}

export const minutesLeft = (ms: number): number => Math.ceil(ms / MINUTE_MS)
