import { Idea } from '../types';

export function sortIdeasByVoteCount(ideas: Idea[]): Idea[] {
  return [...ideas].sort((a, b) => b.voteCount - a.voteCount || a.title.localeCompare(b.title));
}


