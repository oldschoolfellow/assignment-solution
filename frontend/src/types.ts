export interface Idea {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string; // ISO timestamp
  voteCount: number;
  voters?: Voter[];
}

export interface User {
  id: string;
  name: string;
}

export interface Vote {
  id: string;
  userId: string;
  ideaId: string;
  createdAt: string; // ISO timestamp
}

export interface Voter {
  id: string;
  name: string;
  createdAt: string; // ISO timestamp
}


