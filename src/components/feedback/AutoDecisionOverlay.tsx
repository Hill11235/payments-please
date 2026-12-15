import { useEffect, useRef } from 'react'
import type { StampType } from '../../game/types'

interface AutoDecisionOverlayProps {
  stamp: StampType
  customerName: string
  orderId: string
  onDone: () => void
}

const STAMP_COLOR: Record<StampType, string> = {
  ALLOW: 'border-stamp-allow text-stamp-allow',
  PREVENT: 'border-stamp-prevent text-stamp-prevent',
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
        <div
          className={`animate-stamp-slam font-pixel rounded border-8 px-10 py-4 text-5xl font-bold tracking-widest ${STAMP_COLOR[stamp]}`}
          style={{ background: 'rgba(0,0,0,0.05)' }}
        >
          {STAMP_TEXT[stamp]}
        </div>
      </div>
    </div>
  )
}
