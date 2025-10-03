const mongoose = require('mongoose');

const MoveSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  promotion: { type: String },
  san: { type: String, required: true },
  fen: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  playerId: { type: String, required: true }
}, { _id: false });

const TimeControlSchema = new mongoose.Schema({
  initial: { type: Number, required: true, default: 600 }, // 10 minutes
  increment: { type: Number, required: true, default: 5 } // 5 seconds
}, { _id: false });

const GameSchema = new mongoose.Schema({
  whitePlayer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  blackPlayer: {
    type: mongoose.Schema.Types.ObjectId,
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
    enum: ['waiting', 'in_progress', 'finished', 'abandoned'],
    default: 'waiting'
  },
  winner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  result: {
    type: String,
    enum: ['white_wins', 'black_wins', 'draw', 'abandoned']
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
  },
  gameType: {
    type: String,
    enum: ['blitz', 'rapid', 'classical', 'bullet'],
    default: 'rapid'
  }
}, {
  timestamps: true
});

// Index for efficient queries
GameSchema.index({ whitePlayer: 1, status: 1 });
GameSchema.index({ blackPlayer: 1, status: 1 });
GameSchema.index({ status: 1 });

module.exports = mongoose.model('Game', GameSchema);
