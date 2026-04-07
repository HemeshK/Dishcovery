// services/oracleService.js
const oracledb = require("oracledb");

async function execute(query, binds = {}, opts = {}) {
  let conn;
  try {
    conn = await oracledb.getConnection();
    opts.outFormat = opts.outFormat || oracledb.OUT_FORMAT_OBJECT;
    const result = await conn.execute(query, binds, opts);
    if (opts.autoCommit !== true) await conn.commit();
    return result;
  } catch (err) {
    console.error("❌ Oracle execute error:", err.message);
    throw err;
  } finally {
    if (conn) {
      try { await conn.close(); } catch (e) {}
    }
  }
}

module.exports = { execute };

