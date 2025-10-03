import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../utils/api'
import { User, Trophy, Calendar, Edit3, Crown } from 'lucide-react'

export const Profile = () => {
  const { user } = useAuth()
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchUserGames()
    }
  }, [user])

  const fetchUserGames = async () => {
    try {
      const response = await api.get('/games?limit=10')
      if (response.data.success) {
        setGames(response.data.data.games)
      }
    } catch (error) {
      console.error('Failed to fetch games:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-slate-400 text-lg">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl">
                  <Crown size={48} className="text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">{user?.username}</h1>
                  <p className="text-slate-400 text-lg">{user?.email}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1">
                      <Trophy size={16} className="text-yellow-400" />
                      <span className="text-slate-300">Rating: {user?.rating}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar size={16} className="text-blue-400" />
                      <span className="text-slate-300">Member since {new Date(user?.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trophy size={32} className="text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">{user?.rating}</div>
              <div className="text-slate-400">Current Rating</div>
            </div>

            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calendar size={32} className="text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">{user?.gamesPlayed || 0}</div>
              <div className="text-slate-400">Games Played</div>
            </div>

            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <User size={32} className="text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">{user?.gamesWon || 0}</div>
              <div className="text-slate-400">Games Won</div>
            </div>

            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trophy size={32} className="text-white" />
              </div>
              <div className="text-3xl font-bold text-white mb-2">
                {user?.gamesPlayed > 0 ? Math.round((user?.gamesWon / user?.gamesPlayed) * 100) : 0}%
              </div>
              <div className="text-slate-400">Win Rate</div>
            </div>
          </div>

          {/* Recent Games */}
          <div className="card">
            <h2 className="text-3xl font-bold text-white mb-6 gradient-text">Recent Games</h2>
            {games.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No games played yet</p>
            ) : (
              <div className="space-y-4">
                {games.map((game) => (
                  <div key={game._id} className="bg-slate-800 rounded-lg p-4 border border-slate-700 hover:border-blue-500/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-sm text-slate-400">
                          {new Date(game.updatedAt).toLocaleDateString()}
                        </div>
                        <div className="text-white">
                          vs {game.whitePlayer === user?._id ? game.blackPlayer : game.whitePlayer}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          game.status === 'finished' 
                            ? 'bg-green-900 text-green-300' 
                            : 'bg-yellow-900 text-yellow-300'
                        }`}>
                          {game.status === 'finished' ? 'Finished' : 'In Progress'}
                        </span>
                        {game.result && (
                          <span className="text-sm text-slate-400">
                            {game.result === 'white_wins' && game.whitePlayer === user?._id ? 'Won' :
                             game.result === 'black_wins' && game.blackPlayer === user?._id ? 'Won' :
                             game.result === 'draw' ? 'Draw' : 'Lost'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
