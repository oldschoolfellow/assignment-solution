import React from 'react';
import './App.css';
import 'react-toastify/dist/ReactToastify.css';
import { IdeasProvider } from './context/IdeasContext';
import { UserProvider } from './context/UserContext';
import { VotesProvider } from './context/VotesContext';
import { Leaderboard } from './pages/Leaderboard';
import { IdeaDetails } from './pages/IdeaDetails';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Login } from './pages/Login';

const DEFAULT_USER_ID = 'user-0001';

function useRouteUserId(): string {
  const { userId } = useParams<{ userId?: string }>();
  return userId ?? DEFAULT_USER_ID;
}

const LeaderboardWithUser: React.FC = () => {
  const userId = useRouteUserId();
  return (
    <UserProvider userId={userId}>
      <IdeasProvider>
        <VotesProvider>
          <Leaderboard />
        </VotesProvider>
      </IdeasProvider>
    </UserProvider>
  );
};

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/leaderboard/:userId" element={<LeaderboardWithUser />} />
        <Route path="/leaderboard/:userId/idea/:ideaId" element={<IdeaDetailsWithUser />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}

const IdeaDetailsWithUser: React.FC = () => {
  const userId = useRouteUserId();
  return (
    <UserProvider userId={userId}>
      <IdeasProvider>
        <VotesProvider>
          <IdeaDetails />
        </VotesProvider>
      </IdeasProvider>
    </UserProvider>
  );
};

export default App;
