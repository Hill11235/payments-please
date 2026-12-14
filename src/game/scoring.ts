import type { DecisionOutcome, PlayerDecision, Transaction } from './types'

const CHARGEBACK_FINE = 15 // flat scheme fine on top of lost order value

/**
 * Resolves what happens when the player stamps a transaction with a decision.
 * SEND_3DS is only meaningfully available from Shift 3 onward, but the function
 * stays generic so Shift 1 (ALLOW/PREVENT only) can reuse it unchanged.
 */
export function resolveDecision(tx: Transaction, decision: PlayerDecision): DecisionOutcome {
  if (decision === 'ALLOW') {
    if (tx.isFraud) {
      return {
        transactionId: tx.id,
        decision,
        correct: false,
        revenueDelta: -(tx.orderTotal + CHARGEBACK_FINE),
        chargebackIncurred: true,
        falsePositive: false,
        citationIssued: true,
        citationText: buildChargebackCitation(tx),
        citationDetail: buildChargebackDetail(tx),
      }
    }
    return {
      transactionId: tx.id,
      decision,
      correct: true,
      revenueDelta: tx.orderTotal,
      chargebackIncurred: false,
      falsePositive: false,
      citationIssued: false,
    }
  }

  if (decision === 'PREVENT') {
    if (tx.isFraud) {
      return {
        transactionId: tx.id,
        decision,
        correct: true,
        revenueDelta: 0,
        chargebackIncurred: false,
        falsePositive: false,
        citationIssued: false,
      }
    }
    return {
      transactionId: tx.id,
      decision,
      correct: false,
      revenueDelta: -tx.orderTotal,
      chargebackIncurred: false,
      falsePositive: true,
      citationIssued: true,
      citationText: buildFalsePositiveCitation(tx),
      citationDetail: buildFalsePositiveDetail(tx),
    }
  }

  // SEND_3DS: correct play on ambiguous orders — legit buyers authenticate and
  // the sale completes; fraudsters typically abandon at the challenge, so the
  // merchant neither banks the sale nor eats a chargeback.
  if (tx.isFraud) {
    return {
      transactionId: tx.id,
      decision,
      correct: true,
      revenueDelta: 0,
      chargebackIncurred: false,
      falsePositive: false,
      citationIssued: false,
    }
  }
  return {
    transactionId: tx.id,
    decision,
    correct: true,
    revenueDelta: tx.orderTotal,
    chargebackIncurred: false,
    falsePositive: false,
    citationIssued: false,
  }
}

function buildChargebackCitation(tx: Transaction): string {
  return `CHARGEBACK FILED\nORDER #${tx.id}\n${tx.customerName.toUpperCase()}\nREASON: FRAUDULENT TXN\nLOSS: $${tx.orderTotal.toFixed(2)} + $${CHARGEBACK_FINE} FINE`
}

function buildFalsePositiveCitation(tx: Transaction): string {
  return `CUSTOMER COMPLAINT\nORDER #${tx.id}\n${tx.customerName.toUpperCase()}\nREASON: WRONGFULLY PREVENTED\nLOST SALE: $${tx.orderTotal.toFixed(2)}`
}

function buildChargebackDetail(tx: Transaction): string {
  const reasons: string[] = []
  if (!tx.card.cvvMatch) reasons.push('the CVV did not match the card on file')
  if (tx.card.avsMatch !== 'full') reasons.push(`the billing address (AVS) only matched "${tx.card.avsMatch}"`)
  if (tx.telemetry.ipCountry !== tx.telemetry.billingCountry) {
    reasons.push(`the shopper's IP (${tx.telemetry.ipCountry}) did not match their billing country (${tx.telemetry.billingCountry})`)
  }
  if (tx.telemetry.isKnownProxyOrVpn) reasons.push('the connection came through a known proxy/VPN')
  const reasonText = reasons.length
    ? `Warning signs on the slip: ${reasons.join('; ')}.`
    : 'The order looked clean on every surface-level check — this is exactly the kind of fraud static rules miss.'

  return `You ALLOWED order ${tx.id} from ${tx.customerName}. It turned out to be fraudulent (${tx.archetype.replace(/_/g, ' ')}) and the customer's bank filed a chargeback.\n\n${reasonText}\n\nFinancial impact: lost the $${tx.orderTotal.toFixed(2)} order plus a $${CHARGEBACK_FINE} scheme fine.`
}

function buildFalsePositiveDetail(tx: Transaction): string {
  const context = tx.narrativeNote
    ? tx.narrativeNote
    : 'Everything about this order was legitimate — it just happened to trip a rule meant for fraud.'

  return `You PREVENTED order ${tx.id} from ${tx.customerName}, but this was a genuine customer.\n\n${context}\n\nFinancial impact: lost the $${tx.orderTotal.toFixed(2)} sale, and the customer filed a complaint.`
}

export function chargebackRatePct(chargebacks: number, ordersProcessed: number): number {
  if (ordersProcessed === 0) return 0
  return (chargebacks / ordersProcessed) * 100
}

export function conversionRatePct(decisionsCorrect: number, decisionsTotal: number): number {
  if (decisionsTotal === 0) return 100
  return (decisionsCorrect / decisionsTotal) * 100
}
