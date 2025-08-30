
import { Pool, Client } from 'pg';

// PostgreSQL Database configuration
const getDatabaseConfig = () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  
  // Use connection pooler for better performance
  const poolUrl = databaseUrl.replace('.us-east-2', '-pooler.us-east-2');
  return poolUrl;
};

// Create connection pool
const pool = new Pool({
  connectionString: getDatabaseConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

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

export class DatabaseManager {
  // User methods
  static async createOrGetUser(replitUserId: string, username: string, email: string): Promise<User> {
    const client = await pool.connect();
    try {
      // Try to get existing user first
      const existingUser = await this.getUserByReplitId(replitUserId);
      if (existingUser) {
        return existingUser;
      }

      // Create new user
      const result = await client.query(
        `INSERT INTO users (replit_user_id, username, email, created_at, updated_at)
         VALUES ($1, $2, $3, NOW(), NOW())
         RETURNING *`,
        [replitUserId, username, email]
      );

      return result.rows[0];
    } catch (error) {
      console.error('Error creating/getting user:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async getUserByReplitId(replitUserId: string): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE replit_user_id = $1',
        [replitUserId]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async getUserById(userId: number): Promise<User | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE id = $1',
        [userId]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Holdings methods
  static async getUserHoldings(userId: number): Promise<Holding[]> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM holdings WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return result.rows;
    } catch (error) {
      console.error('Error getting user holdings:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async addHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO holdings (user_id, symbol, quantity, purchase_price, purchase_date, created_at, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_DATE, NOW(), NOW())
         RETURNING *`,
        [userId, symbol, quantity, purchasePrice || 0]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error adding holding:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async upsertHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number): Promise<Holding> {
    const client = await pool.connect();
    try {
      // Check if holding exists
      const existingResult = await client.query(
        'SELECT * FROM holdings WHERE user_id = $1 AND symbol = $2',
        [userId, symbol]
      );

      if (existingResult.rows.length > 0) {
        // Update existing holding
        const existing = existingResult.rows[0];
        const totalQuantity = existing.quantity + quantity;
        const avgPrice = purchasePrice 
          ? ((existing.quantity * existing.purchase_price) + (quantity * purchasePrice)) / totalQuantity
          : existing.purchase_price;

        const result = await client.query(
          `UPDATE holdings 
           SET quantity = $1, purchase_price = $2, updated_at = NOW()
           WHERE user_id = $3 AND symbol = $4
           RETURNING *`,
          [totalQuantity, avgPrice, userId, symbol]
        );
        return result.rows[0];
      } else {
        // Create new holding
        return await this.addHolding(userId, symbol, quantity, purchasePrice);
      }
    } catch (error) {
      console.error('Error upserting holding:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async updateHolding(holdingId: number, quantity: number, purchasePrice?: number): Promise<Holding> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `UPDATE holdings 
         SET quantity = $1, purchase_price = COALESCE($2, purchase_price), updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [quantity, purchasePrice, holdingId]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async deleteHolding(userId: number, symbol: string): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query(
        'DELETE FROM holdings WHERE user_id = $1 AND symbol = $2',
        [userId, symbol]
      );
    } catch (error) {
      console.error('Error deleting holding:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async clearUserHoldings(userId: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query(
        'DELETE FROM holdings WHERE user_id = $1',
        [userId]
      );
    } catch (error) {
      console.error('Error clearing holdings:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Stock price caching methods
  static async cacheStockPrice(symbol: string, price: number, currency: string): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO stock_prices (symbol, price, currency, last_updated)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (symbol)
         DO UPDATE SET price = $2, currency = $3, last_updated = NOW()`,
        [symbol, price, currency]
      );
    } catch (error) {
      console.error('Error caching stock price:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async getCachedStockPrice(symbol: string): Promise<StockPrice | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT * FROM stock_prices 
         WHERE symbol = $1 AND last_updated > NOW() - INTERVAL '15 minutes'`,
        [symbol]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting cached stock price:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Exchange rate methods
  static async cacheExchangeRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO exchange_rates (from_currency, to_currency, rate, last_updated)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (from_currency, to_currency)
         DO UPDATE SET rate = $3, last_updated = NOW()`,
        [fromCurrency, toCurrency, rate]
      );
    } catch (error) {
      console.error('Error caching exchange rate:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async getCachedExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate | null> {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT * FROM exchange_rates 
         WHERE from_currency = $1 AND to_currency = $2 
         AND last_updated > NOW() - INTERVAL '1 hour'`,
        [fromCurrency, toCurrency]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error getting cached exchange rate:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Utility methods
  static async testConnection(): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('SELECT NOW()');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    } finally {
      client.release();
    }
  }

  static async closePool(): Promise<void> {
    await pool.end();
  }
}
