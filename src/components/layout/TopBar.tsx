import { useState } from 'react'
import { chargebackRatePct } from '../../game/scoring'
import { useGame } from '../../game/gameContext'
import { ConfirmEndShiftModal } from '../feedback/ConfirmEndShiftModal'
import { PauseModal } from '../feedback/PauseModal'

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function TopBar() {
  const { state, dispatch } = useGame()
  const { totals, secondsRemaining, shiftConfig } = state
  const [confirmOpen, setConfirmOpen] = useState(false)
  const netRevenue = totals.revenue - totals.revenueLost
  const cbRate = chargebackRatePct(totals.chargebacks, totals.ordersProcessed)
  const cbOverLimit = shiftConfig ? cbRate > shiftConfig.scoringTargets.maxChargebackRatePct : false
  const fpOverLimit = shiftConfig ? totals.falsePositives > shiftConfig.scoringTargets.maxFalsePositives : false
  const lowTime = secondsRemaining <= 20

  return (
    <>
      <div className="relative flex h-14 items-center justify-between border-b-2 border-amber-dim/60 bg-desk-bg-light px-4 font-pixel text-xl">
        <div className="flex items-center gap-2">
          <span className="text-amber">PAYMENTS, PLEASE</span>
        </div>

        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-base font-mono-term text-paper/70">
          {state.isPaused ? <span className="animate-blink-warn text-alarm-red">⏸ PAUSED</span> : shiftConfig?.title}
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch({ type: 'PAUSE_SHIFT' })}
              title="Pause (Esc)"
              className="font-pixel flex items-center gap-1 rounded-sm border border-paper/30 px-2 py-0.5 text-xs tracking-wide text-paper/70 transition hover:border-amber hover:text-amber"
            >
              <span>⏸</span>
              <span className="font-mono-term text-[10px] uppercase tracking-wider text-paper/40">Esc</span>
            </button>
            <div className={lowTime ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
              ⏱ {formatTime(secondsRemaining)}
            </div>
            <button
              onClick={() => setConfirmOpen(true)}
              className="font-pixel rounded-sm border border-paper/30 px-2 py-0.5 text-xs tracking-wide text-paper/70 transition hover:border-alarm-red hover:text-alarm-red"
            >
              END DAY
            </button>
          </div>
          <div className={netRevenue < 0 ? 'text-alarm-red' : 'text-terminal-green'}>
            REVENUE ${netRevenue.toFixed(0)}
          </div>
          <div className={cbOverLimit ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
            CHARGEBACKS {cbRate.toFixed(1)}%
          </div>
          <div className={fpOverLimit ? 'animate-blink-warn text-alarm-red' : 'text-paper'}>
            FALSE POS. {totals.falsePositives}
          </div>
        </div>
      </div>

      {confirmOpen && (
        <ConfirmEndShiftModal
          title="END SHIFT EARLY?"
          body="You'll be clocked out and the queue will be left behind. Your results so far still count."
          onConfirm={() => {
            setConfirmOpen(false)
            dispatch({ type: 'END_SHIFT' })
          }}
          onCancel={() => setConfirmOpen(false)}
        />
      )}

      {state.isPaused && <PauseModal onResume={() => dispatch({ type: 'RESUME_SHIFT' })} />}
    </>
  )
}
