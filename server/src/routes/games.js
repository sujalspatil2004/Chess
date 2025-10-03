const express = require('express');
const Game = require('../models/Game');

const router = express.Router();

// Get user's games
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, limit = 10, page = 1 } = req.query;

    const query = {
      $or: [
        { whitePlayer: userId },
        { blackPlayer: userId }
      ]
    };

    if (status) {
      query.status = status;
    }

    const games = await Game.find(query)
      .populate('whitePlayer', 'username rating')
      .populate('blackPlayer', 'username rating')
      .populate('winner', 'username')
      .sort({ updatedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Game.countDocuments(query);

    res.json({
      success: true,
      data: {
        games,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch games',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get specific game
router.get('/:gameId', async (req, res) => {
  try {
    const { gameId } = req.params;
    const userId = req.user._id;

    const game = await Game.findOne({
      _id: gameId,
      $or: [
        { whitePlayer: userId },
        { blackPlayer: userId }
      ]
    })
      .populate('whitePlayer', 'username rating')
      .populate('blackPlayer', 'username rating')
      .populate('winner', 'username');

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    res.json({
      success: true,
      data: game
    });
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch game',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get game history (moves)
router.get('/:gameId/history', async (req, res) => {
  try {
    const { gameId } = req.params;
    const userId = req.user._id;

    const game = await Game.findOne({
      _id: gameId,
      $or: [
        { whitePlayer: userId },
        { blackPlayer: userId }
      ]
    }).select('moves');

    if (!game) {
      return res.status(404).json({
        success: false,
        message: 'Game not found'
      });
    }

    res.json({
      success: true,
      data: game.moves
    });
  } catch (error) {
    console.error('Get game history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch game history',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
