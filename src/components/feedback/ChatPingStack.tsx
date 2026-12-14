import { useEffect } from 'react'
import { useGame } from '../../game/gameContext'
import type { ChatMessage } from '../../game/types'

const AUTO_DISMISS_MS = 8000

const SENDER_STYLE: Record<ChatMessage['sender'], string> = {
  'Head of Risk': 'border-alarm-red text-alarm-red',
  'VP of Growth': 'border-amber text-amber',
  Compliance: 'border-terminal-green text-terminal-green',
  'Overfriendly Colleague': 'border-blue-400 text-blue-300',
}

function ChatBubble({ message, onDismiss }: { message: ChatMessage; onDismiss: () => void }) {
  useEffect(() => {
    const timeout = setTimeout(onDismiss, AUTO_DISMISS_MS)
    return () => clearTimeout(timeout)
  }, [onDismiss])

  return (
    <div
      className={`animate-citation-feed w-96 rounded-sm border-2 bg-desk-bg-light px-4 py-3 shadow-2xl ${SENDER_STYLE[message.sender]}`}
    >
      <div className="font-pixel mb-1.5 flex items-center justify-between text-lg">
        <span>{message.sender}</span>
        <button onClick={onDismiss} className="text-base opacity-50 hover:opacity-100">
          ✕
        </button>
      </div>
      <div className="font-mono-term text-sm leading-snug text-paper">{message.text}</div>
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
