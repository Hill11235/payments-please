import type { Transaction } from '../../game/types'

export const VIP_TRAVELER: Transaction = {
  id: 'ORD-H001',
  timestampInQueue: 0,
  customerName: 'Margarethe Voss',
  email: 'm.voss@alpinemail.ch',
  cartItems: [{ name: '1x Luxury Watch (Chronograph)', qty: 1, unitPrice: 2400 }],
  orderTotal: 2400,
  currency: 'USD',
  card: {
    bin: '453211',
    last4: '7742',
    scheme: 'VISA',
    issuerCountry: 'CH',
    cvvMatch: true,
    avsMatch: 'partial',
  },
  telemetry: {
    deviceId: 'DEV-554821',
    ipAddress: '103.22.9.14',
    ipCountry: 'SG',
    billingCountry: 'CH',
    shippingCountry: 'SG',
    sessionVelocity: 1,
    isKnownProxyOrVpn: false,
  },
  ravelin: {},
  isFraud: false,
  archetype: 'vip_false_positive_bait',
  isScripted: true,
  narrativeNote:
    'Frequent flyer, ordering from a Marriott business center in Singapore while billing address is Zurich. Shipping to hotel concierge. 14 clean orders on file over 3 years.',
  flavorFlags: ['frequent_flyer', 'repeat_customer'],
}
