import { describe, expect, it } from 'vitest'
import { cancelReset, gateMode, isPin, LOCK_MS, lockLeft, MAX_FAILS, normalizePin, OPEN_LOCK, requestReset, RESET_WAIT_MS, resetLabel, tryPin, triesLeft, withPin, type ParentLock } from './parentLock'

const NOW = new Date(2026, 11, 23, 18, 5).getTime()
const LOCK = withPin('4821')

/** times 回 つづけて まちがえる */
const failTimes = (lock: ParentLock, times: number, now = NOW): ParentLock => Array.from({ length: times }).reduce<ParentLock>((state) => tryPin(state, '0000', now).lock, lock)

describe('保護者画面の 暗証番号', () => {
  it('4けたの数字だけを うけつける(全角も 半角に直す)', () => {
    expect(isPin('0482')).toBe(true)
    for (const bad of ['', '123', '12345', 'abcd', '12 4']) expect(isPin(bad)).toBe(false)
    expect(normalizePin(' 4８2１ ')).toBe('4821')
    expect(() => withPin('12')).toThrow()
  })

  it('まだ決めていなければ「決める」、決めてあれば「入力」', () => {
    expect(gateMode(OPEN_LOCK, NOW)).toBe('setup')
    expect(gateMode(LOCK, NOW)).toBe('enter')
    expect(tryPin(OPEN_LOCK, '', NOW).ok).toBe(false)
  })

  it('合えば ひらいて、まちがいの数も 番号忘れの申しこみも 消える', () => {
    const waiting = requestReset(failTimes(LOCK, 2), NOW)
    expect(tryPin(waiting, '4821', NOW)).toEqual({ ok: true, lock: LOCK })
  })

  it('つづけて まちがえると しばらく入力できない。その間は 正しい番号でも ひらかない', () => {
    const almost = failTimes(LOCK, MAX_FAILS - 1)
    expect(gateMode(almost, NOW)).toBe('enter')
    expect(triesLeft(almost)).toBe(1)
    const locked = failTimes(LOCK, MAX_FAILS)
    expect(gateMode(locked, NOW)).toBe('locked')
    expect(lockLeft(locked, NOW)).toBe(LOCK_MS)
    expect(tryPin(locked, '4821', NOW + 1000)).toEqual({ ok: false, lock: locked })
    expect(gateMode(locked, NOW + LOCK_MS)).toBe('enter')
    expect(triesLeft(locked)).toBe(MAX_FAILS)
    expect(tryPin(locked, '4821', NOW + LOCK_MS).ok).toBe(true)
  })

  it('端末の時計が もどされても、ずっと 入れなくは ならない', () => {
    expect(gateMode(failTimes(LOCK, MAX_FAILS), NOW - LOCK_MS * 100)).toBe('enter')
  })

  it('忘れたとき: 申しこみから 24時間たつと 決めなおせる。それまでは 今の番号のまま', () => {
    const waiting = requestReset(LOCK, NOW)
    expect(gateMode(waiting, NOW + RESET_WAIT_MS - 1)).toBe('enter')
    expect(gateMode(waiting, NOW + RESET_WAIT_MS)).toBe('setup')
    expect(gateMode(requestReset(failTimes(LOCK, MAX_FAILS), NOW - RESET_WAIT_MS), NOW)).toBe('setup')
    // もう一度おしても のびない
    expect(requestReset(waiting, NOW + 5000)).toEqual(waiting)
    expect(gateMode(cancelReset(waiting), NOW + RESET_WAIT_MS)).toBe('enter')
    expect(resetLabel(NOW + RESET_WAIT_MS)).toBe('12月24日 18:05')
  })
})
