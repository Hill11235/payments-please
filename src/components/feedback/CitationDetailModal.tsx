import type { CitationSlip } from '../../game/types'

interface CitationDetailModalProps {
  citation: CitationSlip
  onClose: () => void
}

export function CitationDetailModal({ citation, onClose }: CitationDetailModalProps) {
  const tx = citation.transactionSnapshot

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-sm border-2 bg-paper p-6 text-ink shadow-2xl ${
          citation.kind === 'chargeback' ? 'border-alarm-red' : 'border-amber-dim'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-pixel mb-1 text-2xl">
          {citation.kind === 'chargeback' ? 'CHARGEBACK REPORT' : 'CUSTOMER COMPLAINT'}
        </div>
        <div className="mb-4 text-xs uppercase opacity-60">
          Order {tx.id} · {tx.customerName} · ${tx.orderTotal.toFixed(2)}
        </div>
        <p className="whitespace-pre-line text-sm leading-relaxed">{citation.detail}</p>
        <button
          onClick={onClose}
          className="font-pixel mt-6 w-full rounded-sm border-2 border-ink/30 py-2 text-lg tracking-widest transition hover:bg-ink/5"
        >
          CLOSE
        </button>
      </div>
    </div>
  )
}
