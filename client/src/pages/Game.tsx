import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { ChessboardComponent } from '../components/Chessboard'
import { GameInfo } from '../components/GameInfo'
import { MoveHistory } from '../components/MoveHistory'
import { Flag, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

export const Game = () => {
  const { gameId } = useParams<{ gameId: string }>()
  const { user } = useAuth()
  const { currentGame, makeMove, resign, reconnectToGame, isConnected } = useSocket()
  const navigate = useNavigate()
  const [isPlayerTurn, setIsPlayerTurn] = useState(false)
  const [playerColor, setPlayerColor] = useState<'white' | 'black'>('white')

  useEffect(() => {
    if (!isConnected) {
      toast.error('Not connected to server')
      navigate('/')
      return
    }

    if (gameId && !currentGame) {
      // Try to reconnect to the game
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
        // User is not part of this game
        toast.error('You are not authorized to view this game')
        navigate('/')
      }
    }
  }, [currentGame, user, navigate])

  const handleMove = (move: { from: string; to: string; promotion?: string }) => {
    if (!isPlayerTurn) {
      toast.error('Not your turn')
      return
    }
    makeMove(move)
  }

  const handleResign = () => {
    if (window.confirm('Are you sure you want to resign?')) {
      resign()
    }
  }

  if (!currentGame) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading game...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Chessboard */}
          <div className="flex-1 flex justify-center">
            <ChessboardComponent
              gameState={currentGame}
              onMove={handleMove}
              isPlayerTurn={isPlayerTurn}
              playerColor={playerColor}
            />
          </div>

          {/* Game Info and Controls */}
          <div className="w-full lg:w-80 space-y-6">
            {/* Game Info */}
            <GameInfo gameState={currentGame} currentUserId={user?._id || ''} />

            {/* Game Controls */}
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Game Controls</h3>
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
            <MoveHistory 
              moves={currentGame.moves} 
              currentUserId={user?._id || ''} 
            />
          </div>
        </div>
      </div>
    </div>
  )
}
