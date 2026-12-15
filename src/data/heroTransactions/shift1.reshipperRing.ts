import { computeMlRisk } from '../../game/mlRisk'
import type { Transaction } from '../../game/types'

/**
 * A years-old "frequent flyer" account that went quiet for months and just
 * woke up placing bulk orders of easily-resold goods to a freight forwarder —
 * classic reshipping-mule pattern wearing a loyal customer's account.
 */
export const RESHIPPER_RING: Transaction = {
  id: 'ORD-H005',
  timestampInQueue: 0,
  customerName: 'Astrid Kowalski',
  email: 'astrid.kowalski@mailhub.org',
  cartItems: [{ name: 'Gaming GPU (Flagship Tier)', qty: 4, unitPrice: 1450 }],
  orderTotal: 5800,
  currency: 'USD',
  card: {
    bin: '552041',
    last4: '6630',
    scheme: 'MASTERCARD',
    issuerCountry: 'PL',
    cvvMatch: true,
    avsMatch: 'none',
    fundingType: 'credit',
    numFailedPaymentAttempts: 0,
  },
  telemetry: {
    deviceId: 'DEV-104887',
    isNewDeviceForAccount: true,
    deviceOS: 'Linux',
    ipAddress: '185.44.9.77',
    ipCountry: 'VN',
    billingCountry: 'PL',
    shippingCountry: 'VN',
    shippingAddressType: 'freight_forwarder',
    sessionVelocity: 4,
    isKnownProxyOrVpn: false,
    accountAgeDays: 1340,
    ordersLast24hFromEmail: 3,
    priorChargebacksOnFile: 0,
    emailDomainType: 'personal',
  },
  ravelin: {
    graphNetwork: {
      id: 'graph-ORD-H005',
      nodes: [
        { id: 'ORD-H005-self', type: 'order', label: 'ORD-H005', isFraudConfirmed: false, isCurrentOrder: true, x: 12, y: 50 },
        { id: 'ORD-H005-decoy-0', type: 'device', label: 'Device DEV-104887', isFraudConfirmed: false, x: 42, y: 18 },
        { id: 'ORD-H005-decoy-1', type: 'address', label: 'Freight Forwarder #VN-55', isFraudConfirmed: false, x: 42, y: 82 },
        { id: 'ORD-H005-decoy-2', type: 'order', label: 'ORD-H502 (same forwarder)', isFraudConfirmed: false, x: 70, y: 82 },
        { id: 'ORD-H005-decoy-3', type: 'card', label: 'Card ····6630', isFraudConfirmed: false, x: 78, y: 30 },
      ],
      edges: [
        { source: 'ORD-H005-self', target: 'ORD-H005-decoy-0', relation: 'shared_device' },
        { source: 'ORD-H005-self', target: 'ORD-H005-decoy-1', relation: 'shared_address' },
        { source: 'ORD-H005-decoy-1', target: 'ORD-H005-decoy-2', relation: 'shared_address' },
        { source: 'ORD-H005-self', target: 'ORD-H005-decoy-3', relation: 'shared_card' },
      ],
    },
  },
  isFraud: true,
  archetype: 'account_takeover',
  isScripted: true,
  flavorFlags: ['frequent_flyer', 'repeat_customer'],
  narrativeNote:
    "Account's been loyal and quiet for three and a half years. Tonight it woke up, logged in from a device it's never used, and ordered four flagship GPUs to a freight forwarder on the other side of the world. The loyalty history is real. The person placing this order almost certainly isn't Astrid.",
}

const reshipperRingRisk = computeMlRisk(RESHIPPER_RING)
RESHIPPER_RING.ravelin.mlRiskScore = reshipperRingRisk.score
RESHIPPER_RING.ravelin.mlRiskReasons = reshipperRingRisk.reasons
