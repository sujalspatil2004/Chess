import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Chess } from 'chess.js';
import User from '../models/User';
import Game from '../models/Game';
import { getRedisClient } from '../config/redis';
import { 
  ServerToClientEvents, 
  ClientToServerEvents, 
  GameState, 
  Player, 
  Move, 
  GameStatus, 
  GameResult 
} from '../../../shared/types';

interface AuthenticatedSocket extends Socket<ClientToServerEvents, ServerToClientEvents> {
  userId?: string;
  currentGameId?: string;
}

// Store active games and matchmaking queue
const activeGames = new Map<string, GameState>();
const matchmakingQueue: string[] = [];
const playerSockets = new Map<string, AuthenticatedSocket>();

export const setupSocketHandlers = (io: Server<ClientToServerEvents, ServerToClientEvents>) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error('JWT_SECRET not configured');
      }

      const decoded = jwt.verify(token, jwtSecret) as { userId: string };
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id?.toString() || '';
      playerSockets.set(socket.userId, socket);
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`);

    // Join matchmaking
    socket.on('join_matchmaking', async () => {
      try {
        if (!socket.userId) return;

        // Remove from any existing matchmaking
        const index = matchmakingQueue.indexOf(socket.userId);
        if (index > -1) {
          matchmakingQueue.splice(index, 1);
        }

        // Add to matchmaking queue
        matchmakingQueue.push(socket.userId);
        
        // Notify user of position in queue
        socket.emit('matchmaking_update', matchmakingQueue.length);

        // Try to match players
        await tryMatchPlayers(io);
      } catch (error) {
        console.error('Join matchmaking error:', error);
        socket.emit('error', 'Failed to join matchmaking');
      }
    });

    // Leave matchmaking
    socket.on('leave_matchmaking', () => {
      if (!socket.userId) return;

      const index = matchmakingQueue.indexOf(socket.userId);
      if (index > -1) {
        matchmakingQueue.splice(index, 1);
      }
    });

    // Make a move
    socket.on('make_move', async (moveData: { from: string; to: string; promotion?: string }) => {
      try {
        if (!socket.userId || !socket.currentGameId) return;

        const gameState = activeGames.get(socket.currentGameId);
        if (!gameState) {
          socket.emit('error', 'Game not found');
          return;
        }

        // Validate move
        const chess = new Chess(gameState.fen);
        const move = chess.move({
          from: moveData.from,
          to: moveData.to,
          promotion: moveData.promotion
        });

        if (!move) {
          socket.emit('error', 'Invalid move');
          return;
        }

        // Check if it's the player's turn
        const isWhitePlayer = gameState.whitePlayer.id === socket.userId;
        const isBlackPlayer = gameState.blackPlayer.id === socket.userId;
        
        if ((isWhitePlayer && gameState.currentPlayer !== 'white') ||
            (isBlackPlayer && gameState.currentPlayer !== 'black')) {
          socket.emit('error', 'Not your turn');
          return;
        }

        // Create move object
        const moveObj: Move = {
          from: moveData.from,
          to: moveData.to,
          promotion: moveData.promotion,
          san: move.san,
          fen: chess.fen(),
          timestamp: new Date(),
          playerId: socket.userId
        };

        // Update game state
        gameState.fen = chess.fen();
        gameState.moves.push(moveObj);
        gameState.lastMove = moveObj;
        gameState.currentPlayer = gameState.currentPlayer === 'white' ? 'black' : 'white';

        // Update time (simplified - in production, implement proper time management)
        if (isWhitePlayer) {
          gameState.whitePlayer.timeLeft = Math.max(0, gameState.whitePlayer.timeLeft - 1);
        } else {
          gameState.blackPlayer.timeLeft = Math.max(0, gameState.blackPlayer.timeLeft - 1);
        }

        // Check for game over
        if (chess.isGameOver()) {
          gameState.status = GameStatus.FINISHED;
          
          if (chess.isCheckmate()) {
            gameState.result = isWhitePlayer ? GameResult.WHITE_WINS : GameResult.BLACK_WINS;
          } else if (chess.isDraw()) {
            gameState.result = GameResult.DRAW;
          }

          // Save game to database
          await saveGameToDatabase(gameState);
          
          // Notify both players
          io.to(socket.currentGameId).emit('game_over', gameState.result!, gameState);
        } else {
          // Broadcast move to both players
          io.to(socket.currentGameId).emit('move_made', moveObj, gameState);
        }

        // Store in Redis for persistence
        await storeGameInRedis(gameState);

      } catch (error) {
        console.error('Make move error:', error);
        socket.emit('error', 'Failed to make move');
      }
    });

    // Resign
    socket.on('resign', async () => {
      try {
        if (!socket.userId || !socket.currentGameId) return;

        const gameState = activeGames.get(socket.currentGameId);
        if (!gameState) return;

        gameState.status = GameStatus.FINISHED;
        gameState.result = gameState.whitePlayer.id === socket.userId ? 
          GameResult.BLACK_WINS : GameResult.WHITE_WINS;

        // Save game to database
        await saveGameToDatabase(gameState);

        // Notify both players
        io.to(socket.currentGameId).emit('game_over', gameState.result, gameState);

        // Clean up
        activeGames.delete(socket.currentGameId);
        await removeGameFromRedis(socket.currentGameId);

      } catch (error) {
        console.error('Resign error:', error);
        socket.emit('error', 'Failed to resign');
      }
    });

    // Reconnect to game
    socket.on('reconnect', async (gameId: string) => {
      try {
        if (!socket.userId) return;

        // Try to restore game from Redis
        const gameState = await restoreGameFromRedis(gameId);
        if (!gameState) {
          socket.emit('error', 'Game not found');
          return;
        }

        // Check if user is part of this game
        if (gameState.whitePlayer.id !== socket.userId && gameState.blackPlayer.id !== socket.userId) {
          socket.emit('error', 'Not authorized to join this game');
          return;
        }

        // Join game room
        socket.join(gameId);
        socket.currentGameId = gameId;
        activeGames.set(gameId, gameState);

        // Notify user of current game state
        socket.emit('game_joined', gameState);

        // Notify other player of reconnection
        socket.to(gameId).emit('player_reconnected', socket.userId);

      } catch (error) {
        console.error('Reconnect error:', error);
        socket.emit('error', 'Failed to reconnect to game');
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
      
      if (socket.userId) {
        playerSockets.delete(socket.userId);
        
        // Remove from matchmaking
        const index = matchmakingQueue.indexOf(socket.userId);
        if (index > -1) {
          matchmakingQueue.splice(index, 1);
        }

        // Notify other player if in a game
        if (socket.currentGameId) {
          socket.to(socket.currentGameId).emit('player_disconnected', socket.userId);
        }
      }
    });
  });
};

// Helper functions
async function tryMatchPlayers(io: Server<ClientToServerEvents, ServerToClientEvents>) {
  if (matchmakingQueue.length < 2) return;

  try {
    // Get two players from queue
    const player1Id = matchmakingQueue.shift()!;
    const player2Id = matchmakingQueue.shift()!;

    // Get player data
    const [player1, player2] = await Promise.all([
      User.findById(player1Id).select('username rating'),
      User.findById(player2Id).select('username rating')
    ]);

    if (!player1 || !player2) {
      // Put players back in queue if user not found
      matchmakingQueue.unshift(player1Id, player2Id);
      return;
    }

    // Create new game
    const game = new Game({
      whitePlayer: player1Id,
      blackPlayer: player2Id,
      status: GameStatus.IN_PROGRESS
    });

    await game.save();

    // Create game state
    const gameState: GameState = {
      gameId: game._id?.toString() || '',
      fen: game.fen,
      moves: [],
      whitePlayer: {
        id: player1Id,
        username: player1.username,
        rating: player1.rating,
        timeLeft: game.timeControl.initial,
        isConnected: true
      },
      blackPlayer: {
        id: player2Id,
        username: player2.username,
        rating: player2.rating,
        timeLeft: game.timeControl.initial,
        isConnected: true
      },
      currentPlayer: 'white',
      status: GameStatus.IN_PROGRESS
    };

    // Store in active games
    activeGames.set(game._id?.toString() || '', gameState);

    // Store in Redis
    await storeGameInRedis(gameState);

    // Join both players to game room
    const player1Socket = playerSockets.get(player1Id);
    const player2Socket = playerSockets.get(player2Id);

    if (player1Socket) {
      player1Socket.join(game._id?.toString() || '');
      player1Socket.currentGameId = game._id?.toString() || '';
      player1Socket.emit('game_created', gameState);
    }

    if (player2Socket) {
      player2Socket.join(game._id?.toString() || '');
      player2Socket.currentGameId = game._id?.toString() || '';
      player2Socket.emit('game_joined', gameState);
    }

  } catch (error) {
    console.error('Match players error:', error);
  }
}

async function storeGameInRedis(gameState: GameState) {
  try {
    const redis = getRedisClient();
    await redis.setEx(
      `game:${gameState.gameId}`,
      3600, // 1 hour expiry
      JSON.stringify(gameState)
    );
  } catch (error) {
    console.error('Store game in Redis error:', error);
  }
}

async function restoreGameFromRedis(gameId: string): Promise<GameState | null> {
  try {
    const redis = getRedisClient();
    const gameData = await redis.get(`game:${gameId}`);
    return gameData ? JSON.parse(gameData) : null;
  } catch (error) {
    console.error('Restore game from Redis error:', error);
    return null;
  }
}

async function removeGameFromRedis(gameId: string) {
  try {
    const redis = getRedisClient();
    await redis.del(`game:${gameId}`);
  } catch (error) {
    console.error('Remove game from Redis error:', error);
  }
}

async function saveGameToDatabase(gameState: GameState) {
  try {
    await Game.findByIdAndUpdate(gameState.gameId, {
      fen: gameState.fen,
      moves: gameState.moves,
      status: gameState.status,
      result: gameState.result,
      winner: gameState.result && gameState.result !== GameResult.DRAW ? 
        (gameState.result === GameResult.WHITE_WINS ? gameState.whitePlayer.id : gameState.blackPlayer.id) : 
        undefined
    });
  } catch (error) {
    console.error('Save game to database error:', error);
  }
}
