import { useEffect, useState } from 'react'
import gameLogo from '../../assets/branding/game_logo.jpeg'
import { useSynthAudio } from '../../audio/useSynthAudio'
import { useGame } from '../../game/gameContext'
import { SHIFT_1_CONFIG } from '../../game/shiftConfigs/shift1.config'

export function TitleScreen() {
  const { dispatch } = useGame()
  const { playStampThud } = useSynthAudio()
  const [slammed, setSlammed] = useState(false)

  const handleStart = () => {
    if (slammed) return
    playStampThud('allow')
    setSlammed(true)
    setTimeout(() => dispatch({ type: 'BRIEF_SHIFT', shiftConfig: SHIFT_1_CONFIG }), 300)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'c') handleStart()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slammed])

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-10 bg-desk-bg">
      <div className="text-center">
        <img
          src={gameLogo}
          alt="Payments, Please"
          className={`mx-auto h-64 w-auto transition-transform ${slammed ? 'scale-105' : ''}`}
        />
        <p className="mt-2 font-mono-term text-base text-paper/60">
          Shop Authstozka — Glory to Conversion
        </p>
      </div>
      <button
        onClick={handleStart}
        className="font-pixel rounded-sm border-2 border-amber bg-amber/10 px-8 py-3 text-2xl tracking-widest text-amber shadow-lg transition hover:bg-amber/20 active:translate-y-0.5"
      >
        <span className="underline">C</span>LOCK IN
      </button>
      <p className="font-mono-term max-w-md text-center text-sm text-paper/40">
        Inspect each order. ALLOW the good ones, PREVENT the bad ones. The Head of Risk and the VP
        of Growth are both watching.
      </p>
    </div>
  )
}
