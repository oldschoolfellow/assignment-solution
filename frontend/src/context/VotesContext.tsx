import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useUser } from './UserContext';
import { useIdeas } from './IdeasContext';
import { hasUserVoted, addUserVote } from '../utils/storage';
import { voteMutation } from '../services/graphql';

type VotesContextValue = {
  hasVoted: (ideaId: string) => boolean;
  vote: (ideaId: string) => Promise<{ ok: boolean; error?: string }>;
};

const VotesContext = createContext<VotesContextValue | undefined>(undefined);

export const VotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userId } = useUser();
  const { mergeIdea } = useIdeas();

  const hasVoted = useCallback((ideaId: string) => hasUserVoted(userId, ideaId), [userId]);

  const vote = useCallback(async (ideaId: string) => {
    try {
      const updated = await voteMutation(ideaId, userId);
      mergeIdea(updated);
      addUserVote(userId, ideaId);
      return { ok: true } as const;
    } catch (e: any) {
      const message = (e?.message || '').toString();
      if (message.includes('ALREADY_VOTED')) {
        return { ok: false, error: 'ALREADY_VOTED' } as const;
      }
      return { ok: false, error: 'UNKNOWN' } as const;
    }
  }, [userId, mergeIdea]);

  const value = useMemo<VotesContextValue>(() => ({ hasVoted, vote }), [hasVoted, vote]);
  return <VotesContext.Provider value={value}>{children}</VotesContext.Provider>;
};

export function useVotes() {
  const ctx = useContext(VotesContext);
  if (!ctx) throw new Error('useVotes must be used within VotesProvider');
  return ctx;
}


