import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { Link } from 'react-router-dom'
import { Play, Trophy, User, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

export const Home = () => {
  const { user } = useAuth()
  const { joinMatchmaking, matchmakingPosition, isConnected } = useSocket()

  const handlePlayNow = () => {
    if (!isConnected) {
      toast.error('Not connected to server')
      return
    }
    joinMatchmaking()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-6">
            Welcome to Chess Platform
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Play chess online with players from around the world. 
            Challenge yourself, improve your skills, and climb the leaderboard.
          </p>
          
          {user ? (
            <div className="space-y-4">
              <button
                onClick={handlePlayNow}
                className="btn btn-primary text-xl px-8 py-4"
                disabled={!isConnected}
              >
                <Play size={24} />
                {matchmakingPosition ? `In Queue (${matchmakingPosition})` : 'Play Now'}
              </button>
              
              {matchmakingPosition && (
                <p className="text-gray-400">
                  Looking for an opponent... Position in queue: {matchmakingPosition}
                </p>
              )}
            </div>
          ) : (
            <div className="space-x-4">
              <Link to="/register" className="btn btn-primary text-xl px-8 py-4">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary text-xl px-8 py-4">
                Sign In
              </Link>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="card text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Play Online</h3>
            <p className="text-gray-400">
              Match with players of similar skill level and play real-time chess games.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Compete</h3>
            <p className="text-gray-400">
              Climb the leaderboard and improve your rating with every game you play.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Real-time</h3>
            <p className="text-gray-400">
              Experience fast-paced games with live move updates and instant matchmaking.
            </p>
          </div>
        </div>

        {user && (
          <div className="card">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">
              Quick Stats
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400 mb-2">
                  {user.rating}
                </div>
                <div className="text-gray-400">Current Rating</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {user.username}
                </div>
                <div className="text-gray-400">Username</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400 mb-2">
                  {new Date(user.createdAt).toLocaleDateString()}
                </div>
                <div className="text-gray-400">Member Since</div>
              </div>
            </div>
          </div>
        )}

        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Play?
          </h2>
          <p className="text-gray-400 mb-8">
            Join thousands of players and start your chess journey today.
          </p>
          {!user && (
            <Link to="/register" className="btn btn-primary text-lg px-6 py-3">
              Create Account
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
