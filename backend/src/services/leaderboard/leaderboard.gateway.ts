import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Inject, OnModuleInit } from '@nestjs/common';
import { Server } from 'socket.io';
import { PUB_SUB } from './pubsub.token';
import { PubSubEngine } from 'graphql-subscriptions/dist/pubsub-engine';

@WebSocketGateway({ cors: { origin: '*' } })
export class LeaderboardGateway implements OnModuleInit {
  @WebSocketServer() server: Server;

  constructor(@Inject(PUB_SUB) private readonly pubSub: PubSubEngine) {}

  onModuleInit() {
    // Subscribe to PubSub and emit to sockets
    const iterator = this.pubSub.asyncIterableIterator('rankedIdeasUpdated');
    if (!iterator) return;

    (async () => {
      for await (const payload of iterator as AsyncIterable<any>) {
        this.server.emit('rankedIdeas', payload.rankedIdeasUpdated);
      }
    })();
  }
}
