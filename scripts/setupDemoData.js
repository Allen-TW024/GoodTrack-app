
const axios = require('axios');

const DEMO_USER = {
  id: 'demo-user',
  name: 'Demo User',
  email: 'demo@example.com',
  created_at: new Date().toISOString()
};

const DEMO_HOLDINGS = [
  {
    id: 'demo-user:AAPL:1',
    user_id: 'demo-user',
    symbol: 'AAPL',
    shares: 10,
    average_cost: 150.00,
    market: 'US',
    created_at: new Date().toISOString()
  },
  {
    id: 'demo-user:2330.TW:1',
    user_id: 'demo-user',
    symbol: '2330.TW',
    shares: 1000,
    average_cost: 500.00,
    market: 'TW',
    created_at: new Date().toISOString()
  }
];

async function setupDemoData() {
  try {
    const dbUrl = process.env.REPLIT_DB_URL;
    if (!dbUrl) {
      console.error('REPLIT_DB_URL environment variable is not set');
      return;
    }

    // Create demo user
    await axios.post(`${dbUrl}/users:${DEMO_USER.id}`, DEMO_USER);
    console.log('✅ Demo user created');

    // Create demo holdings
    for (const holding of DEMO_HOLDINGS) {
      await axios.post(`${dbUrl}/holding:${holding.id}`, holding);
    }
    console.log('✅ Demo holdings created');

    console.log('\n🎉 Demo data setup complete!');
    console.log('You can now test the app with the demo user data.');
  } catch (error) {
    console.error('❌ Error setting up demo data:', error.message);
  }
}

setupDemoData();
