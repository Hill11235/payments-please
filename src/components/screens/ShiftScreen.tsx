import { useEffect, useRef, useState } from 'react'
import { useSynthAudio } from '../../audio/useSynthAudio'
import { GRAPH_NETWORK_RULE } from '../../data/rulebook'
import { useGame } from '../../game/gameContext'
import type { StampType } from '../../game/types'
import type { Position } from '../../hooks/useDraggable'
import { DraggableCard } from '../cards/DraggableCard'
import { GraphNetworkCard } from '../cards/GraphNetworkCard'
import { OrderSlipCard } from '../cards/OrderSlipCard'
import { PaymentTelemetryCard } from '../cards/PaymentTelemetryCard'
import { RulebookCard } from '../cards/RulebookCard'
import { StampBar } from '../cards/StampBar'
import { AutoPilotPanel } from '../cards/AutoPilotPanel'
import { ChatPingStack } from '../feedback/ChatPingStack'
import { CitationDetailModal } from '../feedback/CitationDetailModal'
import { StampOverlay } from '../feedback/StampOverlay'
import { AutoDecisionOverlay } from '../feedback/AutoDecisionOverlay'
import { Desk } from '../layout/Desk'
import { LeftPanel } from '../layout/LeftPanel'
import { TopBar } from '../layout/TopBar'

const KEY_TO_STAMP: Record<string, StampType> = {
  a: 'ALLOW',
  p: 'PREVENT',
}

const DEFAULT_CARD_POSITIONS: Record<string, Position> = {
  slip: { x: 40, y: 30 },
  telemetry: { x: 400, y: 60 },
  graph: { x: 400, y: 340 },
  rulebook: { x: 700, y: 20 },
}

const DEFAULT_SIDEBAR_WIDTH = 320
const MIN_SIDEBAR_WIDTH = 220
const MAX_SIDEBAR_WIDTH = 560

