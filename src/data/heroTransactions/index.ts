import type { Transaction } from '../../game/types'
import { GHOST_NETWORK_ORDER } from './shift1.ghostNetwork'
import { LOYALTY_ACCOUNT_TAKEOVER } from './shift1.loyaltyTakeover'
import { RESHIPPER_RING } from './shift1.reshipperRing'
import { SERIAL_RETURNER } from './shift1.serialReturner'
import { VIP_TRAVELER } from './shift1.vipTraveler'

export const HERO_TRANSACTIONS: Record<string, Transaction> = {
  [VIP_TRAVELER.id]: VIP_TRAVELER,
  [LOYALTY_ACCOUNT_TAKEOVER.id]: LOYALTY_ACCOUNT_TAKEOVER,
  [GHOST_NETWORK_ORDER.id]: GHOST_NETWORK_ORDER,
  [SERIAL_RETURNER.id]: SERIAL_RETURNER,
  [RESHIPPER_RING.id]: RESHIPPER_RING,
}
