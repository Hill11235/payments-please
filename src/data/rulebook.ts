import type { RulebookRule } from '../game/types'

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
  },
  {
    id: 'r4',
    text: 'PREVENT if Shipping country does not match Billing country.',
    isMisleading: true,
  },
  {
    id: 'r5',
    text: 'ALLOW if CVV matches and AVS is "full".',
  },
  // Injected partway through Shift 1 to show the player rules keep piling up — and still don't work.
  {
    id: 'r6',
    text: 'URGENT MEMO: PREVENT any order over $1,000 where AVS match is not "full".',
    isMisleading: true,
    availableFromSeconds: 90,
  },
]
