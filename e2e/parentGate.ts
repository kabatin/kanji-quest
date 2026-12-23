import type { Page } from '@playwright/test'

export const PIN = '4821'

/** 保護者画面の入り口を とおる(はじめて: 計算の確認 → 暗証番号を決める)。 */
export async function passParentGate(page: Page): Promise<void> {
  const question = (await page.locator('.parent-gate__question span').first().innerText()).match(/(\d+)\s*×\s*(\d+)/)
  await page.getByLabel('答え').fill(String(Number(question?.[1]) * Number(question?.[2])))
  await page.getByRole('button', { name: 'つぎへ' }).click()
  await page.getByLabel('新しい暗証番号').fill(PIN)
  await page.getByLabel('もう一度').fill(PIN)
  await page.getByRole('button', { name: '決めて ひらく' }).click()
}
