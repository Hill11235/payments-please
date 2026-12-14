import { resolveDecision } from './scoring'
import type {
  CitationSlip,
  DecisionOutcome,
  GameState,
  PlayerDecision,
  ShiftConfig,
  Transaction,
} from './types'

export type GameAction =
  | { type: 'GO_TO_TITLE' }
  | { type: 'BRIEF_SHIFT'; shiftConfig: ShiftConfig }
  | { type: 'START_SHIFT'; spawnPool: Transaction[] }
  | { type: 'TICK' }
  | { type: 'SPAWN_NEXT' }
  | { type: 'STAMP'; decision: PlayerDecision }
  | { type: 'CLEAR_OUTCOME' }
  | { type: 'END_SHIFT' }

export const initialState: GameState = {
  screen: 'title',
  shiftConfig: null,
  queue: [],
  activeTransaction: null,
  secondsRemaining: 0,
  totals: {
    revenue: 0,
    revenueLost: 0,
    chargebacks: 0,
    falsePositives: 0,
    decisionsCorrect: 0,
    decisionsTotal: 0,
    ordersProcessed: 0,
    ordersAbandoned: 0,
  },
  citations: [],
  lastOutcome: null,
  lastStamp: null,
}

// Internal spawn pool lives outside reducer-visible state (not needed by UI),
// stashed on the window-free module scope via closure in gameContext instead.
let spawnPool: Transaction[] = []
let spawnCursor = 0
let msSinceLastSpawn = 0
const TICK_MS = 1000

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'GO_TO_TITLE':
      return { ...initialState }

    case 'BRIEF_SHIFT':
      return {
        ...initialState,
        screen: 'briefing',
        shiftConfig: action.shiftConfig,
        secondsRemaining: action.shiftConfig.durationSeconds,
      }

    case 'START_SHIFT': {
      spawnPool = action.spawnPool
      spawnCursor = 0
      msSinceLastSpawn = 0
      const first = spawnPool[0]
      spawnCursor = first ? 1 : 0
      return {
        ...state,
        screen: 'shift',
        queue: [],
        activeTransaction: first ?? null,
      }
    }

    case 'TICK': {
      if (state.screen !== 'shift') return state
      const nextSeconds = state.secondsRemaining - 1
      if (nextSeconds <= 0) {
        return { ...state, secondsRemaining: 0, screen: 'summary' }
      }

      const config = state.shiftConfig
      let interval = config?.queuePacing.baseIntervalMs ?? 6000
      if (
        config?.queuePacing.spikeStartAtSeconds !== undefined &&
        config.queuePacing.spikeMultiplier &&
        config.durationSeconds - nextSeconds >= config.queuePacing.spikeStartAtSeconds
      ) {
        interval = interval / config.queuePacing.spikeMultiplier
      }

      msSinceLastSpawn += TICK_MS
      let queue = state.queue
      if (msSinceLastSpawn >= interval && spawnCursor < spawnPool.length) {
        msSinceLastSpawn = 0
        queue = [...queue, spawnPool[spawnCursor]]
        spawnCursor += 1
      }

      return { ...state, secondsRemaining: nextSeconds, queue }
    }

    case 'STAMP': {
      if (!state.activeTransaction) return state
      const outcome: DecisionOutcome = resolveDecision(state.activeTransaction, action.decision)
      const totals = { ...state.totals }
      totals.ordersProcessed += 1
      totals.decisionsTotal += 1
      if (outcome.correct) totals.decisionsCorrect += 1
      if (outcome.chargebackIncurred) totals.chargebacks += 1
      if (outcome.falsePositive) totals.falsePositives += 1
      if (outcome.revenueDelta >= 0) totals.revenue += outcome.revenueDelta
      else totals.revenueLost += Math.abs(outcome.revenueDelta)

      const newCitation: CitationSlip = {
        id: `${outcome.transactionId}-citation`,
        text: outcome.citationText ?? '',
        kind: outcome.chargebackIncurred ? 'chargeback' : 'false_positive',
        timestamp: Date.now(),
      }
      const citations: CitationSlip[] = outcome.citationIssued
        ? [newCitation, ...state.citations].slice(0, 20)
        : state.citations

      const [nextActive, ...rest] = state.queue

      return {
        ...state,
        totals,
        citations,
        queue: rest,
        activeTransaction: nextActive ?? null,
        lastOutcome: outcome,
        lastStamp: action.decision,
      }
    }

    case 'CLEAR_OUTCOME':
      return { ...state, lastOutcome: null, lastStamp: null }

    case 'END_SHIFT':
      return { ...state, screen: 'summary' }

    default:
      return state
  }
}
