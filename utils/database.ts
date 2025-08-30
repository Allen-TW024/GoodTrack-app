
// Frontend Database utility for React Native app
// This connects to the backend API instead of directly to PostgreSQL

interface User {
  id: number;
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

interface Transaction {
  id: number;
  user_id: number;
  holding_id: number;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  transaction_date: Date;
  created_at: Date;
}

// API base URL - in production this would be your backend server
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

export class DatabaseManager {
  private static async apiRequest(endpoint: string, options: RequestInit = {}) {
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
  }

  // User operations
  static async createUser(userData: Omit<User, 'id' | 'created_at'>): Promise<User> {
    return this.apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  static async getUserById(id: number): Promise<User | null> {
    try {
      return await this.apiRequest(`/users/${id}`);
    } catch (error) {
      return null;
    }
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    try {
      return await this.apiRequest(`/users/email/${email}`);
    } catch (error) {
      return null;
    }
  }

  // Holdings operations
  static async getHoldingsByUserId(userId: number): Promise<Holding[]> {
    return this.apiRequest(`/users/${userId}/holdings`);
  }

  static async createHolding(holdingData: Omit<Holding, 'id' | 'created_at'>): Promise<Holding> {
    return this.apiRequest('/holdings', {
      method: 'POST',
      body: JSON.stringify(holdingData),
    });
  }

  static async updateHolding(id: number, holdingData: Partial<Holding>): Promise<Holding> {
    return this.apiRequest(`/holdings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(holdingData),
    });
  }

  static async deleteHolding(id: number): Promise<boolean> {
    await this.apiRequest(`/holdings/${id}`, {
      method: 'DELETE',
    });
    return true;
  }

  // Transaction operations
  static async getTransactionsByUserId(userId: number): Promise<Transaction[]> {
    return this.apiRequest(`/users/${userId}/transactions`);
  }

  static async createTransaction(transactionData: Omit<Transaction, 'id' | 'created_at'>): Promise<Transaction> {
    return this.apiRequest('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    });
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
