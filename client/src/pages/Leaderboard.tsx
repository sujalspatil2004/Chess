import { useState, useEffect } from 'react'
import { api } from '../utils/api'
import { User } from '../../shared/types'
import { Trophy, Medal, Award } from 'lucide-react'

export const Leaderboard = () => {
  const [users, setUsers] = useState<User[]>([])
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

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy size={20} className="text-yellow-500" />
    if (index === 1) return <Medal size={20} className="text-gray-400" />
    if (index === 2) return <Award size={20} className="text-orange-500" />
    return <span className="text-gray-400 font-bold">{index + 1}</span>
  }

  const getRankColor = (index: number) => {
    if (index === 0) return 'bg-gradient-to-r from-yellow-500 to-yellow-600'
    if (index === 1) return 'bg-gradient-to-r from-gray-400 to-gray-500'
    if (index === 2) return 'bg-gradient-to-r from-orange-500 to-orange-600'
    return 'bg-gray-600'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">Leaderboard</h1>
            <p className="text-gray-400">Top players by rating</p>
          </div>

          <div className="card">
            <div className="space-y-2">
              {users.map((user, index) => (
                <div
                  key={user._id}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    index < 3 ? 'bg-gray-800' : 'bg-gray-700'
                  } hover:bg-gray-600 transition-colors`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getRankColor(index)}`}>
                      {getRankIcon(index)}
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-white">
                        {user.username}
                      </div>
                      <div className="text-sm text-gray-400">
                        Member since {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-white">
                      {user.rating}
                    </div>
                    <div className="text-sm text-gray-400">Rating</div>
                  </div>
                </div>
              ))}
            </div>

            {users.length === 0 && (
              <div className="text-center py-12">
                <Trophy size={48} className="text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No players found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
