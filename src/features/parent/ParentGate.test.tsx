import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_FAILS, OPEN_LOCK, RESET_WAIT_MS } from '../../lib/parentLock'
import { PARENT_LOCK_KEY, useParentLock } from '../../store/parentLock'
import { ParentGate } from './ParentGate'
import { PinCard } from './PinCard'

type User = ReturnType<typeof userEvent.setup>
const PIN = '4821'

beforeEach(() => useParentLock.setState(OPEN_LOCK))

function renderGate() {
  const onPass = vi.fn()
  render(<ParentGate onBack={() => undefined} onPass={onPass} />)
  return onPass
}

async function solve(user: User) {
  const [a, b] = (screen.getByText('＝', { exact: false }).textContent ?? '').match(/\d+/g)?.map(Number) ?? [0, 0]
  await user.type(screen.getByRole('textbox', { name: '答え' }), `${a * b}{Enter}`)
}

async function choose(user: User, first: string, second = first) {
  await user.clear(screen.getByLabelText('新しい暗証番号'))
  await user.type(screen.getByLabelText('新しい暗証番号'), first)
  await user.clear(screen.getByLabelText('もう一度'))
  await user.type(screen.getByLabelText('もう一度'), `${second}{Enter}`)
}

const enter = (user: User, pin: string) => user.type(screen.getByLabelText('暗証番号'), `${pin}{Enter}`)

describe('保護者画面の入り口', () => {
  it('はじめては、計算の確認のあと 暗証番号を決めて 入る。端末に のこる', async () => {
    const user = userEvent.setup()
    const onPass = renderGate()
    expect(screen.queryByLabelText('新しい暗証番号')).not.toBeInTheDocument()
    await solve(user)
    await choose(user, PIN, '4822')
    expect(screen.getByRole('status')).toHaveTextContent('2つの番号が違います')
    await choose(user, '12')
    expect(screen.getByRole('status')).toHaveTextContent('4けたの数字')
    expect(onPass).not.toHaveBeenCalled()
    await choose(user, PIN)
    expect(onPass).toHaveBeenCalledOnce()
    expect(localStorage.getItem(PARENT_LOCK_KEY)).toContain(PIN)
  })

  it('決めたあとは 計算が出ず、暗証番号だけで ひらく', async () => {
    useParentLock.getState().setPin(PIN)
    const user = userEvent.setup()
    const onPass = renderGate()
    expect(screen.queryByText('＝', { exact: false })).not.toBeInTheDocument()
    await enter(user, '0000')
    expect(screen.getByRole('status')).toHaveTextContent(`あと${MAX_FAILS - 1}回`)
    expect(onPass).not.toHaveBeenCalled()
    await enter(user, PIN)
    expect(onPass).toHaveBeenCalledOnce()
  })

  it('つづけて まちがえると 入力できなくなり、開きなおしても そのまま', async () => {
    useParentLock.getState().setPin(PIN)
    const user = userEvent.setup()
    const { unmount } = render(<ParentGate onBack={() => undefined} onPass={() => undefined} />)
    for (let i = 0; i < MAX_FAILS; i++) await enter(user, '0000')
    expect(screen.getByLabelText('暗証番号')).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('あと5分')
    unmount()
    await useParentLock.persist.rehydrate()
    renderGate()
    expect(screen.getByLabelText('暗証番号')).toBeDisabled()
  })

  it('忘れたとき: 確認してから申しこみ、とりけせる。24時間たつと 決めなおせる', async () => {
    useParentLock.getState().setPin(PIN)
    const user = userEvent.setup()
    renderGate()
    await user.click(screen.getByRole('button', { name: '暗証番号を忘れた' }))
    expect(useParentLock.getState().resetAt).toBeNull()
    await user.click(screen.getByRole('button', { name: '24時間後に決めなおす' }))
    expect(useParentLock.getState().resetAt).not.toBeNull()
    expect(screen.getByText(/に、暗証番号を決めなおせます/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '取り消す' }))
    expect(useParentLock.getState().resetAt).toBeNull()

    act(() => useParentLock.getState().requestReset(Date.now() - RESET_WAIT_MS))
    await solve(user)
    await choose(user, '7302')
    expect(useParentLock.getState()).toMatchObject({ pin: '7302', resetAt: null })
  })

  it('こわれた保存データは 使わず、決めるところから', async () => {
    localStorage.setItem(PARENT_LOCK_KEY, JSON.stringify({ state: { pin: 'こわれた' }, version: 1 }))
    await useParentLock.persist.rehydrate()
    expect(useParentLock.getState()).toMatchObject(OPEN_LOCK)
  })

  it('設定から 番号を変えられる', async () => {
    useParentLock.getState().setPin(PIN)
    const user = userEvent.setup()
    render(<PinCard />)
    await user.click(screen.getByRole('button', { name: '番号を変える' }))
    await choose(user, '7302')
    expect(useParentLock.getState().pin).toBe('7302')
    expect(screen.getByRole('status')).toHaveTextContent('変えました')
  })
})
