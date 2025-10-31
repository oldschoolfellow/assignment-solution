import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Idea } from './idea.entity';
import { Vote } from '../votes/vote.entity';
import { User } from '../users/user.entity';
import { IdeasService } from './ideas.service';
import { IdeasResolver } from './ideas.resolver';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { PubSubProvider } from '../leaderboard/pubsub.token';

/**
 * The IdeasModule bundles together all providers related to idea
 * management.It exposes the IdeasService for other modules to use.
 */
@Module({
  imports: [TypeOrmModule.forFeature([Idea, Vote, User])],
  providers: [IdeasService, IdeasResolver, LeaderboardService, PubSubProvider],
  exports: [IdeasService, LeaderboardService],
})
export class IdeasModule { }
