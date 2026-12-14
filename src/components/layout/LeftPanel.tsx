import { useGame } from '../../game/gameContext'
import { CitationPrinter } from '../feedback/CitationPrinter'

export function LeftPanel() {
  const { state, dispatch } = useGame()
  const { queue, activeTransaction, citations } = state

  return (
    <div className="flex h-full w-full flex-col border-r-2 border-amber-dim/60 bg-desk-bg-light">
      <div className="border-b border-amber-dim/40 px-2 py-1">
        <div className="flex items-center justify-between">
          <div className="font-pixel text-sm text-amber">CHECKOUT QUEUE</div>
          <div
            className="font-mono-term rounded-sm border border-amber-dim/50 bg-black/20 px-1.5 py-0.5 text-[11px] text-paper/70"
            title="Orders waiting in the queue"
          >
            {queue.length} waiting
          </div>
        </div>
        <div className="max-h-40 space-y-1 overflow-y-auto py-1">
          {activeTransaction && (
            <div className="rounded-sm border border-terminal-green/50 bg-black/30 px-2 py-1 text-xs text-terminal-green">
              ▶ {activeTransaction.id} — ${activeTransaction.orderTotal.toFixed(0)} (on desk)
            </div>
          )}
          {queue.map((tx) => (
            <button
              key={tx.id}
              onClick={() => dispatch({ type: 'SELECT_FROM_QUEUE', id: tx.id })}
              className="block w-full rounded-sm px-2 py-1 text-left text-xs opacity-60 transition hover:bg-black/30 hover:opacity-100"
              title="Click to bring this order to the desk"
            >
              ⏳ {tx.id} — ${tx.orderTotal.toFixed(0)} waiting
            </button>
          ))}
          {queue.length === 0 && !activeTransaction && (
            <div className="px-2 py-1 text-xs italic opacity-40">Queue empty.</div>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <CitationPrinter citations={citations} onSelect={(id) => dispatch({ type: 'SELECT_CITATION', id })} />
      </div>
    </div>
  )
}
