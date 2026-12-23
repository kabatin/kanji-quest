import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cancelReset, isPin, OPEN_LOCK, requestReset, tryPin, withPin, type ParentLock } from '../lib/parentLock'

/**
 * 保護者画面の 暗証番号の 保存先。
 * 保護者の設定(store/parent.ts)とは 分けてある: 記録の書き出しファイルに 番号を 入れないため。
 */
export const PARENT_LOCK_KEY = 'kanji-zukan-parent-lock'

const time = z.number().finite().nullable()
const lockSchema = z.object({ pin: z.string().refine(isPin).nullable(), fails: z.number().int().min(0), lockedUntil: time, resetAt: time })

type LockState = ParentLock & {
  readonly setPin: (pin: string) => void
  /** 番号を ためす。合えば true */
  readonly tryPin: (input: string, now?: number) => boolean
  readonly requestReset: (now?: number) => void
  readonly cancelReset: () => void
}

export const useParentLock = create<LockState>()(
  persist(
    (set, get) => ({
      ...OPEN_LOCK,
      setPin: (pin) => set(withPin(pin)),
      tryPin: (input, now = Date.now()) => {
        const result = tryPin(get(), input, now)
        set(result.lock)
        return result.ok
      },
      requestReset: (now = Date.now()) => set((state) => requestReset(state, now)),
      cancelReset: () => set((state) => cancelReset(state)),
    }),
    {
      name: PARENT_LOCK_KEY,
      version: 1,
      // こわれた保存データは使わず、番号を決めるところから
      merge: (persisted, current) => {
        const parsed = lockSchema.safeParse(persisted)
        return { ...current, ...(parsed.success ? parsed.data : OPEN_LOCK) }
      },
    },
  ),
)
