const { scrapeSOURaidersQuestions } = require('./souraidersScraper');

async function refreshQuestionsFromSOURaiders(prisma) {
  const questions = await scrapeSOURaidersQuestions();

  await prisma.$transaction([
    prisma.playerAnswer.deleteMany(),
    prisma.question.deleteMany(),
    prisma.question.createMany({ data: questions }),
  ]);

  return { count: questions.length };
}

module.exports = {
  refreshQuestionsFromSOURaiders,
};
