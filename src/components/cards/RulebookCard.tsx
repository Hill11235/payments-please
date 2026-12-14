import type { RulebookRule } from '../../game/types'

export function RulebookCard({ rules }: { rules: RulebookRule[] }) {
  return (
    <div className="space-y-2 text-sm">
      <div className="font-pixel text-lg">STATIC RULEBOOK v1.0</div>
      <ol className="list-inside list-decimal space-y-1.5">
        {rules.map((rule) => (
          <li key={rule.id} className="leading-snug">
            {rule.text}
          </li>
        ))}
      </ol>
      <div className="border-t border-ink/20 pt-1 text-xs italic opacity-60">
        "Follow the rules. The rules are the law." — Memo from Compliance
      </div>
    </div>
  )
}
