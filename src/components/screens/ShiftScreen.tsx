import { useEffect, useRef } from 'react'
import { useSynthAudio } from '../../audio/useSynthAudio'
import { GRAPH_NETWORK_RULE } from '../../data/rulebook'
import { useGame } from '../../game/gameContext'
import type { StampType } from '../../game/types'
import { DraggableCard } from '../cards/DraggableCard'
import { GraphNetworkCard } from '../cards/GraphNetworkCard'
import { OrderSlipCard } from '../cards/OrderSlipCard'
import { PaymentTelemetryCard } from '../cards/PaymentTelemetryCard'
import { RulebookCard } from '../cards/RulebookCard'
import { StampBar } from '../cards/StampBar'
import { ChatPingStack } from '../feedback/ChatPingStack'
import { CitationDetailModal } from '../feedback/CitationDetailModal'
import { StampOverlay } from '../feedback/StampOverlay'
import { Desk } from '../layout/Desk'
import { LeftPanel } from '../layout/LeftPanel'
import { TopBar } from '../layout/TopBar'

const KEY_TO_STAMP: Record<string, StampType> = {
  a: 'ALLOW',
  p: 'PREVENT',
}

export function ShiftScreen() {
  const { state, dispatch } = useGame()
  const { activeTransaction, shiftConfig, lastStamp, citations, selectedCitationId } = state
  const { playStampThud, playPaperRustle, playAlertChime } = useSynthAudio()
  const lastTxId = useRef<string | null>(null)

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

  const stampingDisabled = !activeTransaction || !!lastStamp || state.isPaused

  const handleStamp = (stamp: StampType) => {
    playStampThud(stamp === 'ALLOW' ? 'allow' : stamp === 'PREVENT' ? 'prevent' : 'send3ds')
    dispatch({ type: 'STAMP', decision: stamp })
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stampingDisabled || !shiftConfig) return
      const stamp = KEY_TO_STAMP[e.key.toLowerCase()]
      if (stamp && shiftConfig.availableStamps.includes(stamp)) {
        handleStamp(stamp)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stampingDisabled, shiftConfig])

  if (!shiftConfig) return null

  const elapsedSeconds = shiftConfig.durationSeconds - state.secondsRemaining
  const selectedCitation = citations.find((c) => c.id === selectedCitationId) ?? null
  const hasGraphUpgrade = state.unlockedUpgrades.graphNetwork
  const rulebookRules = hasGraphUpgrade ? [...shiftConfig.rulebook, GRAPH_NETWORK_RULE] : shiftConfig.rulebook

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
                      dropIn
                    >
                      <PaymentTelemetryCard
                        tx={activeTransaction}
                        highlightRisk={state.unlockedUpgrades.attributeHighlighting}
                      />
                    </DraggableCard>
                    {hasGraphUpgrade && (
                      <DraggableCard
                        key={`graph-${activeTransaction.id}`}
                        title="RAVELIN GRAPH NETWORK"
                        initialPosition={{ x: 400, y: 380 }}
                        zIndex={zIndexOf('graph')}
                        onFocus={() => bringToFront('graph')}
                        width={360}
                        dropIn
                      >
                        <GraphNetworkCard network={activeTransaction.ravelin.graphNetwork} />
                      </DraggableCard>
                    )}
                  </>
                )}
                <DraggableCard
                  title="RULEBOOK"
                  initialPosition={{ x: 700, y: 20 }}
                  zIndex={zIndexOf('rulebook')}
                  onFocus={() => bringToFront('rulebook')}
                  width={280}
                >
                  <RulebookCard rules={rulebookRules} elapsedSeconds={elapsedSeconds} />
                </DraggableCard>
              </>
            )}
          </Desk>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <StampBar
              availableStamps={shiftConfig.availableStamps}
              onStamp={handleStamp}
              disabled={stampingDisabled}
              showShortcutHints={state.unlockedUpgrades.shortcutHints}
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

      {selectedCitation && (
        <CitationDetailModal citation={selectedCitation} onClose={() => dispatch({ type: 'CLEAR_CITATION' })} />
      )}

      <ChatPingStack />
    </div>
  )
}
