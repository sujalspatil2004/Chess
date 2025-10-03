import { GameState, Player } from '../../shared/types'
import { Clock, User, Trophy } from 'lucide-react'

interface GameInfoProps {
  gameState: GameState
  currentUserId: string
}

export const GameInfo = ({ gameState, currentUserId }: GameInfoProps) => {
  const isWhitePlayer = gameState.whitePlayer.id === currentUserId
  const isBlackPlayer = gameState.blackPlayer.id === currentUserId
  const isPlayerTurn = (isWhitePlayer && gameState.currentPlayer === 'white') || 
                      (isBlackPlayer && gameState.currentPlayer === 'black')

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getPlayerStatus = (player: Player) => {
    if (!player.isConnected) return 'Disconnected'
    if (player.id === currentUserId) return 'You'
    return 'Opponent'
  }

  return (
    <div className="w-full max-w-md space-y-4">
      {/* White Player */}
      <div className={`card ${isWhitePlayer ? 'ring-2 ring-blue-500' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <User size={20} className="text-white" />
            <span className="font-semibold text-white">White</span>
            {isWhitePlayer && <span className="text-blue-400 text-sm">(You)</span>}
          </div>
          <div className="flex items-center space-x-2">
            <Trophy size={16} className="text-yellow-500" />
            <span className="text-sm text-gray-300">{gameState.whitePlayer.rating}</span>
          </div>
        </div>
        <div className="text-lg font-bold text-white mb-2">
          {gameState.whitePlayer.username}
        </div>
        <div className="flex items-center space-x-2">
          <Clock size={16} className="text-gray-400" />
          <span className={`text-lg font-mono ${
            gameState.whitePlayer.timeLeft < 60 ? 'text-red-500' : 'text-gray-300'
          }`}>
            {formatTime(gameState.whitePlayer.timeLeft)}
          </span>
        </div>
        <div className="text-sm text-gray-400">
          Status: {getPlayerStatus(gameState.whitePlayer)}
        </div>
      </div>

      {/* Game Status */}
      <div className="card text-center">
        <div className="text-lg font-semibold text-white mb-2">
          {gameState.status === 'in_progress' && (
            <span className={isPlayerTurn ? 'text-green-400' : 'text-gray-400'}>
              {isPlayerTurn ? 'Your Turn' : 'Opponent\'s Turn'}
            </span>
          )}
          {gameState.status === 'finished' && (
            <span className="text-yellow-400">Game Over</span>
          )}
        </div>
        {gameState.lastMove && (
          <div className="text-sm text-gray-400">
            Last move: {gameState.lastMove.san}
          </div>
        )}
      </div>

      {/* Black Player */}
      <div className={`card ${isBlackPlayer ? 'ring-2 ring-blue-500' : ''}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <User size={20} className="text-gray-800" />
            <span className="font-semibold text-gray-800">Black</span>
            {isBlackPlayer && <span className="text-blue-400 text-sm">(You)</span>}
          </div>
          <div className="flex items-center space-x-2">
            <Trophy size={16} className="text-yellow-500" />
            <span className="text-sm text-gray-600">{gameState.blackPlayer.rating}</span>
          </div>
        </div>
        <div className="text-lg font-bold text-gray-800 mb-2">
          {gameState.blackPlayer.username}
        </div>
        <div className="flex items-center space-x-2">
          <Clock size={16} className="text-gray-600" />
          <span className={`text-lg font-mono ${
            gameState.blackPlayer.timeLeft < 60 ? 'text-red-500' : 'text-gray-600'
          }`}>
            {formatTime(gameState.blackPlayer.timeLeft)}
          </span>
        </div>
        <div className="text-sm text-gray-600">
          Status: {getPlayerStatus(gameState.blackPlayer)}
        </div>
      </div>
    </div>
  )
}
