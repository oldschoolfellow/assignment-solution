import { Idea, Voter } from '../../types';
import { graphqlRequest } from './client';

export type ServerUser = {
  id: string;
  name: string;
};

export type ServerIdea = {
  id: string;
  title: string;
  description: string;
  createdBy: ServerUser;
  createdAt: string;
  voteCount: number;
};

export function mapIdeaFromServer(serverIdea: ServerIdea): Idea {
  return {
    id: serverIdea.id,
    title: serverIdea.title,
    description: serverIdea.description,
    createdBy: serverIdea.createdBy?.name || '',
    createdAt: serverIdea.createdAt,
    voteCount: serverIdea.voteCount,
  };
}

export async function fetchIdeasRanked(limit?: number, offset?: number): Promise<Idea[]> {
  const QUERY = `
    query IdeasRanked($limit: Int, $offset: Int) {
      ideasRanked(limit: $limit, offset: $offset) {
        id
        title
        description
        createdBy { id name }
        createdAt
        voteCount
        voters { id name createdAt }
      }
    }
  `;
  type ServerIdeaWithVoters = ServerIdea & { voters?: { id: string; name: string; createdAt: string }[] };
  const data = await graphqlRequest<{ ideasRanked: ServerIdeaWithVoters[] }>(QUERY, { limit, offset });
  return (data.ideasRanked || []).map(mapIdeaFromServer);
}

export async function fetchIdea(id: string): Promise<Idea | null> {
  const QUERY = `
    query Idea($id: String!) {
      idea(id: $id) {
        id
        title
        description
        createdBy { id name }
        createdAt
        voteCount
        voters { id name createdAt }
      }
    }
  `;
  type ServerVoter = { id: string; name: string; createdAt: string };
  type ServerIdeaDetails = ServerIdea & { voters?: ServerVoter[] };
  type Data = { idea: ServerIdeaDetails | null };
  const data = await graphqlRequest<Data>(QUERY, { id });
  if (!data.idea) return null;
  const base = mapIdeaFromServer(data.idea);
  const voters: Voter[] | undefined = data.idea.voters?.map(v => ({ id: v.id, name: v.name, createdAt: v.createdAt })) || undefined;
  return { ...base, voters };
}

export async function voteMutation(ideaId: string, userId: string): Promise<Idea> {
  const MUTATION = `
    mutation Vote($ideaId: String!, $userId: String!) {
      vote(ideaId: $ideaId, userId: $userId) {
        id
        title
        description
        createdBy { id name }
        createdAt
        voteCount
      }
    }
  `;
  type Data = { vote: ServerIdea };
  const data = await graphqlRequest<Data>(MUTATION, { ideaId, userId });
  return mapIdeaFromServer(data.vote);
}
