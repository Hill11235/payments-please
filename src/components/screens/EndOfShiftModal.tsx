import { chargebackRatePct, conversionRatePct } from '../../game/scoring'
import { useGame } from '../../game/gameContext'

export function EndOfShiftModal() {
  const { state, dispatch } = useGame()
  const { totals, shiftConfig } = state
  const cbRate = chargebackRatePct(totals.chargebacks, totals.ordersProcessed)
  const conversion = conversionRatePct(totals.decisionsCorrect, totals.decisionsTotal)
  const netRevenue = totals.revenue - totals.revenueLost
  const passed = shiftConfig
    ? cbRate <= shiftConfig.scoringTargets.maxChargebackRatePct &&
      totals.falsePositives <= shiftConfig.scoringTargets.maxFalsePositives
    : false

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-desk-bg/95 px-6">
      <div className="w-full max-w-lg rounded-sm border-2 border-amber-dim bg-desk-bg-light p-8 shadow-2xl">
        <h2 className="font-pixel mb-1 text-3xl text-amber">SHIFT COMPLETE</h2>
        <p className="font-mono-term mb-6 text-sm text-paper/60">
          {passed ? 'The Head of Risk nods. Not bad.' : 'The Head of Risk is not happy.'}
        </p>
        <div className="font-mono-term grid grid-cols-2 gap-y-2 text-sm">
          <span className="opacity-60">Orders processed</span>
          <span className="text-right">{totals.ordersProcessed}</span>
          <span className="opacity-60">Net revenue</span>
          <span className="text-right text-terminal-green">${netRevenue.toFixed(2)}</span>
          <span className="opacity-60">Conversion (correct calls)</span>
          <span className="text-right">{conversion.toFixed(1)}%</span>
          <span className="opacity-60">Chargeback rate</span>
          <span className={`text-right ${cbRate > (shiftConfig?.scoringTargets.maxChargebackRatePct ?? 100) ? 'text-alarm-red' : ''}`}>
            {cbRate.toFixed(1)}%
          </span>
          <span className="opacity-60">False positives</span>
          <span className={`text-right ${totals.falsePositives > (shiftConfig?.scoringTargets.maxFalsePositives ?? 999) ? 'text-alarm-red' : ''}`}>
            {totals.falsePositives}
          </span>
        </div>
        <button
          onClick={() => dispatch({ type: 'GO_TO_TITLE' })}
          className="font-pixel mt-8 w-full rounded-sm border-2 border-amber bg-amber/10 py-3 text-xl tracking-widest text-amber transition hover:bg-amber/20 active:translate-y-0.5"
        >
          BACK TO TITLE
        </button>
      </div>
    </div>
  )
}
