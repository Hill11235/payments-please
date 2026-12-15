import { computeMlRisk } from '../../game/mlRisk'
import type { Transaction } from '../../game/types'

export const VIP_TRAVELER: Transaction = {
  id: 'ORD-H001',
  timestampInQueue: 0,
  customerName: 'Margarethe Voss',
  email: 'm.voss@alpinemail.ch',
  cartItems: [{ name: 'Luxury Watch (Chronograph)', qty: 1, unitPrice: 2400 }],
  orderTotal: 2400,
  currency: 'USD',
  card: {
    bin: '453211',
    last4: '7742',
    scheme: 'VISA',
    issuerCountry: 'CH',
    cvvMatch: true,
    avsMatch: 'partial',
    fundingType: 'credit',
    numFailedPaymentAttempts: 0,
  },
  telemetry: {
    deviceId: 'DEV-554821',
    isNewDeviceForAccount: false,
    deviceOS: 'iOS',
    ipAddress: '103.22.9.14',
    ipCountry: 'SG',
    billingCountry: 'CH',
    shippingCountry: 'SG',
    shippingAddressType: 'residential',
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
    accountAgeDays: 1120,
    ordersLast24hFromEmail: 1,
    priorChargebacksOnFile: 0,
    emailDomainType: 'personal',
  },
  ravelin: {
    graphNetwork: {
      id: 'graph-ORD-H001',
      nodes: [
        { id: 'ORD-H001-self', type: 'order', label: 'ORD-H001', isFraudConfirmed: false, isCurrentOrder: true, x: 12, y: 50 },
        { id: 'ORD-H001-decoy-0', type: 'card', label: 'Card ····7742', isFraudConfirmed: false, x: 45, y: 20 },
        { id: 'ORD-H001-decoy-1', type: 'address', label: 'Hotel Concierge, SG', isFraudConfirmed: false, x: 45, y: 80 },
        { id: 'ORD-H001-decoy-2', type: 'device', label: 'Device DEV-554821', isFraudConfirmed: false, x: 70, y: 50 },
        { id: 'ORD-H001-decoy-3', type: 'order', label: 'ORD-H331 (clean)', isFraudConfirmed: false, x: 90, y: 20 },
      ],
      edges: [
        { source: 'ORD-H001-self', target: 'ORD-H001-decoy-0', relation: 'shared_card' },
        { source: 'ORD-H001-self', target: 'ORD-H001-decoy-1', relation: 'shared_address' },
        { source: 'ORD-H001-self', target: 'ORD-H001-decoy-2', relation: 'shared_device' },
        { source: 'ORD-H001-decoy-2', target: 'ORD-H001-decoy-3', relation: 'shared_device' },
      ],
    },
  },
  isFraud: false,
  archetype: 'vip_false_positive_bait',
  isScripted: true,
  narrativeNote:
    'Frequent flyer, ordering from a Marriott business center in Singapore while billing address is Zurich. Shipping to hotel concierge. 14 clean orders on file over 3 years.',
  flavorFlags: ['frequent_flyer', 'repeat_customer'],
}

const vipTravelerRisk = computeMlRisk(VIP_TRAVELER)
VIP_TRAVELER.ravelin.mlRiskScore = vipTravelerRisk.score
VIP_TRAVELER.ravelin.mlRiskReasons = vipTravelerRisk.reasons
