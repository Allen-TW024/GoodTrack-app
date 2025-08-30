const express = require('express');
const cors = require('cors');
const { pool } = require('./database'); // Assuming database.js exports a pool object

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// User endpoints
app.post('/api/users', async (req, res) => {
  try {
    const { replit_user_id, username, email } = req.body;

    if (!replit_user_id || !username || !email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(`
      INSERT INTO users (replit_user_id, username, email, created_at)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (replit_user_id) DO UPDATE SET
        username = EXCLUDED.username,
        email = EXCLUDED.email
      RETURNING *
    `, [replit_user_id, username, email]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/users/:replitUserId', async (req, res) => {
  try {
    const { replitUserId } = req.params;

    const result = await pool.query(
      'SELECT * FROM users WHERE replit_user_id = $1',
      [replitUserId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Holdings endpoints
app.post('/api/holdings', async (req, res) => {
  try {
    const { user_id, symbol, quantity, purchase_price } = req.body;

    if (!user_id || !symbol || !quantity) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if holding already exists
    const existingResult = await pool.query(
      'SELECT * FROM holdings WHERE user_id = $1 AND symbol = $2',
      [user_id, symbol]
    );

    let result;
    if (existingResult.rows.length > 0) {
      // Update existing holding
      const existingHolding = existingResult.rows[0];
      const newQuantity = existingHolding.quantity + quantity;

      result = await pool.query(`
        UPDATE holdings 
        SET quantity = $1, updated_at = NOW()
        WHERE user_id = $2 AND symbol = $3
        RETURNING *
      `, [newQuantity, user_id, symbol]);
    } else {
      // Create new holding
      result = await pool.query(`
        INSERT INTO holdings (user_id, symbol, quantity, purchase_price, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        RETURNING *
      `, [user_id, symbol, quantity, purchase_price]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error adding holding:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/holdings/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const { user_id, quantity, purchase_price } = req.body;

    if (!user_id || !quantity) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(`
      UPDATE holdings 
      SET quantity = $1, purchase_price = $2, updated_at = NOW()
      WHERE user_id = $3 AND symbol = $4
      RETURNING *
    `, [quantity, purchase_price, user_id, symbol]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Holding not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating holding:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/holdings/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(`
      SELECT h.*, sp.price as current_price, sp.currency
      FROM holdings h
      LEFT JOIN stock_prices sp ON h.symbol = sp.symbol
      WHERE h.user_id = $1
      ORDER BY h.created_at DESC
    `, [userId]);

    res.json(result.rows);
  } catch (error) {
    console.error('Error getting holdings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/holdings/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'Missing user_id' });
    }

    const result = await pool.query(
      'DELETE FROM holdings WHERE user_id = $1 AND symbol = $2 RETURNING *',
      [user_id, symbol]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Holding not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting holding:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Stock price endpoints
app.get('/api/stock-prices/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;

    const result = await pool.query(
      'SELECT * FROM stock_prices WHERE symbol = $1',
      [symbol]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Stock price not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error getting stock price:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/stock-prices', async (req, res) => {
  try {
    const { symbol, price, currency } = req.body;

    if (!symbol || !price || !currency) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(`
      INSERT INTO stock_prices (symbol, price, currency, last_updated)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (symbol) DO UPDATE SET
        price = EXCLUDED.price,
        currency = EXCLUDED.currency,
        last_updated = NOW()
      RETURNING *
    `, [symbol, price, currency]);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating stock price:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API Server running on http://0.0.0.0:${PORT}`);
});

module.exports = app;