import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Idea } from '../types';
import { fetchIdeasRanked, subscribeRankedIdeasUpdated } from '../services/graphql';
import { sortIdeasByVoteCount } from '../utils/ranking';

const PAGE_SIZE = 10;

type IdeasContextValue = {
  ideas: Idea[];
  loading: boolean;
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  incrementVoteCount: (ideaId: string) => void;
  mergeIdea: (updated: Idea) => void;
};

const IdeasContext = createContext<IdeasContextValue | undefined>(undefined);

export const IdeasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPageState] = useState<number>(1);
  const snapshotRef = useRef<Idea[]>([]);

  const loadPage = useCallback(async (target: number) => {
    setLoading(true);
    try {
      const clamped = Math.max(1, target);
      const offset = (clamped - 1) * PAGE_SIZE;
      const items = await fetchIdeasRanked(PAGE_SIZE, offset);

      if (clamped > 1 && items.length === 0) {
        setPageState(prev => Math.max(1, prev - 1));
        return;
      }

      setIdeas(items);
      setPageState(clamped);
      snapshotRef.current = items;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(1);
  }, [loadPage]);

  useEffect(() => {
    const unsubscribe = subscribeRankedIdeasUpdated((fullList) => {
      if (!fullList.length) {
        setIdeas([]);
        setPageState(1);
        snapshotRef.current = [];
        return;
      }

      const sorted = sortIdeasByVoteCount(fullList);
      const desiredPage = Math.max(1, Math.min(page, Math.ceil(sorted.length / PAGE_SIZE)));
      const start = (desiredPage - 1) * PAGE_SIZE;
      const pageItems = sorted.slice(start, start + PAGE_SIZE);

      setPageState(desiredPage);
      setIdeas(pageItems);
      snapshotRef.current = pageItems;
    });

    return () => {
      unsubscribe();
    };
  }, [page]);

  const incrementVoteCount = useCallback((ideaId: string) => {
    const update = (list: Idea[]) => sortIdeasByVoteCount(list.map(idea => idea.id === ideaId ? { ...idea, voteCount: idea.voteCount + 1 } : idea));
    setIdeas(update);
    snapshotRef.current = update(snapshotRef.current);
  }, []);

  const mergeIdea = useCallback((updated: Idea) => {
    const merge = (list: Idea[]) => {
      const exists = list.some(idea => idea.id === updated.id);
      const next = exists
        ? list.map(idea => idea.id === updated.id ? { ...idea, ...updated } : idea)
        : [...list, updated];
      return sortIdeasByVoteCount(next);
    };
    setIdeas(merge);
    snapshotRef.current = merge(snapshotRef.current);
  }, []);

  const setPage = useCallback((target: number) => {
    const desired = Math.max(1, target);
    if (desired === page) return;
    void loadPage(desired);
  }, [page, loadPage]);

  const value = useMemo<IdeasContextValue>(() => ({
    ideas,
    loading,
    page,
    pageSize: PAGE_SIZE,
    setPage,
    incrementVoteCount,
    mergeIdea,
  }), [ideas, loading, page, setPage, incrementVoteCount, mergeIdea]);

  return (
    <IdeasContext.Provider value={value}>
      {children}
    </IdeasContext.Provider>
  );
};

export function useIdeas() {
  const ctx = useContext(IdeasContext);
  if (!ctx) throw new Error('useIdeas must be used within IdeasProvider');
  return ctx;
}
