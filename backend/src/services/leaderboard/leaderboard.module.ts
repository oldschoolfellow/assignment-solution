// src/leaderboard/leaderboard.module.ts
import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Idea } from '../ideas/idea.entity';
import { LeaderboardService } from './leaderboard.service';
import { PubSubProvider } from './pubsub.token';
import { LeaderboardGateway } from './leaderboard.gateway';
import { LeaderboardResolver } from './leaderboard.resolver';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Idea])],
  providers: [LeaderboardService, LeaderboardGateway, LeaderboardResolver, PubSubProvider],
  exports: [LeaderboardService, PubSubProvider],
})
export class LeaderboardModule {}