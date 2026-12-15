import type { RulebookRule } from '../game/types'

// Not part of the static rulebook — appended client-side once the Ravelin
// Graph Network upgrade is purchased, since it only makes sense with that panel visible.
export const GRAPH_NETWORK_RULE: RulebookRule = {
  id: 'graph-rule',
  text: 'PREVENT if the order is 2 or fewer hops from a confirmed fraud node in the Ravelin Graph Network.',
}

export const SHIFT1_RULEBOOK: RulebookRule[] = [
  {
    id: 'r1',
    text: 'PREVENT if CVV does not match card on file.',
  },
  {
    id: 'r2',
    text: 'PREVENT if AVS (billing address) match is "none".',
  },
  {
    id: 'r3',
    text: 'PREVENT if IP country does not match Billing country.',
    isMisleading: true,
    // Pulled partway through the shift — Compliance changed its mind, no explanation given.
    removedAtSeconds: 60,
  },
  {
    id: 'r4',
    text: 'PREVENT if Shipping country does not match Billing country.',
    isMisleading: true,
    removedAtSeconds: 140,
  },
  {
    id: 'r5',
    text: 'ALLOW if CVV matches and AVS is "full".',
  },
  // Injected partway through the shift to show the player rules keep piling up — and still don't work.
  {
    id: 'r6',
    text: 'URGENT MEMO: PREVENT any order over $1,000 where AVS match is not "full".',
    isMisleading: true,
    availableFromSeconds: 90,
  },
  {
    id: 'r7',
    text: 'PREVENT any order with 2+ failed payment attempts beforehand.',
    availableFromSeconds: 45,
  },
  {
    id: 'r8',
    text: 'PREVENT if shipping address is a freight forwarder or PO box.',
    isMisleading: true,
    availableFromSeconds: 120,
  },
  {
    id: 'r9',
    text: 'URGENT: rule r6 above has been rescinded pending legal review. Ignore it.',
    availableFromSeconds: 150,
    removedAtSeconds: 170,
  },
]
