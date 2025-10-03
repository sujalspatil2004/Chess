import React, { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const SocketContext = createContext()

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

export const SocketProvider = ({ children }) => {
  const { token, user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [currentGame, setCurrentGame] = useState(null)
  const [matchmakingPosition, setMatchmakingPosition] = useState(null)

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
      newSocket.on('game_created', (gameState) => {
        console.log('Game created:', gameState)
        setCurrentGame(gameState)
        setMatchmakingPosition(null)
        toast.success('Game found! Starting...', {
          style: {
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: 'white',
          }
        })
      })

      newSocket.on('game_joined', (gameState) => {
        console.log('Joined game:', gameState)
        setCurrentGame(gameState)
        setMatchmakingPosition(null)
      })

      newSocket.on('move_made', (move, gameState) => {
        console.log('Move made:', move)
        setCurrentGame(gameState)
      })

      newSocket.on('game_over', (result, gameState) => {
        console.log('Game over:', result)
        setCurrentGame(gameState)
        
        let message = ''
        switch (result) {
          case 'white_wins':
            message = gameState.whitePlayer.id === user?._id ? 'You won! 🎉' : 'You lost! 😔'
            break
          case 'black_wins':
            message = gameState.blackPlayer.id === user?._id ? 'You won! 🎉' : 'You lost! 😔'
            break
          case 'draw':
            message = 'Game ended in a draw! 🤝'
            break
          case 'abandoned':
            message = 'Game abandoned'
            break
        }
        
        toast.success(message, {
          duration: 5000,
          style: {
            background: result === 'draw' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 
                       message.includes('won') ? 'linear-gradient(135deg, #10b981, #059669)' :
                       'linear-gradient(135deg, #ef4444, #dc2626)',
            color: 'white',
          }
        })
      })

      newSocket.on('player_disconnected', (playerId) => {
        console.log('Player disconnected:', playerId)
        toast.info('Opponent disconnected', {
          style: {
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: 'white',
          }
        })
      })

      newSocket.on('player_reconnected', (playerId) => {
        console.log('Player reconnected:', playerId)
        toast.info('Opponent reconnected', {
          style: {
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: 'white',
          }
        })
      })

      newSocket.on('matchmaking_update', (position) => {
        console.log('Matchmaking position:', position)
        setMatchmakingPosition(position)
      })

      newSocket.on('error', (message) => {
        console.error('Socket error:', message)
        toast.error(message, {
          style: {
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            color: 'white',
          }
        })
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
      toast.info('Joining matchmaking...', {
        style: {
          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
          color: 'white',
        }
      })
    }
  }

  const leaveMatchmaking = () => {
    if (socket && isConnected) {
      socket.emit('leave_matchmaking')
      setMatchmakingPosition(null)
      toast.info('Left matchmaking', {
        style: {
          background: 'linear-gradient(135deg, #6b7280, #4b5563)',
          color: 'white',
        }
      })
    }
  }

  const makeMove = (move) => {
    if (socket && isConnected && currentGame) {
      socket.emit('make_move', move)
    }
  }

  const resign = () => {
    if (socket && isConnected && currentGame) {
      socket.emit('resign')
      toast.info('You resigned from the game', {
        style: {
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          color: 'white',
        }
      })
    }
  }

  const reconnectToGame = (gameId) => {
    if (socket && isConnected) {
      socket.emit('reconnect', gameId)
    }
  }

  const value = {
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
