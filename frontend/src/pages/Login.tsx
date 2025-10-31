import React from 'react';
import { v4 as uuidv4 } from 'uuid';

export const Login: React.FC = () => {
  const onLogin = () => {
    const id = uuidv4();
    const target = `http://localhost:3001/leaderboard/${id}`;
    window.location.href = target;
  };

  return (
    <main className="leaderboard-page" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <button onClick={onLogin} className="vote-button" style={{ fontSize: 18, padding: '12px 24px' }}>Login</button>
    </main>
  );
};


