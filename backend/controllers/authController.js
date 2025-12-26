const { execute } = require("../services/oracleService");
const { hashPassword, comparePassword } = require("../utils/hash");
const jwt = require("jsonwebtoken");

// signup
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashed = await hashPassword(password);
    const sql = `INSERT INTO users (user_id, name, email, password_hash, profile_pic)
                 VALUES (users_seq.NEXTVAL, :name, :email, :pw, NULL)`;
    await execute(sql, { name, email, pw: hashed }, { autoCommit: true });
    res.status(201).send({ message: "User created" });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Signup failed" });
  }
};

// login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const sql = `SELECT user_id, password_hash FROM users WHERE email = :email`;
    const r = await execute(sql, { email });
    if (!r.rows || r.rows.length === 0) return res.status(401).send({ error: "Invalid" });
    const row = r.rows[0];
    const match = await comparePassword(password, row.PASSWORD_HASH || row.password_hash);
    if (!match) return res.status(401).send({ error: "Invalid" });
    const payload = { user_id: row.USER_ID || row.user_id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.send({ token });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Login failed" });
  }
};
