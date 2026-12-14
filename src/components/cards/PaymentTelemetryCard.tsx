import type { Transaction } from '../../game/types'

function Row({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-terminal-green/10 py-0.5">
      <span className="opacity-70">{label}</span>
      <span className={warn ? 'text-alarm-red' : ''}>{value}</span>
    </div>
  )
}

export function PaymentTelemetryCard({ tx }: { tx: Transaction }) {
  const { card, telemetry } = tx
  const ipMismatch = telemetry.ipCountry !== telemetry.billingCountry
  const shipMismatch = telemetry.shippingCountry !== telemetry.billingCountry

  return (
    <div className="font-mono-term text-xs leading-relaxed">
      <div className="mb-1 font-pixel text-lg text-terminal-green">CARD &amp; TELEMETRY</div>
      <Row label="SCHEME" value={`${card.scheme} ····${card.last4}`} />
      <Row label="BIN" value={`${card.bin} (${card.issuerCountry})`} />
      <Row label="FUNDING" value={card.fundingType.toUpperCase()} warn={card.fundingType === 'prepaid'} />
      <Row label="CVV MATCH" value={card.cvvMatch ? 'YES' : 'NO'} warn={!card.cvvMatch} />
      <Row
        label="AVS MATCH"
        value={card.avsMatch.toUpperCase()}
        warn={card.avsMatch !== 'full'}
      />
      <Row label="BILLING COUNTRY" value={telemetry.billingCountry} />
      <Row label="IP COUNTRY" value={telemetry.ipCountry} warn={ipMismatch} />
      <Row label="SHIP COUNTRY" value={telemetry.shippingCountry} warn={shipMismatch} />
      <Row label="DEVICE ID" value={telemetry.deviceId} />
      <Row
        label="DEVICE HISTORY"
        value={telemetry.isNewDeviceForAccount ? 'NEVER SEEN BEFORE' : 'RECOGNIZED'}
        warn={telemetry.isNewDeviceForAccount}
      />
      <Row
        label="VPN/PROXY"
        value={telemetry.isKnownProxyOrVpn ? 'DETECTED' : 'NONE'}
        warn={telemetry.isKnownProxyOrVpn}
      />
      <Row label="ACCOUNT AGE" value={`${telemetry.accountAgeDays}d`} warn={telemetry.accountAgeDays < 3} />
      <Row
        label="ORDERS/24H (EMAIL)"
        value={String(telemetry.ordersLast24hFromEmail)}
        warn={telemetry.ordersLast24hFromEmail >= 2}
      />
      <Row
        label="PRIOR CHARGEBACKS"
        value={String(telemetry.priorChargebacksOnFile)}
        warn={telemetry.priorChargebacksOnFile > 0}
      />
      <Row
        label="EMAIL TYPE"
        value={telemetry.emailDomainType.toUpperCase()}
        warn={telemetry.emailDomainType === 'disposable'}
      />
      {tx.isScripted && tx.narrativeNote && (
        <div className="mt-2 border-t border-terminal-green/20 pt-1 text-terminal-green/70">
          NOTE: {tx.narrativeNote}
        </div>
      )}
    </div>
  )
}
