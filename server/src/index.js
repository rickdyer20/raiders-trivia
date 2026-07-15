const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const prisma = require('./prismaClient');

const authRoutes = require('./routes/auth');
const questionsRoutes = require('./routes/questions');
const scoreboardRoutes = require('./routes/scoreboard');
const liveRoutes = require('./routes/live');
const liveAdminRoutes = require('./routes/liveAdmin');
const { getCurrentSession, getSessionStandings, sanitizeSession } = require('./services/liveGame');

const app = express();
const server = http.createServer(app);

const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const JWT_SECRET = process.env.JWT_SECRET || 'changeme-secret';

function isLanHttpOrigin(origin) {
  return /^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)\d+\.\d+:\d+$/.test(origin);
}

function corsOrigin(origin, callback) {
  if (!origin) {
    return callback(null, true);
  }

  if (CLIENT_ORIGINS.length === 0 || CLIENT_ORIGINS.includes(origin) || isLanHttpOrigin(origin)) {
    return callback(null, true);
  }

  return callback(new Error(`CORS blocked for origin: ${origin}`));
}

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
  },
});

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

// ── REST Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/scoreboard', scoreboardRoutes);
app.use('/api/live', liveRoutes);
app.use('/api/admin/live', liveAdminRoutes);

// ── Socket.io ─────────────────────────────────────────────────────────────────
// Authenticate socket connections via JWT
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Unauthorized'));
  try {
    socket.player = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

// Broadcast updated scoreboard to all connected clients
async function broadcastScoreboard() {
  try {
    const players = await prisma.player.findMany({
      select: {
        id: true,
        displayName: true,
        username: true,
        totalScore: true,
        correctCount: true,
        wrongCount: true,
      },
      orderBy: [{ totalScore: 'desc' }, { correctCount: 'desc' }],
      take: 100,
    });
    const standings = players.map((p, i) => ({ rank: i + 1, ...p }));
    io.emit('scoreboard:update', standings);
  } catch (err) {
    console.error('broadcastScoreboard error:', err);
  }
}

async function broadcastLiveSession() {
  try {
    const session = await getCurrentSession(prisma);
    io.emit('live:session:update', sanitizeSession(session));
    if (!session) {
      io.emit('live:scoreboard:update', []);
      return;
    }

    const standings = await getSessionStandings(prisma, session.id);
    io.emit('live:scoreboard:update', standings);
  } catch (err) {
    console.error('broadcastLiveSession error:', err);
  }
}

app.locals.io = io;
app.locals.broadcastLiveSession = broadcastLiveSession;

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.player.username} (${socket.id})`);

  // Send current scoreboard immediately on connect
  broadcastScoreboard();
  broadcastLiveSession();

  // Client notifies server after submitting an answer so scoreboard refreshes
  socket.on('answer:submitted', () => {
    broadcastScoreboard();
  });

  socket.on('live:answer-submitted', () => {
    broadcastLiveSession();
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.player.username}`);
  });
});

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
