import { Resolver, Query, Subscription } from '@nestjs/graphql';
import { Inject } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';
import { PUB_SUB } from './pubsub.token';
import { PubSubEngine } from 'graphql-subscriptions/dist/pubsub-engine';
import { Idea } from '../ideas/idea.entity';

@Resolver()
export class LeaderboardResolver {
  constructor(
    private readonly leaderboard: LeaderboardService,
    @Inject(PUB_SUB) private readonly pubSub: PubSubEngine,
  ) {}

  @Subscription(() => [Idea], { name: 'rankedIdeasUpdated' })
  rankedIdeasUpdated() {
    return this.pubSub.asyncIterableIterator('rankedIdeasUpdated');
  }
}
