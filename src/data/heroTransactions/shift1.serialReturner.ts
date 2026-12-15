import { computeMlRisk } from '../../game/mlRisk'
import type { Transaction } from '../../game/types'

/**
 * Nothing wrong with the card or the device — CVV matches, AVS is full, the
 * account is old. The tell is buried in the account history: this buyer has
 * filed "item not received" disputes on near-identical orders twice before.
 */
export const SERIAL_RETURNER: Transaction = {
  id: 'ORD-H004',
  timestampInQueue: 0,
  customerName: 'Niko Fontaine',
  email: 'niko.fontaine88@postbox.net',
  cartItems: [{ name: 'Bulk Order: Rubber Chickens (x200)', qty: 1, unitPrice: 310 }],
  orderTotal: 310,
  currency: 'USD',
  card: {
    bin: '491900',
    last4: '2214',
    scheme: 'VISA',
    issuerCountry: 'FR',
    cvvMatch: true,
    avsMatch: 'full',
    fundingType: 'credit',
    numFailedPaymentAttempts: 0,
  },
  telemetry: {
    deviceId: 'DEV-773410',
    isNewDeviceForAccount: false,
    deviceOS: 'Windows',
    ipAddress: '90.12.44.200',
    ipCountry: 'FR',
    billingCountry: 'FR',
    shippingCountry: 'FR',
    shippingAddressType: 'residential',
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
    accountAgeDays: 410,
    ordersLast24hFromEmail: 1,
    priorChargebacksOnFile: 2,
    emailDomainType: 'personal',
  },
  ravelin: {
    graphNetwork: {
      id: 'graph-ORD-H004',
      nodes: [
        { id: 'ORD-H004-self', type: 'order', label: 'ORD-H004', isFraudConfirmed: false, isCurrentOrder: true, x: 12, y: 50 },
        { id: 'ORD-H004-decoy-0', type: 'card', label: 'Card ····2214', isFraudConfirmed: false, x: 45, y: 20 },
        { id: 'ORD-H004-decoy-1', type: 'order', label: 'ORD-H290 (disputed)', isFraudConfirmed: false, x: 45, y: 80 },
        { id: 'ORD-H004-decoy-2', type: 'order', label: 'ORD-H318 (disputed)', isFraudConfirmed: false, x: 70, y: 50 },
      ],
      edges: [
        { source: 'ORD-H004-self', target: 'ORD-H004-decoy-0', relation: 'shared_card' },
        { source: 'ORD-H004-decoy-0', target: 'ORD-H004-decoy-1', relation: 'shared_card' },
        { source: 'ORD-H004-decoy-0', target: 'ORD-H004-decoy-2', relation: 'shared_card' },
      ],
    },
  },
  isFraud: true,
  archetype: 'friendly_fraud',
  isScripted: true,
  narrativeNote:
    'Two prior orders on this card both ended in "item never arrived" disputes — both delivered with signature confirmation. This order is for 200 rubber chickens. History says this one ends the same way.',
}

const serialReturnerRisk = computeMlRisk(SERIAL_RETURNER)
SERIAL_RETURNER.ravelin.mlRiskScore = serialReturnerRisk.score
SERIAL_RETURNER.ravelin.mlRiskReasons = serialReturnerRisk.reasons
