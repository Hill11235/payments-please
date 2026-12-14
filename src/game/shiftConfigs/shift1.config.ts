import { SHIFT1_RULEBOOK } from '../../data/rulebook'
import type { ShiftConfig } from '../types'

export const SHIFT_1_CONFIG: ShiftConfig = {
  id: 1,
  title: 'Shift 1 — Welcome to the Desk',
  briefingText:
    "You're the new Fraud Analyst at Shop Authstozka. No fancy tools yet — just the order slip, the card & telemetry readout, and the static rulebook. ALLOW the good orders. PREVENT the bad ones. The Head of Risk is watching your chargeback rate. The VP of Growth is watching your false positives. Good luck.",
  durationSeconds: 150,
  availableStamps: ['ALLOW', 'PREVENT'],
  upgrades: {
    graphWidget: false,
    mlRiskBadge: false,
    threeDSStamp: false,
    autoClearLowRisk: false,
    bulkBlock: false,
  },
  rulebook: SHIFT1_RULEBOOK,
  queuePacing: {
    baseIntervalMs: 7000,
  },
  proceduralMix: {
    cleanRatio: 0.55,
    archetypeWeights: {
      stolen_card: 0.35,
      friendly_fraud: 0.1,
      vip_false_positive_bait: 0.2,
    },
  },
  scriptedTransactionIds: ['ORD-H001'],
  scoringTargets: {
    maxChargebackRatePct: 10,
    maxFalsePositives: 3,
    minConversionRatePct: 70,
  },
}
