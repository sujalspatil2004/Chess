import { useState, useEffect } from 'react'
import { api } from '../utils/api'
import { Trophy, Medal, Award, Crown } from 'lucide-react'

export const Leaderboard = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const response = await api.get('/users/leaderboard?limit=50')
      if (response.data.success) {
        setUsers(response.data.data)
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy size={24} className="text-yellow-500" />
    if (index === 1) return <Medal size={24} className="text-gray-400" />
    if (index === 2) return <Award size={24} className="text-orange-500" />
    return <span className="text-slate-400 font-bold text-lg">{index + 1}</span>
  }

  const getRankColor = (index) => {
    if (index === 0) return 'bg-gradient-to-r from-yellow-500 to-yellow-600'
    if (index === 1) return 'bg-gradient-to-r from-gray-400 to-gray-500'
    if (index === 2) return 'bg-gradient-to-r from-orange-500 to-orange-600'
    return 'bg-slate-600'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-slate-400 text-lg">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-4 mb-6">
              <Crown size={48} className="text-yellow-400" />
              <h1 className="text-5xl font-bold gradient-text">Leaderboard</h1>
            </div>
            <p className="text-slate-400 text-xl">Top players by rating</p>
          </div>

          <div className="card">
            <div className="space-y-3">
              {users.map((user, index) => (
                <div
                  key={user._id}
                  className={`flex items-center justify-between p-6 rounded-xl transition-all duration-300 hover:scale-105 ${
                    index < 3 ? 'bg-gradient-to-r from-slate-800 to-slate-700 shadow-2xl' : 'bg-slate-800 hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-6">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getRankColor(index)} shadow-lg`}>
                      {getRankIcon(index)}
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-white mb-1">
                        {user.username}
                      </div>
                      <div className="text-slate-400">
                        Member since {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white mb-1">
                      {user.rating}
                    </div>
                    <div className="text-slate-400">Rating</div>
                  </div>
                </div>
              ))}
            </div>

            {users.length === 0 && (
              <div className="text-center py-16">
                <Trophy size={64} className="text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-xl">No players found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
