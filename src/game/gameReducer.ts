import { HEAD_OF_RISK_CHARGEBACK_LINES, RULE_UPDATE_LINES, VP_GROWTH_FALSE_POSITIVE_LINES, pickRandom } from '../data/chatLines'
import { resolveDecision } from './scoring'
import { generateProceduralTransaction } from './transactionGenerator'
import type {
  ChatMessage,
  CitationSlip,
  DecisionOutcome,
  GameState,
  HeroScheduleEntry,
  PlayerDecision,
  ShiftConfig,
  Transaction,
} from './types'

export type GameAction =
  | { type: 'GO_TO_TITLE' }
  | { type: 'BRIEF_SHIFT'; shiftConfig: ShiftConfig }
  | { type: 'START_SHIFT'; heroSchedule: HeroScheduleEntry[] }
  | { type: 'TICK' }
  | { type: 'STAMP'; decision: PlayerDecision }
  | { type: 'CLEAR_OUTCOME' }
  | { type: 'END_SHIFT' }
  | { type: 'SELECT_FROM_QUEUE'; id: string }
  | { type: 'SELECT_CITATION'; id: string }
  | { type: 'CLEAR_CITATION' }
  | { type: 'DISMISS_CHAT'; id: string }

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
  chatMessages: [],
  selectedCitationId: null,
  heroSchedule: [],
  msSinceLastSpawn: 0,
  rulesUnlockedCount: 0,
}

const TICK_MS = 1000
let chatIdCounter = 0
function nextChatId(): string {
  chatIdCounter += 1
  return `chat-${chatIdCounter}`
}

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
      const rulebook = state.shiftConfig?.rulebook ?? []
      const initiallyUnlocked = rulebook.filter((r) => (r.availableFromSeconds ?? 0) <= 0).length
      const first = state.shiftConfig ? generateProceduralTransaction(state.shiftConfig) : null
      return {
        ...state,
        screen: 'shift',
        queue: [],
        activeTransaction: first,
        heroSchedule: action.heroSchedule,
        msSinceLastSpawn: 0,
        rulesUnlockedCount: initiallyUnlocked,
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

      const elapsed = config ? config.durationSeconds - nextSeconds : 0

      let msSinceLastSpawn = state.msSinceLastSpawn + TICK_MS
      let queue = state.queue
      let heroSchedule = state.heroSchedule
      let activeTransaction = state.activeTransaction

      // Land a new order on the desk if it's empty, otherwise onto the back of the queue.
      const land = (newTx: Transaction) => {
        if (!activeTransaction) activeTransaction = newTx
        else queue = [...queue, newTx]
      }

      // Scripted hero orders spawn once their scheduled moment in the shift arrives,
      // independent of the regular pacing interval.
      const dueHeroIndex = heroSchedule.findIndex((h) => h.elapsedThreshold <= elapsed)
      if (dueHeroIndex !== -1) {
        land(heroSchedule[dueHeroIndex].tx)
        heroSchedule = heroSchedule.filter((_, i) => i !== dueHeroIndex)
      }

      // Regular procedural orders keep arriving on the pacing interval for the
      // whole shift — there's no finite pool to run out of.
      if (msSinceLastSpawn >= interval && config) {
        msSinceLastSpawn = 0
        land(generateProceduralTransaction(config))
      }

      // Rulebook unlocks: compare elapsed time before/after this tick.
      let chatMessages = state.chatMessages
      let rulesUnlockedCount = state.rulesUnlockedCount
      if (config) {
        const nowUnlocked = config.rulebook.filter((r) => (r.availableFromSeconds ?? 0) <= elapsed).length
        if (nowUnlocked > rulesUnlockedCount) {
          rulesUnlockedCount = nowUnlocked
          const ruleUpdateMessage: ChatMessage = {
            id: nextChatId(),
            sender: 'Compliance',
            text: pickRandom(RULE_UPDATE_LINES),
            timestamp: Date.now(),
          }
          chatMessages = [ruleUpdateMessage, ...chatMessages].slice(0, 5)
        }
      }

      return {
        ...state,
        secondsRemaining: nextSeconds,
        queue,
        activeTransaction,
        heroSchedule,
        msSinceLastSpawn,
        chatMessages,
        rulesUnlockedCount,
      }
    }

    case 'STAMP': {
      if (!state.activeTransaction) return state
      const tx = state.activeTransaction
      const outcome: DecisionOutcome = resolveDecision(tx, action.decision)
      const totals = { ...state.totals }
      totals.ordersProcessed += 1
      totals.decisionsTotal += 1
      if (outcome.correct) totals.decisionsCorrect += 1
      if (outcome.chargebackIncurred) totals.chargebacks += 1
      if (outcome.falsePositive) totals.falsePositives += 1
      if (outcome.revenueDelta >= 0) totals.revenue += outcome.revenueDelta
      else totals.revenueLost += Math.abs(outcome.revenueDelta)

      let citations = state.citations
      let chatMessages = state.chatMessages
      if (outcome.citationIssued) {
        const newCitation: CitationSlip = {
          id: `${outcome.transactionId}-citation-${Date.now()}`,
          text: outcome.citationText ?? '',
          detail: outcome.citationDetail ?? '',
          kind: outcome.chargebackIncurred ? 'chargeback' : 'false_positive',
          timestamp: Date.now(),
          decision: action.decision,
          transactionSnapshot: tx,
        }
        citations = [newCitation, ...citations].slice(0, 30)

        const chatMessage: ChatMessage = outcome.chargebackIncurred
          ? { id: nextChatId(), sender: 'Head of Risk', text: pickRandom(HEAD_OF_RISK_CHARGEBACK_LINES), timestamp: Date.now() }
          : { id: nextChatId(), sender: 'VP of Growth', text: pickRandom(VP_GROWTH_FALSE_POSITIVE_LINES), timestamp: Date.now() }
        chatMessages = [chatMessage, ...chatMessages].slice(0, 5)
      }

      const [nextActive, ...rest] = state.queue

      return {
        ...state,
        totals,
        citations,
        chatMessages,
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

    case 'SELECT_FROM_QUEUE': {
      const idx = state.queue.findIndex((tx) => tx.id === action.id)
      if (idx === -1) return state
      const clicked = state.queue[idx]
      const queue = [...state.queue]
      if (state.activeTransaction) {
        queue[idx] = state.activeTransaction
      } else {
        queue.splice(idx, 1)
      }
      return { ...state, queue, activeTransaction: clicked }
    }

    case 'SELECT_CITATION':
      return { ...state, selectedCitationId: action.id }

    case 'CLEAR_CITATION':
      return { ...state, selectedCitationId: null }

    case 'DISMISS_CHAT':
      return { ...state, chatMessages: state.chatMessages.filter((m) => m.id !== action.id) }

    default:
      return state
  }
}
