import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmModule } from '@nestjs/typeorm';

import { VotesService } from '../src/services/votes/votes.service';
import { VotesModule } from '../src/services/votes/votes.module';
import { IdeasModule } from '../src/services/ideas/ideas.module';
import { LeaderboardService } from '../src/services/leaderboard/leaderboard.service';
import { PUB_SUB } from '../src/services/leaderboard/pubsub.token';
import { Idea } from '../src/services/ideas/idea.entity';
import { Vote } from '../src/services/votes/vote.entity';
import { User } from '../src/services/users/user.entity';
import { Repository } from 'typeorm';

describe('VotesService', () => {
  let moduleRef: TestingModule;
  let votesService: VotesService;
  let ideaRepo: Repository<Idea>;
  let userRepo: Repository<User>;
  let voteRepo: Repository<Vote>;
  let idea: Idea;

  const mockLeaderboard = {
    incr: jest.fn().mockResolvedValue(undefined),
    emitRankings: jest.fn().mockResolvedValue(undefined),
    topIdeas: jest.fn(),
    set: jest.fn(),
  } as unknown as LeaderboardService;

  const mockPubSub = {
    publish: jest.fn().mockResolvedValue(undefined),
  };

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        // Use an in‑memory SQLite database for fast tests
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Idea, Vote, User],
          synchronize: true,
        }),
        IdeasModule,
        VotesModule,
      ],
    })
      .overrideProvider(LeaderboardService)
      .useValue(mockLeaderboard)
      .overrideProvider(PUB_SUB)
      .useValue(mockPubSub)
      .compile();

    votesService = moduleRef.get<VotesService>(VotesService);
    ideaRepo = moduleRef.get<Repository<Idea>>(getRepositoryToken(Idea));
    userRepo = moduleRef.get<Repository<User>>(getRepositoryToken(User));
    voteRepo = moduleRef.get<Repository<Vote>>(getRepositoryToken(Vote));

    // Seed one user and one idea for tests
    const user = userRepo.create({ name: 'Test User' });
    await userRepo.save(user);
    idea = ideaRepo.create({
      title: 'Test Idea',
      description: 'Test Description',
      createdBy: user,
    });
    await ideaRepo.save(idea);
  });

  it('should allow a single vote and prevent duplicates', async () => {
    const userId = 'test-user-1';
    // Cast first vote
    await votesService.vote(idea.id, userId);
    const storedVotes = await voteRepo.find();
    expect(storedVotes).toHaveLength(1);
    expect(mockLeaderboard.incr).toHaveBeenCalledWith(idea.id, 1);
    expect(mockLeaderboard.emitRankings).toHaveBeenCalled();
    // Second vote should throw
    await expect(votesService.vote(idea.id, userId)).rejects.toThrow('ALREADY_VOTED');
  });

  afterAll(async () => {
    await moduleRef.close();
  });
});
