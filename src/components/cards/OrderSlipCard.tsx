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
      {tx.flavorFlags?.includes('frequent_flyer') && (
        <div className="bg-amber/20 px-1.5 py-0.5 text-xs text-amber-dim">
          ★ Frequent flyer / repeat customer
        </div>
      )}
    </div>
  )
}
