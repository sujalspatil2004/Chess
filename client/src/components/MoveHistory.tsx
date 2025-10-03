import { Move } from '../../shared/types'
import { ScrollText } from 'lucide-react'

interface MoveHistoryProps {
  moves: Move[]
  currentUserId: string
}

export const MoveHistory = ({ moves, currentUserId }: MoveHistoryProps) => {
  const formatMoveNumber = (index: number) => {
    return Math.floor(index / 2) + 1
  }

  const isPlayerMove = (move: Move) => {
    return move.playerId === currentUserId
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="flex items-center space-x-2">
          <ScrollText size={20} className="text-blue-500" />
          <h3 className="card-title">Move History</h3>
        </div>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {moves.length === 0 ? (
          <p className="text-gray-400 text-center py-4">No moves yet</p>
        ) : (
          <div className="space-y-2">
            {moves.map((move, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-2 rounded ${
                  isPlayerMove(move) 
                    ? 'bg-blue-900/30 border-l-4 border-blue-500' 
                    : 'bg-gray-700/30'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-400 w-8">
                    {index % 2 === 0 ? formatMoveNumber(index) : ''}
                  </span>
                  <span className="font-mono text-white">
                    {move.san}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(move.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
