
// Frontend Database utility for React Native app
// This connects to the backend API instead of directly to PostgreSQL

interface User {
  id: number;
  replit_user_id: string;
  username: string;
  email: string;
  created_at: string;
  updated_at: string;
}

interface Holding {
  id: number;
  user_id: number;
  symbol: string;
  quantity: number;
  purchase_price: number;
  purchase_date: string;
  created_at: string;
  updated_at: string;
}

interface Transaction {
  id: number;
  user_id: number;
  holding_id: number;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  transaction_date: string;
  created_at: string;
}

// API base URL - this connects to our backend server
const API_BASE_URL = 'http://localhost:3001';

export class DatabaseManager {
  private static async apiRequest(endpoint: string, options: RequestInit = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // User operations
  static async createOrGetUser(replitUserId: string, username: string, email: string): Promise<User> {
    return this.apiRequest('/api/users', {
      method: 'POST',
      body: JSON.stringify({ replit_user_id: replitUserId, username, email }),
    });
  }

  static async getUserByReplitId(replitUserId: string): Promise<User | null> {
    try {
      return await this.apiRequest(`/api/users/${replitUserId}`);
    } catch (error) {
      return null;
    }
  }

  // Holdings operations
  static async getHoldingsByUserId(userId: number): Promise<Holding[]> {
    return this.apiRequest(`/api/users/${userId}/holdings`);
  }

  static async createHolding(holdingData: { user_id: number; symbol: string; quantity: number; purchase_price?: number }): Promise<Holding> {
    return this.apiRequest('/api/holdings', {
      method: 'POST',
      body: JSON.stringify(holdingData),
    });
  }

  static async updateHolding(id: number, holdingData: Partial<Holding>): Promise<Holding> {
    return this.apiRequest(`/api/holdings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(holdingData),
    });
  }

  static async deleteHolding(id: number): Promise<boolean> {
    await this.apiRequest(`/api/holdings/${id}`, {
      method: 'DELETE',
    });
    return true;
  }

  // Health check
  static async testConnection(): Promise<boolean> {
    try {
      await this.apiRequest('/health');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }
}
