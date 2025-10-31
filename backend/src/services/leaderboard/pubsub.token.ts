import { RedisOptions } from 'ioredis';
import { RedisPubSub } from './redis-pubsub';

export const PUB_SUB = 'PUB_SUB';

const redisOptions = (): RedisOptions => ({
  host: process.env.REDIS_HOST || 'redis',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times: number) => Math.min(times * 200, 2000),
});

export const PubSubProvider = {
  provide: PUB_SUB,
  useFactory: () => new RedisPubSub(redisOptions()),
};
