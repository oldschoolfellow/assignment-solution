import React, { createContext, useContext, useMemo } from 'react';

type UserContextValue = {
  userId: string;
  userName: string;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode; userId: string }> = ({ children, userId }) => {
  const value = useMemo<UserContextValue>(() => ({
    userId: userId,
    userName: `User ${userId}`,
  }), [userId]);
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}


