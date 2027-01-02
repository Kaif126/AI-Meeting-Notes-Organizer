require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const allowed = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({ origin: allowed }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  const result = await pool.query('SELECT now()');
  res.json({ message: 'Server and database work', time: result.rows[0].now });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/extract', require('./routes/extract'));
app.use('/api/meetings', require('./routes/meetings'));
app.use('/api/tasks', require('./routes/tasks'));
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log('Server running on', PORT));