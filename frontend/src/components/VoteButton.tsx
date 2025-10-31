import React from 'react';
import { useVotes } from '../context/VotesContext';
import { notify } from '../utils/notification';

export const VoteButton: React.FC<{ ideaId: string }> = ({ ideaId }) => {
  const { hasVoted, vote } = useVotes();
  const voted = hasVoted(ideaId);

  const onClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const res = await vote(ideaId);
    if (res.ok) {
      notify.success('Your vote has been recorded');
    } else if (res.error === 'ALREADY_VOTED') {
      notify.error('You have already voted for this idea');
    } else {
      notify.error('Unable to record vote. Please try again.');
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={voted}
      className="vote-button"
      aria-label={voted ? 'Already voted' : 'Upvote idea'}
    >
      {voted ? 'Voted' : 'Vote'}
    </button>
  );
};


