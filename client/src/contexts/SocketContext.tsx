import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { 
  ServerToClientEvents, 
  ClientToServerEvents, 
  GameState, 
  Move, 
  GameResult 
} from '../../shared/types'
import toast from 'react-hot-toast'

interface SocketContextType {
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null
  isConnected: boolean
  currentGame: GameState | null
  joinMatchmaking: () => void
  leaveMatchmaking: () => void
  makeMove: (move: { from: string; to: string; promotion?: string }) => void
  resign: () => void
  reconnectToGame: (gameId: string) => void
  matchmakingPosition: number | null
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

interface SocketProviderProps {
  children: ReactNode
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const { token, user } = useAuth()
  const [socket, setSocket] = useState<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [currentGame, setCurrentGame] = useState<GameState | null>(null)
  const [matchmakingPosition, setMatchmakingPosition] = useState<number | null>(null)

  useEffect(() => {
    if (token && user) {
      const newSocket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token
        }
      })

      // Connection events
      newSocket.on('connect', () => {
        console.log('Connected to server')
        setIsConnected(true)
      })

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server')
        setIsConnected(false)
      })

      // Game events
      newSocket.on('game_created', (gameState: GameState) => {
        console.log('Game created:', gameState)
        setCurrentGame(gameState)
        setMatchmakingPosition(null)
        toast.success('Game found! Starting...')
      })

      newSocket.on('game_joined', (gameState: GameState) => {
        console.log('Joined game:', gameState)
        setCurrentGame(gameState)
        setMatchmakingPosition(null)
      })

      newSocket.on('move_made', (move: Move, gameState: GameState) => {
        console.log('Move made:', move)
        setCurrentGame(gameState)
      })

      newSocket.on('game_over', (result: GameResult, gameState: GameState) => {
        console.log('Game over:', result)
        setCurrentGame(gameState)
        
        let message = ''
        switch (result) {
          case 'white_wins':
            message = gameState.whitePlayer.id === user?._id ? 'You won!' : 'You lost!'
            break
          case 'black_wins':
            message = gameState.blackPlayer.id === user?._id ? 'You won!' : 'You lost!'
            break
          case 'draw':
            message = 'Game ended in a draw!'
            break
          case 'abandoned':
            message = 'Game abandoned'
            break
        }
        
        toast.success(message)
      })

      newSocket.on('player_disconnected', (playerId: string) => {
        console.log('Player disconnected:', playerId)
        toast.info('Opponent disconnected')
      })

      newSocket.on('player_reconnected', (playerId: string) => {
        console.log('Player reconnected:', playerId)
        toast.info('Opponent reconnected')
      })

      newSocket.on('matchmaking_update', (position: number) => {
        console.log('Matchmaking position:', position)
        setMatchmakingPosition(position)
      })

      newSocket.on('error', (message: string) => {
        console.error('Socket error:', message)
        toast.error(message)
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
      }
    } else {
      if (socket) {
        socket.close()
        setSocket(null)
        setIsConnected(false)
        setCurrentGame(null)
        setMatchmakingPosition(null)
      }
    }
  }, [token, user])

  const joinMatchmaking = () => {
    if (socket && isConnected) {
      socket.emit('join_matchmaking')
      toast.info('Joining matchmaking...')
    }
  }

  const leaveMatchmaking = () => {
    if (socket && isConnected) {
      socket.emit('leave_matchmaking')
      setMatchmakingPosition(null)
      toast.info('Left matchmaking')
    }
  }

  const makeMove = (move: { from: string; to: string; promotion?: string }) => {
    if (socket && isConnected && currentGame) {
      socket.emit('make_move', move)
    }
  }

  const resign = () => {
    if (socket && isConnected && currentGame) {
      socket.emit('resign')
      toast.info('You resigned from the game')
    }
  }

  const reconnectToGame = (gameId: string) => {
    if (socket && isConnected) {
      socket.emit('reconnect', gameId)
    }
  }

  const value: SocketContextType = {
    socket,
    isConnected,
    currentGame,
    joinMatchmaking,
    leaveMatchmaking,
    makeMove,
    resign,
    reconnectToGame,
    matchmakingPosition
  }

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}
