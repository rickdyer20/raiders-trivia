require('dotenv').config();
const prisma = require('./prismaClient');
const { refreshQuestionsFromSOURaiders } = require('./services/questionRefresh');

async function seed() {
  console.log('Scraping souraiders.com and seeding questions...');
  const result = await refreshQuestionsFromSOURaiders(prisma);
  console.log(`Seeded ${result.count} questions from souraiders.com.`);
}

seed().catch((e) => {
  console.error(e);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
