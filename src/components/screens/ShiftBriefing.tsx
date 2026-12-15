import { useEffect, useState } from 'react'
import { HERO_TRANSACTIONS } from '../../data/heroTransactions'
import { useGame } from '../../game/gameContext'
import { buildHeroSchedule } from '../../game/transactionGenerator'

const DEFAULT_RATE_PER_MIN = 12

function speedToIntervalMs(speed: number, snailMs: number, bigDataMs: number): number {
  const t = speed / 100
  return Math.round(Math.exp(Math.log(snailMs) + (Math.log(bigDataMs) - Math.log(snailMs)) * t))
}

function intervalMsToSpeed(intervalMs: number, snailMs: number, bigDataMs: number): number {
  const t = (Math.log(intervalMs) - Math.log(snailMs)) / (Math.log(bigDataMs) - Math.log(snailMs))
  return Math.min(100, Math.max(0, t * 100))
}

function rateToSpeed(ratePerMin: number, snailMs: number, bigDataMs: number): number {
  return intervalMsToSpeed(60000 / ratePerMin, snailMs, bigDataMs)
}

export function ShiftBriefing() {
  const { state, dispatch } = useGame()
  const config = state.shiftConfig
  const [speed, setSpeed] = useState(() =>
    config ? Math.round(rateToSpeed(DEFAULT_RATE_PER_MIN, config.queuePacing.snailMs, config.queuePacing.bigDataMs)) : 50,
  )

  const orderIntervalMs = config
    ? speedToIntervalMs(speed, config.queuePacing.snailMs, config.queuePacing.bigDataMs)
    : 0
  const ordersPerMinute = orderIntervalMs ? Math.round(60000 / orderIntervalMs) : 0

  const handleStart = () => {
    if (!config) return
    const heroes = config.scriptedTransactionIds
      .map((id) => HERO_TRANSACTIONS[id])
      .filter(Boolean)
    const heroSchedule = buildHeroSchedule(config.durationSeconds, heroes)
    dispatch({ type: 'START_SHIFT', heroSchedule, orderIntervalMs })
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'b') handleStart()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, orderIntervalMs])

  if (!config) return null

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
          <div>Max unreviewed orders: {config.scoringTargets.maxUnreviewedOrders}</div>
          <div>Stamps: {config.availableStamps.join(' / ')}</div>
        </div>

        <div className="mb-6 rounded-sm border border-amber-dim/40 bg-black/20 p-3">
          <div className="font-pixel mb-2 flex items-center justify-between text-sm text-amber">
            <span>INCOMING ORDER RATE</span>
            <span className="font-mono-term text-xs text-paper/60">
              ~{ordersPerMinute}/min ({(orderIntervalMs / 1000).toFixed(1)}s apart)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-paper-dark accent-amber"
          />
          <div className="font-mono-term mt-1.5 flex items-center justify-between text-[11px] uppercase tracking-wide text-paper/50">
            <span>Snail's pace</span>
            <span className="text-right">Anxiety: the game</span>
          </div>
        </div>

        <button
          onClick={handleStart}
          className="font-pixel w-full rounded-sm border-2 border-amber bg-amber/10 py-3 text-xl tracking-widest text-amber transition hover:bg-amber/20 active:translate-y-0.5"
        >
          <span className="underline">B</span>EGIN SHIFT
        </button>
      </div>
    </div>
  )
}
