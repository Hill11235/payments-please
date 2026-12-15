import { useEffect } from 'react'
import type { StampType } from '../../game/types'

interface StampOverlayProps {
  stamp: StampType
  onDone: () => void
}

const STAMP_COLOR: Record<StampType, string> = {
  ALLOW: 'text-stamp-allow',
  PREVENT: 'text-stamp-prevent',
}

const STAMP_TEXT: Record<StampType, string> = {
  ALLOW: 'ALLOWED',
  PREVENT: 'PREVENTED',
}

export function StampOverlay({ stamp, onDone }: StampOverlayProps) {
  useEffect(() => {
    const timeout = setTimeout(onDone, 325)
    return () => clearTimeout(timeout)
  }, [onDone])

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div
        className={`stamp-impression animate-stamp-slam font-pixel text-6xl font-bold tracking-widest ${STAMP_COLOR[stamp]}`}
      >
        <span className="stamp-impression__text">{STAMP_TEXT[stamp]}</span>
      </div>
    </div>
  )
}
