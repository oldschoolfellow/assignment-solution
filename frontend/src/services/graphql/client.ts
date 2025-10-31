import { ApolloClient, HttpLink, InMemoryCache, NormalizedCacheObject, gql } from '@apollo/client';
import type { GraphQLError, GraphQLFormattedError } from 'graphql';
import { API_ROUTES } from '../../utils/constants';

let apolloClient: ApolloClient<NormalizedCacheObject> | null = null;

export function getApolloClient(): ApolloClient<NormalizedCacheObject> {
  if (apolloClient) return apolloClient;
  const endpoint = API_ROUTES.GRAPHQL_HTTP_URL;
  if (!endpoint) {
    throw new Error('GRAPHQL endpoint is not configured (REACT_APP_GRAPHQL_HTTP)');
  }
  apolloClient = new ApolloClient({
    link: new HttpLink({ uri: endpoint }),
    cache: new InMemoryCache(),
    defaultOptions: {
      query: { fetchPolicy: 'no-cache', errorPolicy: 'all' },
      watchQuery: { fetchPolicy: 'no-cache', errorPolicy: 'ignore' },
      mutate: { fetchPolicy: 'no-cache', errorPolicy: 'all' },
    },
  });
  return apolloClient;
}

export async function graphqlRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const client = getApolloClient();
  const document = gql(query);
  const { data, errors } = await client.query<{ [key: string]: unknown }>({
    query: document,
    variables,
  });
  if (errors && errors.length) {
    const messages = (errors as ReadonlyArray<GraphQLError | GraphQLFormattedError>)
      .map(err => (typeof err?.message === 'string' ? err.message : 'Unknown GraphQL error'));
    throw new Error(messages.join('; '));
  }
  if (!data) {
    throw new Error('GraphQL response missing data');
  }
  return data as T;
}

export type { GraphQLError, GraphQLFormattedError };
