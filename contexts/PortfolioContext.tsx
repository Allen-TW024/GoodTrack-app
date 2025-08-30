import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { DatabaseManager } from '../utils/database';
import { StockService } from '../services/stockService';

interface Holding {
  id: number;
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice?: number;
  currency?: string;
  valueInTWD?: number;
  changePercent?: number;
}

interface PortfolioState {
  holdings: Holding[];
  totalValueTWD: number;
  isLoading: boolean;
  user: any;
  lastUpdated: Date | null;
}

type PortfolioAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: any }
  | { type: 'SET_HOLDINGS'; payload: Holding[] }
  | { type: 'SET_TOTAL_VALUE'; payload: number }
  | { type: 'SET_LAST_UPDATED'; payload: Date }
  | { type: 'ADD_HOLDING'; payload: Holding }
  | { type: 'UPDATE_HOLDING'; payload: Holding }
  | { type: 'DELETE_HOLDING'; payload: string }
  | { type: 'CLEAR_HOLDINGS' };

const initialState: PortfolioState = {
  holdings: [],
  totalValueTWD: 0,
  isLoading: false,
  user: null,
  lastUpdated: null,
};

const portfolioReducer = (state: PortfolioState, action: PortfolioAction): PortfolioState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_HOLDINGS':
      return { ...state, holdings: action.payload };
    case 'SET_TOTAL_VALUE':
      return { ...state, totalValueTWD: action.payload };
    case 'SET_LAST_UPDATED':
      return { ...state, lastUpdated: action.payload };
    case 'ADD_HOLDING':
      return { ...state, holdings: [...state.holdings, action.payload] };
    case 'UPDATE_HOLDING':
      return {
        ...state,
        holdings: state.holdings.map(h =>
          h.symbol === action.payload.symbol ? action.payload : h
        ),
      };
    case 'DELETE_HOLDING':
      return {
        ...state,
        holdings: state.holdings.filter(h => h.symbol !== action.payload),
      };
    case 'CLEAR_HOLDINGS':
      return { ...state, holdings: [], totalValueTWD: 0 };
    default:
      return state;
  }
};

interface PortfolioContextType {
  state: PortfolioState;
  loadUserHoldings: (userId: number) => Promise<void>;
  refreshPrices: () => Promise<void>;
  addHolding: (symbol: string, quantity: number, purchasePrice?: number) => Promise<void>;
  updateHolding: (symbol: string, quantity: number, purchasePrice?: number) => Promise<void>;
  deleteHolding: (symbol: string) => Promise<void>;
  clearAllHoldings: () => Promise<void>;
  setUser: (user: any) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(portfolioReducer, initialState);

  // Load user holdings from database
  const loadUserHoldings = async (userId: number) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const holdings = await DatabaseManager.getUserHoldings(userId);
      dispatch({ type: 'SET_HOLDINGS', payload: holdings });
      await refreshPrices();
    } catch (error) {
      console.error('Error loading user holdings:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Refresh stock prices and calculate portfolio value
  const refreshPrices = async () => {
    if (state.holdings.length === 0) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const symbols = state.holdings.map(h => h.symbol);
      const stockPrices = await StockService.getMultipleStockPrices(symbols);

      let totalValueTWD = 0;
      const updatedHoldings = await Promise.all(
        state.holdings.map(async (holding) => {
          const stockPrice = stockPrices.find(p => p.symbol === holding.symbol);
          if (!stockPrice) return holding;

          const currentValue = holding.quantity * stockPrice.price;
          const valueInTWD = await StockService.convertCurrency(
            currentValue,
            stockPrice.currency,
            'TWD'
          );
          totalValueTWD += valueInTWD;

          const changePercent = holding.purchasePrice
            ? ((stockPrice.price - holding.purchasePrice) / holding.purchasePrice) * 100
            : 0;

          return {
            ...holding,
            currentPrice: stockPrice.price,
            currency: stockPrice.currency,
            valueInTWD,
            changePercent,
          };
        })
      );

      dispatch({ type: 'SET_HOLDINGS', payload: updatedHoldings });
      dispatch({ type: 'SET_TOTAL_VALUE', payload: totalValueTWD });
      dispatch({ type: 'SET_LAST_UPDATED', payload: new Date() });
    } catch (error) {
      console.error('Error refreshing prices:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Add new holding
  const addHolding = async (symbol: string, quantity: number, purchasePrice?: number) => {
    if (!state.user) return;

    try {
      const newHolding = await DatabaseManager.upsertHolding(
        state.user.id,
        symbol,
        quantity,
        purchasePrice
      );
      dispatch({ type: 'ADD_HOLDING', payload: newHolding });
      await refreshPrices();
    } catch (error) {
      console.error('Error adding holding:', error);
      throw error;
    }
  };

  // Update existing holding
  const updateHolding = async (symbol: string, quantity: number, purchasePrice?: number) => {
    if (!state.user) return;

    try {
      const updatedHolding = await DatabaseManager.upsertHolding(
        state.user.id,
        symbol,
        quantity,
        purchasePrice
      );
      dispatch({ type: 'UPDATE_HOLDING', payload: updatedHolding });
      await refreshPrices();
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    }
  };

  // Delete holding
  const deleteHolding = async (symbol: string) => {
    if (!state.user) return;

    try {
      await DatabaseManager.deleteHolding(state.user.id, symbol);
      dispatch({ type: 'DELETE_HOLDING', payload: symbol });
    } catch (error) {
      console.error('Error deleting holding:', error);
      throw error;
    }
  };

  // Clear all holdings
  const clearAllHoldings = async () => {
    if (!state.user) return;

    try {
      await DatabaseManager.clearUserHoldings(state.user.id);
      dispatch({ type: 'CLEAR_HOLDINGS' });
    } catch (error) {
      console.error('Error clearing holdings:', error);
      throw error;
    }
  };

  // Set user
  const setUser = (user: any) => {
    dispatch({ type: 'SET_USER', payload: user });
  };

  // Initialize with current user
  useEffect(() => {
    const setupUser = async () => {
      try {
        // Test API connection first
        const isConnected = await DatabaseManager.testConnection();
        if (!isConnected) {
          console.error('API server not available');
          return;
        }

        // TODO: Get actual user from Replit Auth
        // For now, use demo user
        const demoUser = await DatabaseManager.createOrGetUser(
          'demo-user',
          'Demo User',
          'demo@example.com'
        );
        setUser(demoUser);
        await loadUserHoldings(demoUser.id);
      } catch (error) {
        console.error('User setup error:', error);
      }
    };

    setupUser();
  }, []);

  // Auto-refresh prices every 15 minutes
  useEffect(() => {
    if (state.holdings.length === 0) return;

    const interval = setInterval(() => {
      refreshPrices();
    }, 15 * 60 * 1000); // 15 minutes

    return () => clearInterval(interval);
  }, [state.holdings.length]);

  const value: PortfolioContextType = {
    state,
    loadUserHoldings,
    refreshPrices,
    addHolding,
    updateHolding,
    deleteHolding,
    clearAllHoldings,
    setUser,
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};