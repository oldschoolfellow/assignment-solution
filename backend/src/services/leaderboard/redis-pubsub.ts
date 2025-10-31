import { PubSubEngine } from 'graphql-subscriptions/dist/pubsub-engine';
import Redis, { RedisOptions } from 'ioredis';

type MessageHandler = (payload: any) => void;

/**
 * Minimal Redis-backed PubSub engine compatible with graphql-subscriptions.
 * Each instance manages its own Redis publisher/subscriber pair so that
 * multiple Nest processes can fan-out events through the same Redis server.
 */
export class RedisPubSub extends PubSubEngine {
  private readonly publisher: Redis;
  private readonly subscriber: Redis;
  private readonly subscriptions = new Map<number, { trigger: string; handler: MessageHandler }>();
  private readonly triggerRefs = new Map<string, number>();
  private subId = 0;

  constructor(options: RedisOptions) {
    super();
    this.publisher = new Redis(options);
    this.subscriber = new Redis(options);
    this.subscriber.on('message', (channel, message) => {
      let payload: any = message;
      try {
        payload = JSON.parse(message);
      } catch {
        // ignore JSON parse errors; pass raw payload
      }
      for (const { trigger, handler } of this.subscriptions.values()) {
        if (trigger === channel) handler(payload);
      }
    });
  }

  async publish(trigger: string, payload: any): Promise<void> {
    await this.publisher.publish(trigger, JSON.stringify(payload));
  }

  async subscribe(
    trigger: string,
    onMessage: MessageHandler,
    _options: Record<string, unknown> = {},
  ): Promise<number> {
    const id = ++this.subId;
    this.subscriptions.set(id, { trigger, handler: onMessage });

    const refs = (this.triggerRefs.get(trigger) ?? 0) + 1;
    this.triggerRefs.set(trigger, refs);
    if (refs === 1) {
      await this.subscriber.subscribe(trigger);
    }
    return id;
  }

  async unsubscribe(id: number): Promise<void> {
    const record = this.subscriptions.get(id);
    if (!record) return;
    this.subscriptions.delete(id);

    const current = this.triggerRefs.get(record.trigger);
    if (!current) return;
    if (current <= 1) {
      this.triggerRefs.delete(record.trigger);
      await this.subscriber.unsubscribe(record.trigger);
    } else {
      this.triggerRefs.set(record.trigger, current - 1);
    }
  }

  async close(): Promise<void> {
    await Promise.allSettled([this.publisher.quit(), this.subscriber.quit()]);
  }
}
