import { chargebackRatePct } from '../../game/scoring'
import { useGame } from '../../game/gameContext'

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function TopBar() {
  const { state } = useGame()
  const { totals, secondsRemaining, shiftConfig } = state
  const cbRate = chargebackRatePct(totals.chargebacks, totals.ordersProcessed)
  const cbOverLimit = shiftConfig ? cbRate > shiftConfig.scoringTargets.maxChargebackRatePct : false
  const fpOverLimit = shiftConfig ? totals.falsePositives > shiftConfig.scoringTargets.maxFalsePositives : false
  const lowTime = secondsRemaining <= 20

  return (
    <div className="flex h-14 items-center justify-between border-b-2 border-amber-dim/60 bg-desk-bg-light px-4 font-pixel text-xl">
      <div className="flex items-center gap-2">
        <span className="text-amber">PAYMENTS, PLEASE</span>
        <span className="text-xs font-mono-term opacity-50">{shiftConfig?.title}</span>
      </div>
      <div className="flex items-center gap-6">
        <div className={lowTime ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
          ⏱ {formatTime(secondsRemaining)}
        </div>
        <div className="text-terminal-green">
          REVENUE ${totals.revenue.toFixed(0)}
        </div>
        <div className={cbOverLimit ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
          CHARGEBACKS {cbRate.toFixed(1)}%
        </div>
        <div className={fpOverLimit ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
          FALSE POS. {totals.falsePositives}
        </div>
      </div>
    </div>
  )
}
