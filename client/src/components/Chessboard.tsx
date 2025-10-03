import { useMemo } from 'react'
import { Chessboard } from 'react-chessboard'
import { Chess } from 'chess.js'
import { GameState, Move } from '../../shared/types'

interface ChessboardProps {
  gameState: GameState
  onMove: (move: { from: string; to: string; promotion?: string }) => void
  isPlayerTurn: boolean
  playerColor: 'white' | 'black'
}

export const ChessboardComponent = ({ 
  gameState, 
  onMove, 
  isPlayerTurn, 
  playerColor 
}: ChessboardProps) => {
  const chess = useMemo(() => {
    const game = new Chess(gameState.fen)
    return game
  }, [gameState.fen])

  const onDrop = (sourceSquare: string, targetSquare: string, piece: string) => {
    if (!isPlayerTurn) return false

    try {
      const move = chess.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: piece[1] === 'P' && (targetSquare[1] === '8' || targetSquare[1] === '1') ? 'q' : undefined
      })

      if (move) {
        onMove({
          from: sourceSquare,
          to: targetSquare,
          promotion: move.promotion
        })
        return true
      }
    } catch (error) {
      console.error('Invalid move:', error)
    }

    return false
  }

  const getSquareStyles = (sourceSquare: string, targetSquare: string, piece: string) => {
    const styles: any = {}

    // Highlight last move
    if (gameState.lastMove) {
      if (sourceSquare === gameState.lastMove.from || targetSquare === gameState.lastMove.to) {
        styles.backgroundColor = 'rgba(255, 255, 0, 0.4)'
      }
    }

    // Highlight possible moves for selected piece
    if (sourceSquare) {
      const moves = chess.moves({ square: sourceSquare, verbose: true })
      moves.forEach((move) => {
        if (move.to === targetSquare) {
          styles.backgroundColor = 'rgba(0, 255, 0, 0.3)'
        }
      })
    }

    return styles
  }

  const getPosition = () => {
    return chess.fen()
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-4 shadow-lg">
        <Chessboard
          position={getPosition()}
          onPieceDrop={onDrop}
          customSquareStyles={getSquareStyles}
          boardOrientation={playerColor}
          arePiecesDraggable={isPlayerTurn}
          customBoardStyle={{
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}
          customDarkSquareStyle={{ backgroundColor: '#b58863' }}
          customLightSquareStyle={{ backgroundColor: '#f0d9b5' }}
        />
      </div>
    </div>
  )
}
