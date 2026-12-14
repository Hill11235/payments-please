import type { StampType } from '../../game/types'

interface StampBarProps {
  availableStamps: StampType[]
  onStamp: (stamp: StampType) => void
  disabled?: boolean
}

const STAMP_STYLES: Record<StampType, string> = {
  ALLOW: 'bg-stamp-allow/90 hover:bg-stamp-allow border-stamp-allow text-paper',
  PREVENT: 'bg-stamp-prevent/90 hover:bg-stamp-prevent border-stamp-prevent text-paper',
  SEND_3DS: 'bg-stamp-3ds/90 hover:bg-stamp-3ds border-stamp-3ds text-paper',
}

const STAMP_LABELS: Record<StampType, string> = {
  ALLOW: 'ALLOW',
  PREVENT: 'PREVENT',
  SEND_3DS: 'SEND 3DS',
}

export function StampBar({ availableStamps, onStamp, disabled }: StampBarProps) {
  return (
    <div className="flex gap-3">
      {availableStamps.map((stamp) => (
        <button
          key={stamp}
          disabled={disabled}
          onClick={() => onStamp(stamp)}
          className={`font-pixel rounded-sm border-2 px-5 py-2.5 text-xl tracking-widest shadow-lg transition active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 ${STAMP_STYLES[stamp]}`}
        >
          {STAMP_LABELS[stamp]}
        </button>
      ))}
    </div>
  )
}
