import mongoose, { Document, Schema } from 'mongoose';
import { GameStatus, GameResult } from '../../../shared/types';

export interface IMove {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  fen: string;
  timestamp: Date;
  playerId: string;
}

export interface ITimeControl {
  initial: number; // seconds
  increment: number; // seconds per move
}

export interface IGame extends Document {
  whitePlayer: mongoose.Types.ObjectId;
  blackPlayer: mongoose.Types.ObjectId;
  fen: string;
  moves: IMove[];
  status: GameStatus;
  winner?: mongoose.Types.ObjectId;
  result?: GameResult;
  timeControl: ITimeControl;
  whiteTimeLeft: number;
  blackTimeLeft: number;
  createdAt: Date;
  updatedAt: Date;
}

const MoveSchema = new Schema<IMove>({
  from: { type: String, required: true },
  to: { type: String, required: true },
  promotion: { type: String },
  san: { type: String, required: true },
  fen: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  playerId: { type: String, required: true }
}, { _id: false });

const TimeControlSchema = new Schema<ITimeControl>({
  initial: { type: Number, required: true, default: 600 }, // 10 minutes
  increment: { type: Number, required: true, default: 5 } // 5 seconds
}, { _id: false });

const GameSchema = new Schema<IGame>({
  whitePlayer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  blackPlayer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fen: {
    type: String,
    default: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  },
  moves: [MoveSchema],
  status: {
    type: String,
    enum: Object.values(GameStatus),
    default: GameStatus.WAITING
  },
  winner: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  result: {
    type: String,
    enum: Object.values(GameResult)
  },
  timeControl: {
    type: TimeControlSchema,
    default: () => ({ initial: 600, increment: 5 })
  },
  whiteTimeLeft: {
    type: Number,
    default: function() {
      return this.timeControl.initial;
    }
  },
  blackTimeLeft: {
    type: Number,
    default: function() {
      return this.timeControl.initial;
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
GameSchema.index({ whitePlayer: 1, status: 1 });
GameSchema.index({ blackPlayer: 1, status: 1 });
GameSchema.index({ status: 1 });

export default mongoose.model<IGame>('Game', GameSchema);
