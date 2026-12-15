import type { GraphNetwork, Transaction } from './types'

/**
 * Finds the shortest number of hops from the current order to a confirmed
 * fraud node in its graph network, or null if there's no path (or no fraud
 * node at all). Plain BFS — these graphs are tiny (a dozen nodes at most).
 */
function shortestHopsToFraud(graph: GraphNetwork): number | null {
  const fraudNode = graph.nodes.find((n) => n.isFraudConfirmed)
  const selfNode = graph.nodes.find((n) => n.isCurrentOrder)
  if (!fraudNode || !selfNode) return null

  const adjacency = new Map<string, string[]>()
  for (const node of graph.nodes) adjacency.set(node.id, [])
  for (const edge of graph.edges) {
    adjacency.get(edge.source)?.push(edge.target)
    adjacency.get(edge.target)?.push(edge.source)
  }

  const distances = new Map<string, number>([[selfNode.id, 0]])
  const queue = [selfNode.id]
  while (queue.length > 0) {
    const current = queue.shift() as string
    if (current === fraudNode.id) return distances.get(current) ?? null
    for (const neighbor of adjacency.get(current) ?? []) {
      if (!distances.has(neighbor)) {
        distances.set(neighbor, (distances.get(current) ?? 0) + 1)
        queue.push(neighbor)
      }
    }
  }
  return null
}

/**
 * Synthesizes every signal the game already tracks — card/telemetry
 * mismatches and graph proximity to confirmed fraud — into a single 0-100
 * score with plain-English reasons. This is deliberately just a weighted
 * checklist (not a real model): the point is to show the player *why* the
 * score landed where it did, tying every earlier upgrade together.
 */
export function computeMlRisk(tx: Transaction): { score: number; reasons: string[] } {
  const { card, telemetry, ravelin } = tx
  const reasons: string[] = []
  let score = 8

  if (!card.cvvMatch) {
    score += 20
    reasons.push('CVV does not match the card on file')
  }
  if (card.avsMatch === 'none') {
    score += 18
    reasons.push('AVS (billing address) match is "none"')
  } else if (card.avsMatch === 'partial') {
    score += 7
    reasons.push('AVS (billing address) match is only "partial"')
  }
  if (card.fundingType === 'prepaid') {
    score += 9
    reasons.push('prepaid funding')
  }
  if (card.numFailedPaymentAttempts >= 2) {
    score += 12
    reasons.push(`${card.numFailedPaymentAttempts} failed payment attempts before this one`)
  }
  if (telemetry.isNewDeviceForAccount) {
    score += 12
    reasons.push('device never seen on this account before')
  }
  if (telemetry.isKnownProxyOrVpn) {
    score += 15
    reasons.push('known proxy/VPN detected')
  }
  if (telemetry.accountAgeDays < 3) {
    score += 15
    reasons.push('account created in the last 3 days')
  }
  if (telemetry.ordersLast24hFromEmail >= 2) {
    score += 9
    reasons.push(`${telemetry.ordersLast24hFromEmail} orders from this email in the last 24h`)
  }
  if (telemetry.priorChargebacksOnFile > 0) {
    score += 14
    reasons.push(`${telemetry.priorChargebacksOnFile} prior chargeback(s) on file`)
  }
  if (telemetry.emailDomainType === 'disposable') {
    score += 10
    reasons.push('disposable email domain')
  }
  if (telemetry.shippingAddressType !== 'residential') {
    score += 7
    reasons.push(`shipping to a ${telemetry.shippingAddressType.replace('_', ' ')}`)
  }
  if (telemetry.ipCountry !== telemetry.billingCountry) {
    score += 5
    reasons.push('IP country differs from billing country')
  }
  if (telemetry.shippingCountry !== telemetry.billingCountry) {
    score += 5
    reasons.push('shipping country differs from billing country')
  }

  if (ravelin.graphNetwork) {
    const hops = shortestHopsToFraud(ravelin.graphNetwork)
    // Any confirmed path to fraud is worth flagging — even a longer one — so a
    // graph-only ring never scores as cleanly as a genuinely clean order and
    // slip through Auto Approve/Reject undetected.
    if (hops !== null && hops <= 2) {
      score += 35
      reasons.push(`${hops} hop${hops === 1 ? '' : 's'} from a confirmed fraud order in the graph network`)
    } else if (hops !== null) {
      score += 16
      reasons.push(`${hops} hops from a confirmed fraud order in the graph network`)
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)))
  if (reasons.length === 0) {
    reasons.push('No risk signals found — every attribute checks out clean.')
  }
  return { score, reasons }
}
