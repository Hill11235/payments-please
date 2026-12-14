import { HERO_TRANSACTIONS } from '../../data/heroTransactions'
import { useGame } from '../../game/gameContext'
import { buildSpawnPool } from '../../game/transactionGenerator'

const TOTAL_ORDERS_PER_SHIFT = 26

export function ShiftBriefing() {
  const { state, dispatch } = useGame()
  const config = state.shiftConfig
  if (!config) return null

  const handleStart = () => {
    const heroes = config.scriptedTransactionIds
      .map((id) => HERO_TRANSACTIONS[id])
      .filter(Boolean)
    const spawnPool = buildSpawnPool(config, heroes, TOTAL_ORDERS_PER_SHIFT)
    dispatch({ type: 'START_SHIFT', spawnPool })
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-desk-bg px-6">
      <div className="max-w-xl rounded-sm border-2 border-amber-dim bg-desk-bg-light p-8 shadow-2xl">
        <h2 className="font-pixel mb-4 text-3xl text-amber">{config.title}</h2>
        <p className="font-mono-term mb-6 text-sm leading-relaxed text-paper/80">
          {config.briefingText}
        </p>
        <div className="font-mono-term mb-6 grid grid-cols-2 gap-2 text-xs text-paper/50">
          <div>Shift length: {config.durationSeconds}s</div>
          <div>Max chargeback rate: {config.scoringTargets.maxChargebackRatePct}%</div>
          <div>Max false positives: {config.scoringTargets.maxFalsePositives}</div>
          <div>Stamps: {config.availableStamps.join(' / ')}</div>
        </div>
        <button
          onClick={handleStart}
          className="font-pixel w-full rounded-sm border-2 border-amber bg-amber/10 py-3 text-xl tracking-widest text-amber transition hover:bg-amber/20 active:translate-y-0.5"
        >
          BEGIN SHIFT
        </button>
      </div>
    </div>
  )
}
