import type { Transaction } from '../../game/types'

function Row({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/10 py-0.5">
      <span className="opacity-70">{label}</span>
      <span className={warn ? 'font-bold text-alarm-red' : ''}>{value}</span>
    </div>
  )
}

function riskBand(score: number): { label: string; color: string } {
  if (score >= 67) return { label: 'HIGH', color: 'text-alarm-red border-alarm-red/40 bg-alarm-red/10' }
  if (score >= 34) return { label: 'MEDIUM', color: 'text-amber-dim border-amber-dim/40 bg-amber-dim/10' }
  return { label: 'LOW', color: 'text-stamp-allow border-stamp-allow/40 bg-stamp-allow/10' }
}

interface PaymentTelemetryCardProps {
  tx: Transaction
  /** Unlocked via the Shift 1 end-of-day upgrade shop; off by default. */
  highlightRisk?: boolean
  /** Unlocked via the Ravelin ML Risk System upgrade; off by default. */
  showMlRisk?: boolean
}

export function PaymentTelemetryCard({ tx, highlightRisk = false, showMlRisk = false }: PaymentTelemetryCardProps) {
  const { card, telemetry } = tx
  const ipMismatch = telemetry.ipCountry !== telemetry.billingCountry
  const shipMismatch = telemetry.shippingCountry !== telemetry.billingCountry
  const warn = (condition: boolean) => highlightRisk && condition
  const hasMlRisk = showMlRisk && tx.ravelin.mlRiskScore !== undefined

  return (
    <div className="font-mono-term text-xs leading-relaxed">
      <div className="mb-1 font-pixel text-lg text-ink">CARD &amp; TELEMETRY</div>
      {hasMlRisk && (
        <div className={`mb-2 rounded-sm border p-1.5 ${riskBand(tx.ravelin.mlRiskScore ?? 0).color}`}>
          <div className="flex items-center justify-between">
            <span className="font-pixel text-sm">ML RISK SCORE</span>
            <span className="font-pixel text-base">
              {tx.ravelin.mlRiskScore} · {riskBand(tx.ravelin.mlRiskScore ?? 0).label}
            </span>
          </div>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-[10px] leading-snug opacity-80">
            {(tx.ravelin.mlRiskReasons ?? []).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
      <Row label="SCHEME" value={`${card.scheme} ····${card.last4}`} />
      <Row label="BIN" value={`${card.bin} (${card.issuerCountry})`} />
      <Row label="FUNDING" value={card.fundingType.toUpperCase()} warn={warn(card.fundingType === 'prepaid')} />
      <Row label="CVV MATCH" value={card.cvvMatch ? 'YES' : 'NO'} warn={warn(!card.cvvMatch)} />
      <Row label="AVS MATCH" value={card.avsMatch.toUpperCase()} warn={warn(card.avsMatch !== 'full')} />
      <Row
        label="FAILED ATTEMPTS"
        value={String(card.numFailedPaymentAttempts)}
        warn={warn(card.numFailedPaymentAttempts >= 2)}
      />
      <Row label="BILLING COUNTRY" value={telemetry.billingCountry} />
      <Row label="IP COUNTRY" value={telemetry.ipCountry} warn={warn(ipMismatch)} />
      <Row label="SHIP COUNTRY" value={telemetry.shippingCountry} warn={warn(shipMismatch)} />
      <Row
        label="SHIP ADDRESS TYPE"
        value={telemetry.shippingAddressType.replace('_', ' ').toUpperCase()}
        warn={warn(telemetry.shippingAddressType !== 'residential')}
      />
      <Row label="DEVICE ID" value={telemetry.deviceId} />
      <Row label="DEVICE OS" value={telemetry.deviceOS} />
      <Row
        label="DEVICE HISTORY"
        value={telemetry.isNewDeviceForAccount ? 'NEVER SEEN BEFORE' : 'RECOGNIZED'}
        warn={warn(telemetry.isNewDeviceForAccount)}
      />
      <Row
        label="VPN/PROXY"
        value={telemetry.isKnownProxyOrVpn ? 'DETECTED' : 'NONE'}
        warn={warn(telemetry.isKnownProxyOrVpn)}
      />
      <Row label="ACCOUNT AGE" value={`${telemetry.accountAgeDays}d`} warn={warn(telemetry.accountAgeDays < 3)} />
      <Row
        label="ORDERS/24H (EMAIL)"
        value={String(telemetry.ordersLast24hFromEmail)}
        warn={warn(telemetry.ordersLast24hFromEmail >= 2)}
      />
      <Row
        label="PRIOR CHARGEBACKS"
        value={String(telemetry.priorChargebacksOnFile)}
        warn={warn(telemetry.priorChargebacksOnFile > 0)}
      />
      <Row
        label="EMAIL TYPE"
        value={telemetry.emailDomainType.toUpperCase()}
        warn={warn(telemetry.emailDomainType === 'disposable')}
      />
      {tx.isScripted && tx.narrativeNote && (
        <div className="mt-2 border-t border-ink/20 pt-1 italic text-ink/70">
          NOTE: {tx.narrativeNote}
        </div>
      )}
    </div>
  )
}
