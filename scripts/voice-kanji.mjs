// 漢字まじりの文を つくって、エンジンの読みが もとの ひらがなと 同じ物だけ voice-overrides.json に入れる。
//   node scripts/voice-kanji.mjs            検査して、合う物を上書きに入れる(すでにある上書きは かえない)
//   node scripts/voice-kanji.mjs --dry      検査だけ(書かない)
//   node scripts/voice-kanji.mjs --kana out.json   各クリップの読み(アクセントつき)を out.json に書く
// 材料: scripts/voice-kanji-words.json(字 → 語の表記)、voice-kanji-explain.json(字 → 説明の漢字まじりの文。
// 文末の「@」と、最後の語は、語の表記に置きかわる)、voice-kanji-fix.json(クリップID → 文。いちばん強い)、
// scripts/readings/*.json の cueVoice(手がかり の クリップ。例「病院の、いん。」)。
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { engineVersion, kanaOf, loadClips, loadOverrides, loadStyleId, queryFor, root, saveOverrides } from './voice-engine.mjs'
import { loadFolder } from './reading-data.mjs'
import { compareReading } from './voice-logic.mjs'

const readJson = (name) => {
  const path = join(root, 'scripts', name)
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
}

const skeleton = (text) => [...text].filter((c) => /[、。！？\s　]/.test(c)).join('')

/** 説明の文: 文末の @ を語に。@ が無く、最後の文が ひらがなの語そのままなら、語に置きかえる。 */
function explainText(clip, body, word, reading) {
  if (body.endsWith('@')) return `${body.slice(0, -1)}${word}。`
  const cut = body.slice(0, -1).lastIndexOf('。') + 1
  return body.slice(cut) === `${reading}。` ? `${body.slice(0, cut)}${word}。` : body
}

function candidateFor(clip, ctx) {
  const fix = ctx.fix[clip.id]
  if (fix) return fix
  // 手がかり: 読みの データの 漢字まじりの文(空白は とる)
  if (clip.kind === 'cue') {
    const cueVoice = ctx.readings.get(clip.char)?.cueVoice
    return typeof cueVoice === 'string' ? cueVoice.replace(/[\s　]+/g, '') : undefined
  }
  const word = ctx.words[clip.char]
  if (!word) return undefined
  const reading = ctx.narration[clip.char].word
  if (clip.kind === 'word') return `${word}。`
  if (clip.kind === 'goal') return clip.text.replace(/^[^を]+を/, `${word}を`)
  const body = ctx.explain[clip.char]
  return body ? explainText(clip, body, word, reading) : undefined
}

/**
 * ためす 文の 候補(よい順)。説明の文は、さいごの 語(1字だけの 漢字)が 読みまちがえ られやすいので、
 * 合わなければ、さいごの 語だけ ひらがなに した文も ためす(のこりの 漢字で、アクセントが よくなる)。
 */
function candidatesFor(clip, ctx) {
  const first = candidateFor(clip, ctx)
  if (!first || ctx.fix[clip.id] || clip.kind !== 'explain') return first ? [first] : []
  const body = ctx.explain[clip.char]
  const reading = ctx.narration[clip.char].word
  const kanaEnd = body?.endsWith('@') ? `${body.slice(0, -1)}${reading}。` : undefined
  return kanaEnd && kanaEnd !== first ? [first, kanaEnd] : [first]
}

async function main() {
  const dry = process.argv.includes('--dry')
  const kanaOut = process.argv.includes('--kana') ? process.argv[process.argv.indexOf('--kana') + 1] : undefined
  if (!(await engineVersion())) throw new Error('AivisSpeech に つながりません')
  const styleId = loadStyleId()
  const clips = loadClips()
  const overrides = loadOverrides(clips)
  const ctx = {
    words: readJson('voice-kanji-words.json'),
    explain: readJson('voice-kanji-explain.json'),
    fix: readJson('voice-kanji-fix.json'),
    narration: readJson('../src/data/narration.json'),
    readings: loadFolder(join(root, 'scripts', 'readings')),
  }
  const accepted = {}
  const kanas = {}
  const failed = []
  let same = 0
  for (const clip of clips) {
    if (overrides.clips[clip.id]) continue
    const values = candidatesFor(clip, ctx)
    if (values.length === 0) { failed.push([clip.id, clip.text, '(候補なし)', '', '']); continue }
    if (values[0] === clip.text) { same += 1; continue }
    let failure
    for (const value of values) {
      if (skeleton(value) !== skeleton(clip.text)) { failure ??= [clip.id, clip.text, value, '', '区切りがちがう']; continue }
      const kana = kanaOf(await queryFor({ kind: 'text', value }, styleId))
      const result = compareReading(clip.text, kana)
      if (result.ok) {
        kanas[clip.id] = { text: value, kana }
        accepted[clip.id] = { kind: 'text', value }
        break
      }
      failure ??= [clip.id, clip.text, value, kana, `${result.expected} / ${result.actual}`]
    }
    if (!accepted[clip.id] && failure) failed.push(failure)
  }
  if (kanaOut) writeFileSync(kanaOut, JSON.stringify(kanas, null, 1))
  if (!dry) saveOverrides({ ...overrides, clips: { ...overrides.clips, ...accepted } })
  const count = (kind) => Object.keys(accepted).filter((id) => id.startsWith(`${kind}-`)).length
  process.stdout.write(`入れた: word ${count('word')} / cue ${count('cue')} / explain ${count('explain')} / goal ${count('goal')}、ひらがなのまま(同じ文) ${same}、合わない ${failed.length}\n`)
  for (const row of failed) process.stdout.write(`${row.join('\t')}\n`)
}

main().catch((error) => {
  process.stderr.write(`失敗しました: ${error.message}\n`)
  process.exitCode = 1
})
