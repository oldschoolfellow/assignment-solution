import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchIdea } from '../services/graphql';
import './IdeaDetails.css';
import { Loader } from '../components/Loader';
import { Idea } from '../types';

export const IdeaDetails: React.FC = () => {
  const { userId, ideaId } = useParams();
  const [fetchedIdea, setFetchedIdea] = useState<Idea | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ideaId) {
      setFetchedIdea(null);
      return;
    }
    let active = true;
    setLoading(true);
    fetchIdea(ideaId)
      .then(result => {
        if (active) setFetchedIdea(result);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ideaId]);

  if (!fetchedIdea) {
    if (loading) return <Loader fullscreen label="Loading idea…" />;
    const backLink = `/leaderboard/${userId || 'user-0001'}`;
    return (
      <main className="leaderboard-page">
        <div className="container">
          <h1 className="page-title">Idea not found</h1>
          <p className="page-subtitle">The requested idea does not exist.</p>
          <Link to={backLink} className="link">← Back to leaderboard</Link>
        </div>
      </main>
    );
  }

  const voters = fetchedIdea.voters ?? [];
  const backLink = `/leaderboard/${userId || 'user-0001'}`;

  return (
    <main className="leaderboard-page details-vert-center">
      <div className="container details-center">
        <Link to={backLink} className="back-link">
          <svg className="icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="currentColor" d="M15.41 16.58L10.83 12l4.58-4.59L14 6l-6 6 6 6z" />
          </svg>
          Back to leaderboard
        </Link>
        <div className="details-card">
          <h1 className="page-title" style={{ textAlign: 'center' }}>{fetchedIdea.title}</h1>
          <p className="idea-description" style={{ textAlign: 'center' }}>{fetchedIdea.description}</p>
          <div className="idea-votes" style={{ textAlign: 'center' }}>
            <span className="vote-count">{fetchedIdea.voteCount}</span> votes
          </div>
          <div className="details-meta-grid">
            <div><strong>Author:</strong> {fetchedIdea.createdBy}</div>
            <div><strong>Created:</strong> {new Date(fetchedIdea.createdAt).toLocaleDateString()}</div>
            <div><strong>Idea ID:</strong> {fetchedIdea.id}</div>
          </div>
          {voters.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h3 style={{ textAlign: 'center', marginBottom: 12 }}>Voters</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                {voters.map(voter => (
                  <li
                    key={voter.id}
                    className="voter-row"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: 8,
                    }}
                  >
                    <span>{voter.name}</span>
                    <span title={new Date(voter.createdAt).toLocaleString()}>
                      {new Date(voter.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
