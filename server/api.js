
const express = require('express');
const cors = require('cors');
const { ServerDatabaseManager } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// User routes
app.post('/api/users', async (req, res) => {
  try {
    const { replit_user_id, username, email } = req.body;
    const user = await ServerDatabaseManager.createOrGetUser(replit_user_id, username, email);
    res.json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/users/:replitUserId', async (req, res) => {
  try {
    const user = await ServerDatabaseManager.getUserByReplitId(req.params.replitUserId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error getting user:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// Holdings routes
app.get('/api/users/:userId/holdings', async (req, res) => {
  try {
    const holdings = await ServerDatabaseManager.getUserHoldings(parseInt(req.params.userId));
    res.json(holdings);
  } catch (error) {
    console.error('Error getting holdings:', error);
    res.status(500).json({ error: 'Failed to get holdings' });
  }
});

app.post('/api/users/:userId/holdings', async (req, res) => {
  try {
    const { symbol, quantity, purchase_price } = req.body;
    const holding = await ServerDatabaseManager.addHolding(
      parseInt(req.params.userId), 
      symbol, 
      quantity, 
      purchase_price
    );
    res.json(holding);
  } catch (error) {
    console.error('Error adding holding:', error);
    res.status(500).json({ error: 'Failed to add holding' });
  }
});

app.put('/api/users/:userId/holdings/:symbol', async (req, res) => {
  try {
    const { quantity, purchase_price } = req.body;
    const holding = await ServerDatabaseManager.updateHolding(
      parseInt(req.params.userId),
      req.params.symbol,
      quantity,
      purchase_price
    );
    res.json(holding);
  } catch (error) {
    console.error('Error updating holding:', error);
    res.status(500).json({ error: 'Failed to update holding' });
  }
});

app.delete('/api/users/:userId/holdings/:symbol', async (req, res) => {
  try {
    await ServerDatabaseManager.deleteHolding(
      parseInt(req.params.userId),
      req.params.symbol
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting holding:', error);
    res.status(500).json({ error: 'Failed to delete holding' });
  }
});

app.delete('/api/users/:userId/holdings', async (req, res) => {
  try {
    await ServerDatabaseManager.clearUserHoldings(parseInt(req.params.userId));
    res.json({ success: true });
  } catch (error) {
    console.error('Error clearing holdings:', error);
    res.status(500).json({ error: 'Failed to clear holdings' });
  }
});

// Database test
app.get('/api/test-db', async (req, res) => {
  try {
    const isConnected = await ServerDatabaseManager.testConnection();
    res.json({ connected: isConnected });
  } catch (error) {
    console.error('Database test failed:', error);
    res.status(500).json({ connected: false, error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API Server running on http://0.0.0.0:${PORT}`);
});

module.exports = app;
