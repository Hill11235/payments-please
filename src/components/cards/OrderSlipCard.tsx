import type { Transaction } from '../../game/types'

export function OrderSlipCard({ tx }: { tx: Transaction }) {
  return (
    <div className="space-y-2">
      <div className="border-b border-ink/20 pb-1">
        <div className="font-pixel text-xl leading-none">{tx.id}</div>
        <div className="text-xs opacity-70">ORDER SLIP</div>
      </div>
      <div>
        <div className="text-xs uppercase opacity-60">Customer</div>
        <div>{tx.customerName}</div>
        <div className="text-xs opacity-70">{tx.email}</div>
        {tx.flavorFlags?.includes('frequent_flyer') && (
          <div className="font-pixel mt-1.5 inline-flex items-center gap-1.5 rounded-sm border-2 border-amber bg-amber px-2 py-1 text-sm tracking-wide text-ink shadow-md">
            <span className="text-base">★</span>
            <span>FREQUENT FLYER — REPEAT CUSTOMER</span>
          </div>
        )}
      </div>
      <div>
        <div className="text-xs uppercase opacity-60">Cart</div>
        <ul className="list-inside list-disc">
          {tx.cartItems.map((item, i) => (
            <li key={i}>
              {item.qty}x {item.name} — ${(item.qty * item.unitPrice).toFixed(2)}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-baseline justify-between border-t border-ink/20 pt-1">
        <span className="text-xs uppercase opacity-60">Total</span>
        <span className="font-pixel text-2xl">${tx.orderTotal.toFixed(2)}</span>
      </div>
    </div>
  )
}
