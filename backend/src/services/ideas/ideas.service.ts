import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Idea } from './idea.entity';
import { LeaderboardService } from '../leaderboard/leaderboard.service';

/**
 * IdeasService encapsulates all persistence logic for retrieving ideas.
 * It delegates to the underlying TypeORM repository.  Ranking queries
 * leverage the voteCount field for sorting.  In a production system
 * Redis would be used to cache the leaderboard, but for this proof
 * of concept the database order is sufficient.
 */
@Injectable()
export class IdeasService {
  constructor(
    @InjectRepository(Idea)
    private readonly ideasRepository: Repository<Idea>,
    private readonly leaderboard: LeaderboardService,
  ) {}

  /**
   * Returns a paginated list of ideas sorted by voteCount descending.  The
   * limit parameter controls the number of items returned and offset is
   * used for pagination.  Default values align with the assignment
   * requirement of returning the top 10 ideas.
   */

  async findAllRanked(limit = 10, offset = 0): Promise<Idea[]> {
    if (offset === 0) {
      const cached = await this.leaderboard.topIdeas(limit);
      if (cached.length) return cached;
    }

    const ideas = await this.ideasRepository.find({
      order: { voteCount: 'DESC', createdAt: 'DESC' },
      take: limit,
      skip: offset,
      relations: ['createdBy'],
    });
    await Promise.all(ideas.map(i => this.leaderboard.set(i.id, i.voteCount || 0)));
    return ideas;
  }

  /**
   * Retrieves a single idea by its identifier.  Returns null if the idea
   * does not exist.
   */
  async findOneById(id: string): Promise<Idea | null> {
    const idea = await this.ideasRepository.findOne({
      where: { id },
      relations: ['createdBy', 'votes', 'votes.user'],
    });
    if (!idea) return null;
    if (!idea.votes) idea.votes = [];
    return idea;
  }
}
