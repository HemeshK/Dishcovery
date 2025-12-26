// services/oracleService.js
const { getConnection } = require("../config/db");

async function execute(query, binds = {}, opts = {}) {
  const conn = await getConnection();
  try {
    opts.outFormat = opts.outFormat || require("oracledb").OUT_FORMAT_OBJECT;
    const result = await conn.execute(query, binds, opts);
    if (!opts.autoCommit === false) await conn.commit();
    return result;
  } finally {
    try { await conn.close(); } catch (e) {}
  }
}

module.exports = { execute };
