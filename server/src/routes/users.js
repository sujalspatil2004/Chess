const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const user = req.user;

    res.json({
      success: true,
      data: user,
      message: 'Profile retrieved successfully'
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update user profile
router.put('/profile', [
  body('username')
    .optional()
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail()
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user._id;
    const { username, email } = req.body;

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    // Check if username or email is already taken
    if (username || email) {
      const existingUser = await User.findOne({
        _id: { $ne: userId },
        $or: [
          ...(username ? [{ username }] : []),
          ...(email ? [{ email }] : [])
        ]
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: existingUser.username === username ? 'Username already taken' : 'Email already registered'
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const users = await User.find({})
      .select('username rating gamesPlayed gamesWon gamesLost gamesDrawn')
      .sort({ rating: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user statistics
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await Game.aggregate([
      {
        $match: {
          $or: [
            { whitePlayer: userId },
            { blackPlayer: userId }
          ],
          status: 'finished'
        }
      },
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          wins: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $and: [{ $eq: ['$whitePlayer', userId] }, { $eq: ['$result', 'white_wins'] }] },
                    { $and: [{ $eq: ['$blackPlayer', userId] }, { $eq: ['$result', 'black_wins'] }] }
                  ]
                },
                1,
                0
              ]
            }
          },
          losses: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $and: [{ $eq: ['$whitePlayer', userId] }, { $eq: ['$result', 'black_wins'] }] },
                    { $and: [{ $eq: ['$blackPlayer', userId] }, { $eq: ['$result', 'white_wins'] }] }
                  ]
                },
                1,
                0
              ]
            }
          },
          draws: {
            $sum: {
              $cond: [{ $eq: ['$result', 'draw'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const userStats = stats[0] || { totalGames: 0, wins: 0, losses: 0, draws: 0 };
    userStats.winRate = userStats.totalGames > 0 ? (userStats.wins / userStats.totalGames * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: userStats
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
