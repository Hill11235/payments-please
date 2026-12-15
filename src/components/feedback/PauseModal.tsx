import { useGame } from '../../game/gameContext'
import { intervalMsToSpeed, speedToIntervalMs } from '../../game/pacing'

interface PauseModalProps {
  onResume: () => void
}

export function PauseModal({ onResume }: PauseModalProps) {
  const { state, dispatch } = useGame()
  const config = state.shiftConfig

  const speed = config
    ? intervalMsToSpeed(state.orderIntervalMs, config.queuePacing.snailMs, config.queuePacing.bigDataMs)
    : 50
  const ordersPerMinute = Math.round(60000 / state.orderIntervalMs)

  const handleSpeedChange = (newSpeed: number) => {
    if (!config) return
    const orderIntervalMs = speedToIntervalMs(newSpeed, config.queuePacing.snailMs, config.queuePacing.bigDataMs)
    dispatch({ type: 'SET_ORDER_INTERVAL', orderIntervalMs })
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-desk-bg">
      <div className="w-full max-w-sm rounded-sm border-2 border-amber-dim bg-desk-bg-light p-8 text-center text-paper shadow-2xl">
        <div className="font-pixel mb-2 text-4xl tracking-widest text-amber">PAUSED</div>
        <p className="font-mono-term mb-6 text-sm text-paper/60">
          The desk is covered up. No peeking at the orders while you're away.
        </p>

        {config && (
          <div className="mb-6 rounded-sm border border-amber-dim/40 bg-black/20 p-3 text-left">
            <div className="font-pixel mb-2 flex items-center justify-between text-sm text-amber">
              <span>INCOMING ORDER RATE</span>
              <span className="font-mono-term text-xs text-paper/60">~{ordersPerMinute}/min</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={speed}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-paper-dark accent-amber"
            />
            <div className="font-mono-term mt-1.5 flex items-center justify-between text-[11px] uppercase tracking-wide text-paper/50">
              <span>Snail's pace</span>
              <span className="text-right">Anxiety: the game</span>
            </div>
          </div>
        )}

        <button
          onClick={onResume}
          className="font-pixel w-full rounded-sm border-2 border-terminal-green bg-terminal-green/10 py-3 text-xl tracking-widest text-terminal-green transition hover:bg-terminal-green/20 active:translate-y-0.5"
        >
          <span className="underline">R</span>ESUME
        </button>
      </div>
    </div>
  )
}
