
// Database utility for React Native client
// This will communicate with the server API instead of directly with PostgreSQL

const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3001' 
  : 'https://your-repl-domain.replit.dev';

export interface User {
  id: string;
  replit_user_id: string;
  username: string;
  email: string;
  created_at: Date;
}

export interface Holding {
  id: string;
  user_id: string;
  symbol: string;
  quantity: number;
  purchase_price: number | null;
  current_price: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface StockPrice {
  symbol: string;
  price: number;
  currency: string;
  last_updated: Date;
}

export class DatabaseManager {
  static async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      return response.ok;
    } catch (error) {
      console.log('Connection test failed:', error);
      return false;
    }
  }

  static async createUser(replitUserId: string, username: string, email: string): Promise<User | null> {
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
      console.error('Error creating user:', error);
      return null;
    }
  }

  static async getUser(replitUserId: string): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${replitUserId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  static async addHolding(userId: string, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/holdings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          symbol,
          quantity,
          purchase_price: purchasePrice || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding holding:', error);
      return null;
    }
  }

  static async updateHolding(userId: string, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/holdings/${symbol}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          quantity,
          purchase_price: purchasePrice || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating holding:', error);
      return null;
    }
  }

  static async getUserHoldings(userId: string): Promise<Holding[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/holdings/user/${userId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting holdings:', error);
      return [];
    }
  }

  static async deleteHolding(userId: string, symbol: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/holdings/${symbol}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId }),
      });

      return response.ok;
    } catch (error) {
      console.error('Error deleting holding:', error);
      return false;
    }
  }
}
