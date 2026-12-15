import {
  BANK_ISSUERS,
  CART_ITEMS,
  COUNTRIES,
  DISPOSABLE_EMAIL_DOMAINS,
  EMAIL_DOMAINS,
  FIRST_NAMES,
  LAST_NAMES,
} from '../data/namePools'
import { computeMlRisk } from './mlRisk'
import type {
  CardDetails,
  CartItem,
  FraudArchetype,
  GraphEdge,
  GraphNetwork,
  GraphNode,
  GraphNodeType,
  HeroScheduleEntry,
  ShiftConfig,
  TelemetryDetails,
  Transaction,
} from './types'

let idCounter = 0
function nextId(): string {
  idCounter += 1
  return `ORD-${1000 + idCounter}`
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function buildCleanProfile(): Transaction {
  const first = pick(FIRST_NAMES)
  const last = pick(LAST_NAMES)
  const country = pick(COUNTRIES)
  const cartItems: CartItem[] = Array.from({ length: randomInt(1, 3) }, () => ({
    name: pick(CART_ITEMS),
    qty: randomInt(1, 2),
    unitPrice: randomInt(15, 220),
  }))
  const orderTotal = cartItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)

  const card: CardDetails = {
    bin: String(randomInt(400000, 559999)),
    last4: String(randomInt(1000, 9999)),
    scheme: pick(['VISA', 'MASTERCARD', 'AMEX']),
    issuerCountry: country,
    cvvMatch: true,
    avsMatch: 'full',
    fundingType: pick(['credit', 'credit', 'credit', 'debit']),
    numFailedPaymentAttempts: 0,
  }

  const telemetry: TelemetryDetails = {
    deviceId: `DEV-${randomInt(100000, 999999)}`,
    isNewDeviceForAccount: false,
    deviceOS: pick(['Windows', 'macOS', 'iOS', 'Android', 'Linux']),
    ipAddress: `${randomInt(10, 230)}.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`,
    ipCountry: country,
    billingCountry: country,
    shippingCountry: country,
    shippingAddressType: 'residential',
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
    accountAgeDays: randomInt(30, 1200),
    ordersLast24hFromEmail: 1,
    priorChargebacksOnFile: 0,
    emailDomainType: 'personal',
  }

  return {
    id: nextId(),
    timestampInQueue: Date.now(),
    customerName: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${randomInt(1, 99)}@${pick(EMAIL_DOMAINS)}`,
    cartItems,
    orderTotal,
    currency: 'USD',
    card,
    telemetry,
    ravelin: {},
    isFraud: false,
    archetype: 'clean',
    isScripted: false,
  }
}

const CLEAN_NOTES = [
  'Third order this year, always the same shipping address.',
  'Left a note asking to leave the package "with the neighbor who has the loud dog."',
  'Nothing unusual — pays on time, orders rarely, sleeps soundly.',
  'Customer service notes: "Extremely polite. Asked about our return policy twice, unprompted."',
  'Account has a saved gift message template. Uses it every time.',
]

const STOLEN_CARD_NOTES = [
  (issuer: string) => `Issuer: ${issuer}. Card reported used across mismatched geos.`,
  (issuer: string) => `${issuer} flagged this BIN for a cluster of declines overnight.`,
  (issuer: string) => `Cardholder on file with ${issuer} called in — this isn't them.`,
  (issuer: string) => `${issuer} fraud desk already has three other orders on this card tonight.`,
]

const FRIENDLY_FRAUD_NOTES = [
  'Buyer history shows repeat "item not received" disputes.',
  'Filed a chargeback on an identical order from a different retailer last month.',
  'Tracking shows signature on delivery — the last dispute claimed the same thing.',
  'Customer emailed asking "will this show up on my statement?" before checkout.',
]

const VIP_BAIT_NOTES = [
  'Travelling customer — billing/IP mismatch from a trip, not fraud.',
  'Loyalty tier: Platinum. Currently on a work trip, per their calendar invite to support.',
  'Billing/IP mismatch matches their usual conference travel pattern exactly.',
  'Called ahead to warn they\'d be ordering "from somewhere weird" this week.',
]

const ACCOUNT_TAKEOVER_NOTES = [
  'Account dormant for months, just placed several orders in the last hour from a device never seen on it before, shipping to a brand-new address.',
  'Password reset requested 20 minutes before this order. No confirmation email opened.',
  'Login came from a country this account has never once touched in three years.',
  'Three orders in an hour, all shipping to addresses that don\'t match anything on file.',
]

const DEVICE_RING_NOTES = [
  'Every individual signal on this order checks out. The only link to fraud is in the Ravelin Graph Network.',
  'Card, device, and account all read clean in isolation. The graph tells a different story.',
  'Nothing here would raise an eyebrow on its own — it only breaks down a few hops out.',
]

/** Mutates a clean profile with the discrepancies that define a given fraud archetype. */
function applyArchetype(tx: Transaction, archetype: FraudArchetype): Transaction {
  const mutated = structuredClone(tx)
  mutated.archetype = archetype

  switch (archetype) {
    case 'clean':
      mutated.isFraud = false
      if (Math.random() < 0.3) mutated.narrativeNote = pick(CLEAN_NOTES)
      break

    case 'stolen_card': {
      mutated.isFraud = true
      mutated.card.cvvMatch = pick([true, false])
      mutated.card.avsMatch = pick(['none', 'partial'])
      mutated.card.fundingType = pick(['prepaid', 'prepaid', 'credit'])
      mutated.card.numFailedPaymentAttempts = randomInt(1, 4)
      mutated.telemetry.ipCountry = pick(COUNTRIES.filter((c) => c !== mutated.telemetry.billingCountry))
      mutated.telemetry.shippingCountry = mutated.telemetry.ipCountry
      mutated.telemetry.shippingAddressType = pick(['freight_forwarder', 'po_box', 'residential'])
      mutated.telemetry.isNewDeviceForAccount = true
      mutated.telemetry.accountAgeDays = randomInt(0, 2)
      mutated.telemetry.ordersLast24hFromEmail = randomInt(2, 5)
      mutated.telemetry.emailDomainType = 'disposable'
      mutated.email = `${mutated.email.split('@')[0]}@${pick(DISPOSABLE_EMAIL_DOMAINS)}`
      mutated.narrativeNote = pick(STOLEN_CARD_NOTES)(pick(BANK_ISSUERS))
      break
    }

    case 'friendly_fraud': {
      mutated.isFraud = true
      // Looks completely clean at purchase time — the chargeback comes later
      // claiming "I never received this" after genuinely receiving it.
      mutated.card.cvvMatch = true
      mutated.card.avsMatch = 'full'
      mutated.telemetry.accountAgeDays = randomInt(100, 900)
      mutated.telemetry.priorChargebacksOnFile = randomInt(1, 3)
      mutated.narrativeNote = pick(FRIENDLY_FRAUD_NOTES)
      break
    }

    case 'vip_false_positive_bait': {
      mutated.isFraud = false
      mutated.telemetry.ipCountry = pick(COUNTRIES.filter((c) => c !== mutated.telemetry.billingCountry))
      mutated.telemetry.shippingCountry = mutated.telemetry.ipCountry
      mutated.card.avsMatch = 'partial'
      mutated.telemetry.accountAgeDays = randomInt(400, 1500)
      mutated.telemetry.priorChargebacksOnFile = 0
      mutated.telemetry.isNewDeviceForAccount = false
      mutated.flavorFlags = ['frequent_flyer']
      mutated.narrativeNote = pick(VIP_BAIT_NOTES)
      break
    }

    case 'account_takeover': {
      // Looks like our favorite kind of customer (old account, no chargebacks,
      // "frequent flyer" flag) — but the device, velocity and shipping address
      // all say someone else is driving. The lesson: don't trust the loyalty
      // flag on its own.
      mutated.isFraud = true
      mutated.telemetry.accountAgeDays = randomInt(400, 1500)
      mutated.telemetry.priorChargebacksOnFile = 0
      mutated.telemetry.isNewDeviceForAccount = true
      mutated.telemetry.ordersLast24hFromEmail = randomInt(2, 4)
      mutated.card.avsMatch = pick(['none', 'partial'])
      mutated.telemetry.shippingCountry = pick(
        COUNTRIES.filter((c) => c !== mutated.telemetry.billingCountry && c !== mutated.telemetry.ipCountry),
      )
      mutated.telemetry.shippingAddressType = pick(['freight_forwarder', 'residential'])
      mutated.flavorFlags = ['frequent_flyer']
      mutated.narrativeNote = pick(ACCOUNT_TAKEOVER_NOTES)
      break
    }

    case 'device_ring': {
      // Deliberately left clean on every other signal — CVV, AVS, device,
      // account age, email are all fine. The only tell is in the graph: this
      // order shares a device/card/address with a confirmed fraud order a
      // couple of hops away. The point: some rings can only be caught by
      // looking at the network, not any one order's attributes.
      mutated.isFraud = true
      mutated.narrativeNote = pick(DEVICE_RING_NOTES)
      break
    }

    default:
      mutated.isFraud = false
  }

  return mutated
}

const GRAPH_NODE_TYPES: GraphNodeType[] = ['device', 'email', 'card', 'address']

function graphNodeLabel(type: GraphNodeType): string {
  switch (type) {
    case 'device':
      return `Device DEV-${randomInt(1000, 9999)}`
    case 'email':
      return `Email ***@${pick(['mailbox.co', 'inboxly.net', 'getpost.io'])}`
    case 'card':
      return `Card ····${randomInt(1000, 9999)}`
    case 'address':
      return `Address #${randomInt(10, 999)}`
    case 'order':
      return `Order ORD-${randomInt(1000, 9999)}`
  }
}

function relationForType(type: GraphNodeType): GraphEdge['relation'] {
  switch (type) {
    case 'device':
      return 'shared_device'
    case 'email':
      return 'shared_email'
    case 'card':
      return 'shared_card'
    default:
      return 'shared_address'
  }
}

/**
 * Builds a small graph of shared entities (devices/cards/emails/addresses)
 * around this order. Only `device_ring` orders get a short path to a
 * confirmed-fraud node — everything else gets a few benign decoy
 * connections so the panel isn't a dead giveaway on its own.
 */
// Kept well clear of the main path's y=50 row so decoys never crowd it.
const DECOY_ROWS = [6, 94, 22, 78, 38, 62]

function buildGraphNetwork(orderId: string, archetype: FraudArchetype): GraphNetwork {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const orderNodeId = `${orderId}-self`
  nodes.push({ id: orderNodeId, type: 'order', label: orderId, isFraudConfirmed: false, isCurrentOrder: true, x: 4, y: 50 })

  const connectsToFraud = archetype === 'device_ring'
  const hopCount = connectsToFraud ? randomInt(3, 5) : 0

  let prevId = orderNodeId
  for (let i = 0; i < hopCount - 1; i++) {
    const type = pick(GRAPH_NODE_TYPES)
    const id = `${orderId}-mid-${i}`
    const x = 4 + ((i + 1) / hopCount) * 92
    nodes.push({ id, type, label: graphNodeLabel(type), isFraudConfirmed: false, x, y: 50 })
    edges.push({ source: prevId, target: id, relation: relationForType(type) })
    prevId = id
  }

  if (connectsToFraud) {
    const fraudId = `${orderId}-fraud`
    nodes.push({
      id: fraudId,
      type: 'order',
      label: 'Confirmed Fraud Order',
      isFraudConfirmed: true,
      x: 96,
      y: 50,
    })
    edges.push({ source: prevId, target: fraudId, relation: relationForType(pick(GRAPH_NODE_TYPES)) })
  }

  // Benign decoy nodes — some branching straight off the order, some chained
  // off each other — so the panel always has a real graph to trace rather
  // than one obvious line to the fraud node. Each one gets its own row and a
  // deterministic (not just random) horizontal offset so they stay spread
  // out instead of clumping near whatever they're attached to.
  const decoyCount = connectsToFraud ? randomInt(3, 5) : randomInt(4, 6)
  for (let i = 0; i < decoyCount; i++) {
    const type = pick(GRAPH_NODE_TYPES)
    const id = `${orderId}-decoy-${i}`
    const attachable = nodes.filter((n) => !n.isFraudConfirmed)
    const attachTo = pick(attachable)
    const row = DECOY_ROWS[i % DECOY_ROWS.length]
    const spread = 16 + i * 6
    const offset = i % 2 === 0 ? spread : -spread
    nodes.push({
      id,
      type,
      label: graphNodeLabel(type),
      isFraudConfirmed: false,
      x: Math.min(96, Math.max(4, attachTo.x + offset + randomInt(-4, 4))),
      y: row,
    })
    edges.push({ source: attachTo.id, target: id, relation: relationForType(type) })
  }

  return { id: `graph-${orderId}`, nodes, edges }
}

function finalize(tx: Transaction, archetype: FraudArchetype): Transaction {
  const withArchetype = applyArchetype(tx, archetype)
  withArchetype.ravelin.graphNetwork = buildGraphNetwork(withArchetype.id, archetype)
  const { score, reasons } = computeMlRisk(withArchetype)
  withArchetype.ravelin.mlRiskScore = score
  withArchetype.ravelin.mlRiskReasons = reasons
  return withArchetype
}

export function generateProceduralTransaction(config: ShiftConfig): Transaction {
  const roll = Math.random()
  if (roll < config.proceduralMix.cleanRatio) {
    return finalize(buildCleanProfile(), 'clean')
  }

  const weights = config.proceduralMix.archetypeWeights
  const entries = Object.entries(weights) as [FraudArchetype, number][]
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0)
  let r = Math.random() * totalWeight
  for (const [archetype, weight] of entries) {
    r -= weight
    if (r <= 0) return finalize(buildCleanProfile(), archetype)
  }
  return finalize(buildCleanProfile(), 'clean')
}

/**
 * Schedules the shift's scripted "hero" transactions at evenly-spread points in
 * time (10%-80% of the shift duration) rather than leaving their appearance to
 * chance. Regular procedural orders are generated on demand by the reducer as
 * the shift runs, so there's no finite pool to exhaust.
 */
export function buildHeroSchedule(durationSeconds: number, heroTransactions: Transaction[]): HeroScheduleEntry[] {
  return heroTransactions.map((tx, i) => {
    const fraction = (i + 1) / (heroTransactions.length + 1)
    const elapsedThreshold = Math.round(durationSeconds * (0.1 + fraction * 0.7))
    return { elapsedThreshold, tx }
  })
}
