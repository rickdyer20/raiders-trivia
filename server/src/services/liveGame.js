const DEFAULT_SPONSORS = [
  {
    name: 'Raider Rewards',
    headline: 'Game-day deals from local sponsors',
    offerText: 'Join the discount list for rotating offers from SOU athletics partners.',
    signupBlurb: 'Sign up once to receive sponsor discounts and event updates by email.',
  },
  {
    name: 'Downtown Ashland Dining',
    headline: 'Halftime special offers',
    offerText: 'Unlock restaurant and coffee offers after the event with one signup.',
    signupBlurb: 'Enter your email to get sponsor-backed local dining discounts.',
  },
  {
    name: 'Raider Merch Partners',
    headline: 'Exclusive fan savings',
    offerText: 'Get postgame discount codes from participating SOU sponsor partners.',
    signupBlurb: 'Sign up for apparel and fan gear discount alerts.',
  },
];

function getSessionDeadline(session) {
  if (!session?.startedAt) {
    return null;
  }

  return new Date(new Date(session.startedAt).getTime() + session.timeLimitSeconds * 1000);
}

function isSessionLive(session) {
  if (!session || session.status !== 'LIVE' || !session.startedAt || session.endedAt) {
    return false;
  }

  const deadline = getSessionDeadline(session);
  return !deadline || deadline.getTime() > Date.now();
}

function formatDurationMs(totalTimeMs) {
  if (typeof totalTimeMs !== 'number' || totalTimeMs < 0) {
    return null;
  }

  const totalSeconds = Math.floor(totalTimeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor((totalTimeMs % 1000) / 10);
  return `${minutes}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(2, '0')}`;
}

function sanitizeSession(session) {
  if (!session) {
    return null;
  }

  const deadline = getSessionDeadline(session);
  return {
    id: session.id,
    status: session.status,
    sport: session.sport,
    questionCount: session.questionCount,
    timeLimitSeconds: session.timeLimitSeconds,
    createdAt: session.createdAt,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    deadline,
  };
}

async function ensureDefaultSponsors(prisma) {
  const count = await prisma.sponsor.count();
  if (count > 0) {
    return prisma.sponsor.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } });
  }

  for (const sponsor of DEFAULT_SPONSORS) {
    await prisma.sponsor.create({ data: sponsor });
  }

  return prisma.sponsor.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } });
}

async function getCurrentSession(prisma) {
  return prisma.liveSession.findFirst({
    where: {
      OR: [{ status: 'DRAFT' }, { status: 'LIVE' }],
    },
    orderBy: [{ status: 'desc' }, { createdAt: 'desc' }],
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
        include: {
          question: true,
        },
      },
      sponsors: {
        orderBy: { orderIndex: 'asc' },
        include: {
          sponsor: true,
        },
      },
    },
  });
}

function toStandingsEntry(participant) {
  return {
    id: participant.player.id,
    participantId: participant.id,
    displayName: participant.player.displayName,
    username: participant.player.username,
    score: participant.score,
    correctCount: participant.correctCount,
    wrongCount: participant.wrongCount,
    answeredCount: participant.answeredCount,
    completedAt: participant.completedAt,
    totalTimeMs: participant.totalTimeMs,
    totalTimeDisplay: formatDurationMs(participant.totalTimeMs),
    joinedAt: participant.joinedAt,
  };
}

function compareStandings(a, b) {
  if (b.score !== a.score) return b.score - a.score;

  const aFinished = typeof a.totalTimeMs === 'number';
  const bFinished = typeof b.totalTimeMs === 'number';
  if (aFinished && bFinished && a.totalTimeMs !== b.totalTimeMs) {
    return a.totalTimeMs - b.totalTimeMs;
  }
  if (aFinished !== bFinished) {
    return aFinished ? -1 : 1;
  }

  if (b.answeredCount !== a.answeredCount) return b.answeredCount - a.answeredCount;
  if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
  return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime();
}

async function getSessionStandings(prisma, sessionId) {
  const participants = await prisma.liveParticipant.findMany({
    where: { sessionId },
    include: { player: true },
  });

  return participants
    .map(toStandingsEntry)
    .sort(compareStandings)
    .map((entry, index) => ({ rank: index + 1, ...entry }));
}

async function buildPlayerSessionPayload(prisma, session, playerId) {
  if (!session) {
    return { session: null, questions: [], sponsors: [], participant: null, standings: [] };
  }

  let participant = await prisma.liveParticipant.findUnique({
    where: {
      sessionId_playerId: {
        sessionId: session.id,
        playerId,
      },
    },
  });

  if (!participant && (session.status === 'DRAFT' || session.status === 'LIVE')) {
    participant = await prisma.liveParticipant.create({
      data: {
        sessionId: session.id,
        playerId,
      },
    });
  }

  const answers = participant
    ? await prisma.liveAnswer.findMany({
        where: { participantId: participant.id },
        select: {
          sessionQuestionId: true,
          selectedOption: true,
          isCorrect: true,
          answeredAt: true,
        },
      })
    : [];

  const answerBySessionQuestionId = new Map(answers.map((answer) => [answer.sessionQuestionId, answer]));
  const questions = session.questions.map((row) => ({
    id: row.question.id,
    sessionQuestionId: row.id,
    orderIndex: row.orderIndex,
    text: row.question.text,
    optionA: row.question.optionA,
    optionB: row.question.optionB,
    optionC: row.question.optionC,
    optionD: row.question.optionD,
    sport: row.question.sport,
    category: row.question.category,
    points: row.question.points,
    answer: answerBySessionQuestionId.get(row.id) || null,
  }));

  const sponsors = session.sponsors.map((entry) => ({
    id: entry.sponsor.id,
    name: entry.sponsor.name,
    imageUrl: entry.sponsor.imageUrl,
    headline: entry.sponsor.headline,
    offerText: entry.sponsor.offerText,
    signupBlurb: entry.sponsor.signupBlurb,
    orderIndex: entry.orderIndex,
  }));

  const standings = await getSessionStandings(prisma, session.id);
  return {
    session: sanitizeSession(session),
    questions,
    sponsors,
    participant,
    standings,
  };
}

module.exports = {
  ensureDefaultSponsors,
  getCurrentSession,
  getSessionDeadline,
  isSessionLive,
  getSessionStandings,
  buildPlayerSessionPayload,
  sanitizeSession,
  formatDurationMs,
};
