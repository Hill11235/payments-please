import { useCallback, useRef, useState } from 'react'

export interface Position {
  x: number
  y: number
}

/**
 * Pointer-based drag for desk cards. Position is controlled by the caller
 * (so it can persist across remounts, e.g. when a card re-drops for a new
 * order) — this hook only tracks the drag gesture itself.
 */
export function useDraggable(position: Position, onPositionChange: (position: Position) => void) {
  const dragState = useRef<{ offsetX: number; offsetY: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      dragState.current = {
        offsetX: e.clientX - position.x,
        offsetY: e.clientY - position.y,
      }
      setIsDragging(true)
    },
    [position.x, position.y],
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragState.current) return
      onPositionChange({
        x: e.clientX - dragState.current.offsetX,
        y: e.clientY - dragState.current.offsetY,
      })
    },
    [onPositionChange],
  )

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    }
    dragState.current = null
    setIsDragging(false)
  }, [])

  return { isDragging, onPointerDown, onPointerMove, onPointerUp }
}
