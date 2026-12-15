import {
  HEAD_OF_RISK_CHARGEBACK_LINES,
  OVERFRIENDLY_COLLEAGUE_LINES,
  RULE_REMOVED_LINES,
  RULE_UPDATE_LINES,
  VP_GROWTH_FALSE_POSITIVE_LINES,
  pickRandom,
} from '../data/chatLines'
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
  StampType,
  Transaction,
  UpgradeState,
} from './types'

const DEFAULT_AUTO_ALLOW_MAX = 15
const DEFAULT_AUTO_PREVENT_MIN = 85

// Auto Approve/Reject upgrade: only the most confident ML scores get
// auto-resolved — everything in the ambiguous middle still lands on the desk
// for the player to review.
function autoPilotStamp(state: GameState, tx: Transaction): StampType | null {
  if (!state.unlockedUpgrades.autoPilot) return null
  const score = tx.ravelin.mlRiskScore
  if (score === undefined) return null
  if (score <= state.autoPilotThresholds.allowMax) return 'ALLOW'
  if (score >= state.autoPilotThresholds.preventMin) return 'PREVENT'
  return null
}

export type GameAction =
  | { type: 'GO_TO_TITLE' }
  | { type: 'BRIEF_SHIFT'; shiftConfig: ShiftConfig }
  | { type: 'START_SHIFT'; heroSchedule: HeroScheduleEntry[]; orderIntervalMs: number }
  | { type: 'TICK' }
  | { type: 'STAMP'; decision: PlayerDecision }
  | { type: 'CLEAR_OUTCOME' }
  | { type: 'END_SHIFT' }
  | { type: 'SELECT_FROM_QUEUE'; id: string }
  | { type: 'SELECT_CITATION'; id: string }
  | { type: 'CLEAR_CITATION' }
  | { type: 'DISMISS_CHAT'; id: string }
  | { type: 'PAUSE_SHIFT' }
  | { type: 'RESUME_SHIFT' }
  | { type: 'SET_ORDER_INTERVAL'; orderIntervalMs: number }
  | { type: 'RESOLVE_AUTO_DECISION' }
  | { type: 'SET_AUTO_PILOT_THRESHOLDS'; allowMax: number; preventMin: number }
  | { type: 'PURCHASE_UPGRADE'; upgrade: keyof UpgradeState; cost: number }
  | { type: 'NEXT_DAY'; shiftConfig: ShiftConfig }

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
  isPaused: false,
  autoPilotThresholds: { allowMax: DEFAULT_AUTO_ALLOW_MAX, preventMin: DEFAULT_AUTO_PREVENT_MIN },
  pendingAutoDecision: null,
  heroSchedule: [],
  colleaguePingSchedule: [],
  msSinceLastSpawn: 0,
  rulesUnlockedCount: 0,
  rulesRemovedCount: 0,
  orderIntervalMs: 5000,
  dayNumber: 1,
  bankedCurrency: 0,
  unlockedUpgrades: {
    attributeHighlighting: false,
    shortcutHints: false,
    graphNetwork: false,
    mlSystem: false,
    autoPilot: false,
  },
}

const TICK_MS = 1000
let chatIdCounter = 0
function nextChatId(): string {
  chatIdCounter += 1
  return `chat-${chatIdCounter}`
}

const BASE_COLLEAGUE_PING_COUNT = 4
const COLLEAGUE_PING_COUNT_PER_DAY = 2
const MAX_COLLEAGUE_PING_COUNT = 14

function colleaguePingCountForDay(day: number): number {
  return Math.min(MAX_COLLEAGUE_PING_COUNT, BASE_COLLEAGUE_PING_COUNT + (day - 1) * COLLEAGUE_PING_COUNT_PER_DAY)
}

