import { useMemo, useState } from 'react'
import { PERFECT_DAY_LINES, SHIFT_FAILED_LINES, SHIFT_PASSED_LINES, pickRandom } from '../../data/chatLines'
import { buildShiftConfigForDay } from '../../game/shiftConfigs/shift1.config'
import { chargebackRatePct, conversionRatePct } from '../../game/scoring'
import { useGame } from '../../game/gameContext'
import type { UpgradeState } from '../../game/types'
import { UPGRADE_COSTS } from '../../game/upgrades'

interface UpgradeOptionProps {
  name: string
  description: string
  cost: number
  owned: boolean
  affordable: boolean
  locked?: boolean
  lockedReason?: string
  onBuy: () => void
}

function UpgradeOption({ name, description, cost, owned, affordable, locked, lockedReason, onBuy }: UpgradeOptionProps) {
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-sm border px-3 py-2 ${
        locked ? 'border-paper/10 opacity-40' : 'border-amber-dim/50'
      }`}
    >
      <div>
        <div className="font-pixel text-base text-paper">{name}</div>
        <div className="font-mono-term text-xs text-paper/60">{description}</div>
        {locked && (
          <div className="font-mono-term mt-0.5 text-xs italic text-paper/40">{lockedReason ?? 'Coming soon'}</div>
        )}
      </div>
      {owned ? (
        <span className="font-pixel shrink-0 text-sm text-terminal-green">OWNED</span>
      ) : (
        <button
          onClick={onBuy}
          disabled={locked || !affordable}
          className="font-pixel shrink-0 rounded-sm border-2 border-amber bg-amber/10 px-3 py-1.5 text-sm tracking-wide text-amber transition hover:bg-amber/20 disabled:cursor-not-allowed disabled:border-paper/20 disabled:bg-transparent disabled:text-paper/30"
        >
          ${cost}
        </button>
      )}
    </div>
  )
}

export function EndOfShiftModal() {
  const { state, dispatch } = useGame()
  const { totals, shiftConfig, queue, activeTransaction } = state
  const [showUpgrades, setShowUpgrades] = useState(false)
  const cbRate = chargebackRatePct(totals.chargebacks, totals.ordersProcessed)
  const conversion = conversionRatePct(totals.decisionsCorrect, totals.decisionsTotal)
  const netRevenue = totals.revenue - totals.revenueLost
  const unreviewedCount = queue.length + (activeTransaction ? 1 : 0)
  const maxUnreviewed = shiftConfig?.scoringTargets.maxUnreviewedOrders ?? Infinity
  const failed = unreviewedCount > maxUnreviewed
  const passed = shiftConfig
    ? cbRate <= shiftConfig.scoringTargets.maxChargebackRatePct &&
      totals.falsePositives <= shiftConfig.scoringTargets.maxFalsePositives
    : false
  const isPerfect = !failed && unreviewedCount === 0 && totals.falsePositives === 0 && conversion >= 100
  const summaryLine = useMemo(
    () => (isPerfect ? pickRandom(PERFECT_DAY_LINES) : passed ? pickRandom(SHIFT_PASSED_LINES) : pickRandom(SHIFT_FAILED_LINES)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isPerfect, passed],
  )

  const buyUpgrade = (upgrade: keyof UpgradeState) => {
    dispatch({ type: 'PURCHASE_UPGRADE', upgrade, cost: UPGRADE_COSTS[upgrade] })
  }

  const uiUpgradesOwned = state.unlockedUpgrades.attributeHighlighting && state.unlockedUpgrades.shortcutHints
  const graphTierUnlockedForDay = state.dayNumber >= 2
  const autoPilotUnlockedForDay = state.dayNumber >= 3
  const graphLocked = !graphTierUnlockedForDay || !uiUpgradesOwned
  const mlSystemLocked = !graphTierUnlockedForDay || !state.unlockedUpgrades.graphNetwork
  const autoPilotLocked = !autoPilotUnlockedForDay || !state.unlockedUpgrades.mlSystem

  if (failed) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-black/90 px-6">
        <div className="w-full max-w-lg rounded-sm border-2 border-alarm-red bg-desk-bg-light p-8 text-center shadow-2xl">
          <h2 className="font-pixel animate-blink-warn mb-3 text-5xl text-alarm-red">GAME OVER</h2>
          <p className="font-mono-term mb-6 text-sm leading-relaxed text-paper/80">
            The checkout queue overflowed — <span className="font-bold text-alarm-red">{unreviewedCount}</span>{' '}
            orders went unreviewed (max allowed: {maxUnreviewed}). Shop Authstozka has seen enough. You're done.
          </p>
          <button
            onClick={() => dispatch({ type: 'GO_TO_TITLE' })}
            className="font-pixel w-full rounded-sm border-2 border-alarm-red bg-alarm-red/10 py-3 text-xl tracking-widest text-alarm-red transition hover:bg-alarm-red/20 active:translate-y-0.5"
          >
            RETURN TO TITLE
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-desk-bg/95 px-6">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-sm border-2 border-amber-dim bg-desk-bg-light p-8 shadow-2xl">
        <h2 className="font-pixel mb-1 text-3xl text-amber">DAY {state.dayNumber} COMPLETE</h2>
        <p className={`font-mono-term mb-6 text-sm ${isPerfect ? 'text-terminal-green' : 'text-paper/60'}`}>
          {summaryLine}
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
          <span className="opacity-60">Unreviewed orders</span>
          <span className={`text-right ${unreviewedCount > maxUnreviewed * 0.6 ? 'text-alarm-red' : ''}`}>
            {unreviewedCount} / {maxUnreviewed} max
          </span>
        </div>

        <button
          onClick={() => setShowUpgrades((s) => !s)}
          className="font-pixel mt-8 w-full rounded-sm border-2 border-terminal-green bg-terminal-green/10 py-3 text-xl tracking-widest text-terminal-green transition hover:bg-terminal-green/20 active:translate-y-0.5"
        >
          UPGRADE FRAUD DETECTION SYSTEM
        </button>

        {showUpgrades && (
          <div className="mt-3 rounded-sm border border-terminal-green/30 bg-black/20 p-3">
            <div className="font-mono-term mb-1 flex items-center justify-between text-xs text-paper/60">
              <span>Budget</span>
              <span className="font-pixel text-base text-amber">${state.bankedCurrency.toFixed(0)}</span>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              <UpgradeOption
                name="Attribute Risk Highlighting"
                description="Flags suspicious Card/Telemetry values in red automatically."
                cost={UPGRADE_COSTS.attributeHighlighting}
                owned={state.unlockedUpgrades.attributeHighlighting}
                affordable={state.bankedCurrency >= UPGRADE_COSTS.attributeHighlighting}
                onBuy={() => buyUpgrade('attributeHighlighting')}
              />
              <UpgradeOption
                name="Stamp Shortcut Hints"
                description="Enable the A / P keyboard shortcuts on the stamps."
                cost={UPGRADE_COSTS.shortcutHints}
                owned={state.unlockedUpgrades.shortcutHints}
                affordable={state.bankedCurrency >= UPGRADE_COSTS.shortcutHints}
                onBuy={() => buyUpgrade('shortcutHints')}
              />
              <UpgradeOption
                name="Ravelin Graph Network"
                description="Reveals hidden links between orders — shared devices, cards, addresses."
                cost={UPGRADE_COSTS.graphNetwork}
                owned={state.unlockedUpgrades.graphNetwork}
                affordable={!graphLocked && state.bankedCurrency >= UPGRADE_COSTS.graphNetwork}
                locked={graphLocked}
                lockedReason={
                  !graphTierUnlockedForDay
                    ? 'Available from Day 2'
                    : 'Requires Attribute Risk Highlighting + Stamp Shortcut Hints'
                }
                onBuy={() => buyUpgrade('graphNetwork')}
              />
              <UpgradeOption
                name="Ravelin ML Risk System"
                description="Synthesizes every signal — card, telemetry, graph — into one 0-100 score with plain-English reasons."
                cost={UPGRADE_COSTS.mlSystem}
                owned={state.unlockedUpgrades.mlSystem}
                affordable={!mlSystemLocked && state.bankedCurrency >= UPGRADE_COSTS.mlSystem}
                locked={mlSystemLocked}
                lockedReason={!graphTierUnlockedForDay ? 'Available from Day 2' : 'Requires Ravelin Graph Network'}
                onBuy={() => buyUpgrade('mlSystem')}
              />
              <UpgradeOption
                name="Ravelin Auto Approve/Reject"
                description="Auto-resolves orders with the most confident ML scores, stamping them before they ever hit your desk."
                cost={UPGRADE_COSTS.autoPilot}
                owned={state.unlockedUpgrades.autoPilot}
                affordable={!autoPilotLocked && state.bankedCurrency >= UPGRADE_COSTS.autoPilot}
                locked={autoPilotLocked}
                lockedReason={!autoPilotUnlockedForDay ? 'Available from Day 3' : 'Requires Ravelin ML Risk System'}
                onBuy={() => buyUpgrade('autoPilot')}
              />
            </div>
          </div>
        )}

        <button
          onClick={() => dispatch({ type: 'NEXT_DAY', shiftConfig: buildShiftConfigForDay(state.dayNumber + 1) })}
          className="font-pixel mt-3 w-full rounded-sm border-2 border-amber bg-amber/10 py-3 text-xl tracking-widest text-amber transition hover:bg-amber/20 active:translate-y-0.5"
        >
          NEXT DAY
        </button>

        <button
          onClick={() => dispatch({ type: 'GO_TO_TITLE' })}
          className="font-pixel mt-3 w-full rounded-sm border-2 border-paper/30 py-2.5 text-lg tracking-widest text-paper/70 transition hover:bg-paper/10"
        >
          BACK TO TITLE
        </button>
      </div>
    </div>
  )
}
