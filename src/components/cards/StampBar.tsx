import type { StampType } from '../../game/types'

interface StampBarProps {
  availableStamps: StampType[]
  onStamp: (stamp: StampType) => void
  disabled?: boolean
  showShortcutHints?: boolean
}

const STAMP_COLOR_CLASS: Record<StampType, string> = {
  ALLOW: 'border-stamp-allow text-stamp-allow',
  PREVENT: 'border-stamp-prevent text-stamp-prevent',
  SEND_3DS: 'border-stamp-3ds text-stamp-3ds',
}

const STAMP_LABELS: Record<StampType, string> = {
  ALLOW: 'ALLOW',
  PREVENT: 'PREVENT',
  SEND_3DS: 'SEND\n3DS',
}

const STAMP_ROTATION: Record<StampType, number> = {
  ALLOW: -5,
  PREVENT: 4,
  SEND_3DS: -3,
}

// Keyboard shortcuts (see ShiftScreen's KEY_TO_STAMP) — the matching letter in
// each label is underlined so the shortcut is discoverable at a glance.
const STAMP_SHORTCUT: Partial<Record<StampType, string>> = {
  ALLOW: 'A',
  PREVENT: 'P',
}

function renderLabel(stamp: StampType, showShortcutHints: boolean) {
  const shortcut = showShortcutHints ? STAMP_SHORTCUT[stamp] : undefined
  return STAMP_LABELS[stamp].split('\n').map((line, i) => {
    const idx = i === 0 && shortcut ? line.toUpperCase().indexOf(shortcut) : -1
    if (idx === -1) return <span key={line}>{line}</span>
    return (
      <span key={line}>
        {line.slice(0, idx)}
        <span className="underline">{line[idx]}</span>
        {line.slice(idx + 1)}
      </span>
    )
  })
}

export function StampBar({ availableStamps, onStamp, disabled, showShortcutHints = false }: StampBarProps) {
  return (
    <div className="flex items-end gap-12">
      {availableStamps.map((stamp) => (
        <button
          key={stamp}
          disabled={disabled}
          onClick={() => onStamp(stamp)}
          style={{ transform: `rotate(${STAMP_ROTATION[stamp]}deg)` }}
          className="group flex flex-col items-center disabled:cursor-not-allowed disabled:opacity-30"
        >
          {/* handle */}
          <div className="h-5 w-14 rounded-t-sm bg-ink/80 shadow transition group-active:translate-y-1" />
          {/* stamp head */}
          <div
            className={`font-pixel flex h-40 w-40 flex-col items-center justify-center gap-0.5 rounded-full border-[9px] border-double bg-paper/0 text-center text-3xl leading-none tracking-widest shadow-xl transition duration-100 group-hover:scale-105 group-active:translate-y-1 group-active:scale-95 group-active:brightness-125 ${STAMP_COLOR_CLASS[stamp]}`}
          >
            {renderLabel(stamp, showShortcutHints)}
          </div>
        </button>
      ))}
    </div>
  )
}
