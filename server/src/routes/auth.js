const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');

const JWT_SECRET = process.env.JWT_SECRET || 'changeme-secret';

// POST /api/auth/join  — create or re-join with a username
router.post('/join', async (req, res) => {
  const { username, displayName } = req.body;

  if (!username || !displayName) {
    return res.status(400).json({ error: 'username and displayName are required' });
  }

  const sanitizedUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const sanitizedDisplay = displayName.trim().slice(0, 32);

  if (!sanitizedUsername) {
    return res.status(400).json({ error: 'Invalid username' });
  }

  try {
    let player = await prisma.player.upsert({
      where: { username: sanitizedUsername },
      update: { displayName: sanitizedDisplay },
      create: { username: sanitizedUsername, displayName: sanitizedDisplay },
    });

    const token = jwt.sign({ playerId: player.id, username: player.username }, JWT_SECRET, {
      expiresIn: '24h',
    });

    res.json({ token, player });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/auth/me — verify token and return player data
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });

  try {
    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    const player = await prisma.player.findUnique({ where: { id: payload.playerId } });
    if (!player) return res.status(404).json({ error: 'Player not found' });
    res.json({ player });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
