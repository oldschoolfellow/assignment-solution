import React from 'react';
import { IdeaCard } from './IdeaCard';
import { Idea } from '../types';

export const IdeaList: React.FC<{ onSelectIdea?: (id: string) => void; ideasOverride?: Idea[]; startIndex?: number }> = ({ ideasOverride, startIndex = 0 }) => {
  const list = ideasOverride || [];

  return (
    <div className="idea-list">
      {list.map((idea, idx) => (
        <IdeaCard
          key={idea.id}
          idea={idea}
          rank={startIndex + idx}
        />
      ))}
    </div>
  );
};


