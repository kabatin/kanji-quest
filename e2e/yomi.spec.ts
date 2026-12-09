import { expect, test, type Page } from '@playwright/test'
import { openApp, SIZES } from './auditSetup.js'
import { auditLayout, formatIssues } from './layoutAudit.js'
import { solveBoss, writeStrokes } from './learnFlow.js'

// お題の 読み(音・訓 と ことばの 手がかり)と、字ごとの 部位の名前 が、いちばん長い ときでも
// 重ならず・はみ出さずに 収まるか。2とおりで 見る:
// - 本物の データ(scripts/readings)で いちばん 長い 読みの字・いちばん 長い 手がかり の字
// - きまりの 上限(音3つ×3字・訓3つ×5字、手がかり 16字)の ためしの 読みを ブラウザの 中の データに 入れたもの

const BOSS_QUESTIONS = 15

/**
 * 全部の字に ためしの 読みを 入れる。字ごとに ちがう 読みにして、同じ読みの字が ふえないように する。
 * longest = いちばん はばを とる(音3つ・訓3つ)、short = いちばん 高さを とる(読みが みじかく 大きな 字 + 手がかり 16字)
 */
async function useReadings(page: Page, variant: 'longest' | 'short'): Promise<void> {
  await page.evaluate(async (mode) => {
    const kanjiPath = '/src/data/kanji.ts'
    const areasPath = '/src/data/areas.ts'
    const { KANJI } = await import(/* @vite-ignore */ kanjiPath)
    const { AREAS } = await import(/* @vite-ignore */ areasPath)
    const ON = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ'
    const KUN = 'あいうえおかきくけこさしすせそたちつてとなにぬねの'
    type Mutable = { char: string; yomi: string; on: string[]; kun: string[]; cue: string; steps: unknown[]; partNames?: Record<string, unknown> }
    ;(KANJI as Mutable[]).forEach((k, i) => {
      const [a, b] = [i % ON.length, Math.floor(i / ON.length) % ON.length]
      k.on = mode === 'longest' ? ['ン', 'ツ', 'ク'].map((tail) => `${ON[a]}${ON[b]}${tail}`) : [`${ON[a]}${ON[b]}`]
      k.kun = mode === 'longest' ? ['まれる', 'たらす', 'こなう'].map((tail) => `${KUN[a]}${KUN[b]}${tail}`) : [`${KUN[a]}${KUN[b]}む`]
      k.cue = `${'な'.repeat(Math.max(1, 16 - 3 - k.yomi.length))} の ${k.yomi}`
    })
    // 部位の名前の 上書き(いちばん長い 名前)
    const iku = (KANJI as Mutable[]).find((k) => k.char === '育')
    if (iku) iku.partNames = { 月: { label: 'からだのぶぶん', kind: 'imi', icon: '🫀' } }
    // ボスの 字を、部位に 分けられる字 だけに する(えらぶ問題の 4種類 = 絵・パーツ・つくり・なりたち が かならず 出る)
    const compound = (KANJI as Mutable[]).filter((k) => k.steps.length > 0).slice(0, 20).map((k) => k.char)
    for (const area of AREAS as { bosses: { kanji: string[] }[] }[]) for (const boss of area.bosses) boss.kanji.splice(0, boss.kanji.length, ...compound)
  }, variant)
}

/**
 * 本物の データから、部位に 分けられる字のうち いちばん 長い 読みの行(wide)・いちばん 長い 手がかり(tall)の 字を さがし、
 * ボスの 字を その1字だけに する(同じ字が くりかえし 出て、えらぶ問題の 4種類 が かならず その字で 出る)。
 */
async function useRealLongest(page: Page, which: 'wide' | 'tall'): Promise<{ char: string; line: string; cue: string }> {
  return page.evaluate(async (mode) => {
    const kanjiPath = '/src/data/kanji.ts'
    const areasPath = '/src/data/areas.ts'
    const { KANJI } = await import(/* @vite-ignore */ kanjiPath)
    const { AREAS } = await import(/* @vite-ignore */ areasPath)
    type Entry = { char: string; on: string[]; kun: string[]; cue: string; steps: unknown[] }
    const line = (k: Entry) => [...k.on, ...k.kun].join('・')
    const size = (k: Entry) => (mode === 'wide' ? line(k).length : [...k.cue].length)
    const pick = (KANJI as Entry[]).filter((k) => k.steps.length > 0).reduce((a, b) => (size(b) > size(a) ? b : a))
    for (const area of AREAS as { bosses: { kanji: string[] }[] }[]) for (const boss of area.bosses) boss.kanji.splice(0, boss.kanji.length, pick.char)
    return { char: pick.char, line: line(pick), cue: pick.cue }
  }, which)
}

