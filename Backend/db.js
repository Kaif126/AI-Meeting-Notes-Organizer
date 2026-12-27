const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 30000,
});

pool.on('error', (err) => console.log('Database error:', err.message));

module.exports = pool;