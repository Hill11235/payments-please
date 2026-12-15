import { useEffect, useRef } from 'react'
import type { StampType } from '../../game/types'

interface AutoDecisionOverlayProps {
  stamp: StampType
  customerName: string
  orderId: string
  onDone: () => void
}

const STAMP_COLOR: Record<StampType, string> = {
  ALLOW: 'text-stamp-allow',
  PREVENT: 'text-stamp-prevent',
}

const STAMP_TEXT: Record<StampType, string> = {
  ALLOW: 'RAVELIN ALLOW',
  PREVENT: 'RAVELIN PREVENT',
}

const DISPLAY_MS = 850

export function AutoDecisionOverlay({ stamp, customerName, orderId, onDone }: AutoDecisionOverlayProps) {
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    const timeout = setTimeout(() => onDoneRef.current(), DISPLAY_MS)
    return () => clearTimeout(timeout)
    // Runs once per mounted order — the parent remounts this via `key` for each new order.
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-desk-bg/70">
      <div className="flex flex-col items-center gap-2">
        <span className="font-mono-term text-xs tracking-[0.3em] text-accent-blue-bright">
          AUTO-PILOT — {customerName} · {orderId}
        </span>
        <div className="rounded-lg border border-dashed border-accent-blue-bright/70 p-1.5">
          <div className={`stamp-impression animate-stamp-slam font-pixel text-5xl font-bold tracking-widest ${STAMP_COLOR[stamp]}`}>
            <span className="stamp-impression__text">{STAMP_TEXT[stamp]}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
