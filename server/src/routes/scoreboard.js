const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');

// GET /api/scoreboard — top 100 players sorted by score
router.get('/', authMiddleware, async (req, res) => {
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
    res.json(standings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
