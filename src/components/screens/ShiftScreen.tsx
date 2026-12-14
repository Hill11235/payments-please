import { useEffect, useRef, useState } from 'react'
import { useSynthAudio } from '../../audio/useSynthAudio'
import { useGame } from '../../game/gameContext'
import type { StampType } from '../../game/types'
import { DraggableCard } from '../cards/DraggableCard'
import { OrderSlipCard } from '../cards/OrderSlipCard'
import { PaymentTelemetryCard } from '../cards/PaymentTelemetryCard'
import { RulebookCard } from '../cards/RulebookCard'
import { StampBar } from '../cards/StampBar'
import { ChatPingStack } from '../feedback/ChatPingStack'
import { CitationDetailModal } from '../feedback/CitationDetailModal'
import { ConfirmEndShiftModal } from '../feedback/ConfirmEndShiftModal'
import { StampOverlay } from '../feedback/StampOverlay'
import { Desk } from '../layout/Desk'
import { LeftPanel } from '../layout/LeftPanel'
import { TopBar } from '../layout/TopBar'

export function ShiftScreen() {
  const { state, dispatch } = useGame()
  const { activeTransaction, shiftConfig, lastStamp, queue, citations, selectedCitationId } = state
  const { playStampThud, playPaperRustle, playAlertChime } = useSynthAudio()
  const lastTxId = useRef<string | null>(null)

  const isIdle = !activeTransaction && queue.length === 0

  // Each idle spell (queue + active transaction both empty) gets its own episode
  // number, adjusted directly during render (React's documented pattern for
  // deriving state from a changing value) so dismissing the prompt once doesn't
  // suppress it the next time the queue actually runs dry.
  const [prevIsIdle, setPrevIsIdle] = useState(isIdle)
  const [idleEpisode, setIdleEpisode] = useState(0)
  const [dismissedIdleEpisode, setDismissedIdleEpisode] = useState(-1)
  if (isIdle !== prevIsIdle) {
    setPrevIsIdle(isIdle)
    if (isIdle) setIdleEpisode((n) => n + 1)
  }
  const showIdlePrompt = isIdle && dismissedIdleEpisode !== idleEpisode

  useEffect(() => {
    if (activeTransaction && activeTransaction.id !== lastTxId.current) {
      lastTxId.current = activeTransaction.id
      playPaperRustle()
    }
  }, [activeTransaction, playPaperRustle])

  useEffect(() => {
    if (state.lastOutcome?.citationIssued) {
      playAlertChime()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.lastOutcome])

  if (!shiftConfig) return null

  const elapsedSeconds = shiftConfig.durationSeconds - state.secondsRemaining
  const selectedCitation = citations.find((c) => c.id === selectedCitationId) ?? null

  const handleStamp = (stamp: StampType) => {
    playStampThud(stamp === 'ALLOW' ? 'allow' : stamp === 'PREVENT' ? 'prevent' : 'send3ds')
    dispatch({ type: 'STAMP', decision: stamp })
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <div className="w-[28%] min-w-[260px]">
          <LeftPanel />
        </div>
        <div className="relative w-[72%]">
          <Desk>
            {(bringToFront, zIndexOf) => (
              <>
                {activeTransaction && (
                  <>
                    <DraggableCard
                      key={`slip-${activeTransaction.id}`}
                      title="ORDER SLIP"
                      initialPosition={{ x: 40, y: 30 }}
                      zIndex={zIndexOf('slip')}
                      onFocus={() => bringToFront('slip')}
                      dropIn
                    >
                      <OrderSlipCard tx={activeTransaction} />
                    </DraggableCard>
                    <DraggableCard
                      key={`telemetry-${activeTransaction.id}`}
                      title="CARD / TELEMETRY"
                      initialPosition={{ x: 400, y: 60 }}
                      zIndex={zIndexOf('telemetry')}
                      onFocus={() => bringToFront('telemetry')}
                      accent="terminal"
                      dropIn
                    >
                      <PaymentTelemetryCard tx={activeTransaction} />
                    </DraggableCard>
                  </>
                )}
                <DraggableCard
                  title="RULEBOOK"
                  initialPosition={{ x: 700, y: 20 }}
                  zIndex={zIndexOf('rulebook')}
                  onFocus={() => bringToFront('rulebook')}
                  width={280}
                >
                  <RulebookCard rules={shiftConfig.rulebook} elapsedSeconds={elapsedSeconds} />
                </DraggableCard>
              </>
            )}
          </Desk>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <StampBar
              availableStamps={shiftConfig.availableStamps}
              onStamp={handleStamp}
              disabled={!activeTransaction || !!lastStamp}
            />
          </div>

          {!activeTransaction && (
            <div className="absolute inset-0 flex items-center justify-center font-pixel text-3xl text-amber/60">
              WAITING FOR NEXT ORDER…
            </div>
          )}

          {lastStamp && (
            <StampOverlay stamp={lastStamp} onDone={() => dispatch({ type: 'CLEAR_OUTCOME' })} />
          )}
        </div>
      </div>

      {showIdlePrompt && (
        <ConfirmEndShiftModal
          title="QUEUE'S EMPTY"
          body="Nothing left to review right now. Call it a day, or wait and see if more orders come in?"
          onConfirm={() => dispatch({ type: 'END_SHIFT' })}
          onCancel={() => setDismissedIdleEpisode(idleEpisode)}
        />
      )}

      {selectedCitation && (
        <CitationDetailModal citation={selectedCitation} onClose={() => dispatch({ type: 'CLEAR_CITATION' })} />
      )}

      <ChatPingStack />
    </div>
  )
}
