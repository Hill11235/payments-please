import type { ReactNode } from 'react'
import { useDraggable, type Position } from '../../hooks/useDraggable'

interface DraggableCardProps {
  title: string
  position: Position
  onPositionChange: (position: Position) => void
  zIndex: number
  onFocus: () => void
  width?: number
  children: ReactNode
  accent?: 'paper' | 'terminal'
  dropIn?: boolean
}

export function DraggableCard({
  title,
  position,
  onPositionChange,
  zIndex,
  onFocus,
  width = 320,
  children,
  accent = 'paper',
  dropIn = false,
}: DraggableCardProps) {
  const { isDragging, onPointerDown, onPointerMove, onPointerUp } = useDraggable(position, onPositionChange)

  const isTerminal = accent === 'terminal'

  return (
    <div
      className={`absolute select-none rounded-sm shadow-2xl ${isDragging ? 'shadow-amber-900/50' : ''} ${dropIn ? 'animate-card-drop' : ''} ${
        isTerminal
          ? 'border border-terminal-green/40 bg-desk-bg-light text-terminal-green'
          : 'border border-paper-dark bg-paper text-ink'
      }`}
      style={{
        left: position.x,
        top: position.y,
        width,
        zIndex,
        boxShadow: isDragging
          ? '0 18px 30px rgba(0,0,0,0.55)'
          : '0 8px 16px rgba(0,0,0,0.4)',
      }}
      onPointerDown={onFocus}
    >
      <div
        className={`flex cursor-grab items-center justify-between px-3 py-1.5 font-pixel text-lg tracking-wide active:cursor-grabbing ${
          isTerminal ? 'bg-black/40 text-terminal-green' : 'bg-paper-dark text-ink'
        }`}
        onPointerDown={(e) => {
          onFocus()
          onPointerDown(e)
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <span>{title}</span>
        <span className="text-xs opacity-50">::</span>
      </div>
      <div className="p-3 text-sm">{children}</div>
    </div>
  )
}
