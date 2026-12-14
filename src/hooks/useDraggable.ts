import { useCallback, useRef, useState } from 'react'

export interface Position {
  x: number
  y: number
}

/**
 * Pointer-based drag for desk cards. Deliberately simple (no physics/inertia) —
 * grabs the pointer on mousedown, follows it until mouseup, clamps nothing.
 */
export function useDraggable(initial: Position) {
  const [position, setPosition] = useState<Position>(initial)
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

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState.current) return
    setPosition({
      x: e.clientX - dragState.current.offsetX,
      y: e.clientY - dragState.current.offsetY,
    })
  }, [])

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    }
    dragState.current = null
    setIsDragging(false)
  }, [])

  return { position, isDragging, onPointerDown, onPointerMove, onPointerUp }
}
