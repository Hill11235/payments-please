// ----- Transaction -----

export type FraudArchetype =
  | 'clean'
  | 'stolen_card'
  | 'friendly_fraud'
  | 'device_ring'
  | 'card_testing_bot'
  | 'account_takeover'
  | 'vip_false_positive_bait' // looks suspicious but is legit

export interface CardDetails {
  bin: string // first 6 digits
  last4: string
  scheme: 'VISA' | 'MASTERCARD' | 'AMEX'
  issuerCountry: string // ISO country code
  cvvMatch: boolean
  avsMatch: 'full' | 'partial' | 'none'
  fundingType: 'credit' | 'debit' | 'prepaid'
  numFailedPaymentAttempts: number // failed auths on this card before this one went through
}

export interface TelemetryDetails {
  deviceId: string
  isNewDeviceForAccount: boolean // true = never seen on this account before
  deviceOS: 'Windows' | 'macOS' | 'iOS' | 'Android' | 'Linux'
  ipAddress: string
  ipCountry: string
  billingCountry: string
  shippingCountry: string
  shippingAddressType: 'residential' | 'freight_forwarder' | 'po_box'
  sessionVelocity: number // orders from this device/session in last hour
  isKnownProxyOrVpn: boolean
  accountAgeDays: number
  ordersLast24hFromEmail: number
  priorChargebacksOnFile: number
  emailDomainType: 'personal' | 'disposable' | 'corporate'
}

export interface RavelinSignals {
  // Progressively "unlocked" via the upgrade shop — undefined until that upgrade is purchased
  graphNetwork?: GraphNetwork
  mlRiskScore?: number // 0-100, ML system upgrade
  mlRiskReasons?: string[] // plain-English reason codes behind the score, ML system upgrade
}

export interface CartItem {
  name: string
  qty: number
  unitPrice: number
}

export interface Transaction {
  id: string
  timestampInQueue: number
  customerName: string
  email: string
  cartItems: CartItem[]
  orderTotal: number
  currency: string
  card: CardDetails
  telemetry: TelemetryDetails
  ravelin: RavelinSignals

  // Ground truth (hidden from player, used for scoring)
  isFraud: boolean
  archetype: FraudArchetype
  isScripted: boolean // true = hardcoded "hero" transaction
  narrativeNote?: string // flavor text for citation slips / debrief

  flavorFlags?: string[] // e.g. ["frequent_flyer", "repeat_customer"]
}

/**
 * Player-facing decision labels (parody-branded, not Ravelin's own terms):
 * ALLOW = let the order through, PREVENT = stop the order.
 */
export type PlayerDecision = 'ALLOW' | 'PREVENT'

export interface DecisionOutcome {
  transactionId: string
  decision: PlayerDecision
  correct: boolean
  revenueDelta: number
  chargebackIncurred: boolean
  falsePositive: boolean
  citationIssued: boolean
  citationText?: string
  citationDetail?: string
}

// ----- Graph Network -----

export type GraphNodeType = 'order' | 'device' | 'email' | 'card' | 'address'

export interface GraphNode {
  id: string
  type: GraphNodeType
  label: string // e.g. masked card hash, device ID
  isFraudConfirmed: boolean // true = known chargeback-linked entity
  isCurrentOrder?: boolean // highlights the order under review
  x: number // layout position, 0-100
  y: number // layout position, 0-100
}

export interface GraphEdge {
  source: string // GraphNode id
  target: string // GraphNode id
  relation: 'shared_device' | 'shared_email' | 'shared_card' | 'shared_address'
}

export interface GraphNetwork {
  id: string
  nodes: GraphNode[]
  edges: GraphEdge[]
  ringSummary?: string
}

// ----- Shift Config -----

export type StampType = 'ALLOW' | 'PREVENT'

export interface RulebookRule {
  id: string
  text: string // e.g. "PREVENT if IP country != Billing country"
  isMisleading?: boolean
  /** Seconds elapsed into the shift before this rule is added to the book. 0/undefined = available from the start. */
  availableFromSeconds?: number
  /** Seconds elapsed into the shift when this rule is yanked from the book. undefined = never removed. */
  removedAtSeconds?: number
}

