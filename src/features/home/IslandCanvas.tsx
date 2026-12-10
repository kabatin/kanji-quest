import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { canUseWebGL } from '../../lib/webgl'
import { ForestScene } from './ForestScene'
import type { DecoDrop, IslandScene, IslandState } from './scene/islandScene'

type Props = IslandState & {
  /** すみまる(しま)を さわったとき */
  readonly onPoke?: () => void
  /** もようがえ(かざり を指で うごかす)の間は true */
  readonly editing?: boolean
  /** 3D の しま が出せたか(出せない端末では、もようがえ は できない) */
  readonly onReady?: (ready: boolean) => void
  /** かざり を つかんだとき */
  readonly onGrab?: (name: string) => void
  /** かざり を置いたとき */
  readonly onPlace?: (drop: DecoDrop) => void
  /** もようがえ で えらんでいる かざり */
  readonly selected?: string | null
}

/** 3D の しま と、それを描く canvas。canvas は React の外で作り、ホームを はなれても とっておく */
type Island = { readonly canvas: HTMLCanvasElement; readonly scene: IslandScene; readonly reducedMotion: boolean }

/**
 * ホームを はなれている間 とっておく しま。
 * ホームに もどるたびに 3D を作りなおすと(3D の場所・色のつけかた・木や かざり を 1から 用意する)、
 * iPad では 何秒も かかり、その間 ボタンが きかない。とっておけば、もどったとき すぐ見せられる。
 */
let parked: Island | undefined

/** とっておいた しま が、いまも そのまま 使えるか(端末に 3D を止められた・「うごきを へらす」が かわった ときは 作りなおす)。 */
const usable = (island: Island | undefined): boolean => island !== undefined && !island.scene.isLost() && island.reducedMotion === prefersReducedMotion()

function takeParked(): Island | undefined {
  const island = parked
  parked = undefined
  if (!island || usable(island)) return island
  island.scene.dispose()
  return undefined
}

function park(island: Island): void {
  island.scene.pause()
  island.canvas.remove()
  // ホームは 1つだけなので、ふつうは 空。のこっていたら すてる
  parked?.scene.dispose()
  parked = island
}

/** 指の場所を、画面の まんなか が 0、はしが ±1 の数に直す(上が +1)。 */
function pointerSpot(event: PointerEvent<HTMLElement>): { readonly x: number; readonly y: number } | null {
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return null
  return { x: ((event.clientX - rect.left) / rect.width) * 2 - 1, y: -(((event.clientY - rect.top) / rect.height) * 2 - 1) }
}

/**
 * ホームの景色。空にうかぶ しま を 3D で描く。
 * 3D が使えない端末・読みこみ中は、絵(SVG)の森を代わりに見せる。
 */
export function IslandCanvas({ onPoke, editing = false, onReady, onGrab, onPlace, selected = null, ...state }: Props) {
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<IslandScene | null>(null)
  const stateRef = useRef<IslandState>(state)
  // とっておいた しま が あれば、はじめから 出せる(絵の森を 出さない)
  const [ready, setReady] = useState(() => usable(parked))
  const decoKey = `${state.decos.join()}|${JSON.stringify(state.decoSpots)}|${JSON.stringify(state.decoTurns)}`

  useEffect(() => {
    stateRef.current = state
  })

  // canvas を置くので、画面に出す前(layout)に やる
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || !canUseWebGL()) return
    let disposed = false
    let shown: Island | undefined
    let observer: ResizeObserver | undefined
    // 端末が 3D を止めたとき(メモリが足りない など)は、絵の森に もどす。もどってきたら、また しま を見せる
    const handleLost = () => setReady(false)
    const handleRestored = () => setReady(true)
    const show = (island: Island) => {
      shown = island
      const { canvas, scene } = island
      stage.appendChild(canvas)
      canvas.addEventListener('webglcontextlost', handleLost)
      canvas.addEventListener('webglcontextrestored', handleRestored)
      sceneRef.current = scene
      observer = new ResizeObserver(() => scene.resize(canvas.clientWidth, canvas.clientHeight))
      observer.observe(canvas)
      scene.resize(canvas.clientWidth, canvas.clientHeight)
      scene.update(stateRef.current)
      scene.resume()
      setReady(true)
    }
    const kept = takeParked()
    if (kept) show(kept)
    else
      // three.js は大きいので、アプリ本体とは 分けて読みこむ(はじめの「よみこみちゅう」の間に 読んである)
      import('./scene/islandScene')
        .then(({ createIslandScene }) => {
          if (disposed) return
          const canvas = document.createElement('canvas')
          canvas.className = 'island__canvas'
          canvas.setAttribute('aria-hidden', 'true')
          const reducedMotion = prefersReducedMotion()
          show({ canvas, scene: createIslandScene(canvas, stateRef.current, reducedMotion), reducedMotion })
        })
        .catch(() => {
          // 3D を用意できなかったときは、絵の森のままにする
          setReady(false)
        })
    return () => {
      disposed = true
      observer?.disconnect()
      sceneRef.current = null
      if (!shown) return
      shown.canvas.removeEventListener('webglcontextlost', handleLost)
      shown.canvas.removeEventListener('webglcontextrestored', handleRestored)
      park(shown)
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.update(stateRef.current)
  }, [ready, state.learnedCount, state.totalKanji, state.sky, state.mascotStage, state.hat, decoKey])

  useEffect(() => {
    onReady?.(ready)
  }, [ready, onReady])

  useEffect(() => {
    sceneRef.current?.setEditing(editing)
  }, [ready, editing])

  useEffect(() => {
    sceneRef.current?.select(editing ? selected : null)
  }, [ready, editing, selected])

  const handleDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!editing) {
      sceneRef.current?.poke()
      onPoke?.()
      return
    }
    const spot = pointerSpot(event)
    const name = spot ? sceneRef.current?.grab(spot.x, spot.y) : null
    if (!name) return
    // 指が しま の外に出ても、はなすまで つかんだままにする
    event.currentTarget.setPointerCapture?.(event.pointerId)
    onGrab?.(name)
  }

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const spot = pointerSpot(event)
    if (!spot) return
    if (editing) sceneRef.current?.drag(spot.x, spot.y)
    else sceneRef.current?.look(spot.x, -spot.y)
  }

  const handleUp = () => {
    if (!editing) return
    const drop = sceneRef.current?.drop()
    if (drop) onPlace?.(drop)
  }

  return (
    <div className="island" data-ready={ready} data-sky={state.sky} data-editing={editing}>
      {!ready && <ForestScene learnedCount={state.learnedCount} sky={state.sky} />}
      {/* 3D の canvas は ここに入る(React の外で作り、ホームを はなれても とっておく) */}
      <div ref={stageRef} className="island__stage" aria-hidden="true" onPointerMove={handleMove} onPointerDown={handleDown} onPointerUp={handleUp} onPointerCancel={handleUp} />
    </div>
  )
}
