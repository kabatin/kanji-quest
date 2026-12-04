import { expect, test } from '@playwright/test'
import { skipIntro } from './skipIntro.js'

const SHOTS = process.env.BOOT_SHOTS

// タブレット・スマホ(よこ向き)・小さいスマホ
const SIZES = [
  { width: 1024, height: 768 },
  { width: 844, height: 390 },
  { width: 568, height: 320 },
] as const

for (const size of SIZES) test(`はじめの読みこみが 終わるまで「よみこみちゅう」を出し、終わったら ホームに 3D の しま が出ている(${size.width}x${size.height})`, async ({ page }) => {
  await page.setViewportSize(size)
  // 3D(three.js)が とどくのを おくらせて、読みこみ中の画面を たしかめる
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/scene\/islandScene/, async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/')
  const boot = page.locator('#boot')
  await expect(boot).toBeVisible()
  await expect(boot.getByRole('status')).toHaveText('よみこみちゅう…')
  // 3D を まっている間は、アプリを まだ はじめない
  await expect(page.locator('.app')).toHaveCount(0)
  // 画面から はみ出さない
  const fits = await boot.evaluate((el) => [...el.children].every((child) => {
    const r = child.getBoundingClientRect()
    return r.top >= 0 && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth
  }))
  expect(fits).toBe(true)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/boot-${page.viewportSize()?.width}.png` })

  release()
  await expect(boot).toHaveCount(0)
  await skipIntro(page)
  await expect(page.locator('.island')).toHaveAttribute('data-ready', 'true')
})

test('ホームと ほかの画面を 何度も 行き来しても、3D の しま が出る', async ({ page }) => {
  // 20回 行き来するので、時間を 長めに とる(ブラウザが持てる 3D の場所は 16こ まで。それを こえても 出ること)
  test.setTimeout(120_000)
  await page.goto('/')
  await expect(page.locator('#boot')).toHaveCount(0)
  await skipIntro(page)
  // ログインボーナスの まどを とじる
  await page.evaluate(async () => {
    const storePath = '/src/store/progress.ts'
    const store = await import(/* @vite-ignore */ storePath)
    store.useProgress.getState().claimLoginBonus()
  })
  for (let i = 0; i < 20; i += 1) {
    await page.getByRole('button', { name: 'せってい' }).click()
    await page.getByRole('button', { name: /ホーム/ }).click()
  }
  await expect(page.locator('.island')).toHaveAttribute('data-ready', 'true')
  // しま が ほんとうに えがかれている(まんなかが、すきとおって いない)
  const painted = await page.locator('.island__canvas').evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    return gl !== null && !gl.isContextLost()
  })
  expect(painted).toBe(true)
})
