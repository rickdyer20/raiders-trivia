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

function sanitizeSponsorPayload(payload = {}, { partial = false } = {}) {
  const next = {
    name: payload.name?.toString().trim(),
    imageUrl: payload.imageUrl?.toString().trim() || null,
    headline: payload.headline?.toString().trim(),
    offerText: payload.offerText?.toString().trim(),
    signupBlurb: payload.signupBlurb?.toString().trim(),
  };

  if (payload.isActive !== undefined) {
    next.isActive = Boolean(payload.isActive);
  }

  if (!partial) {
    if (!next.name) return { error: 'name is required' };
    if (!next.headline) return { error: 'headline is required' };
    if (!next.offerText) return { error: 'offerText is required' };
    if (!next.signupBlurb) return { error: 'signupBlurb is required' };
  }

  for (const key of ['name', 'headline', 'offerText', 'signupBlurb']) {
    if (next[key] !== undefined && next[key] !== null && !next[key]) {
      return { error: `${key} cannot be empty` };
    }
  }

  return { data: next };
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

router.get('/sponsors', async (_req, res) => {
  try {
    await ensureDefaultSponsors(prisma);

    const [sponsors, leadCounts, currentSession] = await Promise.all([
      prisma.sponsor.findMany({
        orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
        include: {
          sessions: {
            include: {
              session: {
                select: { id: true, status: true },
              },
            },
          },
        },
      }),
      prisma.marketingLead.groupBy({
        by: ['sponsorId'],
        _count: { sponsorId: true },
        where: { sponsorId: { not: null } },
      }),
      getCurrentSession(prisma),
    ]);

    const leadCountBySponsorId = new Map(
      leadCounts.map((entry) => [entry.sponsorId, entry._count.sponsorId]),
    );

    const currentSessionSponsorIds = new Set((currentSession?.sponsors || []).map((entry) => entry.sponsorId));

    const payload = sponsors.map((sponsor) => {
      const activeAssignments = sponsor.sessions.filter((entry) => ['DRAFT', 'LIVE'].includes(entry.session.status));
      return {
        id: sponsor.id,
        name: sponsor.name,
        imageUrl: sponsor.imageUrl,
        headline: sponsor.headline,
        offerText: sponsor.offerText,
        signupBlurb: sponsor.signupBlurb,
        isActive: sponsor.isActive,
        createdAt: sponsor.createdAt,
        leadCount: leadCountBySponsorId.get(sponsor.id) || 0,
        activeSessionCount: activeAssignments.length,
        assignedToCurrentSession: currentSessionSponsorIds.has(sponsor.id),
      };
    });

    res.json({
      sponsors: payload,
      currentSessionId: currentSession?.id || null,
      currentSessionStatus: currentSession?.status || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load sponsors' });
  }
});

router.post('/sponsors', async (req, res) => {
  const parsed = sanitizeSponsorPayload(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  try {
    const sponsor = await prisma.sponsor.create({
      data: {
        ...parsed.data,
        isActive: parsed.data.isActive ?? true,
      },
    });

    await req.app.locals.broadcastLiveSession?.();
    res.status(201).json({ sponsor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create sponsor' });
  }
});

router.put('/sponsors/:id', async (req, res) => {
  const sponsorId = Number(req.params.id);
  if (!Number.isInteger(sponsorId)) {
    return res.status(400).json({ error: 'Invalid sponsor id' });
  }

  const parsed = sanitizeSponsorPayload(req.body, { partial: true });
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }

  try {
    const sponsor = await prisma.sponsor.update({
      where: { id: sponsorId },
      data: parsed.data,
    });

    await req.app.locals.broadcastLiveSession?.();
    res.json({ sponsor });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update sponsor' });
  }
});

router.post('/session/:id/sponsors', async (req, res) => {
  const sessionId = Number(req.params.id);
  const sponsorIds = Array.isArray(req.body?.sponsorIds) ? req.body.sponsorIds.map((id) => Number(id)).filter(Number.isInteger) : [];

  if (!Number.isInteger(sessionId)) {
    return res.status(400).json({ error: 'Invalid session id' });
  }

  const uniqueSponsorIds = [...new Set(sponsorIds)];
  if (uniqueSponsorIds.length === 0 || uniqueSponsorIds.length > 8) {
    return res.status(400).json({ error: 'Select between 1 and 8 sponsors' });
  }

  try {
    const existingSponsors = await prisma.sponsor.findMany({
      where: { id: { in: uniqueSponsorIds }, isActive: true },
      select: { id: true },
    });

    if (existingSponsors.length !== uniqueSponsorIds.length) {
      return res.status(400).json({ error: 'One or more sponsors are invalid or inactive' });
    }

    await prisma.$transaction([
      prisma.liveSessionSponsor.deleteMany({ where: { sessionId } }),
      prisma.liveSessionSponsor.createMany({
        data: uniqueSponsorIds.map((sponsorId, orderIndex) => ({ sessionId, sponsorId, orderIndex })),
      }),
    ]);

    await req.app.locals.broadcastLiveSession?.();
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to assign sponsors to session' });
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
