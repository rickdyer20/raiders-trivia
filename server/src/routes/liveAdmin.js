const express = require('express');
const prisma = require('../prismaClient');
const { ensureDefaultSponsors, getCurrentSession, getSessionStandings, sanitizeSession } = require('../services/liveGame');

const router = express.Router();

function requireAdmin(req, res, next) {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

function shuffle(items) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }
  return next;
}

router.use(requireAdmin);

router.get('/current', async (_req, res) => {
  try {
    const session = await getCurrentSession(prisma);
    const sponsors = await ensureDefaultSponsors(prisma);
    const standings = session ? await getSessionStandings(prisma, session.id) : [];
    res.json({
      session: sanitizeSession(session),
      sponsors,
      standings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load admin session state' });
  }
});

router.get('/sports', async (_req, res) => {
  try {
    const grouped = await prisma.question.groupBy({
      by: ['sport'],
      _count: { sport: true },
      orderBy: { sport: 'asc' },
    });

    res.json(grouped.map((row) => ({ sport: row.sport, count: row._count.sport })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load sports' });
  }
});

router.post('/session', async (req, res) => {
  const sport = (req.body.sport || '').toString().trim();
  const questionCount = Number(req.body.questionCount);
  const timeLimitSeconds = Number(req.body.timeLimitSeconds);

  if (!sport) {
    return res.status(400).json({ error: 'sport is required' });
  }
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 50) {
    return res.status(400).json({ error: 'questionCount must be between 1 and 50' });
  }
  if (!Number.isInteger(timeLimitSeconds) || timeLimitSeconds < 10 || timeLimitSeconds > 1800) {
    return res.status(400).json({ error: 'timeLimitSeconds must be between 10 and 1800' });
  }

  try {
    const availableQuestions = await prisma.question.findMany({
      where: { sport },
      select: { id: true },
    });

    if (availableQuestions.length === 0) {
      return res.status(404).json({ error: 'No questions available for that sport' });
    }

    const sponsors = await ensureDefaultSponsors(prisma);
    const selectedQuestions = shuffle(availableQuestions).slice(0, Math.min(questionCount, availableQuestions.length));

    await prisma.liveSession.updateMany({
      where: {
        status: { in: ['DRAFT', 'LIVE'] },
      },
      data: {
        status: 'CLOSED',
        endedAt: new Date(),
      },
    });

    const session = await prisma.liveSession.create({
      data: {
        status: 'DRAFT',
        sport,
        questionCount: selectedQuestions.length,
        timeLimitSeconds,
        questions: {
          create: selectedQuestions.map((question, index) => ({
            questionId: question.id,
            orderIndex: index,
          })),
        },
        sponsors: {
          create: sponsors.slice(0, 3).map((sponsor, index) => ({
            sponsorId: sponsor.id,
            orderIndex: index,
          })),
        },
      },
      include: {
        questions: true,
        sponsors: { include: { sponsor: true } },
      },
    });

    await req.app.locals.broadcastLiveSession?.();

    res.status(201).json({ session: sanitizeSession(session) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create live session' });
  }
});

router.post('/session/:id/start', async (req, res) => {
  const sessionId = Number(req.params.id);
  try {
    const session = await prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'LIVE',
        startedAt: new Date(),
        endedAt: null,
      },
    });

    await req.app.locals.broadcastLiveSession?.();

    res.json({ session: sanitizeSession(session) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to start live session' });
  }
});

router.post('/session/:id/end', async (req, res) => {
  const sessionId = Number(req.params.id);
  try {
    const session = await prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'CLOSED',
        endedAt: new Date(),
      },
    });

    await req.app.locals.broadcastLiveSession?.();

    res.json({ session: sanitizeSession(session) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to end live session' });
  }
});

module.exports = router;
