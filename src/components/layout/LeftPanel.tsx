import { useGame } from '../../game/gameContext'
import { CitationPrinter } from '../feedback/CitationPrinter'

export function LeftPanel() {
  const { state } = useGame()
  const { queue, activeTransaction, citations } = state

  return (
    <div className="flex h-full w-full flex-col border-r-2 border-amber-dim/60 bg-desk-bg-light">
      <div className="border-b border-amber-dim/40 px-2 py-1">
        <div className="font-pixel text-sm text-amber">CHECKOUT QUEUE</div>
        <div className="max-h-40 space-y-1 overflow-y-auto py-1">
          {activeTransaction && (
            <div className="rounded-sm border border-terminal-green/50 bg-black/30 px-2 py-1 text-xs text-terminal-green">
              ▶ {activeTransaction.id} — ${activeTransaction.orderTotal.toFixed(0)} (on desk)
            </div>
          )}
          {queue.map((tx) => (
            <div key={tx.id} className="px-2 py-1 text-xs opacity-60">
              ⏳ {tx.id} — ${tx.orderTotal.toFixed(0)} waiting
            </div>
          ))}
          {queue.length === 0 && !activeTransaction && (
            <div className="px-2 py-1 text-xs italic opacity-40">Queue empty.</div>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <CitationPrinter citations={citations} />
      </div>
    </div>
  )
}
