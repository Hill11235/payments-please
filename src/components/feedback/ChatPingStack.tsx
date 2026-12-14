import { useEffect } from 'react'
import { useGame } from '../../game/gameContext'
import type { ChatMessage } from '../../game/types'

const AUTO_DISMISS_MS = 6000

const SENDER_STYLE: Record<ChatMessage['sender'], string> = {
  'Head of Risk': 'border-alarm-red text-alarm-red',
  'VP of Growth': 'border-amber text-amber',
  Compliance: 'border-terminal-green text-terminal-green',
}

function ChatBubble({ message, onDismiss }: { message: ChatMessage; onDismiss: () => void }) {
  useEffect(() => {
    const timeout = setTimeout(onDismiss, AUTO_DISMISS_MS)
    return () => clearTimeout(timeout)
  }, [onDismiss])

  return (
    <div
      className={`animate-citation-feed w-72 rounded-sm border-2 bg-desk-bg-light px-3 py-2 shadow-2xl ${SENDER_STYLE[message.sender]}`}
    >
      <div className="font-pixel mb-1 flex items-center justify-between text-sm">
        <span>{message.sender}</span>
        <button onClick={onDismiss} className="opacity-50 hover:opacity-100">
          ✕
        </button>
      </div>
      <div className="font-mono-term text-xs leading-snug text-paper">{message.text}</div>
    </div>
  )
}

export function ChatPingStack() {
  const { state, dispatch } = useGame()

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex flex-col-reverse gap-2">
      {state.chatMessages.map((m) => (
        <div key={m.id} className="pointer-events-auto">
          <ChatBubble message={m} onDismiss={() => dispatch({ type: 'DISMISS_CHAT', id: m.id })} />
        </div>
      ))}
    </div>
  )
}
