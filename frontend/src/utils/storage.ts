const VOTE_STORE_KEY = 'votedIdeasByUser';

export type VoteStore = Record<string, string[]>; // userId -> [ideaId]

export function loadVoteStore(): VoteStore {
  try {
    const raw = localStorage.getItem(VOTE_STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveVoteStore(store: VoteStore): void {
  try {
    localStorage.setItem(VOTE_STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

export function hasUserVoted(userId: string, ideaId: string): boolean {
  const store = loadVoteStore();
  const list = store[userId] || [];
  return list.includes(ideaId);
}

export function addUserVote(userId: string, ideaId: string): { ok: boolean; error?: string } {
  const store = loadVoteStore();
  const set = new Set<string>(store[userId] || []);
  if (set.has(ideaId)) {
    return { ok: false, error: 'ALREADY_VOTED' };
  }
  set.add(ideaId);
  store[userId] = Array.from(set);
  saveVoteStore(store);
  return { ok: true };
}


