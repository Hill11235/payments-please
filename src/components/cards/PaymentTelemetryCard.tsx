import type { Transaction } from '../../game/types'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/10 py-0.5">
      <span className="opacity-70">{label}</span>
      <span>{value}</span>
    </div>
  )
}

export function PaymentTelemetryCard({ tx }: { tx: Transaction }) {
  const { card, telemetry } = tx

  return (
    <div className="font-mono-term text-xs leading-relaxed">
      <div className="mb-1 font-pixel text-lg text-ink">CARD &amp; TELEMETRY</div>
      <Row label="SCHEME" value={`${card.scheme} ····${card.last4}`} />
      <Row label="BIN" value={`${card.bin} (${card.issuerCountry})`} />
      <Row label="FUNDING" value={card.fundingType.toUpperCase()} />
      <Row label="CVV MATCH" value={card.cvvMatch ? 'YES' : 'NO'} />
      <Row label="AVS MATCH" value={card.avsMatch.toUpperCase()} />
      <Row label="BILLING COUNTRY" value={telemetry.billingCountry} />
      <Row label="IP COUNTRY" value={telemetry.ipCountry} />
      <Row label="SHIP COUNTRY" value={telemetry.shippingCountry} />
      <Row label="DEVICE ID" value={telemetry.deviceId} />
      <Row
        label="DEVICE HISTORY"
        value={telemetry.isNewDeviceForAccount ? 'NEVER SEEN BEFORE' : 'RECOGNIZED'}
      />
      <Row label="VPN/PROXY" value={telemetry.isKnownProxyOrVpn ? 'DETECTED' : 'NONE'} />
      <Row label="ACCOUNT AGE" value={`${telemetry.accountAgeDays}d`} />
      <Row label="ORDERS/24H (EMAIL)" value={String(telemetry.ordersLast24hFromEmail)} />
      <Row label="PRIOR CHARGEBACKS" value={String(telemetry.priorChargebacksOnFile)} />
      <Row label="EMAIL TYPE" value={telemetry.emailDomainType.toUpperCase()} />
      {tx.isScripted && tx.narrativeNote && (
        <div className="mt-2 border-t border-ink/20 pt-1 italic text-ink/70">
          NOTE: {tx.narrativeNote}
        </div>
      )}
    </div>
  )
}
