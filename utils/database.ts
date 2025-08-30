// Client-side database service - no direct PostgreSQL connection
// This will communicate with a backend API instead

export interface User {
  id: number;
  replit_user_id: string;
  username: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

export interface Holding {
  id: number;
  user_id: number;
  symbol: string;
  quantity: number;
  purchase_price: number;
  purchase_date: Date;
  created_at: Date;
  updated_at: Date;
}

export interface StockPrice {
  id: number;
  symbol: string;
  price: number;
  currency: string;
  last_updated: Date;
}

export interface ExchangeRate {
  id: number;
  from_currency: string;
  to_currency: string;
  rate: number;
  last_updated: Date;
}

// For now, we'll use mock data until you set up a proper backend API
export class DatabaseManager {
  // Mock data for development
  private static mockUsers: User[] = [
    {
      id: 1,
      replit_user_id: 'demo-user',
      username: 'Demo User',
      email: 'demo@example.com',
      created_at: new Date(),
      updated_at: new Date()
    }
  ];

  private static mockHoldings: Holding[] = [
    {
      id: 1,
      user_id: 1,
      symbol: 'AAPL',
      quantity: 10,
      purchase_price: 150.00,
      purchase_date: new Date('2024-01-01'),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 2,
      user_id: 1,
      symbol: '2330.TW',
      quantity: 1000,
      purchase_price: 500.00,
      purchase_date: new Date('2024-01-15'),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 3,
      user_id: 1,
      symbol: 'GOOGL',
      quantity: 5,
      purchase_price: 2500.00,
      purchase_date: new Date('2024-02-01'),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 4,
      user_id: 1,
      symbol: 'TSLA',
      quantity: 15,
      purchase_price: 800.00,
      purchase_date: new Date('2024-02-15'),
      created_at: new Date(),
      updated_at: new Date()
    }
  ];

  // User methods
  static async createOrGetUser(replitUserId: string, username: string, email: string): Promise<User> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    let user = this.mockUsers.find(u => u.replit_user_id === replitUserId);
    if (!user) {
      user = {
        id: this.mockUsers.length + 1,
        replit_user_id: replitUserId,
        username,
        email,
        created_at: new Date(),
        updated_at: new Date()
      };
      this.mockUsers.push(user);
    }
    return user;
  }

  static async getUserByReplitId(replitUserId: string): Promise<User | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.mockUsers.find(u => u.replit_user_id === replitUserId) || null;
  }

  static async getUserById(userId: number): Promise<User | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.mockUsers.find(u => u.id === userId) || null;
  }

  // Holdings methods
  static async getUserHoldings(userId: number): Promise<Holding[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.mockHoldings.filter(h => h.user_id === userId);
  }

  static async addHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const newHolding: Holding = {
      id: this.mockHoldings.length + 1,
      user_id: userId,
      symbol,
      quantity,
      purchase_price: purchasePrice || 0,
      purchase_date: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };

    this.mockHoldings.push(newHolding);
    return newHolding;
  }

  static async upsertHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const existingIndex = this.mockHoldings.findIndex(h => h.user_id === userId && h.symbol === symbol);

    if (existingIndex !== -1) {
      const existing = this.mockHoldings[existingIndex];
      const totalQuantity = existing.quantity + quantity;
      const avgPrice = purchasePrice 
        ? ((existing.quantity * existing.purchase_price) + (quantity * purchasePrice)) / totalQuantity
        : existing.purchase_price;

      this.mockHoldings[existingIndex] = {
        ...existing,
        quantity: totalQuantity,
        purchase_price: avgPrice,
        updated_at: new Date()
      };

      return this.mockHoldings[existingIndex];
    } else {
      return await this.addHolding(userId, symbol, quantity, purchasePrice);
    }
  }

  static async updateHolding(holdingId: number, quantity: number, purchasePrice?: number): Promise<Holding> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const index = this.mockHoldings.findIndex(h => h.id === holdingId);
    if (index === -1) {
      throw new Error('Holding not found');
    }

    this.mockHoldings[index] = {
      ...this.mockHoldings[index],
      quantity,
      purchase_price: purchasePrice || this.mockHoldings[index].purchase_price,
      updated_at: new Date()
    };

    return this.mockHoldings[index];
  }

  static async deleteHolding(userId: number, symbol: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const index = this.mockHoldings.findIndex(h => h.user_id === userId && h.symbol === symbol);
    if (index !== -1) {
      this.mockHoldings.splice(index, 1);
    }
  }

  static async clearUserHoldings(userId: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));

    this.mockHoldings = this.mockHoldings.filter(h => h.user_id !== userId);
  }

  // Stock price caching methods (mock implementation)
  static async cacheStockPrice(symbol: string, price: number, currency: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    // Mock implementation - in real app this would cache to backend
  }

  static async getCachedStockPrice(symbol: string): Promise<StockPrice | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    // Mock implementation - return null to force fresh API calls
    return null;
  }

  // Exchange rate methods (mock implementation)
  static async cacheExchangeRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    // Mock implementation
  }

  static async getCachedExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    // Mock implementation - return null to force fresh API calls
    return null;
  }

  // Utility methods
  static async testConnection(): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return true; // Mock always returns true
  }

  static async closePool(): Promise<void> {
    // Mock implementation - nothing to close
  }
}