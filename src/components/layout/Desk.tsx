import { useState, type ReactNode } from 'react'

interface DeskProps {
  children: (bringToFront: (id: string) => number, zIndexOf: (id: string) => number) => ReactNode
}

/**
 * Owns z-index stacking order for all draggable cards on the desk. Cards call
 * bringToFront(id) on pointer-down to "pick up" that document on top of the pile.
 */
export function Desk({ children }: DeskProps) {
  const [order, setOrder] = useState<string[]>([])

  const bringToFront = (id: string) => {
    setOrder((prev) => [...prev.filter((x) => x !== id), id])
    return order.length
  }

  const zIndexOf = (id: string) => {
    const idx = order.indexOf(id)
    return idx === -1 ? 1 : idx + 1
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-desk-bg bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.04),_transparent_60%)]">
      {children(bringToFront, zIndexOf)}
    </div>
  )
}
