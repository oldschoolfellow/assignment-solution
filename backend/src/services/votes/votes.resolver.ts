import { Resolver, Mutation, Args, Int } from '@nestjs/graphql';
import { VotesService } from './votes.service';
import { Idea } from '../ideas/idea.entity';

/**
 * VotesResolver exposes the GraphQL mutation for casting votes.
 * whenever a vote occurs.
 */
@Resolver(() => Idea)
export class VotesResolver {
  constructor(
    private readonly votesService: VotesService,
    
  ) {}

  /**
   * Casts an upvote on an idea and publishes the updated idea
   * through the `voteUpdated` subscription.
   */
  @Mutation(() => Idea)
  async vote(
    @Args('ideaId', { type: () => String }) ideaId: string,
    @Args('userId', { type: () => String }) userId: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 }) limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset: number,
  
  ): Promise<Idea> {
    const updatedIdea = await this.votesService.vote(ideaId, userId);
    return updatedIdea;
  }

}
