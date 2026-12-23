import { expect, test, type Page } from '@playwright/test'
import { auditLayout, formatIssues } from './layoutAudit.js'
import { openApp, SIZES } from './auditSetup.js'
import { passParentGate } from './parentGate.js'
import { writeStrokes } from './learnFlow.js'

// 主要な画面で「文字の はみ出し」「部品の かさなり」「画面の外」「キツキツ」が 0件であること。
// 中身が いちばん長くなる記録(なまえ8もじ・コイン 99999・レベル 80・れんぞく 365・1026字)で見る。
async function clean(page: Page, label: string): Promise<void> {
  expect(formatIssues(await auditLayout(page)), label).toEqual([])
}

for (const [name, size] of [['スマホ 844x390', SIZES.phone], ['iPad 1024x768', SIZES.tablet]] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width: size.width, height: size.height }, isMobile: 'isMobile' in size, hasTouch: true })
    test.describe.configure({ timeout: 60_000 })

    test('ホーム・地図', async ({ page }) => {
      await openApp(page, 'rich')
      await page.waitForTimeout(2000)
      await clean(page, 'ホーム')
      await page.getByRole('button', { name: 'ぼうけん' }).first().click()
      await page.waitForTimeout(1200)
      await clean(page, '地図')
    })

    // 学年は 6つ。上の帯(もどる・題・学年タブ・数・コイン)が 1行に 収まること
    test('ずかん(6学年の タブ)・パーツ', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: /ずかん/ }).first().click()
      for (const grade of [1, 6]) {
        await page.getByRole('tab', { name: `${grade}年生` }).click()
        await page.waitForTimeout(900)
        await clean(page, `ずかん ${grade}ねんせい`)
      }
      const bar = await page.locator('.bar').boundingBox()
      const title = await page.locator('.bar__title').boundingBox()
      expect(title && title.height < (bar?.height ?? 0), '題が 折り返していない').toBe(true)
      await page.getByRole('button', { name: '← ホーム' }).click()
      await page.getByRole('button', { name: /パーツ/ }).first().click()
      await page.waitForTimeout(900)
      await clean(page, 'パーツ')
    })

    test('きせかえ 4つのタブ', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: /きせかえ/ }).click()
      for (const tab of ['ぼうし', 'かざり', '空', 'カード']) {
        await page.getByRole('tab', { name: tab }).click()
        await page.waitForTimeout(400)
        await clean(page, `きせかえ ${tab}`)
      }
    })

    test('せってい・保護者の画面', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: '設定' }).click()
      await page.waitForTimeout(600)
      await clean(page, 'せってい')
      await page.getByRole('button', { name: /おうちの 方へ/ }).click()
      await clean(page, '保護者 入り口')
      await passParentGate(page)
      await page.waitForTimeout(1200)
      await clean(page, '保護者 学習のようす')
      for (const tab of ['宿題の字', '設定']) {
        await page.getByRole('tab', { name: tab }).click()
        await page.waitForTimeout(800)
        await clean(page, `保護者 ${tab}`)
      }
      await page.getByRole('button', { name: '番号を変える' }).click()
      await clean(page, '保護者 番号を変える')
      // 入り口に もどって、いちばん 文が長い ところ(まちがえた あと・忘れた の申しこみ中)
      await page.getByRole('button', { name: '← もどる' }).click()
      await page.getByRole('button', { name: /おうちの 方へ/ }).click()
      for (let i = 0; i < 5; i += 1) {
        await page.getByLabel('暗証番号').fill('0000')
        await page.getByRole('button', { name: 'ひらく' }).click()
      }
      await expect(page.getByLabel('暗証番号')).toBeDisabled()
      await page.getByRole('button', { name: '暗証番号を忘れた' }).click()
      await clean(page, '保護者 忘れたとき')
      await page.getByRole('button', { name: '24時間後に決めなおす' }).click()
      await clean(page, '保護者 申しこみ中')
      await expect(page.getByRole('button', { name: '取り消す' })).toBeInViewport({ ratio: 1 })
    })

    test('書き取り・結果', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: /ずかん/ }).first().click()
      await page.locator('.zukan-card[aria-label^="日 "]').first().click()
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.kaku__svg').waitFor()
      await page.waitForTimeout(800)
      await clean(page, '書き取り')
      await writeStrokes(page, '日')
      // 書きおえると 2秒で 結果に うつる。「くらべる」を おすと「つぎへ」まで 止まるので、その画面を 点検してから 進む
      // (うつる とちゅうで 点検が走ると、結果が ばらつく)
      await page.getByRole('button', { name: /比べる|くらべる/ }).click()
      await clean(page, 'くらべる')
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.result').waitFor()
      await clean(page, '学ぶの結果')
    })

    test('ボスのたたかい', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: 'ぼうけん' }).first().click()
      await page.getByRole('button', { name: /中ボス/ }).click()
      await page.waitForTimeout(900)
      await clean(page, 'ボス 導入')
      await page.getByRole('button', { name: /戦う！|たたかう！/ }).click()
      await page.locator('.boss-run').waitFor()
      await page.waitForTimeout(900)
      await clean(page, 'ボス たたかい')
    })
  })
}

// 4年生は 202字なので、さいごの 2ステージ(127・128)だけ 6字に なる。地図と ステージの画面に 収まること
for (const [name, size] of [['スマホ 844x390', SIZES.phone], ['小さい スマホ 568x320', SIZES.phoneSmall], ['iPad 1024x768', SIZES.tablet]] as const) {
  test.describe(`6字の ステージ ${name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, isMobile: 'isMobile' in size, hasTouch: true })
    test.describe.configure({ timeout: 60_000 })

    test('4年生の さいごの エリアの 地図と、6字の ステージ', async ({ page }) => {
      await openApp(page, 'rich')
      await page.getByRole('button', { name: 'ぼうけん' }).first().click()
      const next = page.getByRole('button', { name: '次の エリア' })
      const target = page.getByRole('button', { name: /^ステージ 128/ })
      for (let i = 0; i < 30 && (await target.count()) === 0; i += 1) await next.click()
      await page.waitForTimeout(1200)
      await clean(page, '4年生の さいごの エリアの 地図')
      await target.click()
      await expect(page.locator('.stage-card')).toHaveCount(6)
      await page.waitForTimeout(800)
      await clean(page, '6字の ステージ')
    })
  })
}
