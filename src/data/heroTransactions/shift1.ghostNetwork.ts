import { computeMlRisk } from '../../game/mlRisk'
import type { Transaction } from '../../game/types'

/**
 * Every attribute on this order is clean — CVV match, full AVS, recognized
 * device, old account, zero prior chargebacks, personal email, no VPN. There
 * is nothing in the Card/Telemetry card that would justify a PREVENT.
 * The only tell is in the Ravelin Graph Network: this order's device links
 * through a shared card to a confirmed fraud order a few hops away. Without
 * the graph panel unlocked, this one is uncatchable.
 */
export const GHOST_NETWORK_ORDER: Transaction = {
  id: 'ORD-H003',
  timestampInQueue: 0,
  customerName: 'Priya Castellano',
  email: 'priya.castellano7@fairmail.com',
  cartItems: [{ name: 'Noise-Cancelling Headphones', qty: 1, unitPrice: 240 }],
  orderTotal: 240,
  currency: 'USD',
  card: {
    bin: '447102',
    last4: '3390',
    scheme: 'VISA',
    issuerCountry: 'US',
    cvvMatch: true,
    avsMatch: 'full',
    fundingType: 'credit',
    numFailedPaymentAttempts: 0,
  },
  telemetry: {
    deviceId: 'DEV-220199',
    isNewDeviceForAccount: false,
    deviceOS: 'macOS',
    ipAddress: '72.14.88.201',
    ipCountry: 'US',
    billingCountry: 'US',
    shippingCountry: 'US',
    shippingAddressType: 'residential',
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
    accountAgeDays: 540,
    ordersLast24hFromEmail: 1,
    priorChargebacksOnFile: 0,
    emailDomainType: 'personal',
  },
  ravelin: {
    graphNetwork: {
      id: 'graph-ORD-H003',
      nodes: [
        {
          id: 'ORD-H003-self',
          type: 'order',
          label: 'ORD-H003',
          isFraudConfirmed: false,
          isCurrentOrder: true,
          x: 10,
          y: 50,
        },
        {
          id: 'ORD-H003-mid-0',
          type: 'device',
          label: 'Shared Device DEV-220199',
          isFraudConfirmed: false,
          x: 35,
          y: 50,
        },
        {
          id: 'ORD-H003-mid-1',
          type: 'card',
          label: 'Card ····4471',
          isFraudConfirmed: false,
          x: 62,
          y: 50,
        },
        {
          id: 'ORD-H003-fraud',
          type: 'order',
          label: 'Confirmed Fraud Order ORD-9981',
          isFraudConfirmed: true,
          x: 90,
          y: 50,
        },
        {
          id: 'ORD-H003-decoy-0',
          type: 'email',
          label: 'Email ***@fairmail.com',
          isFraudConfirmed: false,
          x: 20,
          y: 15,
        },
        {
          id: 'ORD-H003-decoy-1',
          type: 'address',
          label: 'Address #204',
          isFraudConfirmed: false,
          x: 35,
          y: 85,
        },
        {
          id: 'ORD-H003-decoy-2',
          type: 'order',
          label: 'ORD-H447 (clean)',
          isFraudConfirmed: false,
          x: 55,
          y: 15,
        },
        {
          id: 'ORD-H003-decoy-3',
          type: 'address',
          label: 'Address #512',
          isFraudConfirmed: false,
          x: 75,
          y: 85,
        },
      ],
      edges: [
        { source: 'ORD-H003-self', target: 'ORD-H003-mid-0', relation: 'shared_device' },
        { source: 'ORD-H003-mid-0', target: 'ORD-H003-mid-1', relation: 'shared_card' },
        { source: 'ORD-H003-mid-1', target: 'ORD-H003-fraud', relation: 'shared_card' },
        { source: 'ORD-H003-self', target: 'ORD-H003-decoy-0', relation: 'shared_email' },
        { source: 'ORD-H003-mid-0', target: 'ORD-H003-decoy-1', relation: 'shared_address' },
        { source: 'ORD-H003-mid-1', target: 'ORD-H003-decoy-2', relation: 'shared_device' },
        { source: 'ORD-H003-fraud', target: 'ORD-H003-decoy-3', relation: 'shared_address' },
      ],
    },
  },
  isFraud: true,
  archetype: 'device_ring',
  isScripted: true,
  narrativeNote:
    "Nothing in the card or telemetry readout is wrong — that's the point. Pull up the graph network and trace the path to the confirmed fraud order. That's the only way to catch this one.",
}

const ghostNetworkRisk = computeMlRisk(GHOST_NETWORK_ORDER)
GHOST_NETWORK_ORDER.ravelin.mlRiskScore = ghostNetworkRisk.score
GHOST_NETWORK_ORDER.ravelin.mlRiskReasons = ghostNetworkRisk.reasons
