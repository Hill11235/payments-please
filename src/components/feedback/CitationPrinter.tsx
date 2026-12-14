import type { CitationSlip } from '../../game/types'

interface CitationPrinterProps {
  citations: CitationSlip[]
  onSelect: (id: string) => void
}

export function CitationPrinter({ citations, onSelect }: CitationPrinterProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="font-pixel border-b border-amber-dim/40 px-2 py-1 text-sm text-amber">
        CITATION FEED
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-2">
        {citations.length === 0 && (
          <div className="p-2 text-xs italic opacity-40">No incidents yet. Keep it that way.</div>
        )}
        {citations.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className="block w-full text-left"
            title="Click for details"
          >
            <pre
              className={`animate-citation-feed whitespace-pre-wrap border-l-4 bg-paper px-2 py-1.5 font-mono-term text-[11px] leading-snug text-ink shadow transition hover:brightness-95 ${
                c.kind === 'chargeback' ? 'border-alarm-red' : 'border-amber'
              }`}
            >
              {c.text}
            </pre>
          </button>
        ))}
      </div>
    </div>
  )
}
