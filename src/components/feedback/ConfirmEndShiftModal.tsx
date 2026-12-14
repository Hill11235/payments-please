interface ConfirmEndShiftModalProps {
  title: string
  body: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmEndShiftModal({ title, body, onConfirm, onCancel }: ConfirmEndShiftModalProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70" onClick={onCancel}>
      <div
        className="w-full max-w-sm rounded-sm border-2 border-amber-dim bg-desk-bg-light p-6 text-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-pixel mb-2 text-2xl text-amber">{title}</div>
        <p className="font-mono-term mb-6 text-sm text-paper/70">{body}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="font-pixel flex-1 rounded-sm border-2 border-paper/30 py-2 text-lg tracking-widest transition hover:bg-paper/10"
          >
            KEEP GOING
          </button>
          <button
            onClick={onConfirm}
            className="font-pixel flex-1 rounded-sm border-2 border-alarm-red bg-alarm-red/10 py-2 text-lg tracking-widest text-alarm-red transition hover:bg-alarm-red/20"
          >
            END SHIFT
          </button>
        </div>
      </div>
    </div>
  )
}
