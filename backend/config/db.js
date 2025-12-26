// config/db.js
const oracledb = require("oracledb");

async function initPool() {
  if (global.__oraclePool) return global.__oraclePool;
  global.__oraclePool = await oracledb.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    connectString: process.env.DB_CONNSTRING,
    poolMin: 1, poolMax: 10, poolIncrement: 1
  });
  return global.__oraclePool;
}

async function getConnection() {
  const pool = await initPool();
  return await pool.getConnection();
}

module.exports = { initPool, getConnection };
