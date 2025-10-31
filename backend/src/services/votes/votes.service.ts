import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Vote } from './vote.entity';
import { Idea } from '../ideas/idea.entity';
import { User } from '../users/user.entity';
import { LeaderboardService } from '../leaderboard/leaderboard.service';

@Injectable()
export class VotesService {
  constructor(
    @InjectRepository(Vote)
    private readonly votesRepository: Repository<Vote>,
    @InjectRepository(Idea)
    private readonly ideasRepository: Repository<Idea>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly leaderboard: LeaderboardService,
  ) {}

  /**
   * Cast a vote on an idea. Enforces one vote per (user, idea).
   * Auto-provisions a user if missing (assignment constraint).
   * Updates Redis ZSET and fans out to GraphQL + Socket.IO via leaderboard hub.
   */
  async vote(ideaId: string, userId: string): Promise<Idea> {
    // 1) Check idea exists
    const idea = await this.ideasRepository.findOne({ where: { id: ideaId } });
    if (!idea) throw new BadRequestException('Idea not found');

    // 2) Ensure user exists (auto-provision)
    let user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      user = this.usersRepository.create({ id: userId, name: `User ${userId}` });
      await this.usersRepository.save(user);
    }

    // 3) Prevent duplicate votes
    const existing = await this.votesRepository.findOne({
      where: { user: { id: userId }, idea: { id: ideaId } },
      relations: ['user', 'idea'],
    });
    if (existing) throw new BadRequestException('ALREADY_VOTED');

    // 4) Transaction: persist vote + increment counter in DB
    await this.dataSource.transaction(async (manager) => {
      const vote = manager.create(Vote, { user, idea });
      await manager.save(vote);
      await manager.increment(Idea, { id: ideaId }, 'voteCount', 1);
    });

    // 5) Update Redis leaderboard and emit realtime updates
    await this.leaderboard.incr(ideaId, 1);
    await this.leaderboard.emitRankings();

    // 6) Return updated idea
    const updated = await this.ideasRepository.findOne({
      where: { id: ideaId },
      relations: ['createdBy'],
    });
    return updated as Idea;
  }
}
