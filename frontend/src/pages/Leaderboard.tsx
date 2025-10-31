import React, { useMemo } from 'react';
import { IdeaList } from '../components/IdeaList';
import './Leaderboard.css';
import { useIdeas } from '../context/IdeasContext';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { Loader } from '../components/Loader';
import { Pagination } from '../components/Pagination';

export const Leaderboard: React.FC = () => {
  const { ideas, loading, page, pageSize, setPage } = useIdeas();
  const { userName } = useUser();
  const navigate = useNavigate();
  const maxPage = 2
  const startIndex = (page - 1) * pageSize;

  if (loading) return <Loader fullscreen label="Loading leaderboard…" />;

  return (
    <main className="leaderboard-page">
      <div className="container">
        <div className="header-bar">
          <div className="header-left">
            <h1 className="page-title">Top Ideas</h1>
            <p className="page-subtitle">Ranked by live vote count</p>
          </div>
          <div className="header-right">
            <span className="user-chip" title="Logged in user">{userName}</span>
            <button className="page-btn" style={{ marginLeft: 12 }} onClick={() => navigate('/')}>Logout</button>
          </div>
        </div>
        <IdeaList ideasOverride={ideas} startIndex={startIndex} />
        <Pagination page={page} maxPage={maxPage} onPageChange={setPage} />
      </div>
    </main>
  );
};
