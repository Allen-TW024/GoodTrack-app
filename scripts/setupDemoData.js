
const { Pool } = require('pg');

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

const DEMO_USER = {
  replit_user_id: 'demo-user',
  username: 'Demo User',
  email: 'demo@example.com'
};

const DEMO_HOLDINGS = [
  {
    symbol: 'AAPL',
    quantity: 10,
    purchase_price: 150.00
  },
  {
    symbol: '2330.TW',
    quantity: 1000,
    purchase_price: 500.00
  },
  {
    symbol: 'GOOGL',
    quantity: 5,
    purchase_price: 2500.00
  },
  {
    symbol: 'TSLA',
    quantity: 15,
    purchase_price: 800.00
  }
];

async function setupDemoData() {
  const pool = new Pool({
    connectionString: getDatabaseConfig(),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  const client = await pool.connect();

  try {
    console.log('🔄 Setting up demo data...');

    // Create demo user
    const userResult = await client.query(
      `INSERT INTO users (replit_user_id, username, email, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       ON CONFLICT (replit_user_id) 
       DO UPDATE SET username = $2, email = $3, updated_at = NOW()
       RETURNING id`,
      [DEMO_USER.replit_user_id, DEMO_USER.username, DEMO_USER.email]
    );

    const userId = userResult.rows[0].id;
    console.log(`✅ Demo user created/updated with ID: ${userId}`);

    // Clear existing demo holdings
    await client.query(
      'DELETE FROM holdings WHERE user_id = $1',
      [userId]
    );

    // Create demo holdings
    for (const holding of DEMO_HOLDINGS) {
      await client.query(
        `INSERT INTO holdings (user_id, symbol, quantity, purchase_price, purchase_date, created_at, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_DATE, NOW(), NOW())`,
        [userId, holding.symbol, holding.quantity, holding.purchase_price]
      );
      console.log(`   - Added ${holding.quantity} shares of ${holding.symbol}`);
    }

    console.log('✅ Demo holdings created');
    console.log('\n🎉 Demo data setup complete!');
    console.log('You can now test the app with the demo user data.');
    console.log(`Demo user ID: ${userId}`);

  } catch (error) {
    console.error('❌ Error setting up demo data:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run setup if script is called directly
if (require.main === module) {
  setupDemoData()
    .then(() => {
      console.log('Demo data setup finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Demo data setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupDemoData };
