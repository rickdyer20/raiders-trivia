const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');
const { refreshQuestionsFromSOURaiders } = require('../services/questionRefresh');

function shuffleInPlace(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }

  return items;
}

// GET /api/questions — get all questions (options only, no correct answer)
router.get('/', authMiddleware, async (req, res) => {
  const sport = (req.query.sport || '').toString().trim();
  const playerId = req.player.playerId;

  try {
    const answeredQuestionIds = await prisma.playerAnswer.findMany({
      where: { playerId },
      select: { questionId: true },
    });

    const answeredIds = answeredQuestionIds.map((row) => row.questionId);
    const questions = await prisma.question.findMany({
      where: {
        ...(sport && sport.toLowerCase() !== 'all' ? { sport } : {}),
        ...(answeredIds.length > 0
          ? {
              id: {
                notIn: answeredIds,
              },
            }
          : {}),
      },
      select: {
        id: true,
        text: true,
        optionA: true,
        optionB: true,
        optionC: true,
        optionD: true,
        sport: true,
        category: true,
        points: true,
      },
    });

    res.json(shuffleInPlace(questions));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/questions/sports — list available sports for filtering
router.get('/sports', authMiddleware, async (_req, res) => {
  try {
    const grouped = await prisma.question.groupBy({
      by: ['sport'],
      _count: { sport: true },
      orderBy: { sport: 'asc' },
    });

    const sports = grouped
      .filter((row) => row.sport && row._count.sport > 0)
      .map((row) => ({ sport: row.sport, count: row._count.sport }));

    res.json(sports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/questions/:id/answer — submit an answer
router.post('/:id/answer', authMiddleware, async (req, res) => {
  const questionId = parseInt(req.params.id, 10);
  const { selectedOption } = req.body;
  const playerId = req.player.playerId;

  if (!['A', 'B', 'C', 'D'].includes(selectedOption)) {
    return res.status(400).json({ error: 'selectedOption must be A, B, C, or D' });
  }

  try {
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) return res.status(404).json({ error: 'Question not found' });

    // Check if already answered
    const existing = await prisma.playerAnswer.findUnique({
      where: { playerId_questionId: { playerId, questionId } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Already answered this question' });
    }

    const isCorrect = question.correctOption === selectedOption;
    const scoreChange = isCorrect ? question.points : 0;

    // Save answer and update player score atomically
    const [answer, player] = await prisma.$transaction([
      prisma.playerAnswer.create({
        data: { playerId, questionId, selectedOption, isCorrect },
      }),
      prisma.player.update({
        where: { id: playerId },
        data: {
          totalScore: { increment: scoreChange },
          correctCount: { increment: isCorrect ? 1 : 0 },
          wrongCount: { increment: isCorrect ? 0 : 1 },
        },
      }),
    ]);

    res.json({
      isCorrect,
      correctOption: question.correctOption,
      scoreChange,
      totalScore: player.totalScore,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: POST /api/questions — add a new question
router.post('/', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const { text, optionA, optionB, optionC, optionD, correctOption, sport, category, points } = req.body;

  if (!text || !optionA || !optionB || !optionC || !optionD || !correctOption) {
    return res.status(400).json({ error: 'All fields required' });
  }
  if (!['A', 'B', 'C', 'D'].includes(correctOption)) {
    return res.status(400).json({ error: 'correctOption must be A, B, C, or D' });
  }

  try {
    const question = await prisma.question.create({
      data: {
        text,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        sport: sport || 'General',
        category: category || 'General',
        points: points || 10,
      },
    });
    res.status(201).json(question);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: POST /api/questions/refresh-scrape — rebuild questions from souraiders.com
router.post('/refresh-scrape', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const result = await refreshQuestionsFromSOURaiders(prisma);
    return res.json({
      message: 'Questions refreshed from souraiders.com',
      count: result.count,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to refresh questions from scraped data' });
  }
});

module.exports = router;
