// 字ごとの「読み(音・訓)と ことばの 手がかり」と「部位の 名前の 上書き」を、手で書いた一覧から 読む部品。
// build-data.mjs と voice-kanji.mjs が使う(単体テストは scripts/reading-data.test.ts)。
//
// scripts/readings/*.json   … { "院": { "on": ["イン"], "kun": [], "cue": "びょういん の いん", "cueVoice": "病院の、いん。" } }
//   on = 音読み(カタカナ)、kun = 訓読み(ひらがな、送りがな まで)。それぞれ 3つまで。
//   cue = 手がかり(ひらがな・カタカナ・空白、16字まで。今の よみ で おわる)。cueVoice = 音声エンジンに わたす 漢字まじりの文。
// scripts/part-names/*.json … { "育": { "月": "からだ imi 🫀" } }(字 → その字の 部位 → PART_ROWS と 同じ「なまえ 種類 [絵]」)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const KATAKANA = /^[ァ-ヺー]+$/
const HIRAGANA = /^[ぁ-ゖー]+$/
const CUE_CHARS = /^[ぁ-ゖァ-ヺー ]+$/
const VOICE_CHARS = /^[ぁ-ゖァ-ヺー一-龠々、。！？]+$/
const MAX_READINGS = 3
export const CUE_MAX = 16

/** フォルダの *.json を全部読んで、1つの表(キー → 中身)にする。フォルダが なければ 空。 */
export function loadFolder(dir) {
  if (!existsSync(dir)) return new Map()
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
  return new Map(files.flatMap((file) => Object.entries(JSON.parse(readFileSync(join(dir, file), 'utf8')))))
}

/** カタカナを ひらがなに(同じ読みか くらべるため) */
export const toHiragana = (text) => text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

const isPlainObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * 手がかり の 音声の文(ひらがな)。空白を とって、さいごに 。を つける。
 * 漢字まじりの文(cueVoice)に「、」が あれば、さいごの ことば(よみ)の前に「、」を入れて 区切りを そろえる
 * (voice-kanji.mjs は 区切りが 同じ ときだけ 漢字まじりの文を 使うため)。cueVoice が なければ、「の」の あとで 区切る。
 */
export function cueSpeech(cue, cueVoice) {
  const words = cue.trim().split(/\s+/)
  if (words.length < 2) return `${words.join('')}。`
  const pause = typeof cueVoice === 'string' ? cueVoice.includes('、') : words[words.length - 2] === 'の'
  const head = words.slice(0, -1).join('')
  return pause ? `${head}、${words[words.length - 1]}。` : `${words.join('')}。`
}

/** 1字ぶんの 読みの データが 使えるか。使えないときは 理由を返す。 */
function readingProblem(entry, yomi) {
  if (!isPlainObject(entry)) return 'オブジェクトでない'
  const { on, kun, cue } = entry
  if (!Array.isArray(on) || !Array.isArray(kun)) return 'on と kun は 配列'
  if (on.length + kun.length === 0) return '読みが 1つも ない'
  if (on.length > MAX_READINGS || kun.length > MAX_READINGS) return `on・kun は それぞれ ${MAX_READINGS}つまで`
  const badOn = on.find((r) => typeof r !== 'string' || !KATAKANA.test(r))
  if (badOn !== undefined) return `on は カタカナ: ${badOn}`
  const badKun = kun.find((r) => typeof r !== 'string' || !HIRAGANA.test(r))
  if (badKun !== undefined) return `kun は ひらがな(送りがな まで つづけて書く): ${badKun}`
  if (![...on.map(toHiragana), ...kun].includes(yomi)) return `今の よみ「${yomi}」が on・kun に ない`
  if (typeof cue !== 'string' || !CUE_CHARS.test(normalizeCue(cue))) return 'cue は ひらがな・カタカナ と 空白 だけ'
  const text = normalizeCue(cue)
  if ([...text].length > CUE_MAX) return `cue は ${CUE_MAX}字まで(${[...text].length}字)`
  if (text.replaceAll(' ', '') === yomi) return 'cue が よみ だけ(ことば の 手がかりを つける)'
  if (!text.endsWith(yomi)) return `cue は よみ「${yomi}」で おわる`
  return null
}

/** 空白(全角も)を 半角1つに そろえ、前後の空白を とる */
const normalizeCue = (cue) => cue.replace(/[\s　]+/g, ' ').trim()

