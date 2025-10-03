# Chess Platform

A modern online multiplayer chess platform built with React, Node.js, TypeScript, MongoDB, Redis, and Socket.io.

## Features

- 🎮 **Real-time Multiplayer Chess**: Play chess online with players from around the world
- 🔐 **User Authentication**: Secure JWT-based authentication with signup/login
- ⚡ **Live Matchmaking**: Automatic player pairing based on skill level
- 🏆 **Rating System**: Track your progress with an ELO-based rating system
- 📊 **Leaderboard**: Compete for the top spot on the global leaderboard
- 💾 **Game Persistence**: Games are saved to MongoDB and cached in Redis
- 🔄 **Reconnection Support**: Resume games after disconnection
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎨 **Modern UI**: Clean, intuitive interface with react-chessboard

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **react-chessboard** for chess board rendering
- **Socket.io Client** for real-time communication
- **React Router** for navigation
- **Axios** for API calls
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express and TypeScript
- **Socket.io** for WebSocket communication
- **MongoDB** with Mongoose for data persistence
- **Redis** for caching and session management
- **JWT** for authentication
- **bcryptjs** for password hashing
- **chess.js** for game logic validation

## Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **MongoDB** (v5 or higher)
- **Redis** (v6 or higher)
- **npm** or **yarn**

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chess-platform
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Set up environment variables**

   **Server (.env)**
   ```bash
   cd server
   cp env.example .env
   ```
   
   Edit `server/.env`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/chess-platform
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=your-super-secret-jwt-key-here
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   ```

   **Client (.env)**
   ```bash
   cd client
   cp env.example .env
   ```
   
   Edit `client/.env`:
   ```
   VITE_API_URL=http://localhost:5000/api
   VITE_SERVER_URL=http://localhost:5000
   ```

4. **Start the services**

   Make sure MongoDB and Redis are running on your system.

   **Development mode (runs both client and server):**
   ```bash
   npm run dev
   ```

   **Or run separately:**
   ```bash
   # Terminal 1 - Server
   cd server
   npm run dev
   
   # Terminal 2 - Client
   cd client
   npm run dev
   ```

5. **Access the application**

   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api
   - WebSocket: ws://localhost:5000

## Project Structure

```
chess-platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Auth, Socket)
│   │   ├── pages/          # Page components
│   │   ├── utils/          # Utility functions
│   │   └── main.tsx        # App entry point
│   ├── package.json
│   └── vite.config.ts
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Database and Redis config
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── socket/         # Socket.io handlers
│   │   └── index.ts        # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── shared/                 # Shared TypeScript types
│   └── types.ts
├── package.json            # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (protected)

### Games
- `GET /api/games` - Get user's games (protected)
- `GET /api/games/:gameId` - Get specific game (protected)
- `GET /api/games/:gameId/history` - Get game move history (protected)

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)
- `GET /api/users/leaderboard` - Get leaderboard (protected)

## WebSocket Events

### Client to Server
- `join_matchmaking` - Join matchmaking queue
- `leave_matchmaking` - Leave matchmaking queue
- `make_move` - Make a chess move
- `resign` - Resign from current game
- `reconnect` - Reconnect to a game

### Server to Client
- `game_created` - New game created
- `game_joined` - Joined existing game
- `move_made` - Move made by opponent
- `game_over` - Game finished
- `player_disconnected` - Opponent disconnected
- `player_reconnected` - Opponent reconnected
- `matchmaking_update` - Position in matchmaking queue
- `error` - Error message

## Game Features

### Chess Logic
- Full chess rule validation using chess.js
- Support for all piece movements including castling and en passant
- Pawn promotion (defaults to Queen)
- Check, checkmate, and stalemate detection
- Draw detection (insufficient material, repetition, etc.)

### Time Management
- Configurable time controls (initial time + increment)
- Real-time countdown timers
- Time-based game endings

### Matchmaking
- Automatic player pairing
- Queue position tracking
- Rating-based matching (future enhancement)

### Game Persistence
- All moves stored in MongoDB
- Game state cached in Redis for fast access
- Automatic reconnection support
- Game history and replay functionality

## Development

### Code Quality
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Consistent code structure and naming

### Error Handling
- Comprehensive error handling on both client and server
- User-friendly error messages
- Proper HTTP status codes
- Socket error handling and reconnection

### Security
- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting

## Deployment

### Production Build
```bash
# Build both client and server
npm run build

# Start production server
npm start
```

### Environment Variables
Make sure to set the following environment variables in production:

**Server:**
- `NODE_ENV=production`
- `MONGODB_URI` - Your MongoDB connection string
- `REDIS_URL` - Your Redis connection string
- `JWT_SECRET` - A secure random string
- `CLIENT_URL` - Your frontend URL

**Client:**
- `VITE_API_URL` - Your backend API URL
- `VITE_SERVER_URL` - Your WebSocket server URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
