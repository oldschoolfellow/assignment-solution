// src/leaderboard/leaderboard.service.ts
import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import RedisLib, { Redis } from 'ioredis';
import { Idea } from '../ideas/idea.entity';
import { PUB_SUB } from './pubsub.token';
import { PubSubEngine } from 'graphql-subscriptions/dist/pubsub-engine';

@Injectable()
export class LeaderboardService implements OnModuleDestroy {
  private readonly key = process.env.LEADERBOARD_KEY || 'ideas:leaderboard';
  private readonly topN = Number(process.env.LEADERBOARD_TOP_N || 10);
  private readonly redis: Redis;

  constructor(
    @InjectRepository(Idea) private readonly ideasRepo: Repository<Idea>,
    @Inject(PUB_SUB) private readonly pubSub: PubSubEngine,
  ) {
    this.redis = new RedisLib({
      host: process.env.REDIS_HOST || 'redis',
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => Math.min(times * 200, 2000),
    });

    this.redis.on('connect', () => console.log('[Leaderboard] Redis connected'));
    this.redis.on('error', (e) => console.error('[Leaderboard] Redis error', e?.message));
  }

  async onModuleDestroy() {
    try { await this.redis.quit(); } catch {}
  }

  // mutations
  async incr(ideaId: string, by = 1) {
    await this.redis.zincrby(this.key, by, ideaId);
  }

  async set(ideaId: string, score: number) {
    await this.redis.zadd(this.key, score, ideaId);
  }

  // reads
  async score(ideaId: string): Promise<number> {
    const s = await this.redis.zscore(this.key, ideaId);
    return s ? Number(s) : 0;
  }

  async topRaw(n = this.topN): Promise<{ id: string; score: number }[]> {
    const arr = await this.redis.zrevrange(this.key, 0, n - 1, 'WITHSCORES');
    const out: { id: string; score: number }[] = [];
    for (let i = 0; i < arr.length; i += 2) out.push({ id: arr[i], score: Number(arr[i + 1]) });
    return out;
  }

  /** Hydrate Idea entities preserving order; override voteCount with Redis score */
  async topIdeas(n = this.topN): Promise<Idea[]> {
    const ranked = await this.topRaw(n);
    if (!ranked.length) return [];
    const ids = ranked.map(r => r.id);
    const ideas = await this.ideasRepo.find({ where: { id: In(ids) }, relations: ['createdBy'] });
    const map = new Map(ideas.map(i => [i.id, i]));
    return ranked
      .map(r => {
        const it = map.get(r.id);
        if (it) it.voteCount = r.score;
        return it;
      })
      .filter(Boolean) as Idea[];
  }

  /** Optional: one-time seed from DB so Redis isn’t cold */
  async seedFromDb(limit = 1000) {
    const ideas = await this.ideasRepo.find({ take: limit });
    if (!ideas.length) return;
    // zadd score member pairs
    const args: (string | number)[] = [];
    ideas.forEach(i => args.push(i.voteCount || 0, i.id));
    if (args.length) await (this.redis as any).zadd(this.key, ...args);
  }
  
  async emitRankings() {
    const ranked = await this.topIdeas(10);
    const payload = {
      rankedIdeasUpdated: ranked.map(i => ({
        id: i.id,
        title: i.title,
        description: i.description ?? null,
        voteCount: i.voteCount,
        createdAt: i.createdAt,
        createdBy: i.createdBy
          ? { id: i.createdBy.id, name: i.createdBy.name, createdAt: i.createdBy.createdAt }
          : null,
      })),
    };
    await this.pubSub.publish('rankedIdeasUpdated', payload);
    return payload;
  }
}
