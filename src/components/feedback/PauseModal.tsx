interface PauseModalProps {
  onResume: () => void
}

export function PauseModal({ onResume }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-desk-bg">
      <div className="w-full max-w-sm rounded-sm border-2 border-amber-dim bg-desk-bg-light p-8 text-center text-paper shadow-2xl">
        <div className="font-pixel mb-2 text-4xl tracking-widest text-amber">PAUSED</div>
        <p className="font-mono-term mb-6 text-sm text-paper/60">
          The desk is covered up. No peeking at the orders while you're away.
        </p>
        <button
          onClick={onResume}
          className="font-pixel w-full rounded-sm border-2 border-terminal-green bg-terminal-green/10 py-3 text-xl tracking-widest text-terminal-green transition hover:bg-terminal-green/20 active:translate-y-0.5"
        >
          <span className="underline">R</span>ESUME
        </button>
      </div>
    </div>
  )
}
