import type { GraphNetwork } from '../../game/types'

interface GraphNetworkCardProps {
  network?: GraphNetwork
}

function nodeColor(isCurrentOrder: boolean | undefined, isFraudConfirmed: boolean): string {
  if (isCurrentOrder) return 'var(--color-stamp-3ds)'
  if (isFraudConfirmed) return 'var(--color-alarm-red)'
  return 'var(--color-paper-dark)'
}

export function GraphNetworkCard({ network }: GraphNetworkCardProps) {
  if (!network || network.nodes.length === 0) {
    return (
      <div className="font-mono-term text-xs leading-relaxed">
        <div className="mb-1 font-pixel text-lg text-ink">RAVELIN GRAPH NETWORK</div>
        <div className="italic opacity-60">No network data for this order.</div>
      </div>
    )
  }

  const nodeById = new Map(network.nodes.map((n) => [n.id, n]))
  const hasFraudNode = network.nodes.some((n) => n.isFraudConfirmed)

  return (
    <div className="font-mono-term text-xs leading-relaxed">
      <div className="mb-1 font-pixel text-lg text-ink">RAVELIN GRAPH NETWORK</div>
      <svg viewBox="0 0 100 100" className="h-48 w-full">
        {network.edges.map((edge) => {
          const source = nodeById.get(edge.source)
          const target = nodeById.get(edge.target)
          if (!source || !target) return null
          return (
            <line
              key={`${edge.source}-${edge.target}`}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              stroke="var(--color-amber-dim)"
              strokeWidth={0.8}
            />
          )
        })}
        {network.nodes.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.isCurrentOrder || node.isFraudConfirmed ? 5 : 3.5}
              fill={nodeColor(node.isCurrentOrder, node.isFraudConfirmed)}
              stroke="var(--color-ink)"
              strokeWidth={0.5}
            />
            <text
              x={node.x}
              y={node.y + (node.y > 50 ? -7 : 9)}
              fontSize={3.4}
              textAnchor="middle"
              fill="var(--color-ink)"
              opacity={0.8}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-2 border-t border-ink/20 pt-1 italic opacity-70">
        {hasFraudNode
          ? 'Blue = this order. Red = confirmed fraud. Trace the path and count the hops between them.'
          : 'Blue = this order. No confirmed fraud node linked within range.'}
      </div>
    </div>
  )
}
