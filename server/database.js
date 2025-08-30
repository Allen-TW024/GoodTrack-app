
const { Pool } = require('pg');

// PostgreSQL Database configuration for server-side operations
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

class ServerDatabaseManager {
  // User methods
  static async createOrGetUser(replitUserId, username, email) {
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

  static async getUserByReplitId(replitUserId) {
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

  static async getUserHoldings(userId) {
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

  static async addHolding(userId, symbol, quantity, purchasePrice) {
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

  static async updateHolding(userId, symbol, quantity, purchasePrice) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `UPDATE holdings 
         SET quantity = $3, purchase_price = $4, updated_at = NOW()
         WHERE user_id = $1 AND symbol = $2
         RETURNING *`,
        [userId, symbol, quantity, purchasePrice || 0]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error updating holding:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  static async deleteHolding(userId, symbol) {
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

  static async clearUserHoldings(userId) {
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

  static async testConnection() {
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

  static async closePool() {
    await pool.end();
  }
}

// Add query method for direct pool usage
pool.query = pool.query.bind(pool);

module.exports = { ServerDatabaseManager, pool };
