import React, { createContext, useContext, ReactNode } from 'react';
import { LudoLiveContest } from '../../redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';

interface ContestContextType {
  contest: LudoLiveContest | undefined;
}

const ContestContext = createContext<ContestContextType | undefined>(undefined);

interface ContestProviderProps {
  children: ReactNode;
  contest: LudoLiveContest | undefined;
}

export const ContestProvider: React.FC<ContestProviderProps> = ({ children, contest }) => {
  return (
    <ContestContext.Provider value={{ contest }}>
      {children}
    </ContestContext.Provider>
  );
};

export const useContest = (): ContestContextType => {
  const context = useContext(ContestContext);
  return context as ContestContextType;
};
