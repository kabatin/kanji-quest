/** アプリを はじめる前に すませておく 読みこみ 1つ分。 */
export type BootTask = {
  readonly name: string
  readonly run: () => Promise<unknown>
  /** これより長く かかったら、またずに 先へ すすむ(電波が わるくても、ずっと とまらないように) */
  readonly timeoutMs: number
}

export type BootReport = {
  /** 読みこめなかった・間に合わなかった ものの名前(なくても あそべる。3D は 絵の森に、文字は 端末の文字になる) */
  readonly failed: readonly string[]
}

export type BootProgress = (done: number, total: number) => void

class BootTimeout extends Error {}

function withTimeout(task: BootTask): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new BootTimeout(`${task.name}: ${task.timeoutMs}ms たっても 終わりません`)), task.timeoutMs)
    task
      .run()
      .then(resolve, reject)
      .finally(() => clearTimeout(timer))
  })
}

/**
 * はじめの読みこみを まとめて行う。ぜんぶ 終わる(か、あきらめる)まで まつ。
 * 1つ 終わるたびに onProgress で知らせる。失敗しても とまらず、名前を failed に入れて返す。
 */
export async function runBoot(tasks: readonly BootTask[], onProgress?: BootProgress): Promise<BootReport> {
  let done = 0
  onProgress?.(0, tasks.length)
  const results = await Promise.all(
    tasks.map(async (task) => {
      const ok = await withTimeout(task).then(
        () => true,
        (error: unknown) => {
          console.warn(`はじめの読みこみが できませんでした: ${task.name}`, error)
          return false
        },
      )
      done += 1
      onProgress?.(done, tasks.length)
      return { name: task.name, ok }
    }),
  )
  return { failed: results.filter((result) => !result.ok).map((result) => result.name) }
}