async function clean(page: Page, label: string, root?: string): Promise<void> {
  expect(formatIssues(await auditLayout(page, root ? { root } : {})), label).toEqual([])
}

/** 問題の 種類ごとの 入れ物 */
const QUESTION_ROOT: Record<string, string> = { erabi: '.erabi', parts: '.parts-pick', kumi: '.kumi', write: '.kaku' }

/**
 * ボスの 問題の ところ(お題・選択肢・書く ところ)を 点検し、上の帯と 重ならず 画面の中に あることを たしかめる。
 * 上の帯(HP など)は この変更で かわらないので、帯の 中は layout.spec.ts に まかせる。
 */
async function cleanQuestion(page: Page, type: string, label: string): Promise<void> {
  const root = QUESTION_ROOT[type] ?? '.boss-run'
  await clean(page, label, root)
  const bar = await page.locator('.boss-run__bar').boundingBox()
  const box = await page.locator(root).boundingBox()
  const view = await page.evaluate(() => ({ w: document.documentElement.clientWidth, h: document.documentElement.clientHeight }))
  if (!bar || !box) throw new Error(`${label}: 問題が 見えない`)
  expect(box.y, `${label}: 上の帯と 重ならない`).toBeGreaterThanOrEqual(bar.y + bar.height - 1)
  expect(box.y + box.height, `${label}: 画面の中`).toBeLessThanOrEqual(view.h + 1)
  expect(box.x + box.width, `${label}: 画面の中`).toBeLessThanOrEqual(view.w + 1)
}

/**
 * ボスを はじめて、1〜6問目(えらぶ 5問 と 見て書く 1問目)を 1問ずつ 点検しては とく。
 * readings = 読みの お題に 出るはずの 読みの行(文字列 か 形)
 */
async function walkBoss(page: Page, readings: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: 'ぼうけん' }).first().click()
  await page.getByRole('button', { name: /中ボス/ }).click()
  await page.getByRole('button', { name: /戦う！|たたかう！/ }).click()
  const seen = new Set<string>()
  for (let i = 0; i < 6; i += 1) {
    await expect(page.locator('.bar__step')).toHaveText(`${i + 1} / ${BOSS_QUESTIONS}`)
    const type = (await page.locator('.boss-run').getAttribute('data-type')) ?? ''
    const clue = type === 'erabi' ? await page.locator('.erabi').getAttribute('data-clue') : null
    const kind = clue ? `${type}:${clue}` : type
    if (type === 'write') await page.locator('.kaku__goal').waitFor()
    await cleanQuestion(page, type, `ボス ${i + 1}問目 ${kind}`)
    seen.add(kind)
    // 読みの お題が 出ている 問題は、手がかり まで 出ているか
    if (kind === 'erabi:picture' || kind === 'parts' || kind === 'write') {
      await expect(page.locator('.yomi-clue__readings').first()).toHaveText(readings)
      await expect(page.locator('.yomi-clue__cue').first()).toBeVisible()
    }
    if (type === 'write') break
    await solveBoss(page)
  }
  expect([...seen]).toEqual(expect.arrayContaining(['erabi:picture', 'parts', 'write']))
}

