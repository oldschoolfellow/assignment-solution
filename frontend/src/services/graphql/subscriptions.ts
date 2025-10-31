import { createClient, Client, SubscribePayload } from 'graphql-ws';
import { API_ROUTES } from '../../utils/constants';
import { Idea } from '../../types';
import { mapIdeaFromServer, ServerIdea } from './queries';

let gqlWsClient: Client | null = null;

export function getGraphQLWsClient(): Client | null {
  const httpUrl = API_ROUTES.SOCKET_BASE_URL;
  if (!httpUrl) return null;
  const wsUrl = httpUrl.replace(/^http/i, 'ws');
  if (!gqlWsClient) {
    gqlWsClient = createClient({ url: wsUrl });
  }
  return gqlWsClient;
}

export function subscribeRankedIdeasUpdated(onUpdate: (ideas: Idea[]) => void): () => void {
  const client = getGraphQLWsClient();
  if (!client) return () => {};

  const payload: SubscribePayload = {
    query: `subscription RankedIdeasUpdated { rankedIdeasUpdated { id title description createdAt voteCount createdBy { id name } } }`,
  };

  const dispose = client.subscribe<{
    rankedIdeasUpdated: ServerIdea[];
  }>(payload, {
    next: (msg) => {
      const list = msg.data?.rankedIdeasUpdated || [];
      onUpdate(list.map(mapIdeaFromServer));
    },
    error: () => {},
    complete: () => {},
  });

  return () => {
    try { dispose(); } catch {}
  };
}
