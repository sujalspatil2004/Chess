import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { Flag, RotateCcw, Crown } from 'lucide-react'

export const Game = () => {
  const { gameId } = useParams()
  const { user } = useAuth()
  const { currentGame, makeMove, resign, reconnectToGame, isConnected } = useSocket()
  const navigate = useNavigate()
  const [isPlayerTurn, setIsPlayerTurn] = useState(false)
  const [playerColor, setPlayerColor] = useState('white')

  useEffect(() => {
    if (!isConnected) {
      navigate('/')
      return
    }

    if (gameId && !currentGame) {
      reconnectToGame(gameId)
    }
  }, [gameId, isConnected, currentGame, reconnectToGame, navigate])

  useEffect(() => {
    if (currentGame && user) {
      const isWhitePlayer = currentGame.whitePlayer.id === user._id
      const isBlackPlayer = currentGame.blackPlayer.id === user._id
      
      if (isWhitePlayer) {
        setPlayerColor('white')
        setIsPlayerTurn(currentGame.currentPlayer === 'white')
      } else if (isBlackPlayer) {
        setPlayerColor('black')
        setIsPlayerTurn(currentGame.currentPlayer === 'black')
      } else {
        navigate('/')
      }
    }
  }, [currentGame, user, navigate])

  const handleResign = () => {
    if (window.confirm('Are you sure you want to resign?')) {
      resign()
    }
  }

  if (!currentGame) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-slate-400 text-lg">Loading game...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Crown size={40} className="text-yellow-400" />
            Chess Game
          </h1>
          <p className="text-slate-400">
            {isPlayerTurn ? 'Your turn' : 'Opponent\'s turn'}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Game Board Placeholder */}
          <div className="flex-1 flex justify-center">
            <div className="chess-board-container">
              <div className="w-96 h-96 bg-slate-800 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">♔</div>
                  <p className="text-slate-400">Chess Board</p>
                  <p className="text-sm text-slate-500 mt-2">react-chessboard will be integrated here</p>
                </div>
              </div>
            </div>
          </div>

          {/* Game Info */}
          <div className="w-full lg:w-80 space-y-6">
            {/* Player Info */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Game Info</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">White:</span>
                  <span className="text-white font-medium">{currentGame.whitePlayer.username}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Black:</span>
                  <span className="text-white font-medium">{currentGame.blackPlayer.username}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-green-400 font-medium capitalize">{currentGame.status}</span>
                </div>
              </div>
            </div>

            {/* Game Controls */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Controls</h3>
              <div className="space-y-3">
                <button
                  onClick={handleResign}
                  className="btn btn-danger w-full"
                  disabled={currentGame.status !== 'in_progress'}
                >
                  <Flag size={20} />
                  Resign
                </button>
                
                <button
                  onClick={() => window.location.reload()}
                  className="btn btn-secondary w-full"
                >
                  <RotateCcw size={20} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Move History */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-4">Move History</h3>
              <div className="max-h-64 overflow-y-auto">
                {currentGame.moves.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">No moves yet</p>
                ) : (
                  <div className="space-y-2">
                    {currentGame.moves.map((move, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-slate-800 rounded">
                        <span className="text-white font-mono">{move.san}</span>
                        <span className="text-slate-400 text-sm">
                          {new Date(move.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
