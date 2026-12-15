import { SHIFT1_RULEBOOK } from '../../data/rulebook'
import type { ShiftConfig } from '../types'

const DAY_COPY: { title: string; briefingText: string }[] = [
  {
    title: 'Day 1 — Welcome to the Desk',
    briefingText:
      "You're the new Fraud Analyst at Shop Authstozka. No fancy tools yet — just the order slip, the card & telemetry readout, and the static rulebook. ALLOW the good orders. PREVENT the bad ones. The Head of Risk is watching your chargeback rate. The VP of Growth is watching your false positives. Good luck.",
  },
  {
    title: 'Day 2 — The Rules Keep Changing',
    briefingText:
      "Back again. Compliance spent last night rewriting half the rulebook, so don't get too attached to anything in it — some of it won't survive the shift. Orders are coming in a little faster today too. Same desk, same stamps, slightly less mercy.",
  },
  {
    title: 'Day 3 — Rush Hour',
    briefingText:
      "Word's gotten around that Shop Authstozka is an easy mark. The queue's moving faster, the telemetry readout has more to look at, and the rulebook is still being rewritten in real time. The Head of Risk didn't say good luck. Take that as you will.",
  },
]

function getDayCopy(day: number): { title: string; briefingText: string } {
  if (day <= DAY_COPY.length) return DAY_COPY[day - 1]
  return {
    title: `Day ${day} — Business As Usual`,
    briefingText:
      "Another day at Shop Authstozka. The orders keep coming, the rules keep shifting, and the Head of Risk still isn't happy. Stay sharp.",
  }
}

const BASE_SNAIL_MS = 9000
const BASE_BIG_DATA_MS = 300
// Each day the whole pacing range shifts faster, floored at ~45% of Day 1's speed.
const VELOCITY_FLOOR = 0.45
const VELOCITY_STEP_PER_DAY = 0.08

function velocityFactor(day: number): number {
  return Math.max(VELOCITY_FLOOR, 1 - (day - 1) * VELOCITY_STEP_PER_DAY)
}

export function buildShiftConfigForDay(day: number): ShiftConfig {
  const copy = getDayCopy(day)
  const factor = velocityFactor(day)
  return {
    id: 1,
    title: copy.title,
    briefingText: copy.briefingText,
    durationSeconds: 180,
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
      baseIntervalMs: 5000,
      snailMs: Math.round(BASE_SNAIL_MS * factor),
      bigDataMs: Math.round(BASE_BIG_DATA_MS * factor),
    },
    proceduralMix: {
      cleanRatio: 0.45,
      archetypeWeights: {
        stolen_card: 0.3,
        friendly_fraud: 0.1,
        vip_false_positive_bait: 0.15,
        account_takeover: 0.15,
        device_ring: 0.1,
      },
    },
    scriptedTransactionIds: ['ORD-H001', 'ORD-H002', 'ORD-H003'],
    scoringTargets: {
      maxChargebackRatePct: 10,
      maxFalsePositives: 3,
      minConversionRatePct: 70,
      maxUnreviewedOrders: 10,
    },
  }
}

export const SHIFT_1_CONFIG: ShiftConfig = buildShiftConfigForDay(1)
