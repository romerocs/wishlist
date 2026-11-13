'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
} from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PriorityValue = 'high' | 'low';
export type PriorityChangeType = 'item' | 'form';

export interface PriorityChange {
  index: number | undefined;
  value: PriorityValue | undefined;
  type: PriorityChangeType | undefined;
}

export interface AppState {
  logged_in: boolean;
  priority_change: PriorityChange;
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_LOGGED_IN'; payload: boolean }
  | { type: 'SET_PRIORITY_CHANGE'; payload: PriorityChange };

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: AppState = {
  logged_in: false,
  priority_change: {
    index: undefined,
    value: undefined,
    type: undefined,
  },
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_LOGGED_IN':
      return { ...state, logged_in: action.payload };
    case 'SET_PRIORITY_CHANGE':
      return { ...state, priority_change: action.payload };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppProvider');
  }
  return ctx;
}