function buildColleaguePingSchedule(durationSeconds: number, day: number): number[] {
  return Array.from({ length: colleaguePingCountForDay(day) }, () =>
    Math.round(durationSeconds * (0.05 + Math.random() * 0.9)),
  ).sort((a, b) => a - b)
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
      const initiallyRemoved = rulebook.filter(
        (r) => r.removedAtSeconds !== undefined && r.removedAtSeconds <= 0,
      ).length
      const first = state.shiftConfig ? generateProceduralTransaction(state.shiftConfig) : null
      return {
        ...state,
        screen: 'shift',
        queue: [],
        activeTransaction: first,
        pendingAutoDecision: first ? autoPilotStamp(state, first) : null,
        heroSchedule: action.heroSchedule,
        colleaguePingSchedule: buildColleaguePingSchedule(state.shiftConfig?.durationSeconds ?? 180, state.dayNumber),
        msSinceLastSpawn: 0,
        rulesUnlockedCount: initiallyUnlocked,
        rulesRemovedCount: initiallyRemoved,
        orderIntervalMs: action.orderIntervalMs,
      }
    }

    case 'TICK': {
      if (state.screen !== 'shift' || state.isPaused) return state
      const nextSeconds = state.secondsRemaining - 1
      if (nextSeconds <= 0) {
        const netRevenue = state.totals.revenue - state.totals.revenueLost
        return {
          ...state,
          secondsRemaining: 0,
          screen: 'summary',
          bankedCurrency: state.bankedCurrency + netRevenue,
        }
      }

      const config = state.shiftConfig
      let interval = state.orderIntervalMs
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
      let chatMessages = state.chatMessages
      let landedOnDesk: Transaction | null = null

      // Land a new order on the desk if it's empty, otherwise onto the back of the queue.
      const land = (newTx: Transaction) => {
        if (!activeTransaction) {
          activeTransaction = newTx
          landedOnDesk = newTx
        } else {
          queue = [...queue, newTx]
        }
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

      // If a freshly-landed order is one the Auto Approve/Reject upgrade is confident
      // about, flag it for the auto-stamp animation instead of waiting on the player.
      const pendingAutoDecision = landedOnDesk
        ? autoPilotStamp(state, landedOnDesk)
        : state.pendingAutoDecision

      // Rulebook unlocks/removals: compare counts before/after this tick.
      let rulesUnlockedCount = state.rulesUnlockedCount
      let rulesRemovedCount = state.rulesRemovedCount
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

        const nowRemoved = config.rulebook.filter(
          (r) => r.removedAtSeconds !== undefined && r.removedAtSeconds <= elapsed,
        ).length
        if (nowRemoved > rulesRemovedCount) {
          rulesRemovedCount = nowRemoved
          const ruleRemovedMessage: ChatMessage = {
            id: nextChatId(),
            sender: 'Compliance',
            text: pickRandom(RULE_REMOVED_LINES),
            timestamp: Date.now(),
          }
          chatMessages = [ruleRemovedMessage, ...chatMessages].slice(0, 5)
        }
      }

      // Overfriendly Colleague pings land a few times per shift, independent of
      // anything the player does.
      let colleaguePingSchedule = state.colleaguePingSchedule
      if (colleaguePingSchedule.length > 0 && colleaguePingSchedule[0] <= elapsed) {
        colleaguePingSchedule = colleaguePingSchedule.slice(1)
        const colleagueMessage: ChatMessage = {
          id: nextChatId(),
          sender: 'Overfriendly Colleague',
          text: pickRandom(OVERFRIENDLY_COLLEAGUE_LINES),
          timestamp: Date.now(),
        }
        chatMessages = [colleagueMessage, ...chatMessages].slice(0, 5)
      }

      return {
        ...state,
        secondsRemaining: nextSeconds,
        queue,
        activeTransaction,
        heroSchedule,
        colleaguePingSchedule,
        msSinceLastSpawn,
        chatMessages,
        rulesUnlockedCount,
        rulesRemovedCount,
        pendingAutoDecision,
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
        // Don't flag the newly-promoted order for auto-pilot yet — that waits
        // until CLEAR_OUTCOME, once the manual stamp animation has finished,
        // so the two animations never overlap.
        lastOutcome: outcome,
        lastStamp: action.decision,
      }
    }

    case 'CLEAR_OUTCOME':
      return {
        ...state,
        lastOutcome: null,
        lastStamp: null,
        pendingAutoDecision: state.activeTransaction ? autoPilotStamp(state, state.activeTransaction) : null,
      }

    case 'END_SHIFT': {
      const netRevenue = state.totals.revenue - state.totals.revenueLost
      return { ...state, screen: 'summary', bankedCurrency: state.bankedCurrency + netRevenue }
    }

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

    case 'PAUSE_SHIFT':
      return state.screen === 'shift' ? { ...state, isPaused: true } : state

    case 'RESUME_SHIFT':
      return { ...state, isPaused: false }

    case 'SET_ORDER_INTERVAL':
      return { ...state, orderIntervalMs: action.orderIntervalMs }

    case 'RESOLVE_AUTO_DECISION': {
      if (!state.activeTransaction || !state.pendingAutoDecision) return state
      const tx = state.activeTransaction
      const decision = state.pendingAutoDecision
      const outcome: DecisionOutcome = resolveDecision(tx, decision)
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
          decision,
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
        pendingAutoDecision: nextActive ? autoPilotStamp(state, nextActive) : null,
      }
    }

    case 'SET_AUTO_PILOT_THRESHOLDS':
      return {
        ...state,
        autoPilotThresholds: {
          allowMax: Math.min(Math.max(0, Math.round(action.allowMax)), 49),
          preventMin: Math.max(Math.min(100, Math.round(action.preventMin)), 51),
        },
      }

    case 'PURCHASE_UPGRADE': {
      if (state.unlockedUpgrades[action.upgrade] || state.bankedCurrency < action.cost) return state
      if (
        action.upgrade === 'graphNetwork' &&
        !(state.dayNumber >= 2 && state.unlockedUpgrades.attributeHighlighting && state.unlockedUpgrades.shortcutHints)
      ) {
        return state
      }
      if (action.upgrade === 'mlSystem' && !(state.dayNumber >= 2 && state.unlockedUpgrades.graphNetwork)) return state
      if (action.upgrade === 'autoPilot' && !(state.dayNumber >= 3 && state.unlockedUpgrades.mlSystem)) return state
      return {
        ...state,
        bankedCurrency: state.bankedCurrency - action.cost,
        unlockedUpgrades: { ...state.unlockedUpgrades, [action.upgrade]: true },
      }
    }

    case 'NEXT_DAY':
      return {
        ...initialState,
        screen: 'briefing',
        shiftConfig: action.shiftConfig,
        secondsRemaining: action.shiftConfig.durationSeconds,
        dayNumber: state.dayNumber + 1,
        bankedCurrency: state.bankedCurrency,
        unlockedUpgrades: state.unlockedUpgrades,
        orderIntervalMs: state.orderIntervalMs,
        autoPilotThresholds: state.autoPilotThresholds,
      }

    default:
      return state
  }
}
