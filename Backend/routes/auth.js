const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');
const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../db');

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ message: 'Name, email and a password of 8+ characters are needed' });
  }

  const hash = await bcrypt.hash(password, 10);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const user = await client.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email.toLowerCase(), hash]
    );
    const team = await client.query(
      'INSERT INTO teams (name, invite_code) VALUES ($1, $2) RETURNING id',
      [`${name}'s team`, crypto.randomBytes(8).toString('hex')]
    );
    await client.query(
      "INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, 'admin')",
      [team.rows[0].id, user.rows[0].id]
    );
    await client.query('COMMIT');
    res.status(201).json(user.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Email already used' });
    }
    console.log(err.message);
    res.status(500).json({ message: 'Signup failed' });
  } finally {
    client.release();
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are needed' });
  }

  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  const user = result.rows[0];
  const match = user && (await bcrypt.compare(password, user.password_hash));

  if (!match) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

router.get('/me', auth, async (req, res) => {
  const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.userId]);
  res.json(result.rows[0]);
});

module.exports = router;