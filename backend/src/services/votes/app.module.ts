import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

import { VotesModule } from './votes.module';
import { Vote } from '../votes/vote.entity';
import { Idea } from '../ideas/idea.entity';
import { User } from '../users/user.entity';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        path: join(process.cwd(), 'schema-votes.gql'),
        federation: { version: 2 },
      },
      sortSchema: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST ?? 'db',
      port: parseInt(process.env.POSTGRES_PORT ?? '5432', 10),
      username: process.env.POSTGRES_USER ?? 'postgres',
      password: process.env.POSTGRES_PASSWORD ?? 'postgres',
      database: process.env.POSTGRES_DB ?? 'ideasdb',
      entities: [Vote, Idea, User],
      synchronize: true,
      retryAttempts: parseInt(process.env.TYPEORM_RETRY_ATTEMPTS ?? '10', 10),
      retryDelay: parseInt(process.env.TYPEORM_RETRY_DELAY ?? '3000', 10),
    }),
    VotesModule,
  ],
})
export class AppModule {}
