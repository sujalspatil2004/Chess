// Shared TypeScript interfaces for client and server

export interface User {
  _id: string;
  username: string;
  email: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Game {
  _id: string;
  whitePlayer: string; // User ID
  blackPlayer: string; // User ID
  fen: string;
  moves: Move[];
  status: GameStatus;
  winner?: string; // User ID
  result?: GameResult;
  timeControl: TimeControl;
  createdAt: Date;
  updatedAt: Date;
}

export interface Move {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  fen: string;
  timestamp: Date;
  playerId: string;
}

export interface TimeControl {
  initial: number; // seconds
  increment: number; // seconds per move
}

export enum GameStatus {
  WAITING = 'waiting',
  IN_PROGRESS = 'in_progress',
  FINISHED = 'finished',
  ABANDONED = 'abandoned'
}

export enum GameResult {
  WHITE_WINS = 'white_wins',
  BLACK_WINS = 'black_wins',
  DRAW = 'draw',
  ABANDONED = 'abandoned'
}

export interface Player {
  id: string;
  username: string;
  rating: number;
  timeLeft: number;
  isConnected: boolean;
}

export interface GameState {
  gameId: string;
  fen: string;
  moves: Move[];
  whitePlayer: Player;
  blackPlayer: Player;
  currentPlayer: 'white' | 'black';
  status: GameStatus;
  result?: GameResult;
  lastMove?: Move;
}

// Socket Events
export interface ServerToClientEvents {
  game_created: (gameState: GameState) => void;
  game_joined: (gameState: GameState) => void;
  move_made: (move: Move, gameState: GameState) => void;
  game_over: (result: GameResult, gameState: GameState) => void;
  player_disconnected: (playerId: string) => void;
  player_reconnected: (playerId: string) => void;
  error: (message: string) => void;
  matchmaking_update: (position: number) => void;
}

export interface ClientToServerEvents {
  join_matchmaking: () => void;
  leave_matchmaking: () => void;
  make_move: (move: { from: string; to: string; promotion?: string }) => void;
  resign: () => void;
  offer_draw: () => void;
  accept_draw: () => void;
  decline_draw: () => void;
  reconnect: (gameId: string) => void;
}

// API Response types
export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Request types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface MoveRequest {
  from: string;
  to: string;
  promotion?: string;
}