for (const [name, size] of [
  ['iPad 1024x768', SIZES.tablet],
  ['スマホ 844x390', SIZES.phone],
  ['小さい スマホ 568x320', SIZES.phoneSmall],
] as const) {
  test.describe(name, () => {
    test.use({ viewport: { width: size.width, height: size.height }, isMobile: 'isMobile' in size, hasTouch: true })
    test.describe.configure({ timeout: 90_000 })

    // 本物の データ: wide = 読みの行が いちばん 長い字、tall = 手がかり が いちばん 長い字
    for (const which of ['wide', 'tall'] as const) {
      test(`本物の データ: ボスの お題は、いちばん 長い ${which === 'wide' ? '読み' : '手がかり'} の字でも 収まる`, async ({ page }) => {
        await openApp(page, 'rich')
        const { line } = await useRealLongest(page, which)
        await walkBoss(page, line)
      })
    }

    // ためしの 読み: longest = はばが いちばん ひろい、short = 高さが いちばん 高い
    for (const variant of ['longest', 'short'] as const) {
      test(`きまりの 上限: ボスの お題(えらぶ・パーツえらび・書く)は、読みと 手がかり が 長くても 収まる(${variant})`, async ({ page }) => {
        await openApp(page, 'rich')
        await useReadings(page, variant)
        await walkBoss(page, variant === 'longest' ? /^.{3}・.{3}・.{3}・.{5}・.{5}・.{5}$/ : /^.{2}・.{3}$/)
      })
    }

    test('本物の データ: 学びおえた画面に、いちばん 長い 読みの行が 収まる', async ({ page }) => {
      await openApp(page, 'rich')
      const { line } = await useRealLongest(page, 'wide')
      // 書き取りが みじかい 日 に、いちばん 長い 読み を うつして 結果を 出す
      await page.evaluate(async (text) => {
        const kanjiPath = '/src/data/kanji.ts'
        const { getKanji } = await import(/* @vite-ignore */ kanjiPath)
        const [on, kun] = [text.split('・').filter((r: string) => /^[ァ-ヺー]+$/.test(r)), text.split('・').filter((r: string) => !/^[ァ-ヺー]+$/.test(r))]
        Object.assign(getKanji('日'), { on, kun })
      }, line)
      await page.getByRole('button', { name: /ずかん/ }).first().click()
      await page.locator('.zukan-card[aria-label^="日 "]').first().click()
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.kaku__svg').waitFor()
      await writeStrokes(page, '日')
      await page.getByRole('button', { name: /比べる|くらべる/ }).click()
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.result').waitFor()
      await expect(page.locator('.result__readings')).toHaveText(line)
      await clean(page, '学ぶの結果(本物の データ)')
    })

    test('きまりの 上限: 学びおえた画面: 音・訓 が いちばん長くても 収まる', async ({ page }) => {
      await openApp(page, 'rich')
      await useReadings(page, 'longest')
      await page.getByRole('button', { name: /ずかん/ }).first().click()
      await page.locator('.zukan-card[aria-label^="日 "]').first().click()
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.kaku__svg').waitFor()
      await writeStrokes(page, '日')
      await page.getByRole('button', { name: /比べる|くらべる/ }).click()
      await page.getByRole('button', { name: /次へ|つぎへ/ }).click()
      await page.locator('.result').waitFor()
      await expect(page.locator('.result__readings')).toBeVisible()
      await clean(page, '学ぶの結果')
    })

    test('パーツずかん: その字での 名前を そえた字が あっても 収まる', async ({ page }) => {
      await openApp(page, 'rich')
      // 月 の なかまを 1字(朝)だけ まだ に して、コンプリート まえ に する
      // (コンプリートの ボタン・「済」の しるし は この変更と べつ。小さい スマホでは もとから きゅうくつ)。
      // 本物の データの 上書き(勝・有 など)に くわえて、育 の 月 を いちばん 長い 名前に する
      await page.evaluate(async () => {
        const storePath = '/src/store/progress.ts'
        const kanjiPath = '/src/data/kanji.ts'
        const { useProgress } = await import(/* @vite-ignore */ storePath)
        const { getKanji } = await import(/* @vite-ignore */ kanjiPath)
        useProgress.setState({ learned: useProgress.getState().learned.filter((c: string) => c !== '朝') })
        Object.assign(getKanji('育'), { partNames: { 月: { label: 'からだのぶぶん', kind: 'imi', icon: '🫀' } } })
      })
      await page.getByRole('button', { name: /パーツ/ }).first().click()
      await page.getByRole('button', { name: /^つき の パーツ/ }).click()
      await expect(page.getByRole('button', { name: /^育 / }).locator('.parts-user__as')).toHaveText('からだのぶぶん')
      // パーツの 一覧(左)は スクロールする 入れ物なので、右の なかまの 字の ところを 見る
      await clean(page, 'パーツずかん 月', '.parts__detail')
    })
  })
}
