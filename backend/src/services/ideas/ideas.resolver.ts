import { Resolver, Query, Args, Int, ResolveField, Parent } from '@nestjs/graphql';
import { IdeasService } from './ideas.service';
import { Idea } from './idea.entity';
import { User } from '../users/user.entity';
import { Vote } from '../votes/vote.entity';

/**
 * IdeasResolver defines the GraphQL queries for retrieving ranked lists
 * of ideas and individual idea details.  It delegates to the IdeasService
 * for actual data access.
 */
@Resolver(() => Idea)
export class IdeasResolver {
  constructor(private readonly ideasService: IdeasService) {}

  /**
   * ideasRanked returns a list of ideas sorted by vote count.  It accepts
   * optional limit and offset arguments for pagination.  If not provided
   * the limit defaults to 10.
   */
  @Query(() => [Idea])
  async ideasRanked(
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 }) limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 }) offset: number,
  ): Promise<Idea[]> {
    return this.ideasService.findAllRanked(limit, offset);
  }

  /**
   * idea fetches a single idea by its unique identifier.
   */
  @Query(() => Idea, { nullable: true })
  async idea(@Args('id', { type: () => String }) id: string): Promise<Idea | null> {
    return this.ideasService.findOneById(id);
  }

  @ResolveField(() => [User], { name: 'voters' })
  async voters(@Parent() idea: Idea): Promise<User[]> {
    const loadedVotes = idea.votes ?? [];
    if (loadedVotes.length) {
      return loadedVotes.map(v => v.user).filter((u): u is User => Boolean(u));
    }
    const refreshed = await this.ideasService.findOneById(idea.id);
    const votes = refreshed?.votes ?? [];
    return votes.map(v => v.user).filter((u): u is User => Boolean(u));
  }
}
