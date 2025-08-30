
import { Client, Pool } from 'pg';

// Database connection configuration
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
export const pool = new Pool({
  connectionString: getDatabaseConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Database utility functions
export class DatabaseManager {
  // Initialize database with schema
  static async initializeDatabase() {
    const client = await pool.connect();
    try {
      // Read and execute schema
      const fs = require('fs');
      const path = require('path');
      const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      await client.query(schema);
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Create or get user
  static async createOrGetUser(replitUserId: string, username: string, email?: string) {
    const client = await pool.connect();
    try {
      // Check if user exists
      const existingUser = await client.query(
        'SELECT * FROM users WHERE replit_user_id = $1',
        [replitUserId]
      );

      if (existingUser.rows.length > 0) {
        return existingUser.rows[0];
      }

      // Create new user
      const newUser = await client.query(
        'INSERT INTO users (replit_user_id, username, email) VALUES ($1, $2, $3) RETURNING *',
        [replitUserId, username, email]
      );

      // Create demo portfolio for new user
      await this.createDemoPortfolio(newUser.rows[0].id, client);

      return newUser.rows[0];
    } finally {
      client.release();
    }
  }

  // Create demo portfolio
  static async createDemoPortfolio(userId: number, client?: any) {
    const useClient = client || await pool.connect();
    const shouldRelease = !client;

    try {
      // Add TSMC (Taiwan) and AAPL (US) to demo portfolio
      await useClient.query(
        'INSERT INTO holdings (user_id, symbol, quantity, purchase_price) VALUES ($1, $2, $3, $4)',
        [userId, '2330.TW', 1, 500] // 1 share of TSMC at 500 TWD
      );
      
      await useClient.query(
        'INSERT INTO holdings (user_id, symbol, quantity, purchase_price) VALUES ($1, $2, $3, $4)',
        [userId, 'AAPL', 1, 150] // 1 share of AAPL at 150 USD
      );
    } finally {
      if (shouldRelease) {
        useClient.release();
      }
    }
  }

  // Get user holdings
  static async getUserHoldings(userId: number) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM holdings WHERE user_id = $1 ORDER BY symbol',
        [userId]
      );
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Add or update holding
  static async upsertHolding(userId: number, symbol: string, quantity: number, purchasePrice?: number) {
    const client = await pool.connect();
    try {
      const existingHolding = await client.query(
        'SELECT * FROM holdings WHERE user_id = $1 AND symbol = $2',
        [userId, symbol]
      );

      if (existingHolding.rows.length > 0) {
        // Update existing holding
        const result = await client.query(
          'UPDATE holdings SET quantity = $3, purchase_price = COALESCE($4, purchase_price), updated_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND symbol = $2 RETURNING *',
          [userId, symbol, quantity, purchasePrice]
        );
        return result.rows[0];
      } else {
        // Insert new holding
        const result = await client.query(
          'INSERT INTO holdings (user_id, symbol, quantity, purchase_price) VALUES ($1, $2, $3, $4) RETURNING *',
          [userId, symbol, quantity, purchasePrice]
        );
        return result.rows[0];
      }
    } finally {
      client.release();
    }
  }

  // Delete holding
  static async deleteHolding(userId: number, symbol: string) {
    const client = await pool.connect();
    try {
      await client.query(
        'DELETE FROM holdings WHERE user_id = $1 AND symbol = $2',
        [userId, symbol]
      );
    } finally {
      client.release();
    }
  }

  // Clear all holdings for user
  static async clearUserHoldings(userId: number) {
    const client = await pool.connect();
    try {
      await client.query(
        'DELETE FROM holdings WHERE user_id = $1',
        [userId]
      );
    } finally {
      client.release();
    }
  }

  // Cache stock price
  static async cacheStockPrice(symbol: string, price: number, currency: string) {
    const client = await pool.connect();
    try {
      await client.query(`
        INSERT INTO stock_prices (symbol, price, currency, last_updated) 
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
        ON CONFLICT (symbol) 
        DO UPDATE SET price = $2, currency = $3, last_updated = CURRENT_TIMESTAMP
      `, [symbol, price, currency]);
    } finally {
      client.release();
    }
  }

  // Get cached stock price
  static async getCachedStockPrice(symbol: string) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM stock_prices WHERE symbol = $1 AND last_updated > NOW() - INTERVAL \'15 minutes\'',
        [symbol]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Cache exchange rate
  static async cacheExchangeRate(fromCurrency: string, toCurrency: string, rate: number) {
    const client = await pool.connect();
    try {
      await client.query(`
        INSERT INTO exchange_rates (from_currency, to_currency, rate, last_updated) 
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
        ON CONFLICT (from_currency, to_currency) 
        DO UPDATE SET rate = $3, last_updated = CURRENT_TIMESTAMP
      `, [fromCurrency, toCurrency, rate]);
    } finally {
      client.release();
    }
  }

  // Get cached exchange rate
  static async getCachedExchangeRate(fromCurrency: string, toCurrency: string) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM exchange_rates WHERE from_currency = $1 AND to_currency = $2 AND last_updated > NOW() - INTERVAL \'1 hour\'',
        [fromCurrency, toCurrency]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }
}
