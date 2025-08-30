
// Frontend Database utility for React Native app
// This connects to the backend API instead of directly to PostgreSQL

const API_BASE_URL = typeof window !== 'undefined' 
  ? `${window.location.protocol}//${window.location.hostname}:3001`
  : 'http://localhost:3001';

interface User {
  id: number;
  replit_user_id: string;
  username: string;
  email: string;
  created_at: Date;
}

interface Holding {
  id: number;
  user_id: number;
  symbol: string;
  quantity: number;
  purchase_price: number;
  purchase_date: Date;
  created_at: Date;
}

interface StockPrice {
  symbol: string;
  price: string;
  currency: string;
}

interface ExchangeRate {
  from_currency: string;
  to_currency: string;
  rate: string;
}

export class DatabaseManager {
  // User methods
  static async createOrGetUser(replitUserId: string, username: string, email: string): Promise<User> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          replit_user_id: replitUserId,
          username,
          email,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating/getting user:', error);
      throw error;
    }
  }

  static async getUserByReplitId(replitUserId: string): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${replitUserId}`);
      
      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  static async getUserHoldings(userId: number): Promise<Holding[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/holdings`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting user holdings:', error);
      throw error;
    }
  }

  static async addHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/holdings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol,
          quantity,
          purchase_price: purchasePrice,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding holding:', error);
      throw error;
    }
  }

  static async upsertHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    try {
      // Check if holding exists
      const holdings = await this.getUserHoldings(userId);
      const existingHolding = holdings.find(h => h.symbol === symbol);
      
      if (existingHolding) {
        // Update existing holding
        return await this.updateHolding(userId, symbol, quantity, purchasePrice);
      } else {
        // Add new holding
        return await this.addHolding(userId, symbol, quantity, purchasePrice);
      }
    } catch (error) {
      console.error('Error upserting holding:', error);
      throw error;
    }
  }

  static async updateHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/holdings/${symbol}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quantity,
          purchase_price: purchasePrice,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    }
  }

  static async deleteHolding(userId: number, symbol: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/holdings/${symbol}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting holding:', error);
      throw error;
    }
  }

  static async clearUserHoldings(userId: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}/holdings`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error clearing holdings:', error);
      throw error;
    }
  }

  // Cache methods (these would typically be handled by the backend, but keeping for compatibility)
  static async getCachedStockPrice(symbol: string): Promise<StockPrice | null> {
    // For now, return null to always fetch fresh data
    // In production, you might want to implement client-side caching
    return null;
  }

  static async cacheStockPrice(symbol: string, price: number, currency: string): Promise<void> {
    // For frontend, we don't need to implement caching
    // This would be handled by the backend API
  }

  static async getCachedExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | null> {
    // For now, return null to always fetch fresh data
    return null;
  }

  static async cacheExchangeRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    // For frontend, we don't need to implement caching
    // This would be handled by the backend API
  }

  static async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/test-db`);
      return response.ok;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}
