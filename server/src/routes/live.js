const express = require('express');
const prisma = require('../prismaClient');
const authMiddleware = require('../middleware/auth');
const {
  buildPlayerSessionPayload,
  getCurrentSession,
  getSessionDeadline,
  getSessionStandings,
  isSessionLive,
} = require('../services/liveGame');

const router = express.Router();

router.get('/session/current', authMiddleware, async (req, res) => {
  try {
    const session = await getCurrentSession(prisma);
    const payload = await buildPlayerSessionPayload(prisma, session, req.player.playerId);
    res.json(payload);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load live session' });
  }
});

router.get('/scoreboard/current', authMiddleware, async (_req, res) => {
  try {
    const session = await getCurrentSession(prisma);
    if (!session) {
      return res.json([]);
    }

    const standings = await getSessionStandings(prisma, session.id);
    res.json(standings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load live scoreboard' });
  }
});

router.post('/session/current/answer', authMiddleware, async (req, res) => {
  const { questionId, selectedOption } = req.body;
  const playerId = req.player.playerId;

  if (!Number.isInteger(questionId)) {
    return res.status(400).json({ error: 'questionId must be an integer' });
  }

  if (!['A', 'B', 'C', 'D'].includes(selectedOption)) {
    return res.status(400).json({ error: 'selectedOption must be A, B, C, or D' });
  }

  try {
    const session = await getCurrentSession(prisma);
    if (!session || session.status !== 'LIVE') {
      return res.status(409).json({ error: 'No live game is currently active' });
    }

    const deadline = getSessionDeadline(session);
    if (deadline && deadline.getTime() <= Date.now()) {
      return res.status(409).json({ error: 'The live game has already ended' });
    }

    const participant = await prisma.liveParticipant.findUnique({
      where: {
        sessionId_playerId: {
          sessionId: session.id,
          playerId,
        },
      },
    });

    if (!participant) {
      return res.status(404).json({ error: 'You are not registered for the current game' });
    }

    const sessionQuestion = await prisma.liveSessionQuestion.findFirst({
      where: { sessionId: session.id, questionId },
      include: { question: true },
    });

    if (!sessionQuestion) {
      return res.status(404).json({ error: 'Question not found in this live game' });
    }

    const existing = await prisma.liveAnswer.findUnique({
      where: {
        participantId_sessionQuestionId: {
          participantId: participant.id,
          sessionQuestionId: sessionQuestion.id,
        },
      },
    });

    if (existing) {
      return res.status(409).json({ error: 'You already answered this question' });
    }

    const isCorrect = sessionQuestion.question.correctOption === selectedOption;
    const scoreChange = isCorrect ? sessionQuestion.question.points : 0;
    const now = new Date();
    const startedAt = participant.startedAt || now;
    const nextAnsweredCount = participant.answeredCount + 1;
    const didComplete = nextAnsweredCount >= session.questionCount;
    const totalTimeMs = didComplete ? now.getTime() - new Date(startedAt).getTime() : participant.totalTimeMs;

    const [, updatedParticipant] = await prisma.$transaction([
      prisma.liveAnswer.create({
        data: {
          participantId: participant.id,
          sessionQuestionId: sessionQuestion.id,
          selectedOption,
          isCorrect,
        },
      }),
      prisma.liveParticipant.update({
        where: { id: participant.id },
        data: {
          startedAt: participant.startedAt ? undefined : startedAt,
          completedAt: didComplete ? now : participant.completedAt,
          totalTimeMs: didComplete ? totalTimeMs : participant.totalTimeMs,
          answeredCount: { increment: 1 },
          score: { increment: scoreChange },
          correctCount: { increment: isCorrect ? 1 : 0 },
          wrongCount: { increment: isCorrect ? 0 : 1 },
        },
      }),
    ]);

    await req.app.locals.broadcastLiveSession?.();

    res.json({
      isCorrect,
      correctOption: sessionQuestion.question.correctOption,
      scoreChange,
      participant: updatedParticipant,
      completed: didComplete,
      totalTimeMs: didComplete ? totalTimeMs : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
});

router.post('/leads', authMiddleware, async (req, res) => {
  const { email, displayName, sponsorId } = req.body;
  const normalizedEmail = (email || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'A valid email is required' });
  }

  try {
    const session = await getCurrentSession(prisma);
    const lead = await prisma.marketingLead.create({
      data: {
        email: normalizedEmail,
        displayName: (displayName || '').trim() || null,
        sessionId: session?.id || null,
        sponsorId: Number.isInteger(sponsorId) ? sponsorId : null,
      },
    });

    await req.app.locals.broadcastLiveSession?.();

    res.status(201).json({ id: lead.id, email: lead.email });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save email signup' });
  }
});

module.exports = router;