export interface ShiftUpgrade {
  graphWidget: boolean
  mlRiskBadge: boolean
  autoClearLowRisk: boolean
  bulkBlock: boolean
}

export interface ShiftConfig {
  id: 1 | 2 | 3
  title: string
  briefingText: string
  durationSeconds: number
  availableStamps: StampType[]
  upgrades: ShiftUpgrade
  rulebook: RulebookRule[]
  queuePacing: {
    baseIntervalMs: number // time between new orders arriving
    snailMs: number // slowest point of the briefing-screen pacing slider
    bigDataMs: number // fastest point of the briefing-screen pacing slider
    spikeMultiplier?: number // Shift 3 flash-sale spike
    spikeStartAtSeconds?: number
  }
  proceduralMix: {
    cleanRatio: number // ~0.7 overall, tuned per shift
    archetypeWeights: Partial<Record<FraudArchetype, number>>
  }
  scriptedTransactionIds: string[] // pulls from data/heroTransactions
  scoringTargets: {
    maxChargebackRatePct: number
    maxFalsePositives: number
    minConversionRatePct: number
    maxUnreviewedOrders: number
  }
}

// ----- Game state -----

export type GameScreen = 'title' | 'briefing' | 'shift' | 'summary'

export interface ShiftTotals {
  revenue: number
  revenueLost: number
  chargebacks: number
  falsePositives: number
  decisionsCorrect: number
  decisionsTotal: number
  ordersProcessed: number
  ordersAbandoned: number
}

export interface CitationSlip {
  id: string
  text: string
  detail: string
  kind: 'chargeback' | 'false_positive' | 'info'
  timestamp: number
  decision: PlayerDecision
  transactionSnapshot: Transaction
}

export interface ChatMessage {
  id: string
  sender: 'Head of Risk' | 'VP of Growth' | 'Compliance' | 'Overfriendly Colleague'
  text: string
  timestamp: number
}

export interface HeroScheduleEntry {
  elapsedThreshold: number // seconds into the shift when this hero order should spawn
  tx: Transaction
}

/** Configurable confidence bands for the Auto Approve/Reject upgrade. */
export interface AutoPilotThresholds {
  allowMax: number // ML risk scores at or below this auto-ALLOW
  preventMin: number // ML risk scores at or above this auto-PREVENT
}

export interface GameState {
  screen: GameScreen
  shiftConfig: ShiftConfig | null
  queue: Transaction[]
  activeTransaction: Transaction | null
  secondsRemaining: number
  totals: ShiftTotals
  citations: CitationSlip[]
  lastOutcome: DecisionOutcome | null
  lastStamp: StampType | null
  chatMessages: ChatMessage[]
  selectedCitationId: string | null
  isPaused: boolean
  autoPilotThresholds: AutoPilotThresholds
  pendingAutoDecision: StampType | null

  // Spawn engine state — lives here (not module-level closures) so the reducer
  // stays pure and safe under React StrictMode's double-invoke dev behavior.
  // Procedural orders are generated on demand (endlessly, until the timer ends);
  // only the scripted hero orders need a schedule since they're finite.
  heroSchedule: HeroScheduleEntry[]
  colleaguePingSchedule: number[] // elapsed-second thresholds for "Overfriendly Colleague" pings
  msSinceLastSpawn: number
  rulesUnlockedCount: number
  rulesRemovedCount: number
  orderIntervalMs: number // player-chosen base pacing for this shift, set on the briefing screen

  // Persists across days (NOT reset by BRIEF_SHIFT/NEXT_DAY, only by GO_TO_TITLE)
  dayNumber: number
  bankedCurrency: number
  unlockedUpgrades: UpgradeState
}

export interface UpgradeState {
  attributeHighlighting: boolean
  shortcutHints: boolean
  graphNetwork: boolean
  mlSystem: boolean
  autoPilot: boolean // not implemented yet — shown greyed out as a teaser for a future upgrade
}
