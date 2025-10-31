import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Idea } from './services/ideas/idea.entity';
import { User } from './services/users/user.entity';
import { Vote } from './services/votes/vote.entity';


// Standalone seed script to populate initial data in the PostgreSQL

export async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.POSTGRES_HOST || 'db',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    username: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: process.env.POSTGRES_DB || 'ideasdb',
    entities: [Idea, User, Vote],
    synchronize: true,
  });

  try {
    await dataSource.initialize();
    const ideaRepo = dataSource.getRepository(Idea);
    const userRepo = dataSource.getRepository(User);

    // Ensure there is at least one user. 
    let user = await userRepo.findOne({ where: { name: 'Viniak Gupta' } });
    if (!user) {
      user = userRepo.create({ name: 'Viniak Gupta' });
      await userRepo.save(user);
    }

    // Only seed ideas if there are fewer than 20 existing. This avoids duplicating data on subsequent runs.
    const count = await ideaRepo.count();
    if (count < 20) {
      const newIdeas: Idea[] = [];
      for (let i = 1; i <= 20; i++) {
        const idea = ideaRepo.create({
          title: `Idea ${i}`,
          description: `Description for idea ${i}`,
          createdBy: user!,
        });
        newIdeas.push(idea);
      }
      await ideaRepo.save(newIdeas);
      console.log(`Seeded ${newIdeas.length} ideas.`);
    } else {
      console.log('Existing ideas detected, skipping seed.');
    }
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

if (require.main === module) {
  seed().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
