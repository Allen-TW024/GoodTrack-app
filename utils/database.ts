
import axios from 'axios';

// Replit Database configuration
const getDatabaseURL = () => {
  const replitDbUrl = process.env.REPLIT_DB_URL;
  if (!replitDbUrl) {
    throw new Error('REPLIT_DB_URL environment variable is not set');
  }
  return replitDbUrl;
};

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Holding {
  id: string;
  user_id: string;
  symbol: string;
  shares: number;
  average_cost: number;
  market: 'US' | 'TW';
  created_at: string;
}

export interface StockPrice {
  symbol: string;
  price: number;
  currency: string;
  last_updated: string;
}

export class DatabaseManager {
  private static dbUrl = getDatabaseURL();

  // User methods
  static async createOrGetUser(userId: string, name: string, email: string): Promise<User> {
    try {
      // Try to get existing user first
      const existingUser = await this.getUser(userId);
      if (existingUser) {
        return existingUser;
      }

      // Create new user
      const user: User = {
        id: userId,
        name,
        email,
        created_at: new Date().toISOString()
      };

      await axios.post(`${this.dbUrl}/users:${userId}`, user);
      return user;
    } catch (error) {
      console.error('Error creating/getting user:', error);
      throw error;
    }
  }

  static async getUser(userId: string): Promise<User | null> {
    try {
      const response = await axios.get(`${this.dbUrl}/users:${userId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Holdings methods
  static async getUserHoldings(userId: string): Promise<Holding[]> {
    try {
      const response = await axios.get(`${this.dbUrl}/holdings:${userId}`);
      return response.data || [];
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  static async addHolding(holding: Omit<Holding, 'id' | 'created_at'>): Promise<Holding> {
    try {
      const newHolding: Holding = {
        ...holding,
        id: `${holding.user_id}:${holding.symbol}:${Date.now()}`,
        created_at: new Date().toISOString()
      };

      await axios.post(`${this.dbUrl}/holding:${newHolding.id}`, newHolding);
      return newHolding;
    } catch (error) {
      console.error('Error adding holding:', error);
      throw error;
    }
  }

  static async updateHolding(holdingId: string, updates: Partial<Holding>): Promise<void> {
    try {
      await axios.patch(`${this.dbUrl}/holding:${holdingId}`, updates);
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    }
  }

  static async deleteHolding(holdingId: string): Promise<void> {
    try {
      await axios.delete(`${this.dbUrl}/holding:${holdingId}`);
    } catch (error) {
      console.error('Error deleting holding:', error);
      throw error;
    }
  }

  // Stock price caching methods
  static async cacheStockPrice(symbol: string, price: number, currency: string): Promise<void> {
    try {
      const stockPrice: StockPrice = {
        symbol,
        price,
        currency,
        last_updated: new Date().toISOString()
      };

      await axios.post(`${this.dbUrl}/price:${symbol}`, stockPrice);
    } catch (error) {
      console.error('Error caching stock price:', error);
      throw error;
    }
  }

  static async getCachedStockPrice(symbol: string): Promise<StockPrice | null> {
    try {
      const response = await axios.get(`${this.dbUrl}/price:${symbol}`);
      const stockPrice = response.data;
      
      // Check if price is fresh (less than 15 minutes old)
      const lastUpdated = new Date(stockPrice.last_updated);
      const now = new Date();
      const timeDiff = now.getTime() - lastUpdated.getTime();
      const fifteenMinutes = 15 * 60 * 1000;

      if (timeDiff > fifteenMinutes) {
        return null; // Price is stale
      }

      return stockPrice;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Exchange rate methods
  static async cacheExchangeRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    try {
      const exchangeRate = {
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate,
        last_updated: new Date().toISOString()
      };

      await axios.post(`${this.dbUrl}/exchange:${fromCurrency}:${toCurrency}`, exchangeRate);
    } catch (error) {
      console.error('Error caching exchange rate:', error);
      throw error;
    }
  }

  static async getCachedExchangeRate(fromCurrency: string, toCurrency: string) {
    try {
      const response = await axios.get(`${this.dbUrl}/exchange:${fromCurrency}:${toCurrency}`);
      const exchangeRate = response.data;
      
      // Check if rate is fresh (less than 1 hour old)
      const lastUpdated = new Date(exchangeRate.last_updated);
      const now = new Date();
      const timeDiff = now.getTime() - lastUpdated.getTime();
      const oneHour = 60 * 60 * 1000;

      if (timeDiff > oneHour) {
        return null; // Rate is stale
      }

      return exchangeRate;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
}
