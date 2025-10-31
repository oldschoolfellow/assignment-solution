import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloGatewayDriver, ApolloGatewayDriverConfig } from '@nestjs/apollo';
import { IntrospectAndCompose } from '@apollo/gateway';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
      driver: ApolloGatewayDriver,
      gateway: {
        supergraphSdl: new IntrospectAndCompose({
          subgraphs: [
            { name: 'ideas',       url: process.env.IDEAS_SERVICE_URL       ?? 'http://localhost:3002/graphql' },
            { name: 'votes',       url: process.env.VOTES_SERVICE_URL       ?? 'http://localhost:3003/graphql' },
            { name: 'leaderboard', url: process.env.LEADERBOARD_SERVICE_URL ?? 'http://localhost:3004/graphql' },
          ],
        }),
      },
      
    }),
  ],
})
export class AppModule {}
