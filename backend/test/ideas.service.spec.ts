import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IdeasService } from '../src/services/ideas/ideas.service';
import { IdeasModule } from '../src/services/ideas/ideas.module';
import { LeaderboardService } from '../src/services/leaderboard/leaderboard.service';
import { PUB_SUB } from '../src/services/leaderboard/pubsub.token';
import { Idea } from '../src/services/ideas/idea.entity';
import { Vote } from '../src/services/votes/vote.entity';
import { User } from '../src/services/users/user.entity';
import { Repository } from 'typeorm';

describe('IdeasService', () => {
  let moduleRef: TestingModule;
  let ideasService: IdeasService;
  let ideaRepo: Repository<Idea>;
  let userRepo: Repository<User>;

  const mockLeaderboard = {
    topIdeas: jest.fn().mockResolvedValue([]),
    set: jest.fn().mockResolvedValue(undefined),
    incr: jest.fn(),
    emitRankings: jest.fn(),
  } as unknown as LeaderboardService;

  const mockPubSub = {
    publish: jest.fn().mockResolvedValue(undefined),
  };

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Idea, Vote, User],
          synchronize: true,
        }),
        IdeasModule,
      ],
    })
      .overrideProvider(LeaderboardService)
      .useValue(mockLeaderboard)
      .overrideProvider(PUB_SUB)
      .useValue(mockPubSub)
      .compile();

    ideasService = moduleRef.get<IdeasService>(IdeasService);
    ideaRepo = moduleRef.get<Repository<Idea>>(getRepositoryToken(Idea));
    userRepo = moduleRef.get<Repository<User>>(getRepositoryToken(User));

    // Seed a user
    const user = userRepo.create({ name: 'Ranking User' });
    await userRepo.save(user);
    // Seed three ideas with different vote counts
    const ideaA = ideaRepo.create({ title: 'A', description: '', createdBy: user, voteCount: 5 });
    const ideaB = ideaRepo.create({ title: 'B', description: '', createdBy: user, voteCount: 10 });
    const ideaC = ideaRepo.create({ title: 'C', description: '', createdBy: user, voteCount: 2 });
    await ideaRepo.save([ideaA, ideaB, ideaC]);
  });

  it('should return ideas sorted by voteCount descending', async () => {
    const ideas = await ideasService.findAllRanked(10, 0);
    const counts = ideas.map((i) => i.voteCount);
    expect(counts).toEqual([10, 5, 2]);
    expect(mockLeaderboard.topIdeas).toHaveBeenCalledWith(10);
  });

  afterAll(async () => {
    await moduleRef.close();
  });
});
