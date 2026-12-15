interface AutoPilotPanelProps {
  allowMax: number
  preventMin: number
  onChange: (allowMax: number, preventMin: number) => void
}

export function AutoPilotPanel({ allowMax, preventMin, onChange }: AutoPilotPanelProps) {
  return (
    <div className="font-mono-term w-56 rounded-sm border-2 border-accent-blue-bright bg-desk-bg-light p-2 text-xs text-paper shadow-lg">
      <div className="mb-1 font-bold tracking-[0.2em] text-accent-blue-bright">AUTO-PILOT</div>

      <div className="mb-1.5">
        <div className="mb-0.5 flex justify-between">
          <span>Auto-ALLOW below</span>
          <span className="text-stamp-allow">{allowMax}</span>
        </div>
        <input
          type="range"
          min={0}
          max={49}
          value={allowMax}
          onChange={(e) => onChange(Number(e.target.value), preventMin)}
          className="w-full accent-stamp-allow"
        />
      </div>

      <div>
        <div className="mb-0.5 flex justify-between">
          <span>Auto-PREVENT above</span>
          <span className="text-stamp-prevent">{preventMin}</span>
        </div>
        <input
          type="range"
          min={51}
          max={100}
          value={preventMin}
          onChange={(e) => onChange(allowMax, Number(e.target.value))}
          className="w-full accent-stamp-prevent"
        />
      </div>
    </div>
  )
}