/** cueVoice(音声だけに 使う文)の まちがい。読みの データは そのまま 使う。 */
function cueVoiceProblem(cueVoice) {
  if (cueVoice === undefined) return null
  if (typeof cueVoice !== 'string' || !VOICE_CHARS.test(cueVoice)) return 'cueVoice は かな・漢字・、。！？ だけ'
  if (!cueVoice.endsWith('。')) return 'cueVoice は「。」で おわる'
  if ((cueVoice.match(/、/g) ?? []).length > 1) return 'cueVoice の「、」は 1つまで'
  return null
}

/**
 * 字ごとの 読み。データが ない・使えない字は、今の よみ だけ(on = []、kun = [よみ]、cue = よみ)にする。
 * 返す speech は、手がかり が ある字の 音声の文(narration.json の cue に入れる)。
 */
export function buildReadings(chars, yomiOf, source) {
  const known = new Set(chars)
  const problems = [...source.keys()].filter((char) => !known.has(char)).map((char) => `${char}: 収録していない字`)
  const voiceProblems = []
  const byChar = new Map()
  const speech = new Map()
  const missing = []
  for (const char of chars) {
    const yomi = yomiOf(char)
    const entry = source.get(char)
    const problem = entry === undefined ? null : readingProblem(entry, yomi)
    if (problem) problems.push(`${char}: ${problem}`)
    if (entry === undefined || problem) {
      byChar.set(char, { on: [], kun: [yomi], cue: yomi })
      missing.push(char)
      continue
    }
    const cue = normalizeCue(entry.cue)
    byChar.set(char, { on: [...entry.on], kun: [...entry.kun], cue })
    const voiceProblem = cueVoiceProblem(entry.cueVoice)
    if (voiceProblem) voiceProblems.push(`${char}: ${voiceProblem}`)
    speech.set(char, cueSpeech(cue, voiceProblem ? undefined : entry.cueVoice))
  }
  return { byChar, speech, missing, problems, voiceProblems }
}

/** 「なまえ 種類 [絵]」の 1行を 読む。こわれていれば 理由(文字列)を返す。 */
function parsePartName(row) {
  if (typeof row !== 'string') return 'なまえ 種類 [絵] の 文字列で 書く'
  const [label, kind, icon, extra] = row.trim().split(/\s+/)
  if (!label || extra !== undefined) return `「なまえ 種類 [絵]」で 書く: ${row}`
  if (!['imi', 'oto'].includes(kind)) return `種類は imi か oto: ${row}`
  if (kind === 'imi' && !icon) return `imi の 部位には 絵を つける: ${row}`
  return { label, kind, ...(icon ? { icon } : {}) }
}

/**
 * 字ごとの 部位の 名前の 上書き。kanjiParts = 字 → その字の 部位、parts = 部位ID → 部位。
 * もとの 部位と 名前・種類・絵が 同じ ものは つけない。こわれた 行は 理由を 出して すてる。
 */
export function buildPartNames(kanjiParts, parts, source) {
  const problems = []
  const byChar = new Map()
  for (const [char, rows] of source) {
    if (!kanjiParts.has(char)) {
      problems.push(`${char}: 収録していない字`)
      continue
    }
    if (!isPlainObject(rows)) {
      problems.push(`${char}: 部位 → 「なまえ 種類 [絵]」の オブジェクトで 書く`)
      continue
    }
    const own = kanjiParts.get(char)
    const names = {}
    for (const [id, row] of Object.entries(rows)) {
      if (!own.includes(id)) {
        problems.push(`${char}: 「${id}」は この字の 部位では ない(${own.join('・') || 'なし'})`)
        continue
      }
      const name = parsePartName(row)
      if (typeof name === 'string') {
        problems.push(`${char}: ${name}`)
        continue
      }
      const base = parts.get(id)
      const same = base && base.label === name.label && base.kind === name.kind && base.icon === name.icon
      if (!same) names[id] = name
    }
    if (Object.keys(names).length > 0) byChar.set(char, names)
  }
  return { byChar, problems }
}

/** その字の中の 部位(名前・種類・絵は 字ごとの 上書きが あれば そちら)。上書きに 絵が なければ 絵は なし。 */
export function partNameIn(parts, partNames, char, id) {
  const base = parts.get(id)
  const name = partNames.get(char)?.[id]
  if (!name) return base
  const { icon: _icon, ...rest } = base
  return { ...rest, label: name.label, kind: name.kind, ...(name.icon ? { icon: name.icon } : {}) }
}
