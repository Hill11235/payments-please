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
  ravelin: {},
  isFraud: true,
  archetype: 'account_takeover',
  isScripted: true,
  narrativeNote:
    "This account hasn't ordered in 7 months. In the last 40 minutes it placed 3 orders from a device it's never used before, shipping to an address never seen on file. The loyalty badge is real — the person using the account right now isn't Johan.",
  flavorFlags: ['frequent_flyer', 'repeat_customer'],
}
