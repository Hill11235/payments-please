import {
  BANK_ISSUERS,
  CART_ITEMS,
  COUNTRIES,
  EMAIL_DOMAINS,
  FIRST_NAMES,
  LAST_NAMES,
} from '../data/namePools'
import type { CardDetails, CartItem, FraudArchetype, ShiftConfig, TelemetryDetails, Transaction } from './types'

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
  }

  const telemetry: TelemetryDetails = {
    deviceId: `DEV-${randomInt(100000, 999999)}`,
    ipAddress: `${randomInt(10, 230)}.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`,
    ipCountry: country,
    billingCountry: country,
    shippingCountry: country,
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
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

/** Mutates a clean profile with the discrepancies that define a given fraud archetype. */
function applyArchetype(tx: Transaction, archetype: FraudArchetype): Transaction {
  const mutated = structuredClone(tx)
  mutated.archetype = archetype

  switch (archetype) {
    case 'clean':
      mutated.isFraud = false
      break

    case 'stolen_card': {
      mutated.isFraud = true
      mutated.card.cvvMatch = pick([true, false])
      mutated.card.avsMatch = pick(['none', 'partial'])
      mutated.telemetry.ipCountry = pick(COUNTRIES.filter((c) => c !== mutated.telemetry.billingCountry))
      mutated.telemetry.shippingCountry = mutated.telemetry.ipCountry
      mutated.narrativeNote = `Issuer: ${pick(BANK_ISSUERS)}. Card reported used across mismatched geos.`
      break
    }

    case 'friendly_fraud': {
      mutated.isFraud = true
      // Looks completely clean at purchase time — the chargeback comes later
      // claiming "I never received this" after genuinely receiving it.
      mutated.card.cvvMatch = true
      mutated.card.avsMatch = 'full'
      mutated.narrativeNote = 'Buyer history shows repeat "item not received" disputes.'
      break
    }

    case 'vip_false_positive_bait': {
      mutated.isFraud = false
      mutated.telemetry.ipCountry = pick(COUNTRIES.filter((c) => c !== mutated.telemetry.billingCountry))
      mutated.telemetry.shippingCountry = mutated.telemetry.ipCountry
      mutated.card.avsMatch = 'partial'
      mutated.flavorFlags = ['frequent_flyer']
      mutated.narrativeNote = 'Travelling customer — billing/IP mismatch from a trip, not fraud.'
      break
    }

    default:
      mutated.isFraud = false
  }

  return mutated
}

export function generateProceduralTransaction(config: ShiftConfig): Transaction {
  const roll = Math.random()
  if (roll < config.proceduralMix.cleanRatio) {
    return applyArchetype(buildCleanProfile(), 'clean')
  }

  const weights = config.proceduralMix.archetypeWeights
  const entries = Object.entries(weights) as [FraudArchetype, number][]
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0)
  let r = Math.random() * totalWeight
  for (const [archetype, weight] of entries) {
    r -= weight
    if (r <= 0) return applyArchetype(buildCleanProfile(), archetype)
  }
  return applyArchetype(buildCleanProfile(), 'clean')
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Builds the full spawn pool for a shift: scripted hero transactions interleaved
 * with procedurally generated filler, roughly matching the 70/30 real-game/hero mix.
 *
 * Hero transactions are spliced in at guaranteed, evenly-spread positions within
 * the first 80% of the pool (rather than left to a random shuffle) so they always
 * spawn, and with enough time left in the shift for the player to actually see them.
 */
export function buildSpawnPool(config: ShiftConfig, heroTransactions: Transaction[], totalCount: number): Transaction[] {
  const proceduralCount = Math.max(0, totalCount - heroTransactions.length)
  const pool = shuffle(Array.from({ length: proceduralCount }, () => generateProceduralTransaction(config)))

  heroTransactions.forEach((hero, i) => {
    const fraction = (i + 1) / (heroTransactions.length + 1)
    const insertIndex = Math.min(pool.length, Math.round(fraction * pool.length * 0.8))
    pool.splice(insertIndex, 0, hero)
  })

  return pool.map((tx, i) => ({ ...tx, timestampInQueue: i }))
}
