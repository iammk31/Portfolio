const { Pool } = require('pg');

let pool = null;

function getPoolConfig() {
  const connectionString = process.env.MASTER_DATABASE_URL || process.env.DATABASE_URL;
  if (connectionString) {
    return {
      connectionString,
      ssl: connectionString.includes('sslmode=require') || connectionString.includes('neon.tech')
        ? { rejectUnauthorized: false }
        : undefined,
      max: Number(process.env.PG_POOL_MAX || 15),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };
  }
  return {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT || 5432),
    database: process.env.POSTGRES_DB || 'portfolio_db',
    user: process.env.POSTGRES_USER || 'portfolio_admin',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    max: Number(process.env.PG_POOL_MAX || 15),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };
}

function getPool() {
  if (!pool) {
    pool = new Pool(getPoolConfig());
    pool.on('error', (err) => {
      console.error('[pg] Unexpected idle client error:', err.message);
    });
  }
  return pool;
}

async function query(text, params = []) {
  return getPool().query(text, params);
}

async function withTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function checkDbHealth() {
  try {
    await getPool().query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

module.exports = { getPool, query, withTransaction, checkDbHealth };