export function ShiftScreen() {
  const { state, dispatch } = useGame()
  const { activeTransaction, shiftConfig, lastStamp, citations, selectedCitationId } = state
  const { playStampThud, playPaperRustle, playAlertChime } = useSynthAudio()
  const lastTxId = useRef<string | null>(null)
  // Card positions persist across orders (and across the graph panel appearing)
  // so the player only has to arrange the desk once per shift, not per order.
  const [cardPositions, setCardPositions] = useState<Record<string, Position>>(DEFAULT_CARD_POSITIONS)
  const updateCardPosition = (id: string, position: Position) =>
    setCardPositions((prev) => ({ ...prev, [id]: position }))

  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH)
  const sidebarContainerRef = useRef<HTMLDivElement>(null)
  const isResizingSidebar = useRef(false)

  const onSidebarResizeDown = (e: React.PointerEvent) => {
    isResizingSidebar.current = true
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onSidebarResizeMove = (e: React.PointerEvent) => {
    if (!isResizingSidebar.current || !sidebarContainerRef.current) return
    const rect = sidebarContainerRef.current.getBoundingClientRect()
    const width = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, e.clientX - rect.left))
    setSidebarWidth(width)
  }
  const onSidebarResizeUp = (e: React.PointerEvent) => {
    isResizingSidebar.current = false
    if ((e.target as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    }
  }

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

  const stampingDisabled = !activeTransaction || !!lastStamp || state.isPaused || !!state.pendingAutoDecision

  const handleStamp = (stamp: StampType) => {
    playStampThud(stamp === 'ALLOW' ? 'allow' : 'prevent')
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !state.isPaused) {
        dispatch({ type: 'PAUSE_SHIFT' })
      } else if (e.key.toLowerCase() === 'r' && state.isPaused) {
        dispatch({ type: 'RESUME_SHIFT' })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [state.isPaused, dispatch])

  if (!shiftConfig) return null

  const elapsedSeconds = shiftConfig.durationSeconds - state.secondsRemaining
  const selectedCitation = citations.find((c) => c.id === selectedCitationId) ?? null
  const hasGraphUpgrade = state.unlockedUpgrades.graphNetwork
  const rulebookRules = hasGraphUpgrade ? [...shiftConfig.rulebook, GRAPH_NETWORK_RULE] : shiftConfig.rulebook

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <TopBar />
      <div ref={sidebarContainerRef} className="flex min-h-0 flex-1">
        <div style={{ width: sidebarWidth }} className="shrink-0">
          <LeftPanel />
        </div>
        <div
          onPointerDown={onSidebarResizeDown}
          onPointerMove={onSidebarResizeMove}
          onPointerUp={onSidebarResizeUp}
          className="w-1.5 shrink-0 cursor-col-resize bg-amber-dim/30 transition hover:bg-amber/60 active:bg-amber"
          title="Drag to resize"
        />
        <div className="relative min-w-0 flex-1">
          <Desk>
            {(bringToFront, zIndexOf) => (
              <>
                {activeTransaction && (
                  <>
                    <DraggableCard
                      key={`slip-${activeTransaction.id}`}
                      title="ORDER SLIP"
                      position={cardPositions.slip}
                      onPositionChange={(p) => updateCardPosition('slip', p)}
                      zIndex={zIndexOf('slip')}
                      onFocus={() => bringToFront('slip')}
                      dropIn
                    >
                      <OrderSlipCard tx={activeTransaction} />
                    </DraggableCard>
                    <DraggableCard
                      key={`telemetry-${activeTransaction.id}`}
                      title="CARD / TELEMETRY"
                      position={cardPositions.telemetry}
                      onPositionChange={(p) => updateCardPosition('telemetry', p)}
                      zIndex={zIndexOf('telemetry')}
                      onFocus={() => bringToFront('telemetry')}
                      dropIn
                    >
                      <PaymentTelemetryCard
                        tx={activeTransaction}
                        highlightRisk={state.unlockedUpgrades.attributeHighlighting}
                        showMlRisk={state.unlockedUpgrades.mlSystem}
                      />
                    </DraggableCard>
                    {hasGraphUpgrade && (
                      <DraggableCard
                        key={`graph-${activeTransaction.id}`}
                        title="RAVELIN GRAPH NETWORK"
                        position={cardPositions.graph}
                        onPositionChange={(p) => updateCardPosition('graph', p)}
                        zIndex={zIndexOf('graph')}
                        onFocus={() => bringToFront('graph')}
                        width={460}
                        dropIn
                      >
                        <GraphNetworkCard network={activeTransaction.ravelin.graphNetwork} />
                      </DraggableCard>
                    )}
                  </>
                )}
                <DraggableCard
                  title="RULEBOOK"
                  position={cardPositions.rulebook}
                  onPositionChange={(p) => updateCardPosition('rulebook', p)}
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

          {state.unlockedUpgrades.autoPilot && (
            <div className="absolute bottom-6 left-6">
              <AutoPilotPanel
                allowMax={state.autoPilotThresholds.allowMax}
                preventMin={state.autoPilotThresholds.preventMin}
                onChange={(allowMax, preventMin) =>
                  dispatch({ type: 'SET_AUTO_PILOT_THRESHOLDS', allowMax, preventMin })
                }
              />
            </div>
          )}

          {!activeTransaction && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-pixel text-3xl text-amber/60">
              WAITING FOR NEXT ORDER…
            </div>
          )}

          {lastStamp && (
            <StampOverlay stamp={lastStamp} onDone={() => dispatch({ type: 'CLEAR_OUTCOME' })} />
          )}

          {state.pendingAutoDecision && activeTransaction && (
            <AutoDecisionOverlay
              key={activeTransaction.id}
              stamp={state.pendingAutoDecision}
              customerName={activeTransaction.customerName}
              orderId={activeTransaction.id}
              onDone={() => dispatch({ type: 'RESOLVE_AUTO_DECISION' })}
            />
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
