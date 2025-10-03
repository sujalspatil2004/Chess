import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { Link } from 'react-router-dom'
import { Play, Trophy, User, Clock, Crown, Star, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%233b82f6' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat'
          }}></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-20">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-8 shadow-2xl"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Crown size={40} className="text-white" />
            </motion.div>
            
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              ChessMaster
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Master the ancient game of strategy. Play against players worldwide, 
              climb the leaderboard, and become a chess legend.
            </p>
            
            {user ? (
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                <motion.button
                  onClick={handlePlayNow}
                  className="btn btn-primary text-xl px-12 py-6 text-lg font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Play size={28} />
                  {matchmakingPosition ? `In Queue (${matchmakingPosition})` : 'Play Now'}
                </motion.button>
                
                {matchmakingPosition && (
                  <motion.p 
                    className="text-slate-400 text-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Looking for an opponent... Position in queue: {matchmakingPosition}
                  </motion.p>
                )}
              </motion.div>
            ) : (
              <motion.div 
                className="space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                <Link to="/register" className="btn btn-primary text-xl px-12 py-6 text-lg font-semibold">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline text-xl px-12 py-6 text-lg font-semibold">
                  Sign In
                </Link>
              </motion.div>
            )}
          </motion.div>

          {/* Features Grid */}
          <motion.div 
            className="grid md:grid-cols-3 gap-8 mb-16"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <motion.div 
              className="card text-center group hover:scale-105 transition-transform duration-300"
              whileHover={{ y: -10 }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Play size={32} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Play Online</h3>
              <p className="text-slate-400 leading-relaxed">
                Match with players of similar skill level and play real-time chess games with instant moves.
              </p>
            </motion.div>

            <motion.div 
              className="card text-center group hover:scale-105 transition-transform duration-300"
              whileHover={{ y: -10 }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Trophy size={32} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Compete</h3>
              <p className="text-slate-400 leading-relaxed">
                Climb the leaderboard and improve your rating with every game you play.
              </p>
            </motion.div>

            <motion.div 
              className="card text-center group hover:scale-105 transition-transform duration-300"
              whileHover={{ y: -10 }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Zap size={32} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Real-time</h3>
              <p className="text-slate-400 leading-relaxed">
                Experience fast-paced games with live move updates and instant matchmaking.
              </p>
            </motion.div>
          </motion.div>

          {/* Stats Section */}
          {user && (
            <motion.div 
              className="card mb-16"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold text-white mb-8 text-center gradient-text">
                Your Stats
              </h2>
              <div className="grid md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-400 mb-2">
                    {user.rating}
                  </div>
                  <div className="text-slate-400 font-medium">Current Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-400 mb-2">
                    {user.gamesPlayed || 0}
                  </div>
                  <div className="text-slate-400 font-medium">Games Played</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-400 mb-2">
                    {user.gamesWon || 0}
                  </div>
                  <div className="text-slate-400 font-medium">Games Won</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-400 mb-2">
                    {user.gamesPlayed > 0 ? Math.round((user.gamesWon / user.gamesPlayed) * 100) : 0}%
                  </div>
                  <div className="text-slate-400 font-medium">Win Rate</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* CTA Section */}
          <motion.div 
            className="text-center"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Play?
            </h2>
            <p className="text-slate-400 mb-8 text-lg">
              Join thousands of players and start your chess journey today.
            </p>
            {!user && (
              <Link to="/register" className="btn btn-primary text-lg px-8 py-4">
                Create Account
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
