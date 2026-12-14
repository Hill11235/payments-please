import { EndOfShiftModal } from './components/screens/EndOfShiftModal'
import { ShiftBriefing } from './components/screens/ShiftBriefing'
import { ShiftScreen } from './components/screens/ShiftScreen'
import { TitleScreen } from './components/screens/TitleScreen'
import { GameProvider, useGame } from './game/gameContext'

function Screens() {
  const { state } = useGame()
  switch (state.screen) {
    case 'title':
      return <TitleScreen />
    case 'briefing':
      return <ShiftBriefing />
    case 'shift':
      return <ShiftScreen />
    case 'summary':
      return <EndOfShiftModal />
    default:
      return null
  }
}

function App() {
  return (
    <GameProvider>
      <div className="crt-overlay" />
      <Screens />
    </GameProvider>
  )
}

export default App
