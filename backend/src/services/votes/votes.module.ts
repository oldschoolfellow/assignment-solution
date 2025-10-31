import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vote } from './vote.entity';
import { Idea } from '../ideas/idea.entity';
import { User } from '../users/user.entity';
import { VotesService } from './votes.service';
import { VotesResolver } from './votes.resolver';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { PubSubProvider } from '../leaderboard/pubsub.token';

/**
 * The VotesModule encapsulates the services and resolvers necessary for
 * casting votes. It registers the Vote, Idea and User entities with the
 * TypeORM feature module and registers the LeaderboardService so it can
 * fan out leaderboard updates.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Vote, Idea, User]),
  ],
  providers: [
    VotesService,
    VotesResolver,
    LeaderboardService,
    PubSubProvider,
  ],
})
export class VotesModule {}
