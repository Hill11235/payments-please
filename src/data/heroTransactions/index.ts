import type { Transaction } from '../../game/types'
import { VIP_TRAVELER } from './shift1.vipTraveler'

export const HERO_TRANSACTIONS: Record<string, Transaction> = {
  [VIP_TRAVELER.id]: VIP_TRAVELER,
}
