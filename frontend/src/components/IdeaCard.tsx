import React from 'react';
import { Idea } from '../types';
import { VoteButton } from './VoteButton';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

export const IdeaCard: React.FC<{ idea: Idea; rank?: number; onSelect?: (idea: Idea) => void }> = ({ idea, rank }) => {
  const navigate = useNavigate();
  const { userId } = useUser();

  return (
    <div className="idea-card" onClick={() => navigate(`/leaderboard/${userId}/idea/${idea.id}`)} role="button" tabIndex={0}>
      <div className="idea-card-header">
        <div className="idea-rank">{typeof rank === 'number' ? `#${rank + 1}` : ''}</div>
        <h3 className="idea-title">{idea.title}</h3>
      </div>
      <p className="idea-description">{idea.description}</p>
      <div className="idea-footer">
        <div className="idea-votes" aria-label={`Votes: ${idea.voteCount}`}>
          <span className="vote-count">{idea.voteCount}</span> votes
        </div>
        <VoteButton ideaId={idea.id} />
      </div>
    </div>
  );
};


