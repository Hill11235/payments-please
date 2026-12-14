import { useEffect } from 'react'
import type { StampType } from '../../game/types'

interface StampOverlayProps {
  stamp: StampType
  onDone: () => void
}

const STAMP_COLOR: Record<StampType, string> = {
  ALLOW: 'border-stamp-allow text-stamp-allow',
  PREVENT: 'border-stamp-prevent text-stamp-prevent',
  SEND_3DS: 'border-stamp-3ds text-stamp-3ds',
}

const STAMP_TEXT: Record<StampType, string> = {
  ALLOW: 'ALLOWED',
  PREVENT: 'PREVENTED',
  SEND_3DS: '3DS SENT',
}

export function StampOverlay({ stamp, onDone }: StampOverlayProps) {
  useEffect(() => {
    const timeout = setTimeout(onDone, 325)
    return () => clearTimeout(timeout)
  }, [onDone])

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center">
      <div
        className={`animate-stamp-slam font-pixel rounded border-8 px-10 py-4 text-6xl font-bold tracking-widest ${STAMP_COLOR[stamp]}`}
        style={{ background: 'rgba(0,0,0,0.05)' }}
      >
        {STAMP_TEXT[stamp]}
      </div>
    </div>
  )
}
