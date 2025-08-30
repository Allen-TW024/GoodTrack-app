
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { ServerDatabaseManager } = require('../server/database');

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

async function initializeDatabase() {
  const pool = new Pool({
    connectionString: getDatabaseConfig(),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  const client = await pool.connect();
  
  try {
    console.log('🔄 Initializing PostgreSQL database...');
    
    // Read schema file
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute schema
    await client.query(schema);
    console.log('✅ Database schema created successfully');
    
    // Check if tables were created
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    console.log('📋 Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });
    
    // Test connection with a simple query
    const testResult = await client.query('SELECT NOW() as current_time');
    console.log(`🕒 Database connection test successful at: ${testResult.rows[0].current_time}`);
    
    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run initialization if script is called directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database initialization finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
