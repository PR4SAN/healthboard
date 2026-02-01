import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as bcrypt from 'bcryptjs';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { commonBiomarkers } = require('./data/biomarkers-seed-data');

async function main() {
  console.log('Seeding database...');

  // Create a demo user
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@healthboard.com' },
    update: {},
    create: {
      email: 'demo@healthboard.com',
      passwordHash,
      name: 'Demo User',
    },
  });

  console.log(`Created user: ${user.email}`);

  // Seed some common biomarkers for the demo user
  const categoriesToSeed = [
    'Hematology',
    'Lipids',
    'Metabolic',
    'Liver',
    'Kidney',
    'Thyroid',
  ];
  const seededBiomarkers = commonBiomarkers.filter((b: { category: string }) =>
    categoriesToSeed.includes(b.category),
  );

  for (const biomarker of seededBiomarkers) {
    await prisma.biomarker.upsert({
      where: {
        userId_displayName: {
          userId: user.id,
          displayName: biomarker.canonical_name,
        },
      },
      update: {},
      create: {
        userId: user.id,
        displayName: biomarker.canonical_name,
        originalNames: [
          biomarker.canonical_name,
          biomarker.short_code,
          ...biomarker.aliases,
        ],
        category: biomarker.category,
        unit: biomarker.unit,
        description: biomarker.description,
      },
    });
  }

  console.log(`Seeded ${seededBiomarkers.length} biomarkers for demo user`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
