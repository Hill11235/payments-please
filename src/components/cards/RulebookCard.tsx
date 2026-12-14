import type { RulebookRule } from '../../game/types'

const NEW_BADGE_WINDOW_SECONDS = 20

interface RulebookCardProps {
  rules: RulebookRule[]
  elapsedSeconds: number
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
      <ol className="list-inside list-decimal space-y-1.5">
        {visibleRules.map((rule) => {
          const isNew =
            (rule.availableFromSeconds ?? 0) > 0 &&
            elapsedSeconds - (rule.availableFromSeconds ?? 0) < NEW_BADGE_WINDOW_SECONDS
          return (
            <li key={rule.id} className="leading-snug">
              {rule.text}
              {isNew && (
                <span className="animate-blink-warn ml-1.5 rounded-sm bg-alarm-red px-1 py-0.5 text-[10px] font-bold text-paper">
                  NEW
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <div className="border-t border-ink/20 pt-1 text-xs italic opacity-60">
        "Follow the rules. The rules are the law." — Memo from Compliance
      </div>
    </div>
  )
}
