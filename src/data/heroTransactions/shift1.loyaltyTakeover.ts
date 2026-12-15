import { computeMlRisk } from '../../game/mlRisk'
import type { Transaction } from '../../game/types'

/**
 * Looks exactly like our other VIP — "frequent flyer", years-old account, zero
 * chargebacks — but the device, velocity and shipping address are all wrong.
 * The point: the loyalty flag alone is not a signal you can trust.
 */
export const LOYALTY_ACCOUNT_TAKEOVER: Transaction = {
  id: 'ORD-H002',
  timestampInQueue: 0,
  customerName: 'Johan Brennan',
  email: 'johan.brennan42@quickmail.co',
  cartItems: [{ name: 'Instant Crypto Gift Vouchers', qty: 8, unitPrice: 150 }],
  orderTotal: 1200,
  currency: 'USD',
  card: {
    bin: '512003',
    last4: '9981',
    scheme: 'MASTERCARD',
    issuerCountry: 'GB',
    cvvMatch: true,
    avsMatch: 'none',
    fundingType: 'credit',
    numFailedPaymentAttempts: 1,
  },
  telemetry: {
    deviceId: 'DEV-991023',
    isNewDeviceForAccount: true,
    deviceOS: 'Android',
    ipAddress: '41.203.88.12',
    ipCountry: 'NG',
    billingCountry: 'GB',
    shippingCountry: 'NG',
    shippingAddressType: 'freight_forwarder',
    sessionVelocity: 3,
    isKnownProxyOrVpn: false,
    accountAgeDays: 980,
    ordersLast24hFromEmail: 3,
    priorChargebacksOnFile: 0,
    emailDomainType: 'personal',
  },
  ravelin: {
    graphNetwork: {
      id: 'graph-ORD-H002',
      nodes: [
        { id: 'ORD-H002-self', type: 'order', label: 'ORD-H002', isFraudConfirmed: false, isCurrentOrder: true, x: 12, y: 50 },
        { id: 'ORD-H002-decoy-0', type: 'device', label: 'Device DEV-991023', isFraudConfirmed: false, x: 45, y: 20 },
        { id: 'ORD-H002-decoy-1', type: 'email', label: 'Email ***@quickmail.co', isFraudConfirmed: false, x: 45, y: 80 },
        { id: 'ORD-H002-decoy-2', type: 'address', label: 'Address #NG-118', isFraudConfirmed: false, x: 70, y: 50 },
        { id: 'ORD-H002-decoy-3', type: 'card', label: 'Card ····9981', isFraudConfirmed: false, x: 90, y: 80 },
      ],
      edges: [
        { source: 'ORD-H002-self', target: 'ORD-H002-decoy-0', relation: 'shared_device' },
        { source: 'ORD-H002-self', target: 'ORD-H002-decoy-1', relation: 'shared_email' },
        { source: 'ORD-H002-self', target: 'ORD-H002-decoy-2', relation: 'shared_address' },
        { source: 'ORD-H002-decoy-2', target: 'ORD-H002-decoy-3', relation: 'shared_card' },
      ],
    },
  },
  isFraud: true,
  archetype: 'account_takeover',
  isScripted: true,
  narrativeNote:
    "This account hasn't ordered in 7 months. In the last 40 minutes it placed 3 orders from a device it's never used before, shipping to an address never seen on file. The loyalty badge is real — the person using the account right now isn't Johan.",
  flavorFlags: ['frequent_flyer', 'repeat_customer'],
}

const loyaltyTakeoverRisk = computeMlRisk(LOYALTY_ACCOUNT_TAKEOVER)
LOYALTY_ACCOUNT_TAKEOVER.ravelin.mlRiskScore = loyaltyTakeoverRisk.score
LOYALTY_ACCOUNT_TAKEOVER.ravelin.mlRiskReasons = loyaltyTakeoverRisk.reasons
