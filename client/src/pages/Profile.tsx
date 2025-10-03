import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../utils/api'
import { User, Game } from '../../shared/types'
import { User as UserIcon, Trophy, Calendar, Edit3 } from 'lucide-react'
import toast from 'react-hot-toast'

export const Profile = () => {
  const { user, token } = useAuth()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState({
    username: user?.username || '',
    email: user?.email || ''
  })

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

  const handleEdit = () => {
    setEditing(true)
    setEditData({
      username: user?.username || '',
      email: user?.email || ''
    })
  }

  const handleSave = async () => {
    try {
      const response = await api.put('/users/profile', editData)
      if (response.data.success) {
        toast.success('Profile updated successfully')
        setEditing(false)
        // Refresh user data
        window.location.reload()
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setEditData({
      username: user?.username || '',
      email: user?.email || ''
    })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <UserIcon size={40} className="text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">{user?.username}</h1>
                  <p className="text-gray-400">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={editing ? handleSave : handleEdit}
                className="btn btn-secondary"
              >
                <Edit3 size={20} />
                {editing ? 'Save' : 'Edit Profile'}
              </button>
            </div>

            {editing && (
              <div className="border-t border-gray-700 pt-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={editData.username}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      onChange={handleChange}
                      className="input"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 mt-4">
                  <button onClick={handleSave} className="btn btn-primary">
                    Save Changes
                  </button>
                  <button onClick={handleCancel} className="btn btn-secondary">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="card text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Trophy size={24} className="text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">{user?.rating}</div>
              <div className="text-gray-400">Current Rating</div>
            </div>

            <div className="card text-center">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Calendar size={24} className="text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {games.filter(game => game.status === 'finished').length}
              </div>
              <div className="text-gray-400">Games Played</div>
            </div>

            <div className="card text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <UserIcon size={24} className="text-white" />
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {new Date(user?.createdAt || '').toLocaleDateString()}
              </div>
              <div className="text-gray-400">Member Since</div>
            </div>
          </div>

          {/* Recent Games */}
          <div className="card">
            <h2 className="text-2xl font-bold text-white mb-6">Recent Games</h2>
            {games.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No games played yet</p>
            ) : (
              <div className="space-y-4">
                {games.map((game) => (
                  <div key={game._id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-sm text-gray-400">
                          {new Date(game.updatedAt).toLocaleDateString()}
                        </div>
                        <div className="text-white">
                          vs {game.whitePlayer === user?._id ? game.blackPlayer : game.whitePlayer}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-sm ${
                          game.status === 'finished' 
                            ? 'bg-green-900 text-green-300' 
                            : 'bg-yellow-900 text-yellow-300'
                        }`}>
                          {game.status === 'finished' ? 'Finished' : 'In Progress'}
                        </span>
                        {game.result && (
                          <span className="text-sm text-gray-400">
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
