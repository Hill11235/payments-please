import type { RulebookRule } from '../../game/types'

const NEW_BADGE_WINDOW_SECONDS = 20

interface RulebookCardProps {
  rules: RulebookRule[]
  elapsedSeconds: number
}

/**
 * A plain numeric label for the rule, derived from its own id rather than its
 * position in the currently-visible list. Rules unlock out of array order
 * (e.g. r7 at 45s, r6 at 90s) — numbering by render position would make the
 * NEW badge appear to jump onto the wrong rule as the visible set changes.
 */
function ruleLabel(id: string): string {
  const match = /^r(\d+)$/.exec(id)
  return match ? match[1] : '•'
}

export function RulebookCard({ rules, elapsedSeconds }: RulebookCardProps) {
  const visibleRules = rules.filter(
    (rule) =>
      (rule.availableFromSeconds ?? 0) <= elapsedSeconds &&
      (rule.removedAtSeconds === undefined || elapsedSeconds < rule.removedAtSeconds),
  )

  return (
    <div className="space-y-2 text-sm">
      <div className="font-pixel text-lg">STATIC RULEBOOK v1.0</div>
      <ul className="space-y-1.5">
        {visibleRules.map((rule) => {
          const isNew =
            (rule.availableFromSeconds ?? 0) > 0 &&
            elapsedSeconds - (rule.availableFromSeconds ?? 0) < NEW_BADGE_WINDOW_SECONDS
          return (
            <li key={rule.id} className="flex gap-1.5 leading-snug">
              <span className="shrink-0 opacity-60">{ruleLabel(rule.id)}.</span>
              <span>
                {rule.text}
                {isNew && (
                  <span className="animate-blink-warn ml-1.5 rounded-sm bg-alarm-red px-1 py-0.5 text-[10px] font-bold text-paper">
                    NEW
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="border-t border-ink/20 pt-1 text-xs italic opacity-60">
        "Follow the rules. The rules are the law." — Memo from Compliance
      </div>
    </div>
  )
}
